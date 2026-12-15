"""M1.6 fixture tests: frame sampling, the OCR frame budget, ASR timestamps, assets.

Everything here runs on **synthetic media generated with ffmpeg** — no network, no B
site account, no gateway. The ASR timestamp test uses real encoded mp3 chunks (not a
mock) so the <200 ms boundary requirement of M1.6 is checked against what ffprobe
actually reports; the gateway itself is the only thing stubbed.

Skips cleanly when ffmpeg/ffprobe or Postgres are unavailable.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.gateway.client import GatewayError, RetryableGatewayError
from app.models import NormalizedItem
from app.pipeline import media, understand
from app.store import assets as assets_store

pytestmark = pytest.mark.filterwarnings("ignore::DeprecationWarning")

FFMPEG = media.have("ffmpeg") and media.have("ffprobe")
needs_ffmpeg = pytest.mark.skipif(not FFMPEG, reason="ffmpeg/ffprobe not installed")

FRAME_NAME_RE = re.compile(r"^(scene|interval|fallback)_\d{4}_\d+ms\.jpg$")


# ---------------------------------------------------------------- fixtures
@pytest.fixture(scope="session")
def synth_video(tmp_path_factory) -> Path:
    """120 s clip: moving content, a 20 s black stretch, a static colour stretch."""
    if not FFMPEG:
        pytest.skip("ffmpeg not installed")
    d = tmp_path_factory.mktemp("media")
    out = d / "synth.mp4"
    code, _, err = media.run([
        "ffmpeg", "-nostdin", "-y",
        "-f", "lavfi", "-i", "testsrc2=size=854x480:rate=5:duration=40",
        "-f", "lavfi", "-i", "color=c=black:size=854x480:rate=5:duration=20",
        "-f", "lavfi", "-i", "smptebars=size=854x480:rate=5:duration=30",
        "-f", "lavfi", "-i", "testsrc=size=854x480:rate=5:duration=30",
        "-f", "lavfi", "-i", "sine=frequency=300:duration=120",
        "-filter_complex", "[0:v][1:v][2:v][3:v]concat=n=4:v=1:a=0,setpts=PTS-STARTPTS[v]",
        "-map", "[v]", "-map", "4:a", "-t", "120", "-pix_fmt", "yuv420p", str(out),
    ], timeout=300)
    assert code == 0, f"fixture generation failed: {err[-300:]}"
    assert out.exists() and out.stat().st_size > 0
    return out


@pytest.fixture(scope="session")
def synth_frames(tmp_path_factory) -> list[media.Frame]:
    """20 cheap JPEG frames — enough to exercise the >12 frame budget."""
    if not FFMPEG:
        pytest.skip("ffmpeg not installed")
    d = tmp_path_factory.mktemp("frames")
    frames: list[media.Frame] = []
    for i in range(20):
        p = d / f"f_{i:04d}.jpg"
        code, _, err = media.run([
            "ffmpeg", "-nostdin", "-y", "-v", "error",
            "-f", "lavfi", "-i", "testsrc2=size=320x180:rate=1:duration=1",
            "-frames:v", "1", "-q:v", "4", str(p),
        ], timeout=60)
        assert code == 0 and p.exists(), err[-200:]
        w, h = media.image_size(p)
        frames.append(media.Frame(index=i + 1, path=p, pts_ms=i * 5000,
                                  source="interval", width=w, height=h))
    return frames


@pytest.fixture(scope="session")
def asr_chunks(tmp_path_factory) -> list[Path]:
    """Real 32 kbps mono mp3 chunks at the production 480 s boundary.

    Generated rather than mocked so the timestamp assertions below measure genuine
    ffprobe durations and MP3 frame-boundary drift.
    """
    if not FFMPEG:
        pytest.skip("ffmpeg not installed")
    d = tmp_path_factory.mktemp("asr")
    specs = [480, 480, 300]
    out: list[Path] = []
    for i, sec in enumerate(specs):
        p = d / f"audio_{i:03d}.mp3"
        code, _, err = media.run([
            "ffmpeg", "-nostdin", "-y", "-v", "error",
            "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", str(sec),
            "-c:a", "libmp3lame", "-b:a", "32k", "-map_metadata", "-1", str(p),
        ], timeout=300)
        assert code == 0, err[-200:]
        out.append(p)
    return out


@pytest.fixture()
def fake_ocr(monkeypatch):
    """Deterministic OCR stub; RapidOCR is a heavy optional dependency."""
    calls: list[str] = []

    def _read(image):
        calls.append(str(image))
        return [{"text": "设置 保存 确定 取消 菜单", "score": 0.91,
                 "box": [[10, 10], [400, 10], [400, 44], [10, 44]]}]

    monkeypatch.setattr(media.OcrEngine, "read", staticmethod(_read))
    monkeypatch.setattr(media.OcrEngine, "available", staticmethod(lambda: True))
    return calls


# ---------------------------------------------------------------- frame sampling
@needs_ffmpeg
def test_sample_frames_caps_the_total_and_writes_manifest(synth_video, tmp_path):
    """§8.4/§8.13: the two passes must not add up to 2x the budget."""
    cap = 8
    out_dir = tmp_path / "frames"
    manifest = tmp_path / "frames_manifest.json"
    frames = media.sample_frames(synth_video, out_dir, max_frames=cap, duration_ms=120_000,
                                 manifest_path=manifest)

    assert 0 < len(frames) <= cap, f"kept {len(frames)} > cap {cap}"
    assert manifest.exists(), "frames_manifest.json was not produced"

    data = json.loads(manifest.read_text(encoding="utf-8"))
    assert data["kept"] == len(frames)
    assert len(data["frames"]) == len(frames)
    # both channels may contribute, but never more than 2x candidates were decoded
    assert data["limits"]["candidates"] <= data["limits"]["candidate_limit"] == cap * 2
    for entry in data["frames"]:
        assert entry["source"] in {"scene", "interval", "fallback"}
        assert isinstance(entry["pts_ms"], int) and entry["pts_ms"] >= 0
        assert entry["pts_time"] == round(entry["pts_ms"] / 1000.0, 3)
        assert Path(entry["path"]).exists()


@needs_ffmpeg
def test_sample_frames_names_frames_with_their_pts(synth_video, tmp_path):
    """§8.4: unified `scene_0001_12345ms.jpg` naming."""
    frames = media.sample_frames(synth_video, tmp_path / "frames", max_frames=6,
                                 duration_ms=120_000,
                                 manifest_path=tmp_path / "frames_manifest.json")
    assert frames
    for f in frames:
        assert FRAME_NAME_RE.match(f.path.name), f"bad frame name {f.path.name}"
        assert f.path.name.endswith(f"_{f.pts_ms}ms.jpg")
        assert f.path.exists()
    # indices are 1..n and monotonic in time
    assert [f.index for f in frames] == list(range(1, len(frames) + 1))
    assert [f.pts_ms for f in frames] == sorted(f.pts_ms for f in frames)


@needs_ffmpeg
def test_sample_frames_drops_black_and_duplicate_frames(synth_video, tmp_path):
    """§8.4: black frames (mean < 16) and pHash duplicates are discarded."""
    manifest = tmp_path / "frames_manifest.json"
    frames = media.sample_frames(synth_video, tmp_path / "frames", max_frames=30,
                                 duration_ms=120_000, manifest_path=manifest)
    data = json.loads(manifest.read_text(encoding="utf-8"))
    reasons = {d["reason"] for d in data["dropped"]}

    assert "black" in reasons, f"20 s black stretch survived: {reasons}"
    assert reasons & {"phash_duplicate", "over_budget"}, reasons
    # no kept frame is black
    assert all((f.mean or 0) >= media.DEFAULT_BLACK_MEAN for f in frames)
    # the black stretch sits at 40-60 s and must not be represented
    assert not any(41_000 <= f.pts_ms <= 59_000 for f in frames)
    # dropped files are really gone from disk
    for d in data["dropped"]:
        assert not (tmp_path / "frames" / d["file"]).exists()


@needs_ffmpeg
def test_sample_frames_rerun_does_not_reuse_stale_frames(synth_video, tmp_path):
    """A second revision must not inherit the previous revision's jpgs."""
    out_dir = tmp_path / "frames"
    first = media.sample_frames(synth_video, out_dir, max_frames=10, duration_ms=120_000)
    second = media.sample_frames(synth_video, out_dir, max_frames=4, duration_ms=120_000)
    assert len(second) <= 4
    on_disk = sorted(p.name for p in out_dir.glob("*.jpg"))
    assert len(on_disk) == len(second), f"stale frames left behind: {on_disk}"
    assert len(first) >= len(second)


@needs_ffmpeg
def test_phash_clusters_near_duplicates(synth_video, tmp_path):
    """§8.4: Hamming <= 6 means one cluster."""
    frames = media.sample_frames(synth_video, tmp_path / "frames", max_frames=12,
                                 duration_ms=120_000)
    assert frames and all(f.phash for f in frames)
    assert media.hamming(frames[0].phash, frames[0].phash) == 0
    # kept frames are cluster representatives, so no two may be within the threshold
    for i, a in enumerate(frames):
        for b in frames[i + 1:]:
            assert media.hamming(a.phash, b.phash) > media.DEFAULT_PHASH_DISTANCE, \
                f"{a.path.name} and {b.path.name} should have been clustered"


def test_phash_is_stable_and_discriminates(tmp_path, monkeypatch):
    """pHash must behave the same with imagehash installed and on a bare checkout.

    The second half forces the pure-Python DCT + ffmpeg-rawvideo path by hiding the
    optional imports, which is what runs when Pillow/imagehash are not installed.
    """
    if not FFMPEG:
        pytest.skip("ffmpeg not installed")
    sources = [
        "color=c=red:size=256x256:rate=1:duration=1",
        "color=c=red:size=256x256:rate=1:duration=1",
        "testsrc2=size=256x256:rate=1:duration=1",
    ]
    paths = []
    for i, src in enumerate(sources):
        p = tmp_path / f"h{i}.jpg"
        code, _, err = media.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi",
                                 "-i", src, "-frames:v", "1", "-q:v", "3", str(p)], timeout=60)
        assert code == 0, err[-200:]
        paths.append(p)

    def _check(label: str) -> None:
        h = [media.phash_hex(p) for p in paths]
        assert all(x and len(x) == 16 for x in h), f"{label}: {h}"
        assert h[0] == h[1], f"{label}: identical images must hash identically"
        assert media.hamming(h[0], h[2]) > media.DEFAULT_PHASH_DISTANCE, \
            f"{label}: a solid colour and a test pattern must not collide"

    _check("imagehash path")

    monkeypatch.setattr(media, "_imagehash", None)
    monkeypatch.setattr(media, "_PILImage", None)
    _check("pure-python DCT path")


def test_frame_metrics_without_pillow(tmp_path, monkeypatch):
    """Black-frame / blur detection must still work on a checkout without Pillow."""
    if not FFMPEG:
        pytest.skip("ffmpeg not installed")
    black = tmp_path / "black.jpg"
    busy = tmp_path / "busy.jpg"
    for out, src in ((black, "color=c=black:size=256x256:rate=1:duration=1"),
                     (busy, "testsrc2=size=256x256:rate=1:duration=1")):
        code, _, err = media.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi",
                                 "-i", src, "-frames:v", "1", "-q:v", "3", str(out)], timeout=60)
        assert code == 0, err[-200:]

    monkeypatch.setattr(media, "_imagehash", None)
    monkeypatch.setattr(media, "_PILImage", None)

    mb = media.frame_metrics(black)
    my = media.frame_metrics(busy)
    assert mb and my, "ffmpeg fallback produced no metrics"
    assert mb["mean"] < media.DEFAULT_BLACK_MEAN < my["mean"]
    assert my["sharpness"] > mb["sharpness"]
    assert mb["phash"] and my["phash"]
    assert (mb["width"], mb["height"]) == (256, 256), "JPEG SOF parsing must work without Pillow"


# ---------------------------------------------------------------- OCR budget
def test_ocr_full_frame_budget_defaults_to_12(synth_frames, fake_ocr, tmp_path, monkeypatch):
    """§8.5.1 / §8.13: at most 12 full-resolution OCR frames for a normal video."""
    monkeypatch.delenv("OCR_FULL_FRAME_LIMIT", raising=False)
    monkeypatch.delenv("OCR_SCREEN_FULL_FRAME_LIMIT", raising=False)
    assert media.ocr_full_frame_limit(False) == 12
    assert media.ocr_full_frame_limit(True) == 40

    out = tmp_path / "ocr.jsonl"
    res = media.ocr_frames(synth_frames, screen_recording=False, out_path=out)

    assert len(synth_frames) == 20
    assert res.limit == 12
    assert res.full_frames <= 12, f"full OCR ran on {res.full_frames} frames"
    assert res.full_frames == 12
    assert res.full_frames + res.gate_frames + res.skipped == len(synth_frames)


def test_ocr_screen_recording_budget_is_40(synth_frames, fake_ocr, tmp_path, monkeypatch):
    """§8.5.1: screen recordings may use up to 40 full frames."""
    monkeypatch.setenv("OCR_SCREEN_FULL_FRAME_LIMIT", "40")
    out = tmp_path / "ocr.jsonl"
    res = media.ocr_frames(synth_frames, screen_recording=True, out_path=out)
    assert res.limit == 40
    assert res.full_frames == len(synth_frames) == 20
    assert res.full_frames <= 40


def test_ocr_env_override_is_honoured(synth_frames, fake_ocr, tmp_path, monkeypatch):
    monkeypatch.setenv("OCR_FULL_FRAME_LIMIT", "5")
    res = media.ocr_frames(synth_frames, out_path=tmp_path / "ocr.jsonl")
    assert res.limit == 5 and res.full_frames == 5


def test_ocr_jsonl_has_one_line_per_frame(synth_frames, fake_ocr, tmp_path):
    """§8.5: one JSON object per frame, with frame_id/ts_ms/lines."""
    out = tmp_path / "ocr.jsonl"
    res = media.ocr_frames(synth_frames, full_limit=12, out_path=out)
    assert out.exists()
    rows = [json.loads(line) for line in out.read_text(encoding="utf-8").splitlines() if line.strip()]
    assert len(rows) == len(synth_frames) == 20
    assert sum(1 for r in rows if r["mode"] == "full") <= 12
    assert sum(1 for r in rows if r["mode"] == "full") == res.full_frames
    for r in rows:
        assert {"frame_id", "ts_ms", "mode", "lines", "text"} <= set(r)
        assert r["mode"] in {"full", "gate", "skipped"}
    full = [r for r in rows if r["mode"] == "full"][0]
    assert full["lines"] and full["lines"][0]["score"] >= 0.5
    assert full["text"]


def test_ocr_skips_instead_of_gating_when_disabled(synth_frames, fake_ocr, tmp_path):
    res = media.ocr_frames(synth_frames, full_limit=3, change_detect=False,
                           out_path=tmp_path / "ocr.jsonl")
    assert res.full_frames == 3
    assert res.gate_frames == 0
    assert res.skipped == len(synth_frames) - 3


def test_ocr_marks_partial_when_budget_is_exhausted(synth_frames, fake_ocr, tmp_path):
    """§8.5.3: over budget -> emit what is done and flag partial."""
    res = media.ocr_frames(synth_frames, full_limit=20, budget_s=0.0,
                           out_path=tmp_path / "ocr.jsonl")
    assert res.partial is True
    assert res.full_frames == 0
    assert res.skipped == len(synth_frames)


def test_ocr_without_engine_reports_unavailable(synth_frames, tmp_path, monkeypatch):
    """No RapidOCR installed must degrade, not crash, and claim no OCR work."""
    monkeypatch.setattr(media.OcrEngine, "available", staticmethod(lambda: False))
    monkeypatch.setattr(media.OcrEngine, "read", staticmethod(lambda image: []))
    res = media.ocr_frames(synth_frames, out_path=tmp_path / "ocr.jsonl")
    assert res.available is False
    assert res.full_frames == 0 and res.gate_frames == 0
    assert res.skipped == len(synth_frames)
    assert res.spans == []


def test_merge_ocr_spans_merges_and_splits():
    """§8.5: ratio >= 0.9 merges, a real change starts a new span."""
    rows = [
        {"frame_id": 1, "ts_ms": 0, "text": "第一步 打开设置面板"},
        {"frame_id": 2, "ts_ms": 5000, "text": "第一步 打开设置面板"},
        {"frame_id": 3, "ts_ms": 10000, "text": "第二步 点击导出按钮并选择格式"},
        {"frame_id": 4, "ts_ms": 15000, "text": ""},
    ]
    spans = media.merge_ocr_spans(rows)
    assert len(spans) == 2
    assert spans[0]["frame_ids"] == [1, 2]
    assert spans[0]["start_ms"] == 0
    assert spans[1]["start_ms"] == 10000
    for sp in spans:
        assert sp["end_ms"] > sp["start_ms"]


# ---------------------------------------------------------------- ASR timestamps
class _FakeRepo:
    """Captures what _transcribe writes, without touching Postgres."""

    def __init__(self):
        self.blocks: list[dict] = []
        self.transcript: dict | None = None
        self.stages: list[tuple] = []

    def list_blocks(self, item_id, revision, kinds=None):
        return []

    def insert_block(self, item_id, revision, kind, ordinal, text, **kw):
        self.blocks.append({"kind": kind, "ordinal": ordinal, "text": text, **kw})

    def save_transcript(self, item_id, revision, **kw):
        self.transcript = kw

    def set_stage(self, item_id, stage, status, **kw):
        self.stages.append((stage, status, kw))


class _FakeGateway:
    def __init__(self, fail_indices=(), text_for=None):
        self.fail_indices = set(fail_indices)
        self.text_for = text_for or (lambda i: f"第{i}段转写内容，足够长以便写入块。")
        self.calls: list[int] = []

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def transcribe(self, path):
        idx = int(Path(path).stem.split("_")[-1])
        self.calls.append(idx)
        if idx in self.fail_indices:
            raise GatewayError("gateway 500", status=500, code="http_500")
        return {"text": self.text_for(idx)}


def _run_transcribe(monkeypatch, chunks, gateway, tmp_path):
    repo = _FakeRepo()
    audio = tmp_path / "audio.norm.mp3"
    audio.write_bytes(b"x" * 4096)
    monkeypatch.setattr(understand, "repo", repo)
    monkeypatch.setattr(understand, "Gateway", lambda *a, **k: gateway)
    monkeypatch.setattr(understand, "_s", SimpleNamespace(asr_max_bytes=1, asr_model="asr-1.0"))
    monkeypatch.setattr(understand.media, "split_audio", lambda src, out_dir, seconds=480: list(chunks))
    probe = media.Probe(ok=True, has_audio=True, duration_ms=1_260_000)
    understand._transcribe("item-1", {"duration_ms": 1_260_000}, 1, tmp_path, tmp_path, probe, {})
    return repo


@pytest.mark.parametrize("start,reported", [("0.036000", "12.378063"), ("0.069063", "12.345000")])
def test_normalized_mp3_duration_excludes_decoder_delay_once(monkeypatch, start, reported):
    probe = {"streams": [{"codec_name": "mp3", "sample_rate": "16000", "start_time": start}],
             "format": {"duration": reported}}
    monkeypatch.setattr(media, "run", lambda *a, **kw: (0, json.dumps(probe), ""))
    assert media.audio_duration_ms(Path("audio.norm.mp3")) == 12_345


def test_asr_irregular_chunk_offsets_include_failed_and_empty_durations(monkeypatch, tmp_path):
    durations = [479_913, 480_012, 479_975, 23_427]
    chunks = [tmp_path / f"audio_{i:03}.mp3" for i in range(len(durations))]
    monkeypatch.setattr(media, "audio_duration_ms", dict(zip(chunks, durations)).__getitem__)
    gw = _FakeGateway(fail_indices={1}, text_for=lambda i: "" if i == 2 else f"口播 {i}")
    result = _run_transcribe(monkeypatch, chunks, gw, tmp_path)
    assert [(b["start_ms"], b["end_ms"]) for b in result.blocks] == [
        (0, 479_913), (1_439_900, 1_463_327)]
    assert [e["start_ms"] for e in result.transcript["asr_errors"]] == [479_913, 959_925]


@needs_ffmpeg
def test_asr_offset_advances_past_a_failed_chunk(monkeypatch, asr_chunks, tmp_path):
    """M1.6 / §8.3: a failed middle chunk must NOT shift later chunks earlier.

    Regression test for the bug where both the `errors.append(...); continue` path and
    the `except` path skipped `offset += dur`, so every chunk after a failure got a
    start_ms that was too small by the failed chunk's real duration.

    Uses real mp3 chunks, so the offsets below are genuine ffprobe durations.
    """
    durations = [media.audio_duration_ms(c) for c in asr_chunks]
    assert durations == [480_000, 480_000, 300_000], durations

    repo = _run_transcribe(monkeypatch, asr_chunks, _FakeGateway(fail_indices={1}), tmp_path)

    starts = {b["ordinal"]: b["start_ms"] for b in repo.blocks}
    ends = {b["ordinal"]: b["end_ms"] for b in repo.blocks}
    assert set(starts) == {0, 2}, f"chunk 1 should have failed, got {sorted(starts)}"

    # chunk 0 at 0; chunk 2 must start after BOTH earlier chunks, failed one included
    assert starts[0] == 0
    assert starts[2] == durations[0] + durations[1] == 960_000
    assert ends[2] == starts[2] + durations[2]

    # M1.6: boundary error against the nominal 480 s grid must stay under 200 ms
    for ordinal, nominal in ((0, 0), (2, 960_000)):
        assert abs(starts[ordinal] - nominal) < 200, \
            f"chunk {ordinal} start {starts[ordinal]} drifts >200ms from {nominal}"

    # the failure is recorded, not swallowed (§8.3 失败展示)
    assert repo.transcript["asr_status"] == "partial"
    assert repo.transcript["asr_chunks"] == 3
    codes = [e["code"] for e in repo.transcript["asr_errors"]]
    assert "http_500" in codes
    failed = [e for e in repo.transcript["asr_errors"] if e["chunk"] == 1][0]
    assert failed["start_ms"] == durations[0]
    assert failed["duration_ms"] == durations[1]


@needs_ffmpeg
def test_asr_offsets_are_cumulative_without_failures(monkeypatch, asr_chunks, tmp_path):
    repo = _run_transcribe(monkeypatch, asr_chunks, _FakeGateway(), tmp_path)
    starts = [b["start_ms"] for b in sorted(repo.blocks, key=lambda b: b["ordinal"])]
    assert starts == [0, 480_000, 960_000]
    assert repo.transcript["asr_status"] == "ok"
    assert repo.transcript["asr_errors"] == []


@needs_ffmpeg
def test_asr_empty_chunk_still_advances_the_offset(monkeypatch, asr_chunks, tmp_path):
    """An empty transcript is not a failure of the clock: the next chunk still lines up."""
    gw = _FakeGateway(text_for=lambda i: "" if i == 1 else f"第{i}段有内容")
    repo = _run_transcribe(monkeypatch, asr_chunks, gw, tmp_path)
    starts = {b["ordinal"]: b["start_ms"] for b in repo.blocks}
    assert set(starts) == {0, 2}
    assert starts[2] == 960_000
    assert any(e["code"] == "empty" for e in repo.transcript["asr_errors"])


@needs_ffmpeg
def test_asr_stops_after_three_consecutive_bad_chunks(monkeypatch, asr_chunks, tmp_path):
    """§8.3: three empty/identical chunks in a row means stop burning quota."""
    chunks = asr_chunks * 2   # 6 chunks
    gw = _FakeGateway(text_for=lambda i: "" if i >= 1 else "只有第一段有内容")
    repo = _run_transcribe(monkeypatch, chunks, gw, tmp_path)
    assert len(repo.blocks) == 1
    assert any(e["code"] == "asr_aborted" for e in repo.transcript["asr_errors"])
    # it must stop early, not walk all six chunks
    assert len(gw.calls) <= 4, gw.calls


def test_asr_chunk_retries_only_retryable_errors(monkeypatch):
    """§8.3: 3 attempts for network/429/5xx, none for 4xx."""
    monkeypatch.setattr(understand.time, "sleep", lambda *_: None)

    calls: list[int] = []

    class _Retryable:
        def transcribe(self, path):
            calls.append(1)
            raise RetryableGatewayError("gateway 503", status=503, code="http_503")

    with pytest.raises(RetryableGatewayError):
        understand._asr_chunk(_Retryable(), Path("a.mp3"), attempts=3)
    assert len(calls) == 3, "retryable errors must be retried 3 times"

    calls.clear()

    class _Terminal:
        def transcribe(self, path):
            calls.append(1)
            raise GatewayError("gateway 400", status=400, code="http_400")

    with pytest.raises(GatewayError):
        understand._asr_chunk(_Terminal(), Path("a.mp3"), attempts=3)
    assert len(calls) == 1, "4xx must not be retried"


def test_asr_chunk_succeeds_on_a_later_attempt(monkeypatch):
    monkeypatch.setattr(understand.time, "sleep", lambda *_: None)
    state = {"n": 0}

    class _Flaky:
        def transcribe(self, path):
            state["n"] += 1
            if state["n"] < 3:
                raise RetryableGatewayError("boom", status=502, code="http_502")
            return {"text": "终于成功"}

    assert understand._asr_chunk(_Flaky(), Path("a.mp3"))["text"] == "终于成功"
    assert state["n"] == 3


# ---------------------------------------------------------------- assets
@pytest.fixture()
def asset_item(pg_available):
    """A throwaway item; removed again so the shared test DB stays clean."""
    if not pg_available:
        pytest.skip("postgres unavailable")
    from app.store import repo

    ni = NormalizedItem(platform="bilibili", platform_item_id="BVMEDIAASSET",
                        part_id="1", title="assets fixture")
    row = repo.upsert_item(ni)
    item_id = str(row["id"])
    try:
        yield item_id
    finally:
        from app.db import fetch_one

        fetch_one("DELETE FROM bdf.items WHERE id=%s RETURNING id", (item_id,))


def test_register_asset_records_sha256_and_is_idempotent(asset_item, tmp_path):
    """M1.3 acceptance: `assets` has a real sha256; re-registering is a no-op."""
    p = tmp_path / "subtitle.zh.json"
    p.write_text(json.dumps({"body": [{"from": 0, "to": 1.5, "content": "测试字幕"}]},
                            ensure_ascii=False), encoding="utf-8")

    first = assets_store.register_asset(asset_item, "subtitle", p, revision=1, meta={"lan": "zh"})
    assert first is not None
    digest = first["sha256"]
    assert re.fullmatch(r"[0-9a-f]{64}", digest)
    assert first["bytes"] == p.stat().st_size
    assert first["kind"] == "subtitle" and first["role"] == "subtitle"
    assert first["meta"]["revision"] == 1 and first["meta"]["lan"] == "zh"
    assert digest == assets_store.sha256_file(p)

    second = assets_store.register_asset(asset_item, "subtitle", p, revision=1, meta={"lan": "zh"})
    assert second["id"] == first["id"], "re-registering the same path must not create a row"
    assert second["sha256"] == digest
    assert len(assets_store.list_assets(asset_item)) == 1

    # changed content on the same path updates the row in place
    p.write_text(json.dumps({"body": [{"from": 0, "to": 2.0, "content": "改过的字幕"}]},
                            ensure_ascii=False), encoding="utf-8")
    third = assets_store.register_asset(asset_item, "subtitle", p, revision=2)
    assert third["id"] == first["id"]
    assert third["sha256"] != digest
    assert third["meta"]["revision"] == 2
    assert len(assets_store.list_assets(asset_item)) == 1


def test_register_asset_dedupes_identical_bytes(asset_item, tmp_path):
    """`assets.sha256` is globally UNIQUE: the same bytes under a new path must not raise."""
    a = tmp_path / "a.bin"
    a.write_bytes(b"identical payload")
    b = tmp_path / "b.bin"
    b.write_bytes(b"identical payload")

    first = assets_store.register_asset(asset_item, "document", a)
    second = assets_store.register_asset(asset_item, "document", b)
    assert first["sha256"] == second["sha256"]
    assert len(assets_store.list_assets(asset_item)) == 1


def test_register_asset_rejects_bad_input(asset_item, tmp_path):
    assert assets_store.register_asset(asset_item, "video", tmp_path / "missing.mp4") is None
    p = tmp_path / "x.bin"
    p.write_bytes(b"x")
    with pytest.raises(ValueError):
        assets_store.register_asset(asset_item, "not-a-kind", p)


# ---------------------------------------------------------------- end to end
@needs_ffmpeg
def test_frames_and_ocr_end_to_end(asset_item, synth_video, tmp_path, monkeypatch):
    """The M1 structural blocker: with a real video on disk the frame/OCR stages run,
    produce frames_manifest.json + ocr.jsonl, register assets and write ocr blocks.

    Before the video download existed, `probe.has_video` was always False for real B
    site items, so this whole path was dead code.
    """
    from app.db import fetch_all
    from app.store import repo

    revision = 1
    media_dir = tmp_path / "media"
    media_dir.mkdir()
    source = media_dir / "video.mp4"
    source.write_bytes(synth_video.read_bytes())

    # Deliberately free of §8.8.1 UI vocabulary so the screen-recording vote cannot flip
    # and the 12-frame cap is the one under test.
    monkeypatch.setattr(media.OcrEngine, "read", staticmethod(
        lambda image: [{"text": "这是一段普通的画面文字内容", "score": 0.93,
                        "box": [[12, 12], [420, 12], [420, 46], [12, 46]]}]))
    monkeypatch.setattr(media.OcrEngine, "available", staticmethod(lambda: True))
    monkeypatch.delenv("OCR_FULL_FRAME_LIMIT", raising=False)
    monkeypatch.delenv("OCR_SCREEN_FULL_FRAME_LIMIT", raising=False)

    probe = media.probe(source)
    assert probe.ok and probe.has_video, "the fixture must look like a real video"

    blocks, frames, ocr = understand._frames_and_ocr(
        asset_item, revision, media_dir, source, probe, {})

    assert frames, "no frames sampled"
    assert ocr is not None
    # --- the two artefacts M1.4 requires ---
    manifest = media_dir / "frames_manifest.json"
    jsonl = media_dir / "ocr.jsonl"
    assert manifest.exists(), "frames_manifest.json missing"
    assert jsonl.exists(), "ocr.jsonl missing"

    data = json.loads(manifest.read_text(encoding="utf-8"))
    assert data["kept"] == len(frames) <= 50
    rows = [json.loads(l) for l in jsonl.read_text(encoding="utf-8").splitlines() if l.strip()]
    assert len(rows) == len(frames), "ocr.jsonl must have one line per frame"

    # --- the <=12 full-resolution budget ---
    full = sum(1 for r in rows if r["mode"] == "full")
    assert full <= 12, f"{full} full-resolution OCR frames exceeds the budget"
    assert ocr.full_frames == full <= 12
    assert ocr.full_frames + ocr.gate_frames + ocr.skipped == len(frames)

    # --- assets registered for frames and for both artefacts ---
    kinds = {}
    for a in fetch_all("SELECT kind, path FROM bdf.assets WHERE item_id=%s", (asset_item,)):
        kinds.setdefault(a["kind"], []).append(a["path"])
    assert len(kinds.get("frame", [])) == len(frames)
    assert str(manifest) in kinds.get("document", [])
    assert str(jsonl) in kinds.get("document", [])
    digests = fetch_all("SELECT sha256 FROM bdf.assets WHERE item_id=%s", (asset_item,))
    assert digests and all(re.fullmatch(r"[0-9a-f]{64}", d["sha256"]) for d in digests)

    # --- ocr blocks landed, one per merged span ---
    db_blocks = repo.list_blocks(asset_item, revision, ["ocr"])
    assert blocks == len(db_blocks) > 0
    for b in db_blocks:
        assert b["kind"] == "ocr"
        assert b["start_ms"] is not None and b["end_ms"] >= b["start_ms"]
        assert b["text"]


def test_verify_assets_detects_tampering(asset_item, tmp_path):
    """§12.6: restore verification re-hashes the media tree."""
    p = tmp_path / "frame.jpg"
    p.write_bytes(b"original frame bytes")
    assets_store.register_asset(asset_item, "frame", p)

    ok = assets_store.verify_assets(asset_item)
    assert ok["checked"] == 1 and ok["ok"] == 1 and ok["mismatched"] == 0

    p.write_bytes(b"tampered frame bytes")
    bad = assets_store.verify_assets(asset_item)
    assert bad["mismatched"] == 1
    assert bad["errors"][0]["code"] == "sha256_mismatch"

    p.unlink()
    gone = assets_store.verify_assets(asset_item)
    assert gone["missing"] == 1
