"""Obsidian / Markdown export with managed blocks (plan §9.7).

The one property that matters here: **a second export must never destroy notes the
user wrote.**  Everything this module generates lives between

    <!-- bdf:begin --> ... <!-- bdf:end -->

and the only frontmatter keys it owns are `bdf_*` and `tags` (user tags are merged,
never dropped).  Anything outside those two regions is copied through byte for byte.

Other rules from §9.7:

* file name `<YYYY-MM-DD>-<slug>-<hash8>.md`, `hash8 = sha256(item_id)[:8]` (§5.3);
* directory `<collection-slug>/<platform>/<YYYY>/`;
* `OBSIDIAN_VAULT_DIR` -> `<vault>/BiliDyKB/`, otherwise `data_dir/exports/obsidian`;
* write `tmp` then `os.replace`, under an exclusive lock on `<root>/.export.lock`;
* `content_hash` decides idempotency: unchanged -> skip, `--force` -> rewrite,
  `--prune` -> orphaned files are *moved* to `_trash/`, never deleted.
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import re
import shutil
import sys
import threading
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Sequence

if os.name == "nt":
    import msvcrt
    import time
else:
    import fcntl

from ..config import get_settings
from ..db import fetch_all, fetch_one
from ..models import slugify, sha256_hex
from ..store import repo

log = logging.getLogger("bdf.export")

BEGIN_MARK = "<!-- bdf:begin -->"
END_MARK = "<!-- bdf:end -->"
LOCK_NAME = ".export.lock"
TRASH_DIR = "_trash"
VAULT_SUBDIR = "BiliDyKB"
UNSORTED = "未分类"
PLACEHOLDER = "（暂无）"

# Frontmatter keys this module owns.  Everything else in an existing note is preserved.
MANAGED_KEYS = (
    "bdf_id",
    "bdf_platform",
    "bdf_platform_id",
    "bdf_url",
    "bdf_author",
    "bdf_published",
    "bdf_duration_ms",
    "bdf_card_version",
    "bdf_content_hash",
)

HEAD_BYTES = 16384  # frontmatter lives at the top; enough to identify a note
MAX_TRANSCRIPT_BLOCKS = 400
MAX_OCR_BLOCKS = 100
MAX_COMMENT_BLOCKS = 200


# --------------------------------------------------------------------- config
def _env_bool(name: str, default: bool = False) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def vault_root() -> Path:
    """Export root.  `OBSIDIAN_VAULT_DIR` wins; otherwise the historical data_dir path."""
    raw = (os.environ.get("OBSIDIAN_VAULT_DIR") or "").strip()
    if raw:
        return Path(raw).expanduser() / VAULT_SUBDIR
    return get_settings().data_dir / "exports" / "obsidian"


def _root(root: Path | str | None) -> Path:
    return Path(root) if root is not None else vault_root()


# ------------------------------------------------------------------ file lock
_LOCK = threading.local()


@contextmanager
def export_lock(root: Path):
    """Exclusive lock on `<root>/.export.lock`, re-entrant in the same thread.

    Two Obsidian-sync-safe properties: writers never see a half file (we still go
    through tmp + os.replace) and two workers never interleave read-modify-write on
    the same note.  Nesting is tolerated because `export_all` locks once and calls
    `export_one` per item.
    """
    depth = getattr(_LOCK, "depth", 0)
    if depth:
        _LOCK.depth = depth + 1
        try:
            yield
        finally:
            _LOCK.depth -= 1
        return
    root.mkdir(parents=True, exist_ok=True)
    with (root / LOCK_NAME).open("a+b") as fh:
        if os.name == "nt":
            # Windows permits locking past EOF. Always lock byte zero, even on an empty file.
            fh.seek(0)
            while True:
                try:
                    msvcrt.locking(fh.fileno(), msvcrt.LK_NBLCK, 1)
                    break
                except PermissionError:  # Match flock's blocking wait without LK_LOCK's retry limit.
                    time.sleep(0.05)
        else:
            fcntl.flock(fh.fileno(), fcntl.LOCK_EX)
        _LOCK.depth = 1
        try:
            yield
        finally:
            _LOCK.depth = 0
            if os.name == "nt":
                msvcrt.locking(fh.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(fh.fileno(), fcntl.LOCK_UN)


# ------------------------------------------------------------------- helpers
def hhmmss(ms: int | None) -> str:
    """Always HH:MM:SS (plan §9.7 shows [00:01:05], not [01:05])."""
    total = max(0, int((ms or 0) // 1000))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def _ts_url(item: dict, start_ms: int | None) -> str:
    """Bilibili supports `?t=sec`; other platforms get the plain URL (no invented param)."""
    url = item.get("url") or ""
    if start_ms is None or item.get("platform") != "bilibili":
        return url
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}t={max(0, int(start_ms // 1000))}"


def _clean(v: Any) -> str:
    """Frontmatter value: single line, no ASCII double quotes (plan §9.7)."""
    return str(v if v is not None else "").replace("\n", " ").replace('"', "").strip()


def _iso(v: Any) -> str:
    """Timestamps go out as `2026-01-02T03:04:05Z` (plan §9.7 frontmatter sample)."""
    if isinstance(v, datetime):
        if v.tzinfo is None:
            v = v.replace(tzinfo=timezone.utc)
        return v.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return _clean(v)


def _as_list(value: Any) -> list:
    if value is None:
        return []
    if isinstance(value, list):
        return value
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
        except (ValueError, TypeError):
            return [value] if value else []
        return parsed if isinstance(parsed, list) else []
    return []


# ------------------------------------------------------- frontmatter handling
_FM_KEY_RE = re.compile(r"^([A-Za-z_][A-Za-z0-9_\-]*)\s*:")
_MANAGED_PREFIX = "bdf_"


def split_frontmatter(text: str) -> tuple[list[str], str]:
    """Return (frontmatter lines without the `---` fences, remaining text)."""
    if not text.startswith("---"):
        return [], text
    lines = text.split("\n")
    if lines[0].strip() != "---":
        return [], text
    for i in range(1, len(lines)):
        if lines[i].strip() in ("---", "..."):
            return lines[1:i], "\n".join(lines[i + 1 :])
    return [], text


def _is_managed_key(key: str) -> bool:
    return key.startswith(_MANAGED_PREFIX) or key == "tags"


def _drop_managed_lines(fm_lines: Sequence[str]) -> list[str]:
    """Keep every line that does not belong to a managed key (values may be lists)."""
    out: list[str] = []
    skipping = False
    for line in fm_lines:
        m = _FM_KEY_RE.match(line)
        if m:
            skipping = _is_managed_key(m.group(1))
            if not skipping:
                out.append(line)
            continue
        if skipping:
            # continuation of a managed key: list items / indented block scalars
            if line.strip() == "" or line[:1] in (" ", "\t", "-"):
                continue
            skipping = False
        out.append(line)
    return out


def _user_tags(fm_lines: Sequence[str]) -> list[str]:
    tags: list[str] = []
    inside = False
    for line in fm_lines:
        m = _FM_KEY_RE.match(line)
        if m:
            inside = m.group(1) == "tags"
            if inside and line.split(":", 1)[1].strip():
                tags.extend(t.strip() for t in line.split(":", 1)[1].strip().strip("[]").split(",") if t.strip())
            continue
        if inside:
            s = line.strip()
            if s.startswith("- "):
                tags.append(s[2:].strip().strip('"').strip("'"))
            elif s and not s.startswith("#"):
                inside = False
    return [t for t in tags if t]


def render_frontmatter(managed: dict, kept_lines: Sequence[str]) -> str:
    lines = ["---"]
    for key in MANAGED_KEYS:
        if key == "tags":
            continue
        value = managed.get(key)
        lines.append(f"{key}: {_iso(value) if isinstance(value, datetime) else _clean(value)}")
    tags = managed.get("tags") or []
    if tags:
        lines.append("tags:")
        lines.extend(f"  - {_clean(t)}" for t in tags)
    else:
        lines.append("tags: []")
    lines.extend(kept_lines)
    lines.append("---")
    return "\n".join(lines) + "\n"


def parse_managed_hash(text: str) -> str | None:
    fm_lines, _ = split_frontmatter(text)
    for line in fm_lines:
        if line.startswith("bdf_content_hash:"):
            return line.split(":", 1)[1].strip()
    return None


def parse_bdf_id(text: str) -> str | None:
    fm_lines, _ = split_frontmatter(text)
    for line in fm_lines:
        if line.startswith("bdf_id:"):
            return line.split(":", 1)[1].strip()
    return None


# ---------------------------------------------------------- managed block I/O
def merge_managed_block(existing_body: str, block: str) -> str:
    """Replace only what sits between the markers; everything else is preserved."""
    start = existing_body.find(BEGIN_MARK)
    end = existing_body.find(END_MARK, start + 1) if start != -1 else -1
    if start != -1 and end != -1:
        return existing_body[:start] + block + existing_body[end + len(END_MARK) :]
    # No (or a half-written) block: never touch what is there, append a fresh one.
    sep = "" if existing_body.endswith("\n\n") or existing_body == "" else ("\n" if existing_body.endswith("\n") else "\n\n")
    return existing_body + sep + block


def render_block(body: str) -> str:
    inner = body.strip("\n")
    return f"{BEGIN_MARK}\n{inner}\n{END_MARK}"


# ------------------------------------------------------------- document build
def _item_row(item_id: str) -> dict:
    item = fetch_one("SELECT * FROM bdf.items WHERE id=%s", (item_id,))
    if not item:
        raise KeyError(item_id)
    return item


def _collection_slug(item_id: str) -> str:
    row = fetch_one(
        """
        SELECT co.name FROM bdf.collection_items ci
        JOIN bdf.collections co ON co.id = ci.collection_id
        WHERE ci.item_id = %s AND ci.active
        ORDER BY co.name LIMIT 1
        """,
        (item_id,),
    )
    return slugify(row["name"]) if row and row.get("name") else UNSORTED


def _sorted_blocks(item_id: str, revision: int, kinds: Sequence[str]) -> list[dict]:
    blocks = repo.list_blocks(item_id, revision, list(kinds))
    return sorted(blocks, key=lambda b: ((b.get("start_ms") if b.get("start_ms") is not None else 1 << 30), b.get("ordinal") or 0))


def build_body(item: dict, card: dict, card_data: dict, *, comments: bool = True) -> str:
    """The generated part of the note (goes inside the managed block)."""
    item_id = str(item["id"])
    rev = item.get("published_revision") or 0
    out: list[str] = []
    title = card.get("title") or item.get("title") or "untitled"
    out.append(f"# {title}")
    out.append("")
    out.append("> [!summary] 摘要")
    summary = (card.get("summary") or item.get("description") or "").strip()
    out.append(f"> {summary}" if summary else f"> {PLACEHOLDER}")
    out.append("")

    def section(heading: str, lines: list[str]) -> None:
        out.append(f"## {heading}")
        out.append("")
        out.extend(lines if lines else [PLACEHOLDER])
        out.append("")

    for heading, key in (("要点", "points"), ("适用场景", "scenarios"), ("步骤", "steps")):
        section(heading, [f"- {v}" for v in _as_list(card_data.get(key)) if str(v).strip()])

    section("坑", [f"> [!warning] {p}" for p in _as_list(card_data.get("pitfalls")) if str(p).strip()])
    section("延伸", [f"- {v}" for v in _as_list(card_data.get("extensions")) if str(v).strip()])

    quote_lines: list[str] = []
    for q in _as_list(card_data.get("quotes")):
        if not isinstance(q, dict):
            continue
        text = str(q.get("text") or "").strip()
        if not text:
            continue
        start_ms = q.get("start_ms")
        quote_lines.append(f"> {text}")
        if start_ms is not None:
            quote_lines.append(f"> — [{hhmmss(start_ms)}]({_ts_url(item, start_ms)})")
    section("引用", quote_lines)

    subs = _sorted_blocks(item_id, rev, ("cc", "ai_subtitle", "asr"))
    sub_lines = [f"- [{hhmmss(b.get('start_ms'))}] {b['text']}" for b in subs[:MAX_TRANSCRIPT_BLOCKS]]
    if len(subs) > MAX_TRANSCRIPT_BLOCKS:
        sub_lines.append(f"- …（共 {len(subs)} 条，已截断）")
    section("字幕", sub_lines)

    ocr = _sorted_blocks(item_id, rev, ("ocr",))
    ocr_lines = [f"- {str(b['text']).replace(chr(10), ' / ')}" for b in ocr[:MAX_OCR_BLOCKS]]
    if len(ocr) > MAX_OCR_BLOCKS:
        ocr_lines.append(f"- …（共 {len(ocr)} 条，已截断）")
    section("OCR", ocr_lines)

    if comments:
        cmts = _sorted_blocks(item_id, rev, ("comment",))
        cmt_lines = []
        for b in cmts[:MAX_COMMENT_BLOCKS]:
            label = hhmmss(b.get("start_ms")) if b.get("start_ms") is not None else ""
            cmt_lines.append(f"- [{label}] {b['text']}" if label else f"- {b['text']}")
        if len(cmts) > MAX_COMMENT_BLOCKS:
            cmt_lines.append(f"- …（共 {len(cmts)} 条，已截断）")
        section("评论", cmt_lines)

    link_lines: list[str] = []
    for link in _as_list(card_data.get("links")):
        if isinstance(link, dict):
            url = str(link.get("url") or "").strip()
            if not url:
                continue
            label = str(link.get("title") or url).strip()
            link_lines.append(f"- [{label}]({url})")
        elif str(link).strip():
            link_lines.append(f"- {link}")
    for b in _sorted_blocks(item_id, rev, ("external",)):
        link_lines.append(f"- {b['text']}")
    section("链接", link_lines)

    return "\n".join(out).rstrip() + "\n"


def build_document(item_id: str, *, comments: bool = True) -> dict:
    """Everything needed to write one note.  Pure read: no filesystem writes."""
    item = _item_row(item_id)
    card = repo.current_card(item_id)
    if not card:
        raise ValueError("card_missing")
    card_data = card.get("card") or {}
    if isinstance(card_data, str):
        card_data = json.loads(card_data)

    body = build_body(item, card, card_data, comments=comments)
    date = item.get("published_at") or item.get("first_seen_at") or datetime.now(timezone.utc)
    day = str(date)[:10]
    slug = slugify(card.get("title") or item.get("title") or "untitled")
    filename = f"{day}-{slug}-{sha256_hex(item_id)[:8]}.md"
    rel_dir = Path(_collection_slug(item_id)) / str(item.get("platform") or "unknown") / day[:4]

    tags = [str(t) for t in _as_list(card_data.get("tags")) if str(t).strip()]
    managed = {
        "bdf_id": item_id,
        "bdf_platform": item.get("platform"),
        "bdf_platform_id": item.get("platform_item_id"),
        "bdf_url": item.get("url"),
        "bdf_author": item.get("author_name"),
        "bdf_published": _iso(item.get("published_at")),
        "bdf_duration_ms": item.get("duration_ms"),
        "bdf_card_version": card.get("version"),
        "bdf_content_hash": "",
        "tags": tags,
    }
    # Hash covers the generated body + the managed frontmatter values (minus the hash
    # itself), so "nothing changed" is decidable without reading the database again.
    payload = body + "\n" + json.dumps({k: v for k, v in managed.items() if k != "bdf_content_hash"},
                                       ensure_ascii=False, sort_keys=True, default=str)
    managed["bdf_content_hash"] = sha256_hex(payload)
    return {
        "item_id": item_id,
        "item": item,
        "card": card,
        "card_data": card_data,
        "filename": filename,
        "rel_dir": rel_dir,
        "body": body,
        "managed": managed,
        "content_hash": managed["bdf_content_hash"],
        "tags": tags,
    }


def render_markdown(item_id: str, *, comments: bool = True) -> tuple[str, str]:
    """Backwards-compatible helper: (filename, full text of a brand new note)."""
    doc = build_document(item_id, comments=comments)
    text = render_frontmatter(doc["managed"], []) + "\n" + render_block(doc["body"]) + "\n"
    return doc["filename"], text


# ------------------------------------------------------------------- writing
def _compose(existing: str | None, doc: dict) -> str:
    block = render_block(doc["body"])
    if existing is None:
        return render_frontmatter(doc["managed"], []) + "\n" + block + "\n"
    fm_lines, rest = split_frontmatter(existing)
    kept = _drop_managed_lines(fm_lines)
    user_tags = _user_tags(fm_lines)
    managed = dict(doc["managed"])
    merged_tags = list(managed.get("tags") or [])
    for t in user_tags:  # union: the user's own tags survive a re-export
        if t not in merged_tags:
            merged_tags.append(t)
    managed["tags"] = merged_tags
    body = rest.lstrip("\n") if rest.startswith("\n") else rest
    return render_frontmatter(managed, kept) + "\n" + merge_managed_block(body, block) + "\n"


def _atomic_write(dest: Path, text: str) -> int:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, dest)
    return dest.stat().st_size


def export_one(item_id: str, *, force: bool = False, prune: bool = False,
               comments: bool = True, root: Path | str | None = None) -> dict:
    """Export one item.  Returns a manifest entry (§9.7)."""
    item_id = str(item_id)
    base = _root(root)
    doc = build_document(item_id, comments=comments)
    dest = base / doc["rel_dir"] / doc["filename"]
    with export_lock(base):
        existing = dest.read_text(encoding="utf-8") if dest.exists() else None
        old_hash = parse_managed_hash(existing) if existing else None
        if existing is not None and old_hash == doc["content_hash"] and not force:
            log.info("export skip %s (unchanged)", item_id)
            result = {
                "item_id": item_id,
                "path": str(dest),
                "rel_path": str(dest.relative_to(base)),
                "size_bytes": dest.stat().st_size,
                "content_hash": doc["content_hash"],
                "skipped": True,
                "exported_at": datetime.now(timezone.utc).isoformat(),
                "pruned": [],
            }
        else:
            size = _atomic_write(dest, _compose(existing, doc))
            log.info("export wrote %s (%s bytes)", dest, size)
            result = {
                "item_id": item_id,
                "path": str(dest),
                "rel_path": str(dest.relative_to(base)),
                "size_bytes": size,
                "content_hash": doc["content_hash"],
                "skipped": False,
                "exported_at": datetime.now(timezone.utc).isoformat(),
                "pruned": [],
            }
        if prune:
            # A renamed title/date leaves the previous file behind: move it to _trash/.
            result["pruned"] = prune_item(base, item_id, keep=dest)
    return result


def _trash_path(base: Path, path: Path) -> Path:
    rel = path.relative_to(base)
    target = base / TRASH_DIR / rel
    if target.exists():
        stamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
        target = target.with_name(f"{target.stem}-{stamp}{target.suffix}")
    target.parent.mkdir(parents=True, exist_ok=True)
    return target


def _move_to_trash(base: Path, path: Path) -> dict:
    target = _trash_path(base, path)
    shutil.move(str(path), str(target))
    log.info("prune: %s -> %s", path, target)
    return {"from": str(path), "to": str(target)}


def _iter_notes(base: Path) -> Iterable[Path]:
    if not base.exists():
        return []
    return [p for p in base.rglob("*.md") if TRASH_DIR not in p.relative_to(base).parts]


def prune_item(base: Path, item_id: str, *, keep: Path | None = None) -> list[dict]:
    """Move every other note carrying this `bdf_id` into `_trash/`."""
    moved: list[dict] = []
    keep_resolved = keep.resolve() if keep else None
    for path in _iter_notes(base):
        if keep_resolved and path.resolve() == keep_resolved:
            continue
        try:
            head = path.read_text(encoding="utf-8")[:HEAD_BYTES]
        except OSError:
            continue
        if parse_bdf_id(head) != item_id:
            continue
        moved.append(_move_to_trash(base, path))
    return moved


def prune_stale(base: Path, alive_ids: set[str]) -> list[dict]:
    """Move notes whose source item is gone (deleted / archived) into `_trash/`."""
    moved: list[dict] = []
    for path in _iter_notes(base):
        try:
            head = path.read_text(encoding="utf-8")[:HEAD_BYTES]
        except OSError:
            continue
        bdf_id = parse_bdf_id(head)
        if not bdf_id or bdf_id in alive_ids:
            continue
        moved.append(_move_to_trash(base, path))
    return moved


def alive_item_ids() -> set[str]:
    rows = fetch_all("SELECT id FROM bdf.items WHERE state <> 'archived'")
    return {str(r["id"]) for r in rows}


def export_all(*, force: bool = False, prune: bool = False, comments: bool = True,
               root: Path | str | None = None) -> dict:
    base = _root(root)
    manifest: dict[str, Any] = {}
    rows = fetch_all("SELECT id FROM bdf.items WHERE state IN ('ready','partial') ORDER BY id")
    for r in rows:
        iid = str(r["id"])
        try:
            manifest[iid] = export_one(iid, force=force, comments=comments, root=base)
        except Exception as e:  # a single bad item must not abort a full export
            log.info("export skip %s: %s", iid, e)
            manifest[iid] = {"item_id": iid, "error": str(e)[:200]}
    pruned: list[dict] = []
    if prune:
        with export_lock(base):
            pruned = prune_stale(base, alive_item_ids())
    return {"manifest": manifest, "pruned": pruned, "root": str(base)}


# ------------------------------------------------------------------ job entry
def run_export_job(job: dict) -> dict:
    """worker entry: `export.item` (payload.item_id) or `export.full`."""
    payload = job.get("payload") or {}
    options = payload.get("options") or {}
    force = bool(payload.get("force", options.get("force", False)))
    prune = bool(payload.get("prune", options.get("prune", False)))
    comments = bool(payload.get("comments", options.get("comments", True)))
    root = payload.get("root") or options.get("root")

    item_id = payload.get("item_id")
    if item_id:
        manifest = {str(item_id): export_one(str(item_id), force=force, prune=prune,
                                             comments=comments, root=root)}
        pruned = manifest[str(item_id)].get("pruned") or []
    else:
        out = export_all(force=force, prune=prune, comments=comments, root=root)
        manifest, pruned = out["manifest"], out["pruned"]

    export_job_id = payload.get("export_job_id")
    if export_job_id:
        fetch_one(
            """
            UPDATE bdf.export_jobs
            SET status='done', manifest=%s, finished_at=now(),
                size_bytes=%s, file_path=%s
            WHERE id=%s RETURNING id
            """,
            (
                json.dumps(manifest, ensure_ascii=False, default=str),
                sum(int(v.get("size_bytes") or 0) for v in manifest.values() if isinstance(v, dict)),
                (manifest.get(str(item_id)) or {}).get("path") if item_id else None,
                export_job_id,
            ),
        )
    return {"manifest": manifest, "pruned": pruned}


# ------------------------------------------------------------------------ CLI
def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="app.export.obsidian",
                                 description="导出条目为 Obsidian/Markdown（managed block 语义）")
    ap.add_argument("--item", default=None, help="只导出这一个 item_id")
    ap.add_argument("--all", action="store_true", help="导出全部 ready/partial 条目")
    ap.add_argument("--force", action="store_true", help="内容没变也重写")
    ap.add_argument("--prune", action="store_true", help="源条目已不存在的旧文件移到 _trash/")
    ap.add_argument("--no-comments", action="store_true", help="不写 ## 评论 章节")
    ap.add_argument("--root", default=None, help="覆盖导出根目录")
    args = ap.parse_args(argv)

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    comments = not args.no_comments
    if args.item:
        out = export_one(args.item, force=args.force, prune=args.prune,
                         comments=comments, root=args.root)
        print(json.dumps(out, ensure_ascii=False, default=str))
        return 0
    out = export_all(force=args.force, prune=args.prune, comments=comments, root=args.root)
    print(json.dumps({"exported": len(out["manifest"]), "pruned": len(out["pruned"]),
                      "root": out["root"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
