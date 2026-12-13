"""Spool：PG 不可用时把已采到的事实先落盘，恢复后回放（§13 M2.4 / 验收 A9）。

为什么需要它：采集器写 items/blocks 失败时如果直接 fail_job，PG 一挂整条采集链就断——
而且 fail_job 本身也要写 PG，是死锁式失败（A9 的「停 PG 采集继续写 spool」无从谈起）。
spool 把「已经拿在手里的事实」落到 jsonl，PG 恢复后 replay 补写。

幂等性不靠 spool 自己保证：回放走的是 repo 里那些本来就带 ON CONFLICT 的写入函数
（upsert_item / insert_block / link_item ...），所以同一条记录回放两次也不会产生重复行。
spool 只负责「不丢」和「不重复回放已成功的文件」。
"""
from __future__ import annotations

import json
import logging
import os
import time
from datetime import datetime
from collections.abc import Callable, Iterator
from pathlib import Path
from typing import Any

from .config import get_settings

log = logging.getLogger("bdf.spool")

# 回放时按这个顺序处理，保证外键依赖成立：先有 item，再有它的 block/chunk。
KIND_ORDER = ["item", "collection", "link", "block", "transcript", "chunk", "card", "tag", "asset"]


def spool_dir() -> Path:
    d = get_settings().data_dir / "spool"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _kind_dir(kind: str) -> Path:
    d = spool_dir() / kind
    d.mkdir(parents=True, exist_ok=True)
    return d


def append(kind: str, record: dict[str, Any]) -> Path:
    """把一条事实追加到 spool。返回写入的文件路径。

    每次调用 open/write/fsync/close：采集阶段的数据量是「每条内容几行」的量级，
    不值得为吞吐引入常驻句柄，而 PG 挂掉时进程可能随时被 kill，
    不 fsync 就等于没落盘。
    """
    if kind not in KIND_ORDER:
        raise ValueError(f"unknown spool kind: {kind}")
    path = _kind_dir(kind) / f"{time.strftime('%Y%m%d')}.jsonl"
    line = json.dumps({"kind": kind, "ts": time.time(), "record": record},
                      ensure_ascii=False, separators=(",", ":"))
    with open(path, "a", encoding="utf-8") as f:
        f.write(line + "\n")
        f.flush()
        os.fsync(f.fileno())
    return path


def pending_files(kinds: list[str] | None = None) -> list[Path]:
    """待回放的文件，按 KIND_ORDER 再按文件名（日期）排序。"""
    out: list[Path] = []
    for kind in (kinds or KIND_ORDER):
        d = spool_dir() / kind
        if d.is_dir():
            out.extend(sorted(d.glob("*.jsonl")))
    return out


def read_file(path: Path) -> Iterator[dict[str, Any]]:
    """逐行读。坏行只跳过并告警，不让一行脏数据卡住整批回放。"""
    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                yield json.loads(line)
            except json.JSONDecodeError:
                log.warning("spool %s:%d 不是合法 JSON，跳过", path.name, n)


def archive(path: Path) -> Path | None:
    """回放成功后把文件挪进 _done/，避免下次重复扫。"""
    done = spool_dir() / "_done"
    done.mkdir(parents=True, exist_ok=True)
    target = done / f"{path.parent.name}__{path.name}"
    try:
        path.replace(target)
        return target
    except OSError as e:
        log.warning("spool archive 失败 %s: %s", path, e)
        return None


def replay(handler: Callable[[str, dict], None],
           *, kinds: list[str] | None = None, dry_run: bool = False) -> dict[str, int]:
    """回放所有待处理 spool。

    handler(kind, record) 负责真正的写库；抛异常表示这一条没成功。
    只有整个文件全部成功才 archive —— 部分成功的文件留在原地，下次重放时
    靠 repo 的 ON CONFLICT 保证不产生重复。
    """
    stats = {"files": 0, "records": 0, "ok": 0, "failed": 0, "archived": 0}
    for path in pending_files(kinds):
        stats["files"] += 1
        file_ok = True
        for entry in read_file(path):
            stats["records"] += 1
            kind = entry.get("kind") or path.parent.name
            record = entry.get("record") or {}
            if dry_run:
                stats["ok"] += 1
                continue
            try:
                handler(kind, record)
                stats["ok"] += 1
            except Exception as e:
                stats["failed"] += 1
                file_ok = False
                log.warning("spool 回放失败 %s: %s", kind, str(e)[:200])
        if file_ok and not dry_run:
            if archive(path):
                stats["archived"] += 1
    return stats


def stats() -> dict[str, Any]:
    """给 /tasks 和 CLI 看的概览。"""
    per_kind: dict[str, int] = {}
    total = 0
    for path in pending_files():
        n = sum(1 for _ in read_file(path))
        per_kind[path.parent.name] = per_kind.get(path.parent.name, 0) + n
        total += n
    done_dir = spool_dir() / "_done"
    return {
        "pending_records": total,
        "pending_by_kind": per_kind,
        "pending_files": len(pending_files()),
        "archived_files": len(list(done_dir.glob("*.jsonl"))) if done_dir.is_dir() else 0,
    }

# kind -> repo 函数名。record 就是那个函数的 kwargs，所以回放不需要为每种事实
# 写一份专门的解码逻辑；只有 item（dataclass）和 asset（另一个模块）要特殊处理。
KIND_DISPATCH = {
    "collection": "upsert_collection",
    "link": "link_item",
    "block": "insert_block",
    "transcript": "save_transcript",
    "chunk": "insert_chunk",
    "card": "save_card",
    "tag": "sync_tags",
}


def _rehydrate_item(record: dict[str, Any]):
    """把 spool 里的 dict 还原成 NormalizedItem。

    published_at 走 JSON 之后是 ISO 字符串，要还原成 datetime；
    只接受 dataclass 上真实存在的字段，避免将来加字段时旧 spool 记录炸掉。
    """
    from dataclasses import fields

    from .models import NormalizedItem

    d = dict(record)
    pa = d.get("published_at")
    if isinstance(pa, str):
        d["published_at"] = datetime.fromisoformat(pa) if pa else None
    allowed = {f.name for f in fields(NormalizedItem)}
    return NormalizedItem(**{k: v for k, v in d.items() if k in allowed})


def db_handler(kind: str, record: dict[str, Any]) -> Any:
    """把一条 spool 事实写回 PG。抛异常 = 这一条没成功，文件留在原地等下次。"""
    from .store import repo

    if kind == "item":
        return repo.upsert_item(_rehydrate_item(record))
    if kind == "asset":
        from .store.assets import register_asset

        return register_asset(**record)
    fn_name = KIND_DISPATCH.get(kind)
    if not fn_name:
        raise ValueError(f"no db handler for spool kind: {kind}")
    return getattr(repo, fn_name)(**record)


def replay_to_db(*, kinds: list[str] | None = None, dry_run: bool = False) -> dict[str, int]:
    """回放到 PG。CLI 的 spool replay --all 和 /tasks 的补写按钮都走这里。"""
    return replay(db_handler, kinds=kinds, dry_run=dry_run)
