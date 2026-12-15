"""understand.item worker: probe -> subtitle -> ASR -> frames -> OCR -> vision -> write blocks.

Two correctness rules drive this file:

* **ASR offsets come from ffprobe, never from `index * 480000`** (§8.3). The chunk loop
  advances `offset` by the measured chunk duration on *every* path — success, empty
  text and exception alike. The version this replaces only advanced on success, so a
  single failed chunk shifted every later chunk earlier by its duration.
* **Full-resolution OCR is capped** (§8.5): 12 frames normally, 40 for screen recordings.
  Everything past the cap only gets the cheap 640 px change-detection gate.
"""
from __future__ import annotations

import json
import logging
import os
import random
import re
import shutil
import tempfile
import time
from pathlib import Path

from ..config import get_settings
from ..db import fetch_one
from ..gateway.client import Gateway, GatewayError, RetryableGatewayError, parse_json_object
from ..models import sha256_hex
from ..prompts import vision_prompt
from ..store import assets, repo
from . import authorized_media, media

log = logging.getLogger("bdf.pipeline.understand")
_s = get_settings()

#: §8.3: back off 3 times on network/429/5xx; 401/403/404 are terminal.
ASR_CHUNK_ATTEMPTS = 3
#: §8.3: three consecutive empty/identical chunks means the model is hallucinating.
ASR_EMPTY_STREAK_LIMIT = 3
#: §8.6: a frame with plenty of confident text is never worth a vision call.
VISION_RICH_CHARS = 80
VISION_RICH_SCORE = 0.8
VISION_POOR_CHARS = 40
VISION_POOR_SCORE = 0.6


def _env_bool(name: str, default: bool) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def _env_int(name: str, default: int) -> int:
    try:
        return int(str(os.environ.get(name, default)).strip())
    except (TypeError, ValueError):
        return default


def _douyin_revision(item_id: str, row: dict) -> int:
    revision = repo.start_build_revision(item_id)
    collected = repo.list_blocks(item_id, revision, ["description", "comment"])
    if not collected and row["published_revision"]:
        # Manual retry with a local file has no preceding collector job.
        for block in repo.list_blocks(item_id, row["published_revision"], ["comment"]):
            repo.insert_block(item_id, revision, "comment", block["ordinal"], block["text"],
                              producer=block["producer"], lang=block.get("lang"), meta=block.get("meta"))
    if row.get("description") and not any(b["kind"] == "description" for b in collected):
        repo.insert_block(item_id, revision, "description", 0, row["description"][:8000],
                          producer="platform", lang="zh")
    return revision


def _queue_card(item_id: str, platform: str, revision: int, payload: dict) -> None:
    from .. import queue as q
    from ..sync_runs import attach_job

    key = f"card:{item_id}:{revision}"
    card_payload = {"item_id": item_id, "revision": revision}
    if payload.get("run_id"):
        card_payload["run_id"] = payload["run_id"]
    card_job = repo.create_job(
        dedupe_key=key, type_="card.build", queue="index", platform=platform,
        item_id=item_id, stage="card", payload=card_payload, max_attempts=2,
    )
    attach_job(payload.get("run_id"), item_id, "card", card_job, key)
    if card_job:
        q.enqueue_job(card_job)


def run(item_id: str, payload: dict | None = None) -> None:
    payload = payload or {}
    row = fetch_one("SELECT * FROM bdf.items WHERE id=%s", (item_id,))
    if not row:
        raise KeyError(item_id)
    platform = row["platform"]
    item_uid = row["item_uid"]
    storage = item_uid.replace(":", "_")
    douyin = platform == "douyin"
    if douyin and not re.fullmatch(r"[A-Za-z0-9_-]+", storage):
        raise ValueError("invalid_storage_key")
    repo.ensure_stage_state(item_id, platform)

    media_dir = _s.data_dir / "media" / platform / storage
    raw_dir = _s.data_dir / "raw" / platform / storage
    intake = None
    source: Path | None = None
    frames: list[media.Frame] = []
    understood = False
    try:
        # --- stage 0: probe ---
        if douyin:
            if media_dir.resolve() != _s.data_dir.resolve() / "media" / platform / storage:
                raise ValueError("invalid_storage_path")
            intake = authorized_media.acquire(media_dir, row, payload)
            source, probe = intake.source, intake.probe
            ok = bool(source or intake.images)
            issue = intake.error
            repo.set_stage(item_id, "media", "ok" if ok else "unavailable", error_code=issue,
                           error_detail={"msg": authorized_media.HINTS[issue]} if issue else {},
                           metrics={"images": len(intake.images), "has_video": probe.has_video,
                                    "has_audio": probe.has_audio, "duration_ms": probe.duration_ms})
            if not ok and row.get("published_revision"):
                # A retry with missing/expired media must never replace published evidence.
                return
            revision = _douyin_revision(item_id, row)
            if source:
                assets.register_asset(item_id, "video", source, revision=revision, width=probe.width,
                                      height=probe.height, duration_ms=probe.duration_ms,
                                      ephemeral=intake.public and not _keep_video())
            if intake.images:
                first = intake.images[0]
                probe = media.Probe(ok=True, width=first.width, height=first.height)
            elif not source:
                probe = media.Probe(error=issue)
        else:
            source = _find_source(media_dir)
            if payload.get('retry_partial') and row['published_revision'] and not source:
                repo.set_stage(item_id, 'media', 'unavailable', error_code='no_media')
                return
            revision = repo.start_build_revision(item_id)
            if payload.get('retry_partial') and row['published_revision']:
                # A single-item retry skips collection. Carry platform segments forward.
                for b in repo.list_blocks(item_id, row['published_revision'], ['cc', 'ai_subtitle']):
                    repo.insert_block(item_id, revision, b['kind'], b['ordinal'], b['text'],
                                      start_ms=b['start_ms'], end_ms=b['end_ms'], producer=b['producer'],
                                      lang=b['lang'], meta=b['meta'], asset_id=b['asset_id'])
            probe = media.probe(source) if source else media.Probe(error="no_media")
        _write_json(media_dir / "probe.json", {"ok": probe.ok, "duration_ms": probe.duration_ms,
                                               "width": probe.width, "height": probe.height,
                                               "has_video": probe.has_video,
                                               "has_audio": probe.has_audio, "mean_volume_db": probe.mean_volume_db,
                                               "error": probe.error})
        if not douyin:
            repo.set_stage(item_id, "detail" if probe.ok else "media", "ok" if probe.ok else "skipped",
                           error_code=None if probe.ok else probe.error,
                           metrics={"duration_ms": probe.duration_ms, "has_audio": probe.has_audio,
                                    "has_video": probe.has_video})
        extra = dict(row.get("extra") or {})
        if douyin:
            extra = {k: extra[k] for k in ("meta", "screen_recording") if k in extra}
        no_speech = (probe.mean_volume_db or 0) < -40
        if probe.ok:
            extra["meta"] = {**(extra.get("meta") or {}),
                             "duration_ms": probe.duration_ms,
                             "width": probe.width, "height": probe.height,
                             "no_speech": no_speech}
            # §8.8.1 signal (1): screen-ish aspect at >=720p. Signals (2)/(3) need OCR and
            # are evaluated after the first pass, which may flip this to true.
            if "screen_recording" not in extra:
                extra["screen_recording"] = _resolution_vote(probe)
        _update_extra(item_id, extra)

        # --- stage 1/2: subtitle then ASR ---
        speech_ok = True
        if douyin:
            # Always derive fresh audio. A retry may have a different local source.
            with tempfile.TemporaryDirectory(dir=media_dir) as work:
                speech_ok = _transcribe(item_id, row, revision, Path(work), raw_dir, probe, extra,
                                        source=source if probe.has_audio else None)
        else:
            speech_ok = _transcribe(item_id, row, revision, media_dir, raw_dir, probe, extra)

        # --- stage 3/4: frames + OCR ---
        ocr_blocks = 0
        ocr_result: media.OcrResult | None = None
        if intake and intake.images:
            frames = intake.images
            ocr_blocks, ocr_result = _image_ocr(item_id, revision, media_dir, frames)
        elif probe.ok and probe.has_video and source:
            ocr_blocks, frames, ocr_result = _frames_and_ocr(item_id, revision, media_dir, source,
                                                             probe, extra)
        else:
            repo.set_stage(item_id, "ocr", "skipped",
                           error_code="no_video" if probe.ok else (probe.error or "no_media"))

        # --- stage 5: vision (OCR gated, budgeted) ---
        _vision(item_id, row, revision, media_dir, extra, frames, ocr_result)

        # --- stage 7: transcripts + publish ---
        blocks = repo.list_blocks(item_id, revision)
        complete = bool(ocr_blocks or _has_speech(blocks)) and speech_ok
        if intake:
            complete = (complete and not intake.error and speech_ok and ocr_result is not None
                        and ocr_result.available and not ocr_result.partial and not ocr_result.skipped)
        if not blocks:
            repo.set_stage(item_id, "card", "skipped" if douyin else "pending",
                           error_code="no_evidence" if douyin else None)
        repo.publish_revision(item_id, revision, "ready" if complete else "partial")
        if blocks:
            _queue_card(item_id, platform, revision, payload)
        understood = complete
    except Exception as e:
        if douyin:
            log.error("understand failed item=%s", item_id)
            repo.set_stage(item_id, "media", "failed", error_code="UNDERSTAND_FAILED",
                           error_detail={"msg": "媒体处理失败，请检查素材后重试。"})
            raise RuntimeError("UNDERSTAND_FAILED") from None
        log.exception("understand failed item=%s", item_id)
        repo.set_stage(item_id, "detail", "failed", error_code="UNDERSTAND_FAILED", error_detail={"msg": str(e)[:300]})
        if row.get("published_revision"):
            repo.set_stage(item_id, "card", "pending")
        raise
    finally:
        # §7.1.5 BILI_KEEP_VIDEO=0：理解**签收之后**才删源视频。
        #
        # 原来这里无条件删，失败路径也删 —— 于是任何一次中途异常都会把源视频带走，
        # 队列的重试再跑一遍只会看到 no_media，只能重新采集（重新下载）。重试语义
        # 就这么废了。实测踩过：一次 register_asset 报错把视频删了，重试永远 partial。
        #
        # 失败时保留源视频，代价是磁盘上多留一个文件；M2.5 的 TTL 清理会按
        # WORK_RETENTION_DAYS 收走，不至于无限增长。
        # source.mp4 is user supplied on either platform. Only collector-owned files expire.
        downloaded = intake.public if intake else (platform == "bilibili" and source == media_dir / "video.mp4")
        if source and understood and downloaded and not _keep_video():
            try:
                source.unlink(missing_ok=True)
            except OSError:
                pass


def _resolution_vote(probe: media.Probe) -> bool:
    """§8.8.1 signal (1): 16:9 / 16:10 at >= 1280x720."""
    w, h = probe.width or 0, probe.height or 0
    if not w or not h:
        return False
    if w < 1280 or h < 720:
        return False
    ratio = w / float(h)
    return abs(ratio - 16 / 9) < 0.06 or abs(ratio - 16 / 10) < 0.06


def _screen_recording_vote(extra: dict, ocr: media.OcrResult | None) -> tuple[bool, dict]:
    """§8.8.1 signals (2) and (3) from the first 12 OCR frames, plus the no-speech shortcut."""
    metrics: dict = {}
    if ocr is None or not ocr.rows:
        return bool(extra.get("screen_recording")), metrics
    head = [r for r in ocr.rows if r.get("mode") in ("full", "gate")][:12]
    if not head:
        return bool(extra.get("screen_recording")), metrics
    line_counts = sorted(len(r.get("lines") or []) for r in head)
    char_counts = sorted(int(r.get("chars") or 0) for r in head)
    median_lines = line_counts[len(line_counts) // 2]
    median_chars = char_counts[len(char_counts) // 2]
    ui_words = ("设置", "保存", "确定", "取消", "菜单", "文件", "编辑", "视图", "工具栏",
                "输入框", "按钮", "账号", "登录")
    blob = "".join(r.get("text") or "" for r in head)
    ui_hits = sum(1 for w in ui_words if w in blob)
    no_speech = bool((extra.get("meta") or {}).get("no_speech"))
    metrics = {"median_lines": median_lines, "median_chars": median_chars,
               "ui_hits": ui_hits, "no_speech": no_speech}
    votes = [
        _resolution_vote_from_extra(extra),
        median_lines >= 6,
        ui_hits >= 3,
    ]
    decided = sum(1 for v in votes if v) >= 2
    if no_speech and median_chars >= 30:
        decided = True
    if not decided and median_lines >= 10:
        decided = True   # §8.8.1: late flip is allowed, it only moves the OCR frame cap
    return decided, metrics


def _resolution_vote_from_extra(extra: dict) -> bool:
    meta = extra.get("meta") or {}
    w, h = meta.get("width") or 0, meta.get("height") or 0
    if not w or not h:
        return False
    if w < 1280 or h < 720:
        return False
    ratio = w / float(h)
    return abs(ratio - 16 / 9) < 0.06 or abs(ratio - 16 / 10) < 0.06


def _keep_video() -> bool:
    for name in ("KEEP_VIDEO", "BILI_KEEP_VIDEO"):
        if os.environ.get(name, "0").strip().lower() in {"1", "true", "yes", "on"}:
            return True
    return False


def _find_source(media_dir: Path) -> Path | None:
    for name in ("source.mp4", "video.mp4", "video.m4s", "audio.m4a", "audio.mp3"):
        p = media_dir / name
        if p.exists():
            return p
    return None


def _audio_source(media_dir: Path) -> Path | None:
    """ASR 的输入文件。

    B 站 DASH 把音视频分成两条流：video.mp4 里**根本没有音轨**，音频在 audio.m4a。
    原来这里用 _find_source()（优先返回 video.mp4）再配合 probe.has_audio 判断，
    于是每一条 B 站视频的 ASR 都被标成 no_audio 跳过 —— 实测两条真实视频的
    stage_runs 全是 `asr skipped no_audio`，一条字幕都拿不到。

    音频文件优先；只有在没有独立音频时才退回视频文件（单文件封装的老路径）。
    """
    for name in ("source.mp4", "audio.m4a", "audio.mp3", "audio.norm.mp3", "video.mp4"):
        p = media_dir / name
        if p.exists() and p.stat().st_size > 0:
            return p
    return None


def _has_speech(blocks: list[dict]) -> bool:
    return any(b["kind"] in ("asr", "cc", "ai_subtitle") for b in blocks)


def _update_extra(item_id: str, extra: dict) -> None:
    fetch_one("UPDATE bdf.items SET extra=extra || %s::jsonb, updated_at=now() WHERE id=%s RETURNING id",
              (json.dumps(extra, ensure_ascii=False), item_id))


def _write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


# ---------------------------------------------------------------- frames + OCR
def _image_ocr(item_id: str, revision: int, media_dir: Path,
               frames: list[media.Frame]) -> tuple[int, media.OcrResult]:
    # Album pages have positions, not timestamps. Do not merge similar adjacent pages.
    for fr in frames:
        assets.register_asset(item_id, "image", fr.path, revision=revision, width=fr.width,
                              height=fr.height, meta={"index": fr.index})
    output = media_dir / "ocr.jsonl"
    ocr = media.ocr_frames(frames, out_path=output)
    count = 0
    for page in ocr.rows:
        text = (page.get("text") or "").strip()
        if text:
            index = page["frame_id"]
            repo.insert_block(item_id, revision, "ocr", index - 1, text,
                              image_index=index, producer="rapidocr")
            count += 1
    code = None
    if not ocr.available:
        code = "ocr_unavailable"
    elif ocr.partial or ocr.skipped:
        code = "ocr_budget_exhausted"
    elif not count:
        code = "ocr_no_text"
    repo.set_stage(item_id, "ocr", "ok" if count else "skipped", error_code=code,
                   metrics={"images": len(frames), "with_text": count, "skipped": ocr.skipped})
    if output.exists():
        assets.register_asset(item_id, "document", output, revision=revision, meta={"role_hint": "ocr_jsonl"})
    return count, ocr


def _frames_and_ocr(item_id: str, revision: int, media_dir: Path, source: Path,
                    probe: media.Probe, extra: dict) -> tuple[int, list[media.Frame], media.OcrResult | None]:
    """Sample frames, register them as assets, OCR under the §8.5 budget, write blocks."""
    screen = bool(extra.get("screen_recording"))
    # §8.4 final-keep table: <=50 normal, <=40 for screen recordings (the candidate pool
    # is larger; sample_frames caps the *kept* set, the two passes never add up to 2x).
    max_frames = 40 if screen else 50
    frames = media.sample_frames(
        source, media_dir / "frames",
        max_frames=max_frames,
        duration_ms=probe.duration_ms,
        screen_recording=screen,
        manifest_path=media_dir / "frames_manifest.json",
    )
    if not frames:
        repo.set_stage(item_id, "ocr", "skipped", error_code="no_frames")
        return 0, [], None

    for fr in frames:
        assets.register_asset(item_id, "frame", fr.path, revision=revision,
                              width=fr.width, height=fr.height,
                              meta={"pts_ms": fr.pts_ms, "source": fr.source, "index": fr.index,
                                    "phash": fr.phash, "sharpness": fr.sharpness})
    manifest = media_dir / "frames_manifest.json"
    if manifest.exists():
        assets.register_asset(item_id, "document", manifest, revision=revision,
                              meta={"role_hint": "frames_manifest"})

    ocr = media.ocr_frames(frames, screen_recording=screen, out_path=media_dir / "ocr.jsonl")

    # §8.8.1: two of the three screen-recording signals need OCR, so the first pass runs
    # with the normal 12-frame cap and may flip the flag afterwards. A flip raises the cap
    # to 40, so re-run once; it only ever happens for genuine screen recordings.
    if not screen and _env_bool("SCREEN_RECORDING_FLIP", True):
        decided, vote_metrics = _screen_recording_vote(extra, ocr)
        if decided:
            log.info("item %s flipped to screen_recording (votes=%s)", item_id, vote_metrics)
            extra["screen_recording"] = True
            extra["meta"] = {**(extra.get("meta") or {}), "screen_recording_vote": vote_metrics}
            _update_extra(item_id, extra)
            ocr = media.ocr_frames(frames, screen_recording=True, out_path=media_dir / "ocr.jsonl")

    ocr_blocks = 0
    if ocr.spans:
        for i, sp in enumerate(ocr.spans):
            repo.insert_block(item_id, revision, "ocr", i, sp["text"],
                              start_ms=sp["start_ms"], end_ms=sp["end_ms"],
                              image_index=sp.get("image_index"), producer="rapidocr",
                              meta={"frame_ids": sp.get("frame_ids"), "frames": sp.get("frames")})
            ocr_blocks += 1
        repo.set_stage(item_id, "ocr", "ok",
                       error_code="ocr_budget_exhausted" if ocr.partial else None,
                       metrics={"frames": len(frames), "full_ocr_frames": ocr.full_frames,
                                "gate_frames": ocr.gate_frames, "skipped": ocr.skipped,
                                "spans": len(ocr.spans), "limit": ocr.limit,
                                "elapsed_s": ocr.elapsed_s})
        extra["meta"] = {**(extra.get("meta") or {}), "ocr_frames": ocr.full_frames,
                         "ocr_spans": len(ocr.spans), "frames": len(frames)}
        _update_extra(item_id, extra)
    elif not ocr.available:
        repo.set_stage(item_id, "ocr", "skipped", error_code="ocr_unavailable",
                       metrics={"frames": len(frames)})
    else:
        repo.set_stage(item_id, "ocr", "skipped", error_code="ocr_no_text",
                       metrics={"frames": len(frames), "full_ocr_frames": ocr.full_frames,
                                "gate_frames": ocr.gate_frames})

    jsonl = media_dir / "ocr.jsonl"
    if jsonl.exists():
        assets.register_asset(item_id, "document", jsonl, revision=revision,
                              meta={"role_hint": "ocr_jsonl", "full_ocr_frames": ocr.full_frames})
    return ocr_blocks, frames, ocr


# ---------------------------------------------------------------- ASR
def _asr_chunk(gw: Gateway, chunk: Path, *, attempts: int = ASR_CHUNK_ATTEMPTS) -> dict:
    """§8.3: 3 attempts with 1s/2s/4s + jitter for network/429/5xx; 4xx is terminal."""
    last: Exception | None = None
    for k in range(max(1, attempts)):
        try:
            return gw.transcribe(chunk)
        except RetryableGatewayError as e:
            last = e
            if k + 1 < attempts:
                delay = min(2 ** k, 4) + random.uniform(0, 0.5)
                log.info("asr chunk retry %s/%s in %.1fs (%s)", k + 1, attempts, delay, e.code)
                time.sleep(delay)
                continue
            raise
    if last:
        raise last
    raise GatewayError("asr produced no attempt", code="asr_no_attempt")


def _transcribe(item_id: str, row: dict, revision: int, media_dir: Path, raw_dir: Path,
                probe: media.Probe, extra: dict, *, source: Path | None = None) -> bool:
    """Platform subtitles first; ASR only if coverage is insufficient."""
    sub_blocks = [b for b in repo.list_blocks(item_id, revision, ["cc", "ai_subtitle"])]
    duration = probe.duration_ms or row.get("duration_ms") or 0
    covered = sum((b.get("end_ms") or 0) - (b.get("start_ms") or 0) for b in sub_blocks)
    # Subtitle cue timelines can overlap (rolling CC, speaker overlap), which makes
    # the summed duration exceed the video length. The DB constraint requires
    # coverage in [0, 1], so clamp instead of failing the whole understand job.
    coverage = min(1.0, max(0.0, covered / duration)) if duration else 0.0
    chars = sum(len(b["text"]) for b in sub_blocks)
    chars_per_min = (chars / (duration / 60000)) if duration else 0
    if sub_blocks and coverage >= 0.60 and chars_per_min >= 30:
        repo.save_transcript(item_id, revision, source="platform_cc", language="zh", coverage=coverage,
                             timestamp_precision="segment", asr_status="skipped", asr_model=None,
                             asr_chunks=0, asr_errors=[], text_chars=chars)
        repo.set_stage(item_id, "subtitle", "ok", metrics={"coverage": coverage, "chars": chars})
        repo.set_stage(item_id, "asr", "skipped")
        return True
    # 有没有音频，看音频文件本身，不看 video 的 probe（见 _audio_source 的说明）。
    audio_src = source if row.get("platform") == "douyin" else _audio_source(media_dir)
    if audio_src is None:
        repo.save_transcript(item_id, revision, source="none", language=None, coverage=coverage,
                             timestamp_precision="none", asr_status="skipped", asr_model=None,
                             asr_chunks=0, asr_errors=[], text_chars=chars)
        repo.set_stage(item_id, "asr", "skipped", error_code="no_audio")
        return True
    # ASR path
    audio = media_dir / "audio.norm.mp3"
    if (not audio.exists() or audio_src.name == "source.mp4") and not media.extract_audio(audio_src, audio):
        audio.unlink(missing_ok=True)
    if not audio.exists() or not audio.stat().st_size:
        repo.set_stage(item_id, "asr", "failed", error_code="no_audio_file")
        repo.save_transcript(item_id, revision, source="none", language=None, coverage=coverage,
                             timestamp_precision="none", asr_status="failed", asr_model=None,
                             asr_chunks=0, asr_errors=[{"code": "no_audio_file"}], text_chars=chars)
        return False
    # 切片条件不能只看体积：网关对单次请求的音频**时长**也有限制。
    # 实测一条 844s 的视频，norm.mp3 只有 3.3MB（远低于 asr_max_bytes），于是整条
    # 当成一个 chunk 发过去，被网关 400 拒掉，ASR 直接 asr_partial 失败。
    # 304s 的那条同一条路径却能过 —— 差别只有时长。
    chunk_s = 480
    need_split = (audio.stat().st_size > _s.asr_max_bytes
                  or (probe.duration_ms or row.get("duration_ms") or 0) > chunk_s * 1000)
    chunks = media.split_audio(audio, media_dir / "audio.parts", chunk_s) if need_split else [audio]
    errors: list[dict] = [] if chunks else [{"code": "audio_split_failed"}]
    offset = 0
    ok_chunks = 0
    total_chars = 0
    prev_text = ""
    bad_streak = 0
    aborted = False
    with Gateway() as gw:
        for i, ch in enumerate(chunks):
            # §8.3: measure the chunk *before* the request. Whatever happens next, the
            # next chunk starts at this offset plus the real duration of this one.
            dur = media.audio_duration_ms(ch) or 0
            start_ms = offset
            try:
                data = _asr_chunk(gw, ch)
                text = (data.get("text") or "").strip()
                if not text:
                    errors.append({"chunk": i, "code": "empty", "start_ms": start_ms, "duration_ms": dur})
                    bad_streak += 1
                elif text == prev_text:
                    # §8.3 hallucination guard: identical repeats are not new evidence.
                    errors.append({"chunk": i, "code": "repeated", "start_ms": start_ms, "duration_ms": dur})
                    bad_streak += 1
                else:
                    repo.insert_block(item_id, revision, "asr", i, text, start_ms=start_ms,
                                      end_ms=start_ms + dur if dur else None, producer="gateway", lang="zh")
                    ok_chunks += 1
                    total_chars += len(text)
                    prev_text = text
                    bad_streak = 0
            except Exception as e:
                errors.append({"chunk": i, "code": getattr(e, "code", "error"),
                               "start_ms": start_ms, "duration_ms": dur})
                bad_streak += 1
            finally:
                # THE fix: every path advances the timeline by the measured duration.
                offset += dur
            if bad_streak >= ASR_EMPTY_STREAK_LIMIT and i + 1 < len(chunks):
                aborted = True
                errors.append({"chunk": i, "code": "asr_aborted",
                               "msg": f"{bad_streak} consecutive empty/failed chunks; stopped early"})
                log.warning("asr aborted after chunk %s for item %s", i, item_id)
                break
    asr_status = "ok" if not errors else ("partial" if ok_chunks else "failed")
    repo.save_transcript(item_id, revision, source="asr_gateway", language="zh", coverage=coverage,
                         timestamp_precision="chunk", asr_status=asr_status, asr_model=_s.asr_model,
                         asr_chunks=len(chunks), asr_errors=errors, text_chars=total_chars or chars)
    repo.set_stage(item_id, "asr", "ok" if asr_status == "partial" else asr_status,
                   error_code=None if not errors else ("asr_aborted" if aborted else "asr_partial"),
                   error_detail={"errors": errors[:10]},
                   metrics={"chunks": len(chunks), "ok": ok_chunks, "aborted": aborted,
                            "transcribed_ms": offset})
    repo.set_stage(item_id, "subtitle", "ok" if sub_blocks else "skipped")

    # §8.3 optional degradation: when the gateway gives no usable segments at all, retry
    # once on silence-aligned 8-25 s slices so quotes get slice-level timestamps.
    # Off by default: it re-sends the audio, and the current gateway call does not ask
    # for verbose_json, so "no segments" is the common case and would double ASR cost.
    if ok_chunks == 0 and _env_bool("ASR_SLICE_FALLBACK", False):
        _transcribe_slices(item_id, revision, audio, errors)
    return asr_status == "ok"


def _transcribe_slices(item_id: str, revision: int, audio: Path, errors: list[dict]) -> int:
    """§8.3 degradation: silence-aligned slices, `timestamp_precision=slice`."""
    slices = media.detect_silence_slices(audio, max_slices=_env_int("ASR_MAX_SLICES", 240))
    if not slices:
        return 0
    out_dir = audio.parent / "audio.slices"
    out_dir.mkdir(parents=True, exist_ok=True)
    written = 0
    with Gateway() as gw:
        for i, (start_ms, end_ms) in enumerate(slices):
            part = out_dir / f"slice_{i:04d}.mp3"
            code, _, err = media.run(
                ["ffmpeg", "-nostdin", "-y", "-ss", f"{start_ms / 1000:.3f}", "-t",
                 f"{(end_ms - start_ms) / 1000:.3f}", "-i", str(audio), "-c", "copy", str(part)],
                timeout=120,
            )
            if code != 0 or not part.exists():
                continue
            try:
                data = _asr_chunk(gw, part)
            except Exception as e:
                errors.append({"slice": i, "code": getattr(e, "code", "error")})
                continue
            text = (data.get("text") or "").strip()
            if not text:
                continue
            repo.insert_block(item_id, revision, "asr", 1000 + i, text, start_ms=start_ms,
                              end_ms=end_ms, producer="gateway", lang="zh",
                              meta={"precision": "slice"})
            written += 1
    shutil.rmtree(out_dir, ignore_errors=True)
    if written:
        repo.save_transcript(item_id, revision, source="asr_gateway", language="zh", coverage=None,
                             timestamp_precision="slice", asr_status="partial", asr_model=_s.asr_model,
                             asr_chunks=written, asr_errors=errors, text_chars=0)
        repo.set_stage(item_id, "asr", "ok", error_code="asr_partial",
                       metrics={"slices": len(slices), "ok": written})
    return written


# ---------------------------------------------------------------- vision
def _select_vision_frames(frames: list[media.Frame], ocr: media.OcrResult | None,
                          budget: int) -> list[media.Frame]:
    """§8.6: cover + biggest text/scene changes + one mid frame, pHash de-duplicated.

    Frames whose OCR is already rich (>=80 chars at >=0.8 mean score) are never sent.
    """
    if not frames or budget <= 0:
        return []
    by_id = {}
    if ocr is not None:
        by_id = {r.get("frame_id"): r for r in ocr.rows}

    scored: list[tuple[float, media.Frame]] = []
    for fr in frames:
        r = by_id.get(fr.index) or {}
        chars = int(r.get("chars") or 0)
        score = float(r.get("mean_score") or 0.0)
        if chars >= VISION_RICH_CHARS and score >= VISION_RICH_SCORE:
            continue  # §8.6: "OCR >=80 chars and mean >=0.8 -> never call"
        # the less text a frame has, the more a vision call can add
        need = 1.0
        if chars < VISION_POOR_CHARS or score < VISION_POOR_SCORE:
            need += 1.0
        scored.append((need, fr))
    if not scored:
        return []

    picks: list[media.Frame] = []

    def _add(fr: media.Frame) -> None:
        if fr in picks or len(picks) >= budget:
            return
        for p in picks:
            if media.hamming(p.phash, fr.phash) <= media.DEFAULT_PHASH_DISTANCE:
                return
        picks.append(fr)

    _add(scored[0][1])                                        # first frame stands in for the cover
    # biggest text deltas
    deltas: list[tuple[float, media.Frame]] = []
    prev = ""
    for fr in frames:
        cur = (by_id.get(fr.index) or {}).get("text") or ""
        deltas.append((1.0 - _ratio(prev, cur) if prev or cur else 0.0, fr))
        prev = cur
    for _, fr in sorted(deltas, key=lambda t: -t[0])[:2]:
        _add(fr)
    if len(frames) > 2:                                        # one mid frame
        _add(frames[len(frames) // 2])
    for _, fr in scored:                                       # fill any remaining budget
        _add(fr)
    return picks[:budget]


def _ratio(a: str, b: str) -> float:
    import difflib

    if not a and not b:
        return 1.0
    return difflib.SequenceMatcher(None, a, b).ratio()


def _vision(item_id: str, row: dict, revision: int, media_dir: Path, extra: dict,
            frames: list[media.Frame] | None = None,
            ocr: media.OcrResult | None = None) -> None:
    budget = _s.vision_calls_per_item
    if budget <= 0:
        repo.set_stage(item_id, "vision", "skipped", error_code="budget_zero")
        return
    if frames is None:
        frames = [media.Frame(index=i + 1, path=p, pts_ms=0, source="unknown")
                  for i, p in enumerate(sorted((media_dir / "frames").glob("*.jpg")))]
    picks = _select_vision_frames(frames, ocr, budget)
    if not picks:
        repo.set_stage(item_id, "vision", "skipped",
                       error_code="no_frames" if not frames else "ocr_gate_satisfied",
                       metrics={"frames": len(frames)})
        return
    template, version = vision_prompt()
    out: list[dict] = []
    with Gateway() as gw:
        for i, fr in enumerate(picks):
            prompt = template.replace("{{index}}", str(i + 1)).replace("{{total}}", str(len(picks))).replace(
                "{{title}}", row.get("title", ""))
            try:
                res = gw.vision(prompt, [fr.path], json_mode=True, max_tokens=900)
                out.append(parse_json_object(res.text) | {"image_index": fr.index, "pts_ms": fr.pts_ms})
            except Exception:
                log.info("vision frame %s failed", fr.index)
                continue
    if out:
        for i, v in enumerate(out):
            text = json.dumps(v, ensure_ascii=False)
            repo.insert_block(item_id, revision, "visual", i, text, image_index=v.get("image_index"),
                              producer="gateway")
        repo.set_stage(item_id, "vision", "ok", metrics={"frames": len(out), "candidates": len(picks)})
        _write_json(media_dir / "visual.json", {"items": out})
    else:
        repo.set_stage(item_id, "vision", "failed", error_code="vision_unavailable")
