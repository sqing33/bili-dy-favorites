"""Bilibili API client (httpx + WBI signing). No browser needed.

Downloads (§7.1.5) are deliberately dependency-free: httpx streaming with
`Referer` + real UA, `Range` resume from a `.part` file, `backupUrl[]` fallback and
a final `-c copy` remux from the DASH `.m4s` fragment into a playable container.
"""
from __future__ import annotations

import hashlib
import json
import logging
import shutil
import subprocess
import time
from pathlib import Path
from typing import Any, Iterable, Sequence
from urllib.parse import urlencode

import httpx

from ...config import get_settings

log = logging.getLogger("bdf.bili")

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

REFERER = "https://www.bilibili.com/"

#: BILI_VIDEO_PROFILE -> target picture height (§7.1.5: default 480p, 720p configurable).
VIDEO_PROFILES: dict[str, int] = {
    "360p": 360,
    "480p": 480,
    "720p": 720,
    "720p60": 720,
    "1080p": 1080,
    "1080p60": 1080,
    "4k": 2160,
}

#: profile -> playurl `qn`. Only a hint; DASH honours it only when the account may fetch it.
QN_BY_PROFILE: dict[str, int] = {
    "360p": 16,
    "480p": 32,
    "720p": 64,
    "720p60": 74,
    "1080p": 80,
    "1080p60": 116,
    "4k": 120,
}

MIXIN_KEY_ENC_TAB = [
    46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
    33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
    61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
    36, 20, 34, 44, 52,
]

_REDIRECTS = (301, 302, 303, 307, 308)


class BiliError(RuntimeError):
    def __init__(self, code: int, message: str, *, url: str = ""):
        super().__init__(f"[{code}] {message}")
        self.code = code
        self.message = message
        self.url = url


def mixin_key(img_key: str, sub_key: str) -> str:
    raw = img_key + sub_key
    return "".join(raw[i] for i in MIXIN_KEY_ENC_TAB)[:32]


def sign_wbi(params: dict, img_key: str, sub_key: str, ts: int | None = None) -> dict:
    mk = mixin_key(img_key, sub_key)
    p = dict(params)
    p["wts"] = ts or int(time.time())
    p = {k: "".join(c for c in str(v) if c not in "!'()*") for k, v in sorted(p.items())}
    query = urlencode(p)
    p["w_rid"] = hashlib.md5((query + mk).encode()).hexdigest()
    return p


def have_ffmpeg() -> bool:
    return shutil.which("ffmpeg") is not None


def ffmpeg(args: Sequence[str], *, timeout: int = 600) -> tuple[int, str]:
    """Run ffmpeg. Returns (returncode, stderr tail). Never raises on a missing binary."""
    if not have_ffmpeg():
        return 127, "ffmpeg missing"
    try:
        p = subprocess.run(["ffmpeg", "-nostdin", "-y", *args], capture_output=True, text=True, timeout=timeout)
        return p.returncode, (p.stderr or "")[-400:]
    except subprocess.TimeoutExpired:
        return 124, "timeout"
    except FileNotFoundError:
        return 127, "not found"


def remux(src: Path, dest: Path, *, timeout: int = 600) -> bool:
    """DASH .m4s -> playable container with `-c copy` (no transcode, §7.1.5)."""
    src, dest = Path(src), Path(dest)
    if not src.exists():
        return False
    dest.parent.mkdir(parents=True, exist_ok=True)
    code, err = ffmpeg(["-i", str(src), "-c", "copy", "-movflags", "+faststart", str(dest)], timeout=timeout)
    if code != 0 or not dest.exists():
        log.warning("remux failed %s -> %s: %s", src.name, dest.name, err)
        return False
    return True


def stream_urls(stream: dict) -> list[str]:
    """baseUrl first, then backupUrl[] (§7.1.5: playurl 403 -> retry with backupUrl)."""
    urls: list[str] = []
    base = stream.get("baseUrl") or stream.get("base_url")
    if base:
        urls.append(base)
    for u in stream.get("backupUrl") or stream.get("backup_url") or []:
        if u and u not in urls:
            urls.append(u)
    return urls


def _codec_family(stream: dict) -> str:
    c = (stream.get("codecs") or stream.get("codec") or "").lower()
    if "avc" in c or "h264" in c:
        return "avc"
    if "hev" in c or "hvc" in c or "h265" in c:
        return "hevc"
    if "av01" in c or "av1" in c:
        return "av1"
    return "other"


def pick_video_stream(dash: dict, profile: str = "480p") -> dict | None:
    """Pick the DASH video stream closest to `profile` (preferring <= target height).

    AVC wins only as a tie-break at equal height: every codec remuxes into mp4 with
    `-c copy`, but AVC is the safest for downstream ffmpeg filters.
    """
    videos = [v for v in (dash.get("video") or []) if stream_urls(v)]
    if not videos:
        return None
    target = VIDEO_PROFILES.get((profile or "480p").strip().lower(), 480)

    def key(v: dict) -> tuple:
        h = int(v.get("height") or 0)
        w = int(v.get("width") or 0)
        # derive height from width for streams that omit it (16:9 assumption)
        if not h and w:
            h = int(round(w * 9 / 16))
        over = 1 if h > target else 0
        return (over, abs(h - target), 0 if _codec_family(v) == "avc" else 1, -int(v.get("id") or 0))

    return sorted(videos, key=key)[0]


def pick_audio_stream(dash: dict) -> dict | None:
    """Highest-bitrate DASH audio stream."""
    audios = [a for a in (dash.get("audio") or []) if stream_urls(a)]
    if not audios:
        return None
    return sorted(audios, key=lambda a: -int(a.get("bandwidth") or 0))[0]


class BiliClient:
    BASE = "https://api.bilibili.com"
    PASSPORT = "https://passport.bilibili.com"

    def __init__(self, cookies: dict[str, str] | None = None, *, timeout: float = 20.0):
        self.s = get_settings()
        self.cookies = cookies or {}
        self._wbi: tuple[str, str, float] | None = None
        self.client = httpx.Client(
            timeout=httpx.Timeout(connect=5.0, read=timeout, write=20.0, pool=5.0),
            headers={
                "User-Agent": UA,
                "Referer": REFERER,
                "Accept": "application/json, text/plain, */*",
                "Accept-Language": "zh-CN,zh;q=0.9",
            },
            follow_redirects=False,
            trust_env=False,
        )
        for k, v in self.cookies.items():
            self.client.cookies.set(k, v, domain=".bilibili.com")

    def close(self):
        self.client.close()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()

    # --------------- low level ---------------
    def get(self, path: str, params: dict | None = None, *, signed: bool = False) -> dict:
        url = path if path.startswith("http") else self.BASE + path
        if signed:
            img, sub = self.wbi_keys()
            params = sign_wbi(params or {}, img, sub)
        r = self.client.get(url, params=params)
        if r.status_code == 412:
            raise BiliError(-412, "risk control (412)", url=url)
        if r.status_code >= 400:
            raise BiliError(r.status_code, f"HTTP {r.status_code}", url=url)
        data = r.json()
        code = data.get("code", 0)
        if code != 0:
            raise BiliError(code, data.get("message", ""), url=url)
        return data

    def wbi_keys(self) -> tuple[str, str]:
        if self._wbi and time.time() < self._wbi[2]:
            return self._wbi[0], self._wbi[1]
        data = self.get("/x/web-interface/nav")
        wbi = (data.get("data") or {}).get("wbi_img") or {}
        img = (wbi.get("img_url") or "").rsplit("/", 1)[-1].split(".")[0]
        sub = (wbi.get("sub_url") or "").rsplit("/", 1)[-1].split(".")[0]
        if not img or not sub:
            raise BiliError(-1, "wbi_img missing (not logged in?)")
        self._wbi = (img, sub, time.time() + 6 * 3600)
        return img, sub

    # --------------- login / profile ---------------
    def nav(self) -> dict:
        data = self.get("/x/web-interface/nav").get("data") or {}
        return {"is_login": data.get("isLogin"), "mid": data.get("mid"), "uname": data.get("uname"),
                "wbi_img": data.get("wbi_img")}

    def qr_generate(self) -> dict:
        r = self.client.get(f"{self.PASSPORT}/x/passport-login/web/qrcode/generate")
        data = r.json()
        if data.get("code") != 0:
            raise BiliError(data.get("code", -1), data.get("message", ""))
        return data["data"]

    def qr_poll(self, key: str) -> dict:
        r = self.client.get(f"{self.PASSPORT}/x/passport-login/web/qrcode/poll", params={"qrcode_key": key})
        data = r.json()
        return data

    # --------------- favorites ---------------
    def folders(self, mid: str) -> list[dict]:
        data = self.get("/x/v3/fav/folder/created/list-all", {"up_mid": mid, "web_location": "333.1387"})
        return (data.get("data") or {}).get("list") or []

    def folder_ids(self, media_id: str) -> list[dict]:
        """Full member list in one call. Measured: `data` is a *top-level array*."""
        data = self.get("/x/v3/fav/resource/ids", {"media_id": media_id, "platform": "web"})
        d = data.get("data")
        if isinstance(d, list):
            return d
        return (d or {}).get("medias") or []

    def folder_page(self, media_id: str, pn: int = 1, ps: int = 20) -> dict:
        data = self.get("/x/v3/fav/resource/list", {
            "media_id": media_id, "pn": pn, "ps": ps, "order": "mtime", "type": "0", "platform": "web",
        })
        return data.get("data") or {}

    # --------------- video detail ---------------
    def view(self, bvid: str) -> dict:
        return self.get("/x/web-interface/wbi/view", {"bvid": bvid}, signed=True).get("data") or {}

    def pagelist(self, bvid: str) -> list[dict]:
        d = self.get("/x/player/pagelist", {"bvid": bvid}).get("data") or []
        return d if isinstance(d, list) else []

    def player_v2(self, bvid: str, cid: int) -> dict:
        return self.get("/x/player/wbi/v2", {"bvid": bvid, "cid": cid}, signed=True).get("data") or {}

    def playurl(self, bvid: str, cid: int, *, profile: str = "480p") -> dict:
        qn = QN_BY_PROFILE.get((profile or "480p").strip().lower(), 32)
        return self.get(
            "/x/player/wbi/playurl",
            {"bvid": bvid, "cid": cid, "fnval": 16, "fnver": 0, "fourk": 1 if qn >= 120 else 0,
             "qn": qn, "platform": "pc"},
            signed=True,
        ).get("data") or {}

    def replies(self, aid: int, pn: int = 1, ps: int = 20) -> list[dict]:
        try:
            d = self.get("/x/v2/reply", {"type": 1, "oid": aid, "pn": pn, "ps": ps, "sort": 1}).get("data") or {}
            return d.get("replies") or []
        except BiliError as e:
            if e.code == -352:
                d = self.get("/x/v2/reply/wbi/main", {"type": 1, "oid": aid, "pn": pn, "ps": ps, "sort": 1}, signed=True).get("data") or {}
                return d.get("replies") or []
            raise

    # --------------- raw download ---------------
    def download(
        self,
        url: str,
        dest: Path,
        *,
        max_bytes: int = 200 * 1024 * 1024,
        referer: str = REFERER,
        backup_urls: Iterable[str] | None = None,
        resume: bool = True,
        attempts: int = 3,
        keep_partial: bool = True,
    ) -> bool:
        """Stream `url` to `dest` with Range resume + backupUrl fallback.

        * Writes `<dest>.part` and renames atomically, so a half file never looks done.
        * Sends `Range: bytes=<have>-` when a `.part` exists; a server that answers 200
          (Range ignored) restarts cleanly instead of appending garbage.
        * 403 on the primary CDN falls through to `backupUrl[]` (§7.1.5).
        * URLs never reach argv or the log at info level.
        """
        dest = Path(dest)
        dest.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest.with_suffix(dest.suffix + ".part")
        candidates = [u for u in [url, *(backup_urls or [])] if u]
        if not candidates:
            return False
        last_err: str = ""

        for ci, candidate in enumerate(candidates):
            for attempt in range(max(1, attempts)):
                start = tmp.stat().st_size if (resume and tmp.exists()) else 0
                if start and start > max_bytes:
                    tmp.unlink(missing_ok=True)
                    start = 0
                headers = {"Referer": referer, "User-Agent": UA, "Accept": "*/*"}
                if start:
                    headers["Range"] = f"bytes={start}-"
                try:
                    written = self._stream_to(candidate, tmp, headers, start=start, max_bytes=max_bytes)
                    if written is None:  # 416: our .part is already >= the object
                        tmp.unlink(missing_ok=True)
                        last_err = "range_not_satisfiable"
                        break
                    tmp.replace(dest)
                    return True
                except _RestartDownload:
                    tmp.unlink(missing_ok=True)
                    last_err = "range_ignored"
                    continue
                except BiliError as e:
                    if "too large" in str(e):
                        tmp.unlink(missing_ok=True)
                        log.warning("download aborted, over budget: %s", dest.name)
                        return False
                    last_err = str(e)
                except Exception as e:  # network / protocol
                    last_err = f"{type(e).__name__}: {e}"
                if not keep_partial:
                    tmp.unlink(missing_ok=True)
                if attempt + 1 < attempts:
                    time.sleep(min(2 ** attempt, 8))
            log.info("download url #%s exhausted for %s (%s)", ci + 1, dest.name, last_err[:120])
        log.warning("download failed %s: %s", dest.name, last_err[:200])
        if not keep_partial:
            tmp.unlink(missing_ok=True)
        return False

    def _stream_to(self, url: str, tmp: Path, headers: dict, *, start: int, max_bytes: int,
                   _depth: int = 0) -> int | None:
        """One HTTP attempt. Returns bytes written, or None on 416."""
        if _depth > 5:
            raise BiliError(-1, "too many redirects")
        with self.client.stream("GET", url, headers=headers) as r:
            if r.status_code == 416:
                return None
            if r.status_code in _REDIRECTS:
                loc = r.headers.get("location")
                if loc:
                    return self._stream_to(loc, tmp, headers, start=start, max_bytes=max_bytes,
                                           _depth=_depth + 1)
            if start and r.status_code == 200:
                # Server ignored Range: the bytes we already have are not a prefix.
                raise _RestartDownload()
            if r.status_code in (401, 403, 404):
                raise BiliError(r.status_code, f"HTTP {r.status_code}")
            if r.status_code >= 400:
                raise BiliError(r.status_code, f"HTTP {r.status_code}")
            written = start
            with tmp.open("ab" if start else "wb") as fh:
                for chunk in r.iter_bytes(256 * 1024):
                    written += len(chunk)
                    if written > max_bytes:
                        raise BiliError(-1, "download too large")
                    fh.write(chunk)
        return written

    # --------------- DASH media ---------------
    def download_stream(
        self,
        stream: dict,
        dest: Path,
        *,
        max_bytes: int = 400 * 1024 * 1024,
        referer: str = REFERER,
    ) -> bool:
        """Download one DASH stream (baseUrl + backupUrl[]) to `dest`."""
        urls = stream_urls(stream)
        if not urls:
            return False
        return self.download(urls[0], dest, max_bytes=max_bytes, referer=referer, backup_urls=urls[1:])

    def fetch_video(
        self,
        dash: dict,
        media_dir: Path,
        *,
        profile: str = "480p",
        max_bytes: int = 400 * 1024 * 1024,
    ) -> tuple[Path | None, dict | None]:
        """Download + remux the DASH video stream. Returns (mp4 path, stream meta)."""
        stream = pick_video_stream(dash, profile)
        if not stream:
            return None, None
        raw = Path(media_dir) / "video.m4s"
        if not self.download_stream(stream, raw, max_bytes=max_bytes):
            return None, stream
        out = Path(media_dir) / "video.mp4"
        if not remux(raw, out):
            return (raw if raw.exists() else None), stream
        raw.unlink(missing_ok=True)
        return out, stream

    def fetch_audio(
        self,
        dash: dict,
        media_dir: Path,
        *,
        max_bytes: int = 300 * 1024 * 1024,
    ) -> tuple[Path | None, dict | None]:
        """Download + remux the DASH audio stream to a real .m4a (never a mislabelled .mp3)."""
        stream = pick_audio_stream(dash)
        if not stream:
            return None, None
        raw = Path(media_dir) / "audio.m4s"
        if not self.download_stream(stream, raw, max_bytes=max_bytes):
            return None, stream
        out = Path(media_dir) / "audio.m4a"
        if not remux(raw, out):
            return (raw if raw.exists() else None), stream
        raw.unlink(missing_ok=True)
        return out, stream


class _RestartDownload(Exception):
    """Internal: the server answered 200 to a Range request, so restart from zero."""


def cookies_from_env_or_file(path: Path | None = None) -> dict[str, str]:
    s = get_settings()
    p = path or (s.secrets_dir / "bilibili" / "cookies.json")
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}
