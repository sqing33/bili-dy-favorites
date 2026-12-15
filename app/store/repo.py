"""Repository layer: every write goes through ON CONFLICT, every multi-row write is a transaction."""
from __future__ import annotations

import json
from datetime import datetime, timedelta
from typing import Any, Iterable, Sequence
from uuid import UUID

import psycopg
from psycopg.rows import dict_row

from ..db import conn, fetch_all, fetch_one, jsonb
from ..models import NormalizedItem, sha256_hex, utcnow


# ---------------------------------------------------------------- collections
def upsert_collection(
    platform: str,
    kind: str,
    platform_collection_id: str,
    name: str,
    *,
    owner_platform_id: str | None = None,
    item_count: int = 0,
    raw: dict | None = None,
) -> dict:
    return fetch_one(
        """
        INSERT INTO bdf.collections (platform, kind, platform_collection_id, name, owner_platform_id, item_count, raw)
        VALUES (%s,%s,%s,%s,%s,%s,%s)
        ON CONFLICT (platform, kind, platform_collection_id)
        DO UPDATE SET name = EXCLUDED.name,
                      owner_platform_id = COALESCE(EXCLUDED.owner_platform_id, bdf.collections.owner_platform_id),
                      item_count = EXCLUDED.item_count,
                      raw = EXCLUDED.raw,
                      updated_at = now()
        RETURNING *
        """,
        (platform, kind, platform_collection_id, name, owner_platform_id, item_count, jsonb(raw or {})),
    )


def list_collections(platform: str | None = None, enabled_only: bool = True) -> list[dict]:
    sql = "SELECT * FROM bdf.collections WHERE 1=1"
    params: list[Any] = []
    if platform:
        sql += " AND platform = %s"
        params.append(platform)
    if enabled_only:
        sql += " AND enabled"
    sql += " ORDER BY platform, name"
    return fetch_all(sql, params)


# ---------------------------------------------------------------- items
def upsert_item(item: NormalizedItem) -> dict:
    """Insert or update an item; returns the row. Never touches building_revision."""
    return fetch_one(
        """
        INSERT INTO bdf.items
          (item_uid, platform, platform_item_id, part_id, part_index, content_type, url, canonical_url,
           title, author_name, author_id, published_at, duration_ms, description, stats, extra, content_hash, state)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'new')
        ON CONFLICT (platform, platform_item_id, part_id)
        DO UPDATE SET
          url = EXCLUDED.url,
          unavailable_reason = NULL,
          canonical_url = COALESCE(EXCLUDED.canonical_url, bdf.items.canonical_url),
          title = EXCLUDED.title,
          author_name = EXCLUDED.author_name,
          author_id = EXCLUDED.author_id,
          published_at = EXCLUDED.published_at,
          duration_ms = EXCLUDED.duration_ms,
          description = EXCLUDED.description,
          stats = EXCLUDED.stats,
          extra = bdf.items.extra || EXCLUDED.extra,
          content_hash = EXCLUDED.content_hash,
          last_seen_at = now(),
          updated_at = CASE WHEN bdf.items.content_hash IS DISTINCT FROM EXCLUDED.content_hash
                            THEN now() ELSE bdf.items.updated_at END
        RETURNING *
        """,
        (
            item.item_uid, item.platform, item.platform_item_id, item.part_id, item.part_index,
            item.content_type, item.url, item.canonical_url, item.title, item.author_name,
            item.author_id, item.published_at, item.duration_ms, item.description,
            jsonb(item.stats or {}), jsonb(item.extra or {}), item.hash(),
        ),
    )


def link_item(collection_id: str, item_id: str, position: int | None = None) -> None:
    fetch_one(
        """
        INSERT INTO bdf.collection_items (collection_id, item_id, position, active)
        VALUES (%s,%s,%s,true)
        ON CONFLICT (collection_id, item_id)
        DO UPDATE SET active = true, miss_count = 0, position = EXCLUDED.position, last_seen_at = now()
        RETURNING 1
        """,
        (collection_id, item_id, position),
    )


def deactivate_missing(collection_id: str, keep_item_ids: Iterable[str]) -> int:
    ids = list(keep_item_ids)
    with conn() as c, c.cursor() as cur:
        cur.execute(
            "UPDATE bdf.collection_items SET active=false WHERE collection_id=%s AND item_id <> ALL(%s::uuid[])",
            (collection_id, ids or ["00000000-0000-0000-0000-000000000000"]),
        )
        return cur.rowcount


def sync_collection_membership(collection_id: str, present_item_ids: Iterable[str],
                               *, threshold: int = 2) -> dict:
    """M2.1 一次全量同步的成员对账。

    present 的清零缺席计数；缺席的累加；**连续 threshold 轮**缺席才置 active=false。

    刻意不做「这轮没见到就失活」：收藏夹列表接口一旦限流或返回残缺页，整夹会被误标
    成 inactive（B 站采集器踩过一次，空 keep-list 更是直接把整夹清掉）。缺席计数把
    一次抖动和一次真实删除区分开。

    返回 {present, missing, bumped, deactivated}。
    """
    present = [str(x) for x in present_item_ids]
    with conn() as c, c.cursor() as cur:
        cur.execute(
            "UPDATE bdf.collection_items SET miss_count = 0 "
            "WHERE collection_id = %s AND item_id = ANY(%s::uuid[]) AND miss_count <> 0",
            (collection_id, present or ["00000000-0000-0000-0000-000000000000"]),
        )
        seen = cur.rowcount
        cur.execute(
            "UPDATE bdf.collection_items SET miss_count = miss_count + 1 "
            "WHERE collection_id = %s AND NOT (item_id = ANY(%s::uuid[])) AND active",
            (collection_id, present or ["00000000-0000-0000-0000-000000000000"]),
        )
        bumped = cur.rowcount
        cur.execute(
            "UPDATE bdf.collection_items SET active = false "
            "WHERE collection_id = %s AND miss_count >= %s AND active",
            (collection_id, threshold),
        )
        deactivated = cur.rowcount
    return {"present": len(present), "reset": seen, "bumped": bumped,
            "deactivated": deactivated}


def get_item(item_id: str) -> dict | None:
    return fetch_one("SELECT * FROM bdf.v_api_items WHERE item_id = %s", (item_id,))


def list_items(platform: str | None = None, state: str | None = None, limit: int = 50, offset: int = 0) -> list[dict]:
    sql = "SELECT * FROM bdf.v_api_items WHERE 1=1"
    params: list[Any] = []
    if platform:
        sql += " AND platform = %s"
        params.append(platform)
    if state:
        sql += " AND state = %s"
        params.append(state)
    sql += " ORDER BY collected_at DESC LIMIT %s OFFSET %s"
    params += [limit, offset]
    return fetch_all(sql, params)


def list_items_api(*, platform: str | None = None, state: str | None = None,
                   collection_id: str | None = None, tag: str | None = None,
                   tags: list[str] | None = None,
                   date_from=None, date_to=None,
                   limit: int = 50, offset: int = 0) -> list[dict]:
    """9.5 的 list 工具要的形状：每条带 folder 名称与 collection_id。

    v_api_items 里没有收藏夹字段 —— 一个条目可以同时属于多个收藏夹，直接 JOIN 会
    把一行变成多行。这里用 LATERAL 取「最早关联的那个 active 收藏夹」作为展示用
    folder，保持一行一条目；要看某条目在哪些收藏夹里，用 /collections 接口。
    """
    sql = """
        SELECT v.*, f.folder, f.collection_id
        FROM bdf.v_api_items v
        LEFT JOIN LATERAL (
            SELECT c.name AS folder, c.id AS collection_id
            FROM bdf.collection_items ci
            JOIN bdf.collections c ON c.id = ci.collection_id
            WHERE ci.item_id = v.item_id AND ci.active
            ORDER BY ci.first_seen_at, ci.collection_id
            LIMIT 1
        ) f ON TRUE
        WHERE 1=1
    """
    params: list[Any] = []
    if platform:
        sql += " AND v.platform = %s"
        params.append(platform)
    if state:
        sql += " AND v.state = %s"
        params.append(state)
    if collection_id:
        sql += (" AND EXISTS (SELECT 1 FROM bdf.collection_items ci2"
                " WHERE ci2.item_id = v.item_id AND ci2.collection_id = %s AND ci2.active)")
        params.append(collection_id)
    # §9.5 wants any-of over a tag list, and it has to be server-side: filtering a
    # single page client-side is silently wrong the moment the corpus outgrows the page
    # (a 40k perf fixture pushed every tagged item off page 1 and the filter returned []).
    wanted = [t for t in (tags or []) if t]
    if wanted:
        sql += (" AND EXISTS (SELECT 1 FROM bdf.item_tags it JOIN bdf.tags t ON t.id = it.tag_id"
                " WHERE it.item_id = v.item_id AND t.name = ANY(%s))")
        params.append(wanted)
    elif tag:
        sql += (" AND EXISTS (SELECT 1 FROM bdf.item_tags it JOIN bdf.tags t ON t.id = it.tag_id"
                " WHERE it.item_id = v.item_id AND t.name = %s)")
        params.append(tag)
    if date_from:
        sql += " AND v.published_at >= %s"
        params.append(date_from)
    if date_to:
        sql += " AND v.published_at < %s"
        params.append(date_to)
    sql += " ORDER BY v.collected_at DESC NULLS LAST, v.item_id LIMIT %s OFFSET %s"
    params += [limit, offset]
    return fetch_all(sql, params)


def list_item_images(item_id: str, limit: int = 200) -> list[dict]:
    """条目关联的图片类资产（9.5 的 get.images）。

    抖音图文（images）与封面/抽帧都走这里；按创建顺序给稳定 index，
    /items/{id}/media/image/{index} 用同一个顺序取文件。
    """
    return fetch_all(
        """
        SELECT id, kind, path, mime, width, height, bytes, duration_ms
        FROM bdf.assets
        WHERE item_id = %s AND kind IN ('image', 'cover', 'frame')
        ORDER BY created_at, id
        LIMIT %s
        """,
        (item_id, limit),
    )


def list_item_comments(item_id: str, revision: int, limit: int = 200) -> list[dict]:
    """评论块（9.5 的 get.comments）。抖音采集器写入 kind='comment' 的 block。"""
    return fetch_all(
        """
        SELECT ordinal, text, start_ms, end_ms, lang, meta
        FROM bdf.blocks
        WHERE item_id = %s AND revision = %s AND kind = 'comment'
        ORDER BY ordinal
        LIMIT %s
        """,
        (item_id, revision, limit),
    )


def count_items() -> dict:
    return fetch_one(
        """
        SELECT count(*) AS total,
               count(*) FILTER (WHERE state='ready') AS ready,
               count(*) FILTER (WHERE state='partial') AS partial,
               count(*) FILTER (WHERE state IN ('new','processing','collecting')) AS pending,
               count(*) FILTER (WHERE state='failed') AS failed
        FROM bdf.items
        """
    ) or {}


# ---------------------------------------------------------------- stage state
def stage_state(item_id: str, platform: str) -> dict | None:
    return fetch_one("SELECT * FROM bdf.item_platform_state WHERE item_id=%s", (item_id,))


def ensure_stage_state(item_id: str, platform: str) -> dict:
    fetch_one(
        """
        INSERT INTO bdf.item_platform_state (item_id, platform)
        VALUES (%s,%s) ON CONFLICT (item_id) DO NOTHING RETURNING 1
        """,
        (item_id, platform),
    )
    return stage_state(item_id, platform)


def set_stage(item_id: str, stage: str, status: str, *, error_code: str | None = None,
              error_detail: dict | None = None, metrics: dict | None = None) -> None:
    """Upsert one stage entry inside stage_runs, replacing the previous entry for that stage."""
    entry = {
        "stage": stage,
        "status": status,
        "error_code": error_code,
        "error_detail": error_detail or {},
        "metrics": metrics or {},
        "finished_at": utcnow().isoformat(),
    }
    fetch_one(
        """
        UPDATE bdf.item_platform_state
        SET stage_runs = (
              SELECT COALESCE(jsonb_agg(e), '[]'::jsonb)
              FROM jsonb_array_elements(stage_runs) e
              WHERE e->>'stage' <> %s
            ) || %s::jsonb,
            updated_at = now()
        WHERE item_id = %s
        RETURNING item_id
        """,
        (stage, jsonb([entry]), item_id),
    )
    col = f"{stage}_status"
    if col in {
        "detail_status", "media_status", "subtitle_status", "comments_status",
        "asr_status", "ocr_status", "vision_status", "card_status",
    }:
        fetch_one(f"UPDATE bdf.item_platform_state SET {col}=%s WHERE item_id=%s RETURNING item_id", (status, item_id))


# ---------------------------------------------------------------- blocks / transcripts / chunks / cards
def insert_block(item_id: str, revision: int, kind: str, ordinal: int, text: str, *,
                 start_ms: int | None = None, end_ms: int | None = None,
                 producer: str = "pipeline", lang: str | None = None,
                 asset_id: str | None = None, confidence: float | None = None,
                 image_index: int | None = None, meta: dict | None = None) -> None:
    # The uid must be content-addressed, exactly like insert_chunk's. A bare positional
    # uid (item:rev:kind:ordinal) collides on blocks_uid_key whenever two blocks land on
    # the same ordinal with different text or different start_ms — and the ON CONFLICT
    # below targets a *different* constraint (the composite one), so that violation was
    # never caught. Seen for real: two concurrent understand runs on one item both
    # wrote visual:0 and the second died with duplicate key on blocks_uid_key.
    uid = f"{item_id}:{revision}:{kind}:{ordinal}:{sha256_hex(text)[:16]}"
    fetch_one(
        """
        INSERT INTO bdf.blocks (uid, item_id, revision, kind, ordinal, start_ms, end_ms, image_index,
                                text, lang, confidence, producer, asset_id, meta, text_hash)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        ON CONFLICT DO NOTHING
        RETURNING id
        """,
        (uid, item_id, revision, kind, ordinal, start_ms, end_ms, image_index, text, lang,
         confidence, producer, asset_id, jsonb(meta or {}), sha256_hex(text)),
    )


def save_transcript(item_id: str, revision: int, *, source: str, language: str | None,
                    coverage: float | None, timestamp_precision: str, asr_status: str,
                    asr_model: str | None, asr_chunks: int, asr_errors: list,
                    text_chars: int) -> None:
    fetch_one(
        """
        INSERT INTO bdf.transcripts (item_id, revision, source, language, coverage, timestamp_precision,
                                     asr_status, asr_model, asr_chunks, asr_errors, text_chars)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        ON CONFLICT (item_id, revision) DO UPDATE SET
          source=EXCLUDED.source, language=EXCLUDED.language, coverage=EXCLUDED.coverage,
          timestamp_precision=EXCLUDED.timestamp_precision, asr_status=EXCLUDED.asr_status,
          asr_model=EXCLUDED.asr_model, asr_chunks=EXCLUDED.asr_chunks,
          asr_errors=EXCLUDED.asr_errors, text_chars=EXCLUDED.text_chars, updated_at=now()
        RETURNING 1
        """,
        (item_id, revision, source, language, coverage, timestamp_precision, asr_status,
         asr_model, asr_chunks, jsonb(asr_errors), text_chars),
    )


def list_blocks(item_id: str, revision: int, kinds: Sequence[str] | None = None) -> list[dict]:
    sql = "SELECT * FROM bdf.blocks WHERE item_id=%s AND revision=%s"
    params: list[Any] = [item_id, revision]
    if kinds:
        sql += " AND kind = ANY(%s)"
        params.append(list(kinds))
    sql += " ORDER BY kind, ordinal"
    return fetch_all(sql, params)


def insert_chunk(item_id: str, revision: int, doc_type: str, ordinal: int, title: str, text: str,
                 *, search_text: str | None = None, tags: list[str] | None = None,
                 start_ms: int | None = None, end_ms: int | None = None,
                 primary_block_uid: str | None = None, block_uids: list[str] | None = None,
                 token_count: int = 0, lang: str | None = None) -> None:
    # Include the text hash: regenerating a card on the same revision produces different
    # text for the same (item, revision, doc_type, ordinal), and a bare positional uid
    # would then violate chunks_chunk_uid_key.
    uid = f"{item_id}:{revision}:{doc_type}:{ordinal}:{sha256_hex(text)[:16]}"
    fetch_one(
        """
        INSERT INTO bdf.chunks (chunk_uid, item_id, revision, doc_type, ordinal, title, text, search_text,
                                tags, start_ms, end_ms, primary_block_uid, block_uids, token_count, text_hash, lang)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        ON CONFLICT (item_id, revision, doc_type, ordinal, start_ms, text_hash) DO NOTHING
        RETURNING id
        """,
        (uid, item_id, revision, doc_type, ordinal, title, text[:4000], search_text or text,
         tags or [], start_ms, end_ms, primary_block_uid, block_uids or [], token_count,
         sha256_hex(text), lang),
    )


def save_card(item_id: str, revision: int, card: dict, *, model: str, prompt_version: str,
              input_hash: str, quality_status: str = "ok") -> dict:
    with conn() as c, c.cursor(row_factory=dict_row) as cur:
        cur.execute("SELECT COALESCE(max(version),0)+1 AS v FROM bdf.cards WHERE item_id=%s", (item_id,))
        version = cur.fetchone()["v"]
        cur.execute("UPDATE bdf.cards SET is_current=false WHERE item_id=%s AND is_current", (item_id,))
        cur.execute(
            """
            INSERT INTO bdf.cards (item_id, version, data_revision, status, title, summary, points, scenarios,
                                   steps, pitfalls, extensions, quotes, links, tags, extra, card, model,
                                   prompt_version, input_hash, quality_status, is_current)
            VALUES (%s,%s,%s,'published',%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,true)
            ON CONFLICT (item_id, input_hash, prompt_version, model)
            DO UPDATE SET is_current = true,
                          data_revision = EXCLUDED.data_revision,
                          quality_status = EXCLUDED.quality_status
            RETURNING *
            """,
            (
                item_id, version, revision,
                card.get("title", "")[:300], card.get("summary", "")[:1000],
                jsonb(card.get("points", [])), jsonb(card.get("scenarios", [])),
                jsonb(card.get("steps", [])), jsonb(card.get("pitfalls", [])),
                jsonb(card.get("extensions", [])), jsonb(card.get("quotes", [])),
                jsonb(card.get("links", [])), jsonb(card.get("tags", [])),
                jsonb(card.get("extra", {})), jsonb(card), model, prompt_version, input_hash,
                quality_status,
            ),
        )
        row = cur.fetchone()
        if row is None:
            cur.execute("SELECT * FROM bdf.cards WHERE item_id=%s AND is_current", (item_id,))
            row = cur.fetchone()
        c.commit()
        return row


def current_card(item_id: str) -> dict | None:
    return fetch_one("SELECT * FROM bdf.cards WHERE item_id=%s AND is_current", (item_id,))


# ---------------------------------------------------------------- revisions
def start_build_revision(item_id: str) -> int:
    """Bump building_revision and clear any previous partial build data for that revision."""
    with conn() as c, c.cursor(row_factory=dict_row) as cur:
        cur.execute("SELECT published_revision, building_revision FROM bdf.items WHERE id=%s FOR UPDATE", (item_id,))
        row = cur.fetchone()
        if not row:
            raise KeyError(item_id)
        rev = (row["building_revision"] or (row["published_revision"] + 1))
        cur.execute("UPDATE bdf.items SET building_revision=%s, state='processing' WHERE id=%s", (rev, item_id))
        # Keep platform subtitles and other evidence already written by collectors.
        cur.execute("DELETE FROM bdf.blocks WHERE item_id=%s AND revision=%s "
                    "AND kind NOT IN ('cc','ai_subtitle','description','comment')", (item_id, rev))
        cur.execute("DELETE FROM bdf.chunks WHERE item_id=%s AND revision=%s", (item_id, rev))
        c.commit()
        return rev


def publish_revision(item_id: str, revision: int, state: str = "ready") -> None:
    fetch_one(
        """
        UPDATE bdf.items
        SET published_revision=%s, building_revision=NULL, state=%s, updated_at=now()
        WHERE id=%s AND building_revision=%s
        RETURNING id
        """,
        (revision, state, item_id, revision),
    )


# ---------------------------------------------------------------- jobs
def create_job(*, dedupe_key: str, type_: str, queue: str, platform: str | None = None,
               item_id: str | None = None, stage: str = "", payload: dict | None = None,
               priority: int = 100, max_attempts: int = 3, due_at: datetime | None = None) -> dict | None:
    """Create a job unless an active one with the same dedupe key exists."""
    return fetch_one(
        """
        INSERT INTO bdf.jobs (dedupe_key, type, queue, platform, item_id, stage, payload, priority, max_attempts, due_at)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,COALESCE(%s, now()))
        ON CONFLICT (dedupe_key) WHERE status IN ('queued','running','retry_wait','blocked') DO NOTHING
        RETURNING *
        """,
        (dedupe_key, type_, queue, platform, item_id, stage, jsonb(payload or {}), priority, max_attempts,
         due_at),
    )


def claim_one(job_id: str, lease_s: int | None = None) -> dict | None:
    return fetch_one("SELECT * FROM bdf.claim_one(%s,%s)", (job_id, lease_s))


def claim_jobs(queue: str, limit: int = 10, lease_s: int | None = None, platform: str | None = None) -> list[dict]:
    return fetch_all("SELECT * FROM bdf.claim_jobs(%s,%s,%s,%s)", (queue, limit, lease_s, platform))


def finish_job(job_id: str) -> None:
    fetch_one("UPDATE bdf.jobs SET status='done', finished_at=now(), lease_until=NULL, updated_at=now() WHERE id=%s RETURNING id", (job_id,))


def fail_job(job_id: str, code: str, error: str | None = None, retry_in_s: int | None = None) -> str:
    row = fetch_one("SELECT bdf.fail_job(%s,%s,%s,%s) AS s", (job_id, code, error, retry_in_s))
    return (row or {}).get("s", "unknown")


def block_job(job_id: str, reason: str, code: str | None = None) -> None:
    fetch_one("SELECT bdf.block_job(%s,%s,%s)", (job_id, reason, code))


def retry_later(job_id: str, delay_s: int, code: str | None = None, error: str | None = None) -> None:
    fetch_one("SELECT bdf.retry_later(%s,%s,%s,%s)", (job_id, delay_s, code, error))


def renew_lease(job_id: str, lease_s: int | None = None) -> bool:
    row = fetch_one("SELECT bdf.renew_lease(%s,%s) AS ok", (job_id, lease_s))
    return bool((row or {}).get("ok"))


def queue_health(queue: str) -> dict:
    return fetch_one("SELECT * FROM bdf.queue_health(%s)", (queue,)) or {}


def list_jobs(status: str | None = None, limit: int = 100) -> list[dict]:
    sql = "SELECT * FROM bdf.jobs WHERE 1=1"
    params: list[Any] = []
    if status:
        sql += " AND status = %s"
        params.append(status)
    sql += " ORDER BY created_at DESC LIMIT %s"
    params.append(limit)
    return fetch_all(sql, params)


def retry_job(job_id: str) -> bool:
    row = fetch_one(
        """
        UPDATE bdf.jobs SET status='queued', attempt=0, due_at=now(), enqueued_at=NULL, error_code=NULL, last_error=NULL,
               blocked_reason=NULL, finished_at=NULL, updated_at=now()
        WHERE id=%s AND status IN ('failed','cancelled','blocked') RETURNING id
        """,
        (job_id,),
    )
    return bool(row)


# ---------------------------------------------------------------- settings
def get_setting(key: str) -> dict | None:
    row = fetch_one("SELECT value FROM bdf.settings WHERE key=%s", (key,))
    return row["value"] if row else None


def put_setting(key: str, value: dict) -> None:
    fetch_one(
        """
        INSERT INTO bdf.settings (key, value) VALUES (%s,%s)
        ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now() RETURNING key
        """,
        (key, jsonb(value)),
    )


# ---------------------------------------------------------------- tags
def list_tags(prefix: str = "", limit: int = 100) -> list[dict]:
    return fetch_all(
        """
        SELECT t.name, t.kind, count(it.item_id)::int AS count
        FROM bdf.tags t LEFT JOIN bdf.item_tags it ON it.tag_id=t.id
        WHERE (%s = '' OR t.name ILIKE %s)
        GROUP BY t.id ORDER BY count DESC, t.name LIMIT %s
        """,
        (prefix, f"%{prefix}%", limit),
    )


def sync_tags(item_id: str, tags: list[str], source: str = "llm") -> None:
    for name in tags:
        if not name:
            continue
        row = fetch_one(
            """
            INSERT INTO bdf.tags (name) VALUES (%s)
            ON CONFLICT (lower(name)) DO UPDATE SET name=bdf.tags.name RETURNING id
            """,
            (name[:64],),
        )
        if row:
            fetch_one(
                """
                INSERT INTO bdf.item_tags (item_id, tag_id, source) VALUES (%s,%s,%s)
                ON CONFLICT DO NOTHING RETURNING 1
                """,
                (item_id, row["id"], source),
            )


def rename_tag(old: str, new: str) -> int:
    """重命名标签（§9.5 PATCH /tags/{tag}）。

    目标名已存在时**等价于合并**——直接改名会撞 tags_name_uq(lower(name))，
    与其报 409 不如按用户意图并过去。返回受影响的条目数（纯改名返回 1）。
    """
    old = (old or "").strip()[:64]
    new = (new or "").strip()[:64]
    if not old or not new:
        return 0
    src = fetch_one("SELECT id FROM bdf.tags WHERE lower(name)=lower(%s)", (old,))
    if not src:
        return 0
    dst = fetch_one("SELECT id FROM bdf.tags WHERE lower(name)=lower(%s)", (new,))
    if dst and dst["id"] != src["id"]:
        return merge_tags([old], new)
    fetch_one("UPDATE bdf.tags SET name=%s WHERE id=%s RETURNING id", (new, src["id"]))
    return 1


def merge_tags(sources: Sequence[str], target: str) -> int:
    """把若干标签并进 target（§9.5 POST /tags/merge），返回迁移的 item_tags 行数。

    item_tags 主键是 (item_id, tag_id, source)，所以搬迁用 ON CONFLICT DO NOTHING，
    剩下的重复行随源标签 DELETE 级联清掉。整个过程一个事务。
    """
    target = (target or "").strip()[:64]
    if not target:
        return 0
    moved = 0
    with conn() as c, c.cursor() as cur:
        cur.execute(
            """
            INSERT INTO bdf.tags (name) VALUES (%s)
            ON CONFLICT (lower(name)) DO UPDATE SET name=bdf.tags.name
            RETURNING id
            """,
            (target,),
        )
        dst_id = cur.fetchone()["id"]
        for raw in sources or []:
            s = (raw or "").strip()[:64]
            if not s or s.lower() == target.lower():
                continue
            cur.execute("SELECT id FROM bdf.tags WHERE lower(name)=lower(%s)", (s,))
            row = cur.fetchone()
            if not row or row["id"] == dst_id:
                continue
            src_id = row["id"]
            cur.execute(
                """
                INSERT INTO bdf.item_tags (item_id, tag_id, source, confidence)
                SELECT item_id, %s, source, confidence FROM bdf.item_tags WHERE tag_id=%s
                ON CONFLICT (item_id, tag_id, source) DO NOTHING
                """,
                (dst_id, src_id),
            )
            moved += cur.rowcount or 0
            # 源标签删掉，残留的冲突行由 ON DELETE CASCADE 带走
            cur.execute("DELETE FROM bdf.tags WHERE id=%s", (src_id,))
    return moved


def delete_tag(name: str) -> int:
    """删除标签本身（条目关联随 CASCADE 消失）。返回删除前的关联条目数。"""
    row = fetch_one(
        """
        SELECT t.id, count(it.item_id)::int AS n
        FROM bdf.tags t LEFT JOIN bdf.item_tags it ON it.tag_id=t.id
        WHERE lower(t.name)=lower(%s) GROUP BY t.id
        """,
        ((name or "").strip()[:64],),
    )
    if not row:
        return 0
    fetch_one("DELETE FROM bdf.tags WHERE id=%s RETURNING id", (row["id"],))
    return int(row["n"])


# ---------------------------------------------------------------- reports
def save_report(kind: str, start, end, content_md: str, stats: dict, *, model: str | None,
                degraded: bool = False, scope_key: str = "") -> dict:
    """落一份报告。

    scope_key 是 scope 的稳定哈希（空串 = 全量）。0005 迁移把唯一约束扩成了
    (kind, period_start, period_end, scope_key)，所以同一天不同 scope 的 overview
    不再互相覆盖 —— 之前只有三元组，「查抖音」会拿到「查 B 站」的结果。
    """
    return fetch_one(
        """
        INSERT INTO bdf.reports (kind, period_start, period_end, content_md, stats, degraded, model, scope_key)
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
        ON CONFLICT (kind, period_start, period_end, scope_key) DO UPDATE SET
          content_md=EXCLUDED.content_md, stats=EXCLUDED.stats,
          degraded=EXCLUDED.degraded, model=EXCLUDED.model
        RETURNING *
        """,
        (kind, start, end, content_md, jsonb(stats), degraded, model, scope_key),
    )


def list_reports(kind: str | None = None, limit: int = 30) -> list[dict]:
    sql = "SELECT id, kind, period_start, period_end, stats, degraded, model, created_at FROM bdf.reports"
    params: list[Any] = []
    if kind:
        sql += " WHERE kind=%s"
        params.append(kind)
    sql += " ORDER BY period_start DESC, created_at DESC LIMIT %s"
    params.append(limit)
    return fetch_all(sql, params)


def get_report(report_id: str) -> dict | None:
    return fetch_one("SELECT * FROM bdf.reports WHERE id=%s", (report_id,))


# ---------------------------------------------------------------- collect cursors (M2.1)
def get_cursor(platform: str, collection_key: str, cursor_key: str = "default") -> dict | None:
    """读取断点游标。没有记录时返回 None，调用方按「从头开始」处理。"""
    return fetch_one(
        """
        SELECT platform, collection_key, cursor_key, cursor_value, has_more, last_item_key, updated_at
        FROM bdf.collect_cursors
        WHERE platform=%s AND collection_key=%s AND cursor_key=%s
        """,
        (platform, collection_key, cursor_key),
    )


def touch_cursor(platform: str, collection_key: str, cursor_key: str, value: str | None,
                 has_more: bool, last_item: str | None = None) -> None:
    """推进断点游标（§6.5 的 bdf.touch_cursor 包装）。"""
    fetch_one(
        "SELECT bdf.touch_cursor(%s,%s,%s,%s,%s,%s) AS ok",
        (platform, collection_key, cursor_key, value, has_more, last_item),
    )


def clear_cursor(platform: str, collection_key: str, cursor_key: str = "default") -> None:
    """全量重跑时清掉游标，避免增量语义把旧位置带进新一轮。"""
    fetch_one(
        "DELETE FROM bdf.collect_cursors WHERE platform=%s AND collection_key=%s AND cursor_key=%s RETURNING cursor_key",
        (platform, collection_key, cursor_key),
    )


# ---------------------------------------------------------------- daily quota (M2.2)
def consume_quota(platform: str, bucket: str, limit: int, amount: int = 1) -> bool:
    """原子消耗当日配额。返回 False 表示今天已用满，调用方必须停止出站请求。"""
    row = fetch_one("SELECT bdf.consume_daily_quota(%s,%s,%s,%s) AS ok", (platform, bucket, limit, amount))
    return bool((row or {}).get("ok"))


def quota_status(platform: str, bucket: str) -> dict:
    row = fetch_one(
        """
        SELECT used, limit_value, updated_at,
               (now() AT TIME ZONE 'Asia/Shanghai')::date AS day
        FROM bdf.daily_usage
        WHERE platform=%s AND bucket=%s AND day=(now() AT TIME ZONE 'Asia/Shanghai')::date
        """,
        (platform, bucket),
    )
    return row or {"used": 0, "limit_value": None, "updated_at": None, "day": None}


def quota_status_all() -> list[dict]:
    return fetch_all(
        """
        SELECT platform, bucket, used, limit_value, updated_at
        FROM bdf.daily_usage
        WHERE day=(now() AT TIME ZONE 'Asia/Shanghai')::date
        ORDER BY platform, bucket
        """
    )


# ---------------------------------------------------------------- risk events (M2.2)
def record_risk(platform: str, kind: str, severity: str, *, signal: str | None = None,
                detail: dict | None = None, job_id: str | None = None,
                incident_dir: str | None = None) -> dict | None:
    """落一条风控事件。severity 必须是 info/warn/critical（表上有 CHECK）。"""
    return fetch_one(
        """
        INSERT INTO bdf.risk_events (platform, kind, severity, signal, detail, job_id, incident_dir)
        VALUES (%s,%s,%s,%s,%s,%s,%s)
        RETURNING id, ts, platform, kind, severity, signal, detail, job_id, incident_dir, ack_at
        """,
        (platform, kind, severity, signal, jsonb(detail or {}), job_id, incident_dir),
    )


def list_risk_events(platform: str | None = None, *, open_only: bool = False,
                     limit: int = 50) -> list[dict]:
    sql = "SELECT * FROM bdf.risk_events WHERE 1=1"
    params: list[Any] = []
    if platform:
        sql += " AND platform=%s"
        params.append(platform)
    if open_only:
        sql += " AND ack_at IS NULL"
    sql += " ORDER BY ts DESC LIMIT %s"
    params.append(limit)
    return fetch_all(sql, params)


def ack_risk(risk_id: int, note: str | None = None) -> bool:
    """人工确认风控事件（§7.2.5：验证码/风控只暂停等人工，不自动重试）。"""
    row = fetch_one(
        "UPDATE bdf.risk_events SET ack_at=now(), ack_note=%s WHERE id=%s AND ack_at IS NULL RETURNING id",
        (note, risk_id),
    )
    return bool(row)


def has_open_risk(platform: str, kinds: Sequence[str] | None = None) -> bool:
    sql = "SELECT 1 AS hit FROM bdf.risk_events WHERE platform=%s AND ack_at IS NULL"
    params: list[Any] = [platform]
    if kinds:
        sql += " AND kind = ANY(%s)"
        params.append(list(kinds))
    sql += " LIMIT 1"
    return bool(fetch_one(sql, params))


# ---------------------------------------------------------------- account state (M2.2)
def get_account_state(platform: str) -> dict | None:
    return fetch_one("SELECT * FROM bdf.account_state WHERE platform=%s", (platform,))


def set_account_state(platform: str, state: str, *, reason_code: str | None = None,
                      reason_text: str | None = None, pause_until: datetime | None = None,
                      cookie_sha256: str | None = None, session_meta: dict | None = None) -> dict | None:
    """更新账号态。state 受表上 CHECK 约束：
    UNKNOWN/OK/DEGRADED/PAUSED_NEEDS_HUMAN/AUTH_EXPIRED/AUTH_MISSING/DISABLED。
    进入 PAUSED_NEEDS_HUMAN 时记 paused_at；回到 OK 时清掉暂停字段。"""
    return fetch_one(
        """
        INSERT INTO bdf.account_state
          (platform, state, reason_code, reason_text, pause_until, cookie_sha256, session_meta,
           last_check_at, paused_at, last_ok_at, updated_at)
        VALUES (%s,%s,%s,%s,%s,%s,%s, now(),
                CASE WHEN %s='PAUSED_NEEDS_HUMAN' THEN now() ELSE NULL END,
                CASE WHEN %s='OK' THEN now() ELSE NULL END,
                now())
        ON CONFLICT (platform) DO UPDATE SET
          state=EXCLUDED.state,
          reason_code=EXCLUDED.reason_code,
          reason_text=EXCLUDED.reason_text,
          pause_until=EXCLUDED.pause_until,
          cookie_sha256=COALESCE(EXCLUDED.cookie_sha256, bdf.account_state.cookie_sha256),
          session_meta=COALESCE(EXCLUDED.session_meta, bdf.account_state.session_meta),
          last_check_at=now(),
          paused_at=CASE WHEN EXCLUDED.state='PAUSED_NEEDS_HUMAN' THEN now()
                         ELSE NULL END,
          last_ok_at=CASE WHEN EXCLUDED.state='OK' THEN now()
                          ELSE bdf.account_state.last_ok_at END,
          updated_at=now()
        RETURNING *
        """,
        (platform, state, reason_code, reason_text, pause_until, cookie_sha256,
         jsonb(session_meta or {}), state, state),
    )


def list_account_states() -> list[dict]:
    return fetch_all("SELECT * FROM bdf.account_state ORDER BY platform")


# ---------------------------------------------------------------- resume (M2.6)
def resume_job(job_id: str) -> bool:
    """恢复被 block 的任务。

    与 retry_job 的区别：block_job 已经把 attempt 退回过（§10.1「blocked 不消耗重试预算」），
    所以 resume **不重置 attempt**，只把状态放回 queued 并清掉阻塞原因。
    只接受 blocked；其余状态返回 False，由调用方决定要不要走 retry。
    """
    row = fetch_one(
        """
        UPDATE bdf.jobs
           SET status='queued', due_at=now(), error_code=NULL, last_error=NULL,
               blocked_reason=NULL, enqueued_at=NULL, lease_until=NULL, updated_at=now()
         WHERE id=%s AND status='blocked'
        RETURNING id
        """,
        (job_id,),
    )
    return bool(row)


def resume_blocked_jobs(platform: str | None = None, queue: str | None = None) -> int:
    """批量恢复（例如人工过完验证码之后）。返回恢复条数。"""
    sql = """
        UPDATE bdf.jobs
           SET status='queued', due_at=now(), error_code=NULL, last_error=NULL,
               blocked_reason=NULL, enqueued_at=NULL, lease_until=NULL, updated_at=now()
         WHERE status='blocked'
    """
    params: list[Any] = []
    if platform:
        sql += " AND platform=%s"
        params.append(platform)
    if queue:
        sql += " AND queue=%s"
        params.append(queue)
    sql += " RETURNING id"
    return len(fetch_all(sql, params))
