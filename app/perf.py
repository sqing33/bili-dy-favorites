"""A5 retrieval performance fixture (plan 1.3 "retrieval performance fixture").

40k chunks = 2000 items x 20 chunks. That is the scale the plan actually gates on
(200k is the 10k-item P2 figure). It is large enough to make the planner's choice
between a Bitmap Index Scan and a Seq Scan meaningful, and small enough to build in
a few seconds.

The fixture deliberately contains two probe terms with very different frequencies,
because that is exactly what the acceptance is about:

* `RARE_TERM` (3 chars) appears in a handful of chunks -> the planner should reach
  for `chunks_text_trgm_idx` (Bitmap Index Scan).
* `COMMON_TERM` (3 chars) appears in roughly a third of chunks -> an index scan is
  not worth it, and the plan falls back to a Seq Scan. That is correct behaviour, not
  a regression; the gate is the *latency*, not the plan.

Everything is deterministic (seeded), so a failure is reproducible.

    python -m app.perf build      # populate
    python -m app.perf purge      # remove
    python -m app.perf stats      # counts + probe-term frequencies
"""
from __future__ import annotations

import argparse
import hashlib
import random
import sys

from .db import conn, fetch_all, fetch_one

PREFIX = "PERF"
RARE_TERM = "氘氚氦"          # 3 chars, deliberately obscure
COMMON_TERM = "显卡"          # 2 chars, very common in this corpus
COMMON3_TERM = "显存占用"     # 3 chars, common
SPACE_TERMS = ("显存 占用",)   # multi-word query must still hit

_WORDS = [
    "降分辨率", "量化", "换模型", "画质", "损失", "实测", "对比", "基线", "显存",
    "占用", "推理", "训练", "批次", "张量", "算子", "编译", "缓存", "吞吐", "延迟",
    "显卡", "驱动", "内核", "线程", "并发", "内存", "带宽", "总线", "功耗", "散热",
    "模型", "参数", "权重", "梯度", "收敛", "过拟合", "正则", "学习率", "采样", "解码",
]
_FILLER = [
    "这一段是自动生成的夹具文本，用来把 chunk 撑到真实长度。",
    "检索性能验收只关心索引计划与延迟，不关心语义。",
    "词频分布决定 planner 选索引还是顺序扫描。",
    "稀有词走 Bitmap Index Scan，常见词走 Seq Scan，两者都对。",
]


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _chunk_text(rng: random.Random, idx: int, *, rare: bool, common: bool) -> str:
    parts = [rng.choice(_FILLER)]
    parts += [rng.choice(_WORDS) for _ in range(rng.randint(18, 34))]
    if common:
        parts.insert(rng.randint(0, 6), COMMON3_TERM)
        parts.insert(rng.randint(0, 6), COMMON_TERM)
    if rare:
        parts.insert(rng.randint(0, 6), RARE_TERM)
    parts.append(f"#{idx}")
    return "，".join(parts)[:3800]


def purge() -> int:
    row = fetch_one(
        f"DELETE FROM bdf.items WHERE platform_item_id LIKE '{PREFIX}%' RETURNING id"
    )
    n = fetch_one(f"SELECT count(*) AS n FROM bdf.items WHERE platform_item_id LIKE '{PREFIX}%'")["n"]
    return n


def stats() -> dict:
    total = fetch_one(
        f"SELECT count(*) AS n FROM bdf.chunks c JOIN bdf.items i ON i.id=c.item_id "
        f"WHERE i.platform_item_id LIKE '{PREFIX}%'"
    )["n"]
    out = {"chunks": total}
    for label, term in (("rare", RARE_TERM), ("common3", COMMON3_TERM), ("common2", COMMON_TERM)):
        out[label] = fetch_one(
            "SELECT count(*) AS n FROM bdf.chunks WHERE text ILIKE %s", (f"%{term}%",)
        )["n"]
    return out


def build(items: int = 2000, chunks_per_item: int = 20, seed: int = 42,
          rare_hits: int = 5, common_ratio: float = 0.35) -> dict:
    rng = random.Random(seed)
    total_chunks = items * chunks_per_item
    rare_slots = set(rng.sample(range(total_chunks), min(rare_hits, total_chunks)))

    with conn() as c:
        with c.cursor() as cur:
            cur.execute(f"DELETE FROM bdf.items WHERE platform_item_id LIKE '{PREFIX}%'")

            item_rows = []
            for n in range(items):
                pid = f"{PREFIX}{n:06d}"
                item_rows.append((
                    f"bilibili:video:{pid}:1", "bilibili", pid, "1", 0, "video",
                    f"夹具条目 {n}", f"https://example.invalid/{pid}",
                    f"https://example.invalid/{pid}", "ready", 1, None,
                    _sha(f"perf:{pid}"),
                ))
            cur.executemany(
                """
                INSERT INTO bdf.items (item_uid, platform, platform_item_id, part_id, part_index,
                                       content_type, title, url, canonical_url, state,
                                       published_revision, published_at, content_hash)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                ON CONFLICT (item_uid) DO NOTHING
                """,
                item_rows,
            )
            cur.execute(
                f"SELECT id, platform_item_id FROM bdf.items WHERE platform_item_id LIKE '{PREFIX}%'"
            )
            rows = cur.fetchall()
            # conn() may hand back dict rows; accept either shape.
            if rows and not isinstance(rows[0], (tuple, list)):
                id_by_pid = {r["platform_item_id"]: r["id"] for r in rows}
            else:
                id_by_pid = {r[1]: r[0] for r in rows}

            chunk_rows = []
            slot = 0
            for n in range(items):
                pid = f"{PREFIX}{n:06d}"
                iid = id_by_pid.get(pid)
                if iid is None:
                    continue
                for ordinal in range(chunks_per_item):
                    rare = slot in rare_slots
                    common = rng.random() < common_ratio
                    text = _chunk_text(rng, slot, rare=rare, common=common)
                    digest = _sha(text)
                    chunk_rows.append((
                        f"{iid}:1:transcript:{ordinal}:{digest[:16]}",
                        iid, 1, "transcript", ordinal,
                        f"夹具条目 {n}", text, text, "zh",
                        slot * 1000, slot * 1000 + 900, len(text) // 2, digest,
                    ))
                    slot += 1

            with cur.copy(
                """
                COPY bdf.chunks (chunk_uid, item_id, revision, doc_type, ordinal, title,
                                 text, search_text, lang, start_ms, end_ms, token_count, text_hash)
                FROM STDIN
                """
            ) as cp:
                for row in chunk_rows:
                    cp.write_row(row)
            # Planner assertions run immediately, before autovacuum sees the COPY.
            cur.execute("ANALYZE bdf.chunks")
        c.commit()

    return {"items": items, "chunks": len(chunk_rows), **stats()}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="app.perf", description="A5 检索性能夹具")
    ap.add_argument("action", choices=("build", "purge", "stats"))
    ap.add_argument("--items", type=int, default=2000)
    ap.add_argument("--chunks-per-item", type=int, default=20)
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args(argv)

    if args.action == "build":
        out = build(args.items, args.chunks_per_item, args.seed)
    elif args.action == "purge":
        out = {"remaining": purge()}
    else:
        out = stats()
    for k, v in out.items():
        print(f"{k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
