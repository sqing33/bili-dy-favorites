"""Share one sync path between the web UI and scheduler. PG owns job state."""
from __future__ import annotations

from uuid import UUID

from . import queue
from .db import conn, fetch_all, jsonb


def start_sync(platform: str, folder_ids: list[str] | None = None,
               mode: str = 'incremental', *, scheduled: bool = False) -> dict:
    if platform not in ('bilibili', 'douyin') or mode not in ('incremental', 'full'):
        raise ValueError('invalid platform or mode')
    folders = sorted(set(str(f) for f in (folder_ids or []) if str(f).strip()))
    if folder_ids is not None and not folders:
        raise ValueError('empty folder selection')
    jobs = []
    # Reserve the entire run atomically. Do not interleave discoveries for the same
    # account: cursor checkpoints and missing-member counters belong to one scan.
    with conn() as c, c.cursor() as cur:
        cur.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", ('sync:' + platform,))
        cur.execute("""SELECT payload->>'run_id' AS run_id FROM bdf.jobs
            WHERE platform=%s AND payload ? 'run_id' AND status IN ('queued','running','retry_wait','blocked')
            AND type IN ('ingest.item','understand.item','card.build') LIMIT 1""", (platform,))
        active = cur.fetchone()
        if active:
            return {'run_id': active['run_id'], 'jobs_created': 0, 'skipped': '已有批次正在处理或等待恢复'}
        cur.execute("""INSERT INTO bdf.platform_runs(platform,mode,stats) VALUES (%s,%s,%s) RETURNING id""",
                    (platform, mode, jsonb({'scheduled': scheduled, 'folders': folders})))
        run_id = str(cur.fetchone()['id'])
        for fid in folders or [None]:
            cur.execute("""INSERT INTO bdf.jobs(dedupe_key,type,queue,platform,stage,payload)
                VALUES (%s,'ingest.item','collect',%s,'discover',%s) RETURNING *""",
                        (f'ingest:{platform}:{fid or "__all__"}:{run_id}', platform,
                         jsonb({'run_id': run_id, 'folder_id': fid, 'mode': mode})))
            jobs.append(cur.fetchone())
    for job in jobs:
        queue.enqueue_job(job)
    return {'run_id': run_id, 'jobs_created': len(jobs), 'job_id': str(jobs[0]['id'])}


def tracked(run_id) -> bool:
    # Standalone collectors and older command-line jobs may have no platform_run.
    try:
        UUID(str(run_id))
        return True
    except ValueError:
        return False


def register_sources(run_id, collection_id, keys, *, refresh=False, unavailable=()):
    """Remember every membership, even if another folder owns the fetch job.

    Return unprocessed keys. Reuse published data across folders, not just inside
    one folder. Replaying an interrupted discovery must still schedule missing work.
    """
    keys = list(dict.fromkeys(keys))
    if not keys or not tracked(run_id):
        return keys
    with conn() as c, c.cursor() as cur:
        cur.execute("""INSERT INTO bdf.run_sources(run_id,source_key,collection_id,disposition)
            SELECT r.id,k,%s, CASE WHEN k=ANY(%s::text[]) THEN 'unavailable'
              WHEN NOT %s AND EXISTS(SELECT 1 FROM bdf.items i WHERE i.platform=r.platform
                AND i.platform_item_id=k GROUP BY i.platform_item_id
                HAVING bool_and(i.published_revision>0 OR i.unavailable_reason IS NOT NULL))
                THEN 'reused' ELSE 'new' END
            FROM bdf.platform_runs r CROSS JOIN unnest(%s::text[]) k WHERE r.id=%s
            ON CONFLICT DO NOTHING""", (collection_id, list(unavailable), refresh, keys, run_id))
        cur.execute("""INSERT INTO bdf.collection_items(collection_id,item_id,active)
            SELECT s.collection_id,i.id,true FROM bdf.run_sources s JOIN bdf.platform_runs r ON r.id=s.run_id
            JOIN bdf.items i ON i.platform=r.platform AND i.platform_item_id=s.source_key
            WHERE s.run_id=%s AND s.collection_id=%s AND s.source_key=ANY(%s::text[])
            ON CONFLICT(collection_id,item_id) DO UPDATE SET active=true,miss_count=0,last_seen_at=now()""",
                    (run_id, collection_id, keys))
        # A previous run may have published evidence but failed while indexing it.
        # Keep its recoverable job visible without refetching a whole multi-part work.
        cur.execute("""INSERT INTO bdf.run_steps(run_id,item_id,stage,job_id)
            SELECT s.run_id,i.id,'card',prior.id FROM bdf.run_sources s
            JOIN bdf.platform_runs r ON r.id=s.run_id
            JOIN bdf.items i ON i.platform=r.platform AND i.platform_item_id=s.source_key
            JOIN LATERAL (SELECT j.id,j.status FROM bdf.jobs j WHERE j.item_id=i.id
                 AND j.type='card.build' AND j.payload->>'revision'=i.published_revision::text
                 ORDER BY j.created_at DESC LIMIT 1) prior ON true
            WHERE s.run_id=%s AND s.collection_id=%s AND s.source_key=ANY(%s::text[])
              AND s.disposition='reused' AND prior.status IN ('failed','cancelled','blocked')
              AND i.unavailable_reason IS NULL
            ON CONFLICT DO NOTHING""", (run_id, collection_id, keys))
        cur.execute("""SELECT source_key FROM bdf.run_sources s WHERE s.run_id=%s AND s.collection_id=%s
            AND source_key=ANY(%s::text[]) AND disposition='new' AND NOT EXISTS (
              SELECT 1 FROM bdf.jobs j WHERE j.stage='collect_item' AND j.payload->>'run_id'=%s
              AND j.payload->>'item_key'=s.source_key)""", (run_id, collection_id, keys, str(run_id)))
        pending = {row['source_key'] for row in cur.fetchall()}
        return [k for k in keys if k in pending]


def attach_job(run_id, item_id, stage, job, dedupe_key):
    if not tracked(run_id):
        return
    with conn() as c, c.cursor() as cur:
        if stage in ('media', 'unavailable'):
            cur.execute("""INSERT INTO bdf.collection_items(collection_id,item_id,active)
                SELECT s.collection_id,i.id,true FROM bdf.items i JOIN bdf.run_sources s
                ON s.source_key=i.platform_item_id WHERE i.id=%s AND s.run_id=%s
                ON CONFLICT(collection_id,item_id) DO UPDATE SET active=true,miss_count=0,last_seen_at=now()""",
                        (item_id, run_id))
        if stage == 'unavailable':
            return
        cur.execute("""INSERT INTO bdf.run_steps(run_id,item_id,stage,job_id)
            SELECT r.id,j.item_id,%s,j.id FROM bdf.platform_runs r CROSS JOIN bdf.jobs j
            WHERE r.id=%s AND j.item_id=%s AND j.dedupe_key=%s AND (%s::uuid IS NULL OR j.id=%s)
            ORDER BY j.created_at DESC LIMIT 1
            ON CONFLICT (run_id,item_id,stage) DO UPDATE SET job_id=EXCLUDED.job_id""",
                    (stage, run_id, item_id, dedupe_key, (job or {}).get('id'), (job or {}).get('id')))


def retry_partial(run_id: str, item_id: str) -> dict | None:
    # Lock the item, not the entire batch. Never schedule a second build while a
    # worker is publishing this revision. A failed job has its own resume route.
    with conn() as c, c.cursor() as cur:
        cur.execute("""SELECT i.* FROM bdf.items i JOIN bdf.platform_runs r ON r.platform=i.platform
             WHERE r.id=%s AND i.id=%s AND i.unavailable_reason IS NULL AND i.duplicate_of IS NULL
             AND (i.state='partial' OR (i.state='ready' AND NOT EXISTS (
                 SELECT 1 FROM bdf.chunks ch WHERE ch.item_id=i.id AND ch.revision=i.published_revision)))
             AND EXISTS (SELECT 1 FROM bdf.run_sources s WHERE s.run_id=r.id
                 AND s.source_key=i.platform_item_id AND s.disposition <> 'unavailable')
             FOR UPDATE OF i""", (run_id, item_id))
        item = cur.fetchone()
        if not item:
            return None
        cur.execute("""SELECT 1 FROM bdf.jobs WHERE item_id=%s AND status IN
                       ('running','queued','retry_wait','blocked') LIMIT 1""", (item_id,))
        if cur.fetchone():
            return None
        rebuild = item['state'] == 'ready'
        stage, job_type, queue_name = ('card', 'card.build', 'index') if rebuild else (
            'media', 'understand.item', 'media')
        payload = {'item_id': item_id, 'run_id': run_id, 'retry_partial': True}
        if rebuild:
            payload['revision'] = item['published_revision']
            key = f"card:{item_id}:{item['published_revision']}"
        else:
            key = f"understand:{item_id}:{item['published_revision'] + 1}"
        cur.execute("""INSERT INTO bdf.jobs(dedupe_key,type,queue,platform,item_id,stage,payload)
            VALUES (%s,%s,%s,%s,%s,%s,%s)
            ON CONFLICT DO NOTHING RETURNING *""",
            (key, job_type, queue_name, item['platform'], item_id, stage, jsonb(payload)))
        job = cur.fetchone()
        if not job:
            return None
        cur.execute("""INSERT INTO bdf.run_steps(run_id,item_id,stage,job_id) VALUES (%s,%s,%s,%s)
            ON CONFLICT(run_id,item_id,stage) DO UPDATE SET job_id=EXCLUDED.job_id""",
                    (run_id, item_id, stage, job['id']))
    queue.enqueue_job(job)
    return {'job_id': str(job['id'])}


# Single definition for the live detail page and the lightweight polling query.
_RESULT_SQL = """
        WITH sources AS (
          SELECT s.run_id, s.source_key, bool_or(disposition='unavailable') AS gone,
                 bool_and(disposition='reused') AS reused
          FROM bdf.run_sources s WHERE run_id=ANY(%s::uuid[]) GROUP BY s.run_id,s.source_key
        )
        SELECT s.*, i.part_index, i.id AS item_id, i.title, i.state, i.unavailable_reason, i.item_uid, i.content_type,
               m.status AS media_status, k.status AS card_status, a.status AS ingest_status,
               errors.reason, errors.retry_id, errors.blocked,
               ps.stage_runs, i.published_revision,
               (i.state IN ('partial','ready') AND i.duplicate_of IS NULL AND EXISTS(
                 SELECT 1 FROM bdf.chunks ch WHERE ch.item_id=i.id AND ch.revision=i.published_revision)) AS indexed
        FROM sources s JOIN bdf.platform_runs r ON r.id=s.run_id
        LEFT JOIN bdf.items i ON i.platform=r.platform AND i.platform_item_id=s.source_key
        LEFT JOIN bdf.item_platform_state ps ON ps.item_id=i.id
        LEFT JOIN bdf.jobs a ON a.stage='collect_item' AND a.payload->>'run_id'=r.id::text
            AND a.payload->>'item_key'=s.source_key
        LEFT JOIN bdf.run_steps ms ON ms.run_id=r.id AND ms.item_id=i.id AND ms.stage='media'
        LEFT JOIN bdf.jobs m ON m.id=ms.job_id
        LEFT JOIN bdf.run_steps ks ON ks.run_id=r.id AND ks.item_id=i.id AND ks.stage='card'
        LEFT JOIN bdf.jobs k ON k.id=ks.job_id
        LEFT JOIN LATERAL (SELECT id AS retry_id, coalesce(error_code,blocked_reason,status) AS reason,
             status='blocked' AS blocked FROM bdf.jobs WHERE id IN (a.id,m.id,k.id)
             AND status IN ('failed','blocked','cancelled') ORDER BY created_at DESC LIMIT 1) errors ON true
"""
_CLASSIFIED = """
    SELECT *, CASE
        WHEN gone OR unavailable_reason IS NOT NULL OR reason='UNAVAILABLE' THEN 'unavailable'
        WHEN retry_id IS NOT NULL THEN 'failed_items'
        WHEN ARRAY[ingest_status,media_status,card_status] && ARRAY['queued','running','retry_wait']
          OR (item_id IS NULL AND ingest_status IS NULL) THEN 'processing'
        WHEN state='ready' AND indexed THEN 'searchable'
        ELSE 'partial' END AS result
    FROM (""" + _RESULT_SQL + """) detail
"""


def _empty_summary():
    return dict(discovered=0, stored=0, processing=0, searchable=0, partial=0,
                failed_items=0, unavailable=0, reused=0)


def summaries(run_ids):
    """One aggregate query across recent runs, without transferring item metadata."""
    out = {rid: _empty_summary() for rid in run_ids}
    ids = [rid for rid in out if tracked(rid)]
    if ids:
        rows = fetch_all("""SELECT run_id, count(DISTINCT source_key) AS discovered,
            count(item_id) AS stored, count(*) FILTER (WHERE reused AND retry_id IS NULL) AS reused,
            count(*) FILTER (WHERE result='processing') AS processing,
            count(*) FILTER (WHERE result='searchable') AS searchable,
            count(*) FILTER (WHERE result='partial') AS partial,
            count(*) FILTER (WHERE result='failed_items') AS failed_items,
            count(*) FILTER (WHERE result='unavailable') AS unavailable
            FROM (""" + _CLASSIFIED + ") results GROUP BY run_id", (ids,))
        for row in rows:
            rid = str(row.pop('run_id'))
            out[rid] = row
    return out


def outcomes(run_id: str) -> dict:
    rows = fetch_all(_CLASSIFIED + ' ORDER BY source_key,part_index', ([run_id],))
    counts = _empty_summary()
    counts['discovered'] = len({r['source_key'] for r in rows})
    for row in rows:
        counts['stored'] += int(bool(row['item_id']))
        counts['reused'] += int(row['reused'] and not row['retry_id'])
        stage_runs = row.pop('stage_runs') or []
        state = row['result']
        counts[state] += 1
        if state == 'unavailable':
            row.update(reason=row['unavailable_reason'] or '来源已失效或不支持', retry_id=None)
        elif state == 'partial':
            row['reason'] = next((s['error_code'] for s in stage_runs if s.get('error_code')
                and s.get('stage') in ('media','asr','ocr','detail')), '缺少可分析的素材或索引')
            from .pipeline.authorized_media import HINTS
            row['hint'] = HINTS.get(row['reason'])
            if row['state'] == 'ready' and not row['indexed']:
                row['reason'] = '缺少检索索引，可直接重建卡片'
                row['hint'] = None
            elif row['item_uid']:
                suffix = 'images/' if row['content_type'] == 'image_post' else 'source.mp4'
                row['local_path'] = 'DATA_DIR/media/' + row['item_uid'].split(':')[0] + '/' + row['item_uid'].replace(':','_') + '/' + suffix
    issues = fetch_all("""SELECT id,status,coalesce(error_code,blocked_reason,status) AS reason
        FROM bdf.jobs WHERE payload->>'run_id'=%s AND stage='discover'
        AND status IN ('failed','blocked','cancelled')""", (run_id,))
    return {'summary': counts, 'items': rows, 'issues': issues}
