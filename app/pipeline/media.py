"""Media probing, audio extraction, frame sampling, OCR. All optional steps degrade gracefully.

Implements plan §8.3 (ASR slicing helpers), §8.4 (frame sampling + de-duplication) and
§8.5 (OCR with a hard full-resolution frame budget).

Two measured facts drive the design:

* `ffmpeg 8.0.1` emits a single frame for a 6 s synthetic clip at `scene>0.30`, so the
  fixed-interval pass must stay (§8.4 "实测教训"). Both passes run, but the **total**
  kept set is capped — the two passes are *not* allowed to add up to 2x the budget.
* RapidOCR costs **1.2-1.5 s/frame** at 1280x720 (§8.5). Full-resolution OCR is therefore
  capped at `OCR_FULL_FRAME_LIMIT` (12) / `OCR_SCREEN_FULL_FRAME_LIMIT` (40); everything
  past that only gets the cheap 640 px change-detection gate, or is skipped outright.

Every optional dependency (imagehash / Pillow / numpy / RapidOCR) has a pure-Python or
ffmpeg fallback, so a bare checkout behaves like the production image.
"""
from __future__ import annotations

import difflib
import json
import logging
import math
import os
import re
import shutil
import subprocess
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Iterable, Sequence

log = logging.getLogger("bdf.pipeline.media")

# ---------------------------------------------------------------- optional deps
try:  # pragma: no cover - depends on the image
    from PIL import Image as _PILImage
except Exception:  # pragma: no cover
    _PILImage = None

try:  # pragma: no cover
    import imagehash as _imagehash
except Exception:  # pragma: no cover
    _imagehash = None

try:  # pragma: no cover
    import numpy as _np
except Exception:  # pragma: no cover
    _np = None


# ---------------------------------------------------------------- constants
DEFAULT_OCR_FULL_FRAME_LIMIT = 12          # §8.5 / §8.13
DEFAULT_OCR_SCREEN_FULL_FRAME_LIMIT = 40   # §8.5 (screen recording)
DEFAULT_OCR_BUDGET_S = 900                 # §8.5.3
DEFAULT_PHASH_DISTANCE = 6                 # §8.4: Hamming <= 6 -> same cluster
DEFAULT_BLACK_MEAN = 16.0                  # §8.4: mean < 16 -> drop
DEFAULT_BLUR_VAR = 30.0                    # §8.4: Laplacian variance < 30 -> blurry
DEFAULT_GATE_LONG_EDGE = 640               # §8.5.1 change detection
DEFAULT_LONG_EDGE = 1280
SCREEN_LONG_EDGE = 1600                    # §8.4: 录屏/代码帧长边 1600

_PTS_RE = re.compile(r"pts_time:([0-9]+(?:\.[0-9]+)?)")
_SILENCE_START_RE = re.compile(r"silence_start:\s*(-?[0-9.]+)")
_SILENCE_END_RE = re.compile(r"silence_end:\s*(-?[0-9.]+)")

# DCT basis for the pure-Python pHash fallback, built lazily per size.
_DCT_CACHE: dict[int, list[list[float]]] = {}


def _env_int(name: str, default: int) -> int:
    try:
        return int(str(os.environ.get(name, default)).strip())
    except (TypeError, ValueError):
        return default


def _env_float(name: str, default: float) -> float:
    try:
        return float(str(os.environ.get(name, default)).strip())
    except (TypeError, ValueError):
        return default


def _env_bool(name: str, default: bool) -> bool:
    v = os.environ.get(name)
    if v is None:
        return default
    return v.strip().lower() in {"1", "true", "yes", "on"}


def ocr_full_frame_limit(screen_recording: bool = False) -> int:
    """§8.5.1: 12 frames for normal video, 40 for screen recordings. Never negative."""
    if screen_recording:
        return max(0, _env_int("OCR_SCREEN_FULL_FRAME_LIMIT", DEFAULT_OCR_SCREEN_FULL_FRAME_LIMIT))
    return max(0, _env_int("OCR_FULL_FRAME_LIMIT", DEFAULT_OCR_FULL_FRAME_LIMIT))


# ---------------------------------------------------------------- process helpers
def have(binary: str) -> bool:
    return shutil.which(binary) is not None


def run(cmd: list[str], *, timeout: int = 300) -> tuple[int, str, str]:
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
        return p.returncode, p.stdout, p.stderr
    except subprocess.TimeoutExpired:
        return 124, "", "timeout"
    except FileNotFoundError:
        return 127, "", "not found"


def run_bytes(cmd: list[str], *, timeout: int = 120) -> tuple[int, bytes]:
    """Same as run() but keeps stdout binary (rawvideo decoding)."""
    try:
        p = subprocess.run(cmd, capture_output=True, timeout=timeout)
        return p.returncode, p.stdout or b""
    except subprocess.TimeoutExpired:
        return 124, b""
    except FileNotFoundError:
        return 127, b""


# ---------------------------------------------------------------- probe
@dataclass
class Probe:
    ok: bool = False
    duration_ms: int | None = None
    width: int | None = None
    height: int | None = None
    has_video: bool = False
    has_audio: bool = False
    mean_volume_db: float | None = None
    error: str | None = None
    raw: dict = field(default_factory=dict)


def probe(path: Path) -> Probe:
    if not have("ffprobe"):
        return Probe(error="ffprobe_missing")
    code, out, err = run(
        ["ffprobe", "-v", "error", "-protocol_whitelist", "file", "-print_format", "json",
         "-show_format", "-show_streams", str(path)], timeout=60
    )
    if code != 0:
        return Probe(error="ffprobe_failed")
    try:
        data = json.loads(out)
    except json.JSONDecodeError:
        return Probe(error="ffprobe_json")
    streams = data.get("streams") or []
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    dur = data.get("format", {}).get("duration")
    p = Probe(
        ok=True,
        duration_ms=int(float(dur) * 1000) if dur else None,
        width=int(v["width"]) if v and v.get("width") else None,
        height=int(v["height"]) if v and v.get("height") else None,
        has_video=bool(v),
        has_audio=bool(a),
        raw={"format": data.get("format", {}), "streams": len(streams)},
    )
    if p.has_audio:
        code, _, err = run(
            ["ffmpeg", "-nostdin", "-protocol_whitelist", "file", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"], timeout=120
        )
        for line in err.splitlines():
            if "mean_volume:" in line:
                try:
                    p.mean_volume_db = float(line.split("mean_volume:")[1].split("dB")[0].strip())
                except ValueError:
                    pass
    return p


# ---------------------------------------------------------------- audio
def extract_audio(src: Path, out: Path, *, bitrate: str = "32k") -> bool:
    out.parent.mkdir(parents=True, exist_ok=True)
    code, _, err = run(
        ["ffmpeg", "-nostdin", "-y", "-protocol_whitelist", "file", "-i", str(src), "-vn", "-sn", "-dn", "-ac", "1", "-ar", "16000",
         "-c:a", "libmp3lame", "-b:a", bitrate, "-map_metadata", "-1", str(out)],
        timeout=900,
    )
    if code != 0:
        log.warning("ffmpeg extract_audio failed (exit=%s)", code)
    return code == 0 and out.exists()


def split_audio(src: Path, out_dir: Path, seconds: int = 480) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    for stale in out_dir.glob("audio_*.mp3"):
        stale.unlink(missing_ok=True)
    pattern = str(out_dir / "audio_%03d.mp3")
    code, _, err = run(
        ["ffmpeg", "-nostdin", "-y", "-i", str(src), "-f", "segment", "-segment_time", str(seconds),
         "-reset_timestamps", "1", "-c", "copy", pattern],
        timeout=600,
    )
    if code != 0:
        log.warning("split_audio failed: %s", err[-200:])
        return []
    return sorted(out_dir.glob("audio_*.mp3"))


def audio_duration_ms(path: Path) -> int:
    """§8.3: per-chunk ffprobe duration. This is the *only* legal source of chunk offsets."""
    code, out, _ = run(
        ["ffprobe", "-v", "error", "-protocol_whitelist", "file", "-select_streams", "a:0",
         "-show_entries", "format=duration:stream=codec_name,sample_rate,start_time", "-of", "json", str(path)],
        timeout=30,
    )
    try:
        data = json.loads(out)
        seconds = float(data["format"]["duration"])
        stream = (data.get("streams") or [{}])[0]
        # Some builds report only LAME's 576 encoder-delay samples at start,
        # leaving the 529 decoder-delay samples in our 16 kHz MP3 duration.
        # Builds reporting the complete 1105-sample delay need no correction.
        if (stream.get("codec_name") == "mp3" and stream.get("sample_rate") == "16000"
                and round(float(stream.get("start_time") or 0) * 16000) == 576):
            return max(0, round((seconds - 529 / 16000) * 1000))
        return int(seconds * 1000)
    except (ValueError, KeyError, TypeError, OverflowError):
        return 0


def detect_silence_slices(
    src: Path,
    *,
    noise_db: float = -35.0,
    min_silence_s: float = 0.6,
    min_slice_s: float = 8.0,
    max_slice_s: float = 25.0,
    pad_s: float = 0.2,
    max_slices: int = 240,
) -> list[tuple[int, int]]:
    """§8.3 timestamp degradation: cut 8-25 s slices at silence midpoints.

    Returns [(start_ms, end_ms), ...] capped at `max_slices`. Empty when silencedetect
    is unavailable or the audio has no usable silence.
    """
    if not have("ffmpeg"):
        return []
    code, _, err = run(
        ["ffmpeg", "-nostdin", "-i", str(src), "-af",
         f"silencedetect=noise={noise_db}dB:d={min_silence_s}", "-f", "null", "-"],
        timeout=600,
    )
    if code not in (0, 1):
        return []
    starts = [float(m) for m in _SILENCE_START_RE.findall(err)]
    ends = [float(m) for m in _SILENCE_END_RE.findall(err)]
    total_ms = audio_duration_ms(src)
    if total_ms <= 0:
        return []
    cuts: list[float] = []
    for s, e in zip(starts, ends):
        mid = (s + e) / 2.0
        if 0 < mid < total_ms / 1000:
            cuts.append(mid)
    bounds = [0.0] + sorted(cuts) + [total_ms / 1000]
    slices: list[tuple[int, int]] = []
    for a, b in zip(bounds, bounds[1:]):
        span = b - a
        if span <= 0:
            continue
        # split over-long spans so no slice exceeds max_slice_s
        n = max(1, math.ceil(span / max_slice_s))
        step = span / n
        for k in range(n):
            s_ms = int(max(0.0, a + k * step - pad_s) * 1000)
            e_ms = int(min(total_ms / 1000, a + (k + 1) * step + pad_s) * 1000)
            if e_ms - s_ms < min_slice_s * 1000 and len(bounds) > 2:
                continue
            if e_ms > s_ms:
                slices.append((s_ms, e_ms))
        if len(slices) >= max_slices:
            break
    return slices[:max_slices]


# ---------------------------------------------------------------- image metrics
def _load_gray(path: Path, size: int) -> list[list[int]] | None:
    """Decode `path` to a size x size grayscale matrix (Pillow, else ffmpeg rawvideo)."""
    if _PILImage is not None:
        try:
            with _PILImage.open(path) as im:
                g = im.convert("L").resize((size, size), _PILImage.BILINEAR)
                flat = list(g.getdata())
            return [flat[r * size:(r + 1) * size] for r in range(size)]
        except Exception as e:  # pragma: no cover - corrupt frame
            log.debug("pillow decode failed for %s: %s", path, e)
    if not have("ffmpeg"):
        return None
    code, data = run_bytes(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(path),
         "-vf", f"scale={size}:{size}:flags=bilinear", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
        timeout=60,
    )
    if code != 0 or len(data) < size * size:
        return None
    return [list(data[r * size:(r + 1) * size]) for r in range(size)]


def _box_downsample(rows: list[list[int]], out_size: int) -> list[list[float]]:
    n = len(rows)
    if n == out_size:
        return [[float(v) for v in row] for row in rows]
    step = n / out_size
    out: list[list[float]] = []
    for oy in range(out_size):
        y0, y1 = int(oy * step), max(int(oy * step) + 1, int((oy + 1) * step))
        line: list[float] = []
        for ox in range(out_size):
            x0, x1 = int(ox * step), max(int(ox * step) + 1, int((ox + 1) * step))
            total = 0
            count = 0
            for y in range(y0, min(y1, n)):
                row = rows[y]
                for x in range(x0, min(x1, n)):
                    total += row[x]
                    count += 1
            line.append(total / count if count else 0.0)
        out.append(line)
    return out


def _dct_basis(n: int) -> list[list[float]]:
    basis = _DCT_CACHE.get(n)
    if basis is None:
        basis = [[math.cos(math.pi * (2 * i + 1) * k / (2 * n)) for i in range(n)] for k in range(n)]
        _DCT_CACHE[n] = basis
    return basis


def _dct_phash(block: list[list[float]], low: int = 8) -> str:
    """64-bit pHash, same construction as imagehash.phash (DCT-II, drop DC, median)."""
    n = len(block)
    basis = _dct_basis(n)
    # rows -> n x low
    rows = [[sum(basis[l][j] * row[j] for j in range(n)) for l in range(low)] for row in block]
    # cols -> low x low
    coeffs = [[sum(basis[k][i] * rows[i][l] for i in range(n)) for l in range(low)] for k in range(low)]
    flat = [coeffs[k][l] for k in range(low) for l in range(low)]
    flat[0] = 0.0  # imagehash zeroes the DC term before taking the median
    ordered = sorted(flat)
    mid = len(ordered) // 2
    median = (ordered[mid] if len(ordered) % 2 else (ordered[mid - 1] + ordered[mid]) / 2.0)
    bits = "".join("1" if v > median else "0" for v in flat)
    return f"{int(bits, 2):016x}"


def phash_hex(path: Path, gray: list[list[int]] | None = None) -> str | None:
    """64-bit perceptual hash as 16 hex chars. Uses imagehash when installed."""
    if _imagehash is not None and _PILImage is not None:
        try:
            with _PILImage.open(path) as im:
                return str(_imagehash.phash(im))
        except Exception as e:  # pragma: no cover
            log.debug("imagehash failed for %s: %s", path, e)
    if gray is None:
        gray = _load_gray(path, 256)
    if not gray:
        return None
    try:
        return _dct_phash(_box_downsample(gray, 32))
    except Exception as e:  # pragma: no cover
        log.debug("dct phash failed for %s: %s", path, e)
        return None


def hamming(a: str | None, b: str | None) -> int:
    if not a or not b:
        return 64
    try:
        return bin(int(a, 16) ^ int(b, 16)).count("1")
    except ValueError:
        return 64


def _laplacian_variance(rows: list[list[int]]) -> float:
    """Variance of the 4-neighbour Laplacian — the §8.4 blur signal."""
    if _np is not None:
        a = _np.asarray(rows, dtype=_np.float64)
        if a.shape[0] < 3 or a.shape[1] < 3:
            return 0.0
        core = a[1:-1, 1:-1]
        lap = 4 * core - a[:-2, 1:-1] - a[2:, 1:-1] - a[1:-1, :-2] - a[1:-1, 2:]
        return float(lap.var())
    n = len(rows)
    if n < 3:
        return 0.0
    vals: list[float] = []
    for y in range(1, n - 1):
        up, mid, dn = rows[y - 1], rows[y], rows[y + 1]
        for x in range(1, n - 1):
            vals.append(4.0 * mid[x] - up[x] - dn[x] - mid[x - 1] - mid[x + 1])
    if not vals:
        return 0.0
    mean = sum(vals) / len(vals)
    return sum((v - mean) ** 2 for v in vals) / len(vals)


def image_size(path: Path) -> tuple[int | None, int | None]:
    """(width, height) from Pillow, else by parsing the JPEG SOF marker."""
    if _PILImage is not None:
        try:
            with _PILImage.open(path) as im:
                return int(im.width), int(im.height)
        except Exception:  # pragma: no cover
            pass
    try:
        data = path.read_bytes()
    except OSError:
        return None, None
    i = 2
    n = len(data)
    while i + 9 < n:
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
            i += 2
            continue
        seg_len = int.from_bytes(data[i + 2:i + 4], "big")
        if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
            h = int.from_bytes(data[i + 5:i + 7], "big")
            w = int.from_bytes(data[i + 7:i + 9], "big")
            return w, h
        i += 2 + max(2, seg_len)
    return None, None


def frame_metrics(path: Path) -> dict:
    """{mean, sharpness, phash, width, height} for one frame; {} when undecodable."""
    gray = _load_gray(path, 256)
    if not gray:
        return {}
    n = len(gray)
    total = sum(sum(row) for row in gray)
    w, h = image_size(path)
    return {
        "mean": total / float(n * n),
        "sharpness": _laplacian_variance(gray),
        "phash": phash_hex(path, gray),
        "width": w,
        "height": h,
    }


def prepare_image(src: Path, dest: Path) -> bool:
    """Decode one bounded still and strip metadata before OCR, vision or serving it."""
    if _PILImage is None:
        return False
    try:
        from PIL import ImageOps

        with _PILImage.open(src, formats=("JPEG", "PNG", "WEBP")) as image:
            if image.width * image.height > 24_000_000 or getattr(image, "is_animated", False):
                return False
            image.thumbnail((2048, 2048))
            clean = ImageOps.exif_transpose(image).convert("RGB")
            clean.save(dest, "JPEG", quality=92)
        return True
    except (OSError, ValueError, _PILImage.DecompressionBombError):
        return False


def resize_jpeg(src: Path, dest: Path, long_edge: int) -> Path | None:
    """Downscale to `long_edge` for the cheap change-detection gate (§8.5.1)."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    if _PILImage is not None:
        try:
            with _PILImage.open(src) as im:
                im = im.convert("RGB")
                w, h = im.size
                scale = min(1.0, long_edge / float(max(w, h)))
                if scale < 1.0:
                    im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), _PILImage.BILINEAR)
                im.save(dest, "JPEG", quality=80)
            return dest
        except Exception as e:  # pragma: no cover
            log.debug("pillow resize failed for %s: %s", src, e)
    if not have("ffmpeg"):
        return None
    code, _, _ = run(
        ["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(src),
         "-vf", f"scale='min({long_edge},iw)':-2", "-q:v", "5", str(dest)],
        timeout=60,
    )
    return dest if code == 0 and dest.exists() else None


# ---------------------------------------------------------------- frames
@dataclass
class Frame:
    """One kept frame. `pts_ms` comes from ffmpeg showinfo, never from index*interval."""
    index: int
    path: Path
    pts_ms: int
    source: str                      # scene | interval | fallback
    pts_source: str = "showinfo"     # showinfo | index_formula
    phash: str | None = None
    mean: float | None = None
    sharpness: float | None = None
    width: int | None = None
    height: int | None = None
    text: str = ""

    @property
    def pts_time(self) -> float:
        return round(self.pts_ms / 1000.0, 3)

    def as_dict(self) -> dict:
        return {
            "index": self.index,
            "file": self.path.name,
            "path": str(self.path),
            "pts_ms": self.pts_ms,
            "pts_time": self.pts_time,
            "source": self.source,
            "pts_source": self.pts_source,
            "phash": self.phash,
            "mean": round(self.mean, 2) if self.mean is not None else None,
            "sharpness": round(self.sharpness, 2) if self.sharpness is not None else None,
            "width": self.width,
            "height": self.height,
        }


def _parse_pts(stderr: str) -> list[int]:
    """Extract pts_time (ms) from ffmpeg showinfo output, in emission order."""
    return [int(round(float(m) * 1000)) for m in _PTS_RE.findall(stderr or "")]


def _interval_for(duration_ms: int | None) -> float:
    dur_s = (duration_ms or 0) / 1000
    if dur_s and dur_s <= 180:
        return 10.0
    if dur_s and dur_s > 3600:
        return 60.0
    return 20.0


def sample_frames(
    src: Path,
    out_dir: Path,
    *,
    max_frames: int = 50,
    interval_s: float | None = None,
    scene_threshold: float = 0.28,
    duration_ms: int | None = None,
    screen_recording: bool = False,
    long_edge: int | None = None,
    phash_distance: int = DEFAULT_PHASH_DISTANCE,
    black_mean: float = DEFAULT_BLACK_MEAN,
    blur_var: float = DEFAULT_BLUR_VAR,
    manifest_path: Path | None = None,
) -> list[Frame]:
    """Two independent passes (scene + fixed interval) with a **global** frame budget.

    §8.4 requires both passes; the bug this replaces let them add up to 2x `max_frames`.
    Here each pass is individually capped at `max_frames` (so at most 2x candidates are
    ever decoded), then black/blur filtering and pHash clustering run, and the survivors
    are truncated back to `max_frames`. The kept set is therefore <= `max_frames`, always.

    Frames are renamed to `<source>_<nnnn>_<pts>ms.jpg` and described in
    `frames_manifest.json`.
    """
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    if not have("ffmpeg"):
        log.warning("ffmpeg missing; no frames sampled")
        return []

    # A previous revision's frames would otherwise be re-globbed as this revision's.
    # The frames directory is ours alone, so clear it completely — renamed files use a
    # different prefix than the ffmpeg output patterns and would otherwise survive.
    for stale in out_dir.glob("*.jpg"):
        stale.unlink(missing_ok=True)

    max_frames = max(1, int(max_frames))
    candidate_limit = max_frames * 2
    edge = long_edge or (SCREEN_LONG_EDGE if screen_recording else DEFAULT_LONG_EDGE)
    if interval_s is None:
        interval_s = _interval_for(duration_ms)

    candidates: list[tuple[Path, int, str, str]] = []   # (path, pts_ms, source, pts_source)

    # ---- pass A: scene detection (pts from showinfo) ----
    scene_pattern = str(out_dir / "scene_%04d.jpg")
    _, _, err = run(
        ["ffmpeg", "-nostdin", "-y", "-protocol_whitelist", "file", "-i", str(src),
         "-vf", f"select='gt(scene,{scene_threshold})',showinfo,scale='min({edge},iw)':-2",
         "-fps_mode", "vfr", "-frames:v", str(max_frames), "-q:v", "3", scene_pattern],
        timeout=900,
    )
    scene_files = sorted(out_dir.glob("scene_*.jpg"))
    scene_pts = _parse_pts(err)
    for i, f in enumerate(scene_files):
        if i < len(scene_pts):
            candidates.append((f, scene_pts[i], "scene", "showinfo"))
        else:
            candidates.append((f, 0, "scene", "index_formula"))

    # ---- pass B: fixed interval (independent, per §8.4) ----
    step = max(1, int(interval_s))
    interval_pattern = str(out_dir / "interval_%04d.jpg")
    _, _, err = run(
        ["ffmpeg", "-nostdin", "-y", "-protocol_whitelist", "file", "-i", str(src),
         "-vf", f"fps=1/{step},showinfo,scale='min({edge},iw)':-2",
         "-frames:v", str(max_frames), "-q:v", "3", interval_pattern],
        timeout=900,
    )
    interval_files = sorted(out_dir.glob("interval_*.jpg"))
    interval_pts = _parse_pts(err)
    for i, f in enumerate(interval_files):
        if i < len(interval_pts):
            candidates.append((f, interval_pts[i], "interval", "showinfo"))
        else:
            candidates.append((f, i * step * 1000, "interval", "index_formula"))

    # ---- fallback: short clips where both passes came up empty (§8.4 实测教训) ----
    if not candidates:
        fb_pattern = str(out_dir / "fb_%04d.jpg")
        _, _, err = run(
            ["ffmpeg", "-nostdin", "-y", "-protocol_whitelist", "file", "-i", str(src),
             "-vf", f"fps=1/2,showinfo,scale='min({edge},iw)':-2", "-frames:v", str(max_frames),
             "-q:v", "3", fb_pattern],
            timeout=900,
        )
        fb_pts = _parse_pts(err)
        for i, f in enumerate(sorted(out_dir.glob("fb_*.jpg"))):
            pts = fb_pts[i] if i < len(fb_pts) else i * 2000
            candidates.append((f, pts, "fallback", "showinfo" if i < len(fb_pts) else "index_formula"))

    dropped: list[dict] = []
    if not candidates:
        if manifest_path:
            _write_manifest(Path(manifest_path), src, [], dropped,
                            {"max_frames": max_frames, "candidate_limit": candidate_limit,
                             "interval_s": step, "scene_threshold": scene_threshold,
                             "screen_recording": screen_recording, "candidates": 0})
        return []

    # ---- metrics + black / blur filtering (§8.4) ----
    scored: list[dict] = []
    for path, pts, source, pts_source in candidates[:candidate_limit]:
        m = frame_metrics(path)
        if not m:
            dropped.append({"file": path.name, "pts_ms": pts, "source": source, "reason": "undecodable"})
            path.unlink(missing_ok=True)
            continue
        if m["mean"] < black_mean:
            dropped.append({"file": path.name, "pts_ms": pts, "source": source, "reason": "black",
                            "mean": round(m["mean"], 2)})
            path.unlink(missing_ok=True)
            continue
        # 录屏不丢模糊帧 (§8.4): UI frames are legitimately low-variance.
        if not screen_recording and m["sharpness"] < blur_var:
            dropped.append({"file": path.name, "pts_ms": pts, "source": source, "reason": "blurry",
                            "sharpness": round(m["sharpness"], 2)})
            path.unlink(missing_ok=True)
            continue
        scored.append({"path": path, "pts_ms": pts, "source": source, "pts_source": pts_source, **m})

    # ---- pHash clustering: Hamming <= N is one cluster, keep the sharpest (§8.4) ----
    scored.sort(key=lambda c: (c["pts_ms"], c["path"].name))
    clusters: list[list[dict]] = []
    for cand in scored:
        for cluster in clusters:
            if hamming(cand["phash"], cluster[0]["phash"]) <= phash_distance:
                cluster.append(cand)
                break
        else:
            clusters.append([cand])

    kept: list[dict] = []
    for cluster in clusters:
        best = max(cluster, key=lambda c: (c["sharpness"] if c["sharpness"] is not None else 0.0))
        kept.append(best)
        for other in cluster:
            if other is not best:
                dropped.append({"file": other["path"].name, "pts_ms": other["pts_ms"],
                                "source": other["source"], "reason": "phash_duplicate",
                                "phash": other["phash"]})
                other["path"].unlink(missing_ok=True)

    kept.sort(key=lambda c: (c["pts_ms"], c["path"].name))
    if len(kept) > max_frames:
        for extra in kept[max_frames:]:
            dropped.append({"file": extra["path"].name, "pts_ms": extra["pts_ms"],
                            "source": extra["source"], "reason": "over_budget"})
            extra["path"].unlink(missing_ok=True)
        kept = kept[:max_frames]

    # ---- rename to scene_0001_12345ms.jpg and build the Frame list ----
    frames: list[Frame] = []
    for i, c in enumerate(kept, start=1):
        old: Path = c["path"]
        new = old.with_name(f"{c['source']}_{i:04d}_{c['pts_ms']}ms.jpg")
        if new != old:
            if new.exists():
                new.unlink(missing_ok=True)
            old.replace(new)
        frames.append(Frame(
            index=i, path=new, pts_ms=c["pts_ms"], source=c["source"], pts_source=c["pts_source"],
            phash=c["phash"], mean=c["mean"], sharpness=c["sharpness"],
            width=c["width"], height=c["height"],
        ))

    if manifest_path:
        _write_manifest(Path(manifest_path), src, frames, dropped,
                        {"max_frames": max_frames, "candidate_limit": candidate_limit,
                         "interval_s": step, "scene_threshold": scene_threshold,
                         "screen_recording": screen_recording,
                         "long_edge": edge, "candidates": len(candidates),
                         "phash_distance": phash_distance, "black_mean": black_mean,
                         "blur_var": None if screen_recording else blur_var})
    return frames


def _write_manifest(path: Path, src: Path, frames: list[Frame], dropped: list[dict], limits: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "source": str(src),
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "limits": limits,
        "kept": len(frames),
        "dropped_count": len(dropped),
        "frames": [f.as_dict() for f in frames],
        "dropped": dropped[:500],
    }
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


# ---------------------------------------------------------------- OCR
class OcrEngine:
    """RapidOCR is optional; if absent the pipeline reports ocr_unavailable instead of crashing."""

    _instance = None
    _tried = False

    @classmethod
    def get(cls):
        if cls._instance is not None:
            return cls._instance
        if cls._tried:
            return None
        cls._tried = True
        try:  # pragma: no cover - depends on heavy optional dep
            from rapidocr_onnxruntime import RapidOCR

            # §8.5.2: 3 threads on a 6-CPU quota; 4 starved ffmpeg (1.2s -> 2.2-2.8s/frame).
            cls._instance = RapidOCR(intra_op_num_threads=_env_int("OCR_INTRA_THREADS", 3))
        except Exception as e:
            log.info("ocr unavailable: %s", e)
            cls._instance = None
        return cls._instance

    @classmethod
    def available(cls) -> bool:
        return cls.get() is not None

    @classmethod
    def read(cls, image: Path) -> list[dict]:
        eng = cls.get()
        if eng is None:
            return []
        try:  # pragma: no cover
            result, _ = eng(str(image))
        except Exception as e:
            log.warning("ocr failed %s: %s", image, e)
            return []
        out = []
        for item in result or []:
            try:
                box, text, score = item
                if float(score) < 0.5:
                    continue
                out.append({"text": str(text).strip(), "score": float(score), "box": box})
            except Exception:
                continue
        return out


def _filter_lines(lines: list[dict], width: int | None, height: int | None, *,
                  min_area_ratio: float, min_height: float) -> list[dict]:
    """§8.5: drop boxes smaller than 0.05% of the frame or shorter than 8 px."""
    if not width or not height:
        return lines
    frame_area = float(width * height)
    out = []
    for ln in lines:
        box = ln.get("box") or []
        try:
            ys = [float(p[1]) for p in box]
            xs = [float(p[0]) for p in box]
            if not ys or not xs:
                out.append(ln)
                continue
            h = max(ys) - min(ys)
            w = max(xs) - min(xs)
            if h < min_height:
                continue
            if (w * h) / frame_area < min_area_ratio:
                continue
        except Exception:
            out.append(ln)
            continue
        out.append(ln)
    return out


@dataclass
class OcrResult:
    rows: list[dict] = field(default_factory=list)      # one per considered frame
    spans: list[dict] = field(default_factory=list)     # merged text spans (§8.5)
    full_frames: int = 0        # full-resolution OCR — this is what the <=12 budget caps
    gate_frames: int = 0        # 640 px change detection
    skipped: int = 0
    partial: bool = False
    available: bool = True
    elapsed_s: float = 0.0
    jsonl_path: Path | None = None
    limit: int = 0


def ocr_frames(
    frames: Sequence[Frame | Path],
    *,
    full_limit: int | None = None,
    screen_recording: bool = False,
    out_path: Path | None = None,
    change_detect: bool | None = None,
    budget_s: float | None = None,
    gate_long_edge: int = DEFAULT_GATE_LONG_EDGE,
    min_score: float = 0.5,
    min_area_ratio: float = 0.0005,
    min_box_height: float = 8.0,
) -> OcrResult:
    """OCR the sampled frames under the §8.5 full-resolution budget.

    The first `full_limit` frames get full-resolution OCR. Everything after that only
    gets the 640 px change-detection gate (or is skipped when the gate is disabled or the
    OCR budget is exhausted) — `full_frames` never exceeds `full_limit`.

    One JSON object per frame is appended to `out_path` (`ocr.jsonl`).
    """
    started = time.monotonic()
    items: list[Frame] = []
    for i, f in enumerate(frames or []):
        if isinstance(f, Frame):
            items.append(f)
        else:
            p = Path(f)
            items.append(Frame(index=i + 1, path=p, pts_ms=0, source="unknown"))

    limit = ocr_full_frame_limit(screen_recording) if full_limit is None else max(0, int(full_limit))
    budget = float(budget_s if budget_s is not None else _env_float("OCR_BUDGET_S", DEFAULT_OCR_BUDGET_S))
    gate_on = _env_bool("OCR_CHANGE_DETECT", True) if change_detect is None else bool(change_detect)
    # Always a real directory next to the frames, so the downscaled gate copies are
    # cleaned up in one go and never leak into a later `*.jpg` glob.
    gate_dir = (Path(out_path).parent if out_path else items[0].path.parent) / ".gate" if items else None

    res = OcrResult(limit=limit, jsonl_path=Path(out_path) if out_path else None)
    if not items:
        if out_path:
            Path(out_path).parent.mkdir(parents=True, exist_ok=True)
            Path(out_path).write_text("", encoding="utf-8")
        return res

    res.available = OcrEngine.available()
    rows: list[dict] = []
    out_fh = None
    if out_path:
        Path(out_path).parent.mkdir(parents=True, exist_ok=True)
        out_fh = Path(out_path).open("w", encoding="utf-8")

    # No engine: emit one skipped line per frame so ocr.jsonl still describes the run,
    # but never claim a full-resolution OCR that did not happen.
    if not res.available:
        try:
            for fr in items:
                res.skipped += 1
                row = {"frame_id": fr.index, "ts_ms": fr.pts_ms, "mode": "skipped",
                       "reason": "ocr_unavailable", "width": fr.width, "height": fr.height,
                       "lines": [], "text": ""}
                rows.append(row)
                if out_fh:
                    out_fh.write(json.dumps(row, ensure_ascii=False) + "\n")
        finally:
            if out_fh:
                out_fh.close()
        res.rows = rows
        res.elapsed_s = round(time.monotonic() - started, 2)
        return res

    try:
        for i, fr in enumerate(items):
            elapsed = time.monotonic() - started
            over_budget = elapsed >= budget
            if over_budget:
                res.partial = True
                res.skipped += 1
                row = {"frame_id": fr.index, "ts_ms": fr.pts_ms, "mode": "skipped",
                       "reason": "ocr_budget_exhausted", "width": fr.width, "height": fr.height,
                       "lines": [], "text": ""}
                rows.append(row)
                if out_fh:
                    out_fh.write(json.dumps(row, ensure_ascii=False) + "\n")
                continue

            if i < limit:
                mode = "full"
                target = fr.path
            elif gate_on:
                # §8.5.1: 640 px long edge, ~0.4-0.5 s/frame, and NOT counted as full OCR.
                mode = "gate"
                small = resize_jpeg(fr.path, gate_dir / f"gate_{fr.index:04d}.jpg", gate_long_edge) if gate_dir else None
                target = small or fr.path
            else:
                res.skipped += 1
                row = {"frame_id": fr.index, "ts_ms": fr.pts_ms, "mode": "skipped",
                       "reason": "full_frame_budget", "width": fr.width, "height": fr.height,
                       "lines": [], "text": ""}
                rows.append(row)
                if out_fh:
                    out_fh.write(json.dumps(row, ensure_ascii=False) + "\n")
                continue

            lines = OcrEngine.read(target) if res.available else []
            lines = [l for l in lines if float(l.get("score", 0)) >= min_score and str(l.get("text", "")).strip()]
            lines = _filter_lines(lines, fr.width, fr.height,
                                  min_area_ratio=min_area_ratio, min_height=min_box_height)
            text = "\n".join(l["text"] for l in lines if l["text"])
            fr.text = text
            if mode == "full":
                res.full_frames += 1
            else:
                res.gate_frames += 1
            row = {
                "frame_id": fr.index,
                "ts_ms": fr.pts_ms,
                "pts_time": fr.pts_time,
                "mode": mode,
                "path": str(fr.path),
                "width": fr.width,
                "height": fr.height,
                "lines": lines,
                "text": text,
                "chars": len(text),
                "mean_score": round(sum(float(l["score"]) for l in lines) / len(lines), 3) if lines else 0.0,
            }
            rows.append(row)
            if out_fh:
                out_fh.write(json.dumps(row, ensure_ascii=False) + "\n")
    finally:
        if out_fh:
            out_fh.close()
        if gate_dir is not None and gate_dir.exists():
            shutil.rmtree(gate_dir, ignore_errors=True)

    res.rows = rows
    res.elapsed_s = round(time.monotonic() - started, 2)
    res.spans = merge_ocr_spans(rows)
    return res


def merge_ocr_spans(rows: Sequence[dict], *, merge_ratio: float = 0.9,
                    split_ratio: float = 0.6, tail_ms: int = 2000) -> list[dict]:
    """§8.5: adjacent frames with difflib ratio >= 0.9 are one span; < 0.6 starts a new one."""
    spans: list[dict] = []
    prev_text = ""
    for i, row in enumerate(rows):
        text = (row.get("text") or "").strip()
        if not text:
            prev_text = ""
            continue
        ratio = difflib.SequenceMatcher(None, prev_text, text).ratio() if prev_text else 0.0
        if spans and ratio >= merge_ratio:
            spans[-1]["text"] = text if len(text) > len(spans[-1]["text"]) else spans[-1]["text"]
            spans[-1]["end_ms"] = row.get("ts_ms", spans[-1]["end_ms"])
            spans[-1]["frame_ids"].append(row.get("frame_id"))
            spans[-1]["frames"] += 1
        else:
            spans.append({
                "start_ms": row.get("ts_ms", 0),
                "end_ms": row.get("ts_ms", 0),
                "text": text,
                "frame_ids": [row.get("frame_id")],
                "image_index": row.get("frame_id"),
                "frames": 1,
                "split_ratio": round(ratio, 3) if prev_text else None,
            })
        prev_text = text
    # Give every span a non-zero duration: end at the next span's start, else ts + tail.
    for i, sp in enumerate(spans):
        if i + 1 < len(spans):
            sp["end_ms"] = max(sp["end_ms"], spans[i + 1]["start_ms"])
        if sp["end_ms"] <= sp["start_ms"]:
            sp["end_ms"] = sp["start_ms"] + tail_ms
    return spans


def normalize_ocr_text(text: str) -> str:
    return " ".join((text or "").split())
