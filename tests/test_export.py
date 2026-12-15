"""Obsidian export: managed block, idempotency, prune (plan §9.7 / M3.5).

The acceptance point of M3.5 is "导出两次第二次跳过；managed block 外笔记保留" — a
re-export must never eat what the user wrote, so those two properties get their own
tests with a hand-edited note in between.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import pytest

from app.export import obsidian as ob


@pytest.fixture()
def item_id(seeded, request):
    from app.db import fetch_one

    row = fetch_one(
        "SELECT i.id FROM bdf.items i JOIN bdf.cards c ON c.item_id = i.id AND c.is_current"
        " WHERE i.platform=%s AND i.platform_item_id=%s",
        getattr(request, "param", ("bilibili", "BV1TEST01")),
    )
    assert row, "seeded fixture must provide at least one item with a card"
    return str(row["id"])


def _export(item_id: str, root: Path, **kw) -> dict:
    return ob.export_one(item_id, root=root, **kw)


# ------------------------------------------------------------------ structure
def test_first_export_has_managed_block_and_all_sections(item_id, tmp_path):
    res = _export(item_id, tmp_path)
    path = Path(res["path"])
    text = path.read_text(encoding="utf-8")

    assert res["skipped"] is False
    assert text.startswith("---\n")
    assert text.count(ob.BEGIN_MARK) == 1
    assert text.count(ob.END_MARK) == 1
    for key in ob.MANAGED_KEYS:
        assert f"\n{key}:" in text, key
    for heading in ("要点", "适用场景", "步骤", "坑", "延伸", "引用", "字幕", "OCR", "评论", "链接"):
        assert f"## {heading}" in text, heading
    assert res["content_hash"] and len(res["content_hash"]) == 64


def test_directory_layout_is_collection_platform_year(item_id, tmp_path):
    res = _export(item_id, tmp_path)
    rel = Path(res["rel_path"])
    assert len(rel.parts) == 4, rel
    collection, platform, year, filename = rel.parts
    assert platform in ("bilibili", "douyin")
    assert len(year) == 4 and year.isdigit()
    assert filename.endswith(".md")
    # §5.3: <YYYY-MM-DD>-<slug>-<hash8>.md with hash8 = sha256(item_id)[:8]
    from app.models import sha256_hex

    assert filename.endswith(f"-{sha256_hex(item_id)[:8]}.md")
    assert filename[:10].count("-") == 2


@pytest.mark.parametrize("item_id", [("bilibili", "BV1TEST01"), ("douyin", "7412345678901")], indirect=True)
def test_quote_links_use_hhmmss_and_seconds(item_id, tmp_path):
    res = _export(item_id, tmp_path)
    text = Path(res["path"]).read_text(encoding="utf-8")
    assert ob.hhmmss(0) == "00:00:00"
    assert ob.hhmmss(65_000) == "00:01:05"
    assert ob.hhmmss(3_661_000) == "01:01:01"
    # Every quote line carries an HH:MM:SS label; only bilibili gets ?t=<seconds>
    # (douyin's external timestamp parameter is unverified — plan §9.2 item 6).
    quote_lines = [l for l in text.splitlines() if l.startswith("> — [")]
    assert quote_lines, "the seeded card has a quote with a timestamp"
    for line in quote_lines:
        label = line.split("[", 1)[1].split("]", 1)[0]
        assert len(label) == 8 and label.count(":") == 2, line
        url = line.split("](", 1)[1].rstrip(")")
        if "bilibili.com" in url:
            assert "?t=" in url, line
            assert url.rsplit("t=", 1)[1].isdigit(), line
        else:
            assert "?t=" not in url, line


def test_export_lock_file_is_created(item_id, tmp_path):
    _export(item_id, tmp_path)
    assert (tmp_path / ob.LOCK_NAME).exists()


def test_export_lock_excludes_other_handles_until_outer_exit(tmp_path):
    def try_lock():
        with (tmp_path / ob.LOCK_NAME).open("r+b") as other:
            if os.name == "nt":
                import msvcrt

                msvcrt.locking(other.fileno(), msvcrt.LK_NBLCK, 1)
                msvcrt.locking(other.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                import fcntl

                fcntl.flock(other.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)

    with pytest.raises(RuntimeError, match="export failed"):
        with ob.export_lock(tmp_path):
            with ob.export_lock(tmp_path):
                assert (tmp_path / ob.LOCK_NAME).exists()
            with pytest.raises((PermissionError, BlockingIOError)):
                try_lock()
            raise RuntimeError("export failed")
    try_lock()


# ---------------------------------------------------------------- idempotency
def test_second_export_is_skipped_when_unchanged(item_id, tmp_path):
    first = _export(item_id, tmp_path)
    before = Path(first["path"]).read_text(encoding="utf-8")
    mtime = Path(first["path"]).stat().st_mtime_ns

    second = _export(item_id, tmp_path)
    assert second["skipped"] is True
    assert second["content_hash"] == first["content_hash"]
    assert Path(second["path"]).read_text(encoding="utf-8") == before
    assert Path(second["path"]).stat().st_mtime_ns == mtime


def test_force_rewrites_even_when_unchanged(item_id, tmp_path):
    _export(item_id, tmp_path)
    forced = _export(item_id, tmp_path, force=True)
    assert forced["skipped"] is False


# ------------------------------------------------- the M3.5 acceptance point
def test_user_notes_outside_managed_block_survive(item_id, tmp_path):
    first = _export(item_id, tmp_path)
    path = Path(first["path"])
    edited = path.read_text(encoding="utf-8")

    # 1) a note after the block, 2) a user frontmatter key, 3) a user tag
    edited = edited.replace(ob.END_MARK, ob.END_MARK + "\n\n## 我的读后感\n这一行是用户写的，绝对不能丢。\n")
    edited = edited.replace("---\n\n" + ob.BEGIN_MARK, "---\nmy_key: keep-me\naliases:\n  - 手写别名\n---\n\n" + ob.BEGIN_MARK, 1)
    edited = edited.replace("tags:\n", "tags:\n  - 我的标签\n", 1)
    path.write_text(edited, encoding="utf-8")

    second = _export(item_id, tmp_path, force=True)
    after = path.read_text(encoding="utf-8")

    assert second["skipped"] is False
    assert "这一行是用户写的，绝对不能丢。" in after
    assert "## 我的读后感" in after
    assert "my_key: keep-me" in after
    assert "  - 手写别名" in after
    assert "  - 我的标签" in after          # user tag kept (union)
    assert after.count(ob.BEGIN_MARK) == 1  # block replaced, not appended
    assert after.count(ob.END_MARK) == 1
    # the managed block is still intact and still carries the generated body
    body = after.split(ob.BEGIN_MARK, 1)[1].split(ob.END_MARK, 1)[0]
    assert "## 要点" in body and "## 链接" in body


def test_managed_block_is_replaced_not_duplicated(item_id, tmp_path):
    res = _export(item_id, tmp_path)
    path = Path(res["path"])
    original_block = path.read_text(encoding="utf-8").split(ob.BEGIN_MARK, 1)[1].split(ob.END_MARK, 1)[0]

    path.write_text(
        path.read_text(encoding="utf-8").replace("## 要点", "## 要点\n- 手动塞进块里的一行", 1),
        encoding="utf-8",
    )
    _export(item_id, tmp_path, force=True)
    after = path.read_text(encoding="utf-8")
    block = after.split(ob.BEGIN_MARK, 1)[1].split(ob.END_MARK, 1)[0]
    assert "手动塞进块里的一行" not in block  # inside the block is ours to overwrite
    assert block == original_block


def test_note_without_markers_keeps_its_content(item_id, tmp_path):
    res = _export(item_id, tmp_path)
    path = Path(res["path"])
    path.write_text("# 用户自己写的笔记\n\n没有任何 bdf 标记。\n", encoding="utf-8")

    _export(item_id, tmp_path, force=True)
    after = path.read_text(encoding="utf-8")
    assert "没有任何 bdf 标记。" in after
    assert after.count(ob.BEGIN_MARK) == 1


# ---------------------------------------------------------------------- prune
def test_prune_moves_superseded_note_to_trash(item_id, tmp_path):
    res = _export(item_id, tmp_path)
    stale = tmp_path / "旧目录" / "bilibili" / "1999" / "1999-01-01-旧标题-deadbeef.md"
    stale.parent.mkdir(parents=True, exist_ok=True)
    stale.write_text(
        f"---\nbdf_id: {item_id}\nbdf_content_hash: old\n---\n\n{ob.BEGIN_MARK}\n旧内容\n{ob.END_MARK}\n",
        encoding="utf-8",
    )

    out = _export(item_id, tmp_path, prune=True)
    assert not stale.exists()
    assert out["pruned"], "the superseded note must be reported"
    moved = Path(out["pruned"][0]["to"])
    assert moved.exists()
    assert ob.TRASH_DIR in moved.parts
    assert Path(res["path"]).exists()  # the current note stays


def test_prune_stale_moves_orphans_but_keeps_alive(item_id, tmp_path):
    _export(item_id, tmp_path)
    orphan = tmp_path / "col" / "douyin" / "2020" / "2020-01-01-ghost-cafe.md"
    orphan.parent.mkdir(parents=True, exist_ok=True)
    orphan.write_text(
        "---\nbdf_id: 00000000-0000-0000-0000-000000000000\n---\n\n"
        f"{ob.BEGIN_MARK}\n旧内容\n{ob.END_MARK}\n",
        encoding="utf-8",
    )
    foreign = tmp_path / "not-ours.md"
    foreign.write_text("# 别人的笔记，没有 bdf_id\n", encoding="utf-8")

    moved = ob.prune_stale(tmp_path, {item_id})
    assert len(moved) == 1
    assert not orphan.exists()
    assert Path(moved[0]["to"]).exists() and ob.TRASH_DIR in Path(moved[0]["to"]).parts
    assert foreign.exists(), "files without bdf_id are never touched"


def test_export_all_reports_manifest_and_prune(item_id, tmp_path):
    orphan = tmp_path / "col" / "bilibili" / "2019" / "2019-01-01-x-00000000.md"
    orphan.parent.mkdir(parents=True, exist_ok=True)
    orphan.write_text(
        "---\nbdf_id: 11111111-1111-1111-1111-111111111111\n---\n\n"
        f"{ob.BEGIN_MARK}\n旧\n{ob.END_MARK}\n",
        encoding="utf-8",
    )
    out = ob.export_all(root=tmp_path, prune=True)
    assert item_id in out["manifest"]
    assert out["manifest"][item_id]["content_hash"]
    assert out["pruned"] and not orphan.exists()


def test_run_export_job_single_item(item_id, tmp_path):
    out = ob.run_export_job({"payload": {"item_id": item_id, "root": str(tmp_path)}})
    assert out["manifest"][item_id]["path"].startswith(str(tmp_path))
    assert Path(out["manifest"][item_id]["path"]).exists()


# ----------------------------------------------------------------- vault root
def test_vault_root_prefers_obsidian_vault_dir(monkeypatch, tmp_path):
    monkeypatch.setenv("OBSIDIAN_VAULT_DIR", str(tmp_path / "vault"))
    assert ob.vault_root() == tmp_path / "vault" / ob.VAULT_SUBDIR


def test_vault_root_falls_back_to_data_dir(monkeypatch):
    monkeypatch.delenv("OBSIDIAN_VAULT_DIR", raising=False)
    from app.config import get_settings

    assert ob.vault_root() == get_settings().data_dir / "exports" / "obsidian"


def test_no_comments_flag_drops_the_section(item_id, tmp_path):
    res = _export(item_id, tmp_path, comments=False)
    text = Path(res["path"]).read_text(encoding="utf-8")
    assert "## 评论" not in text
    assert "## 链接" in text
