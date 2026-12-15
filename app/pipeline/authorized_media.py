"""Anonymous, bounded Douyin media intake. No browser, proxy, or ambient auth."""
from __future__ import annotations

import hashlib
import http.client
import ipaddress
import re
import socket
import ssl
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlsplit

from . import media

VIDEO_BYTES = 512 * 1024**2
IMAGE_BYTES = 12 * 1024**2
MAX_IMAGES = 12
MAX_SECONDS = 120
HOSTS = ("douyinvod.com", "douyinpic.com", "byteimg.com")
HINTS = {
    "no_media": "缺少可用素材，请补充本地视频或图文原图后重试。",
    "media_restricted": "媒体不允许匿名访问，请提供合法可用的本地素材后重试。",
    "media_expired": "公开素材已过期或不存在，请更新素材后重试。",
    "media_invalid": "素材格式或内容无效，请更换本地素材后重试。",
    "media_too_large": "素材超出大小或数量限制，请精简后重试。",
    "media_timeout": "公开素材下载超时，请稍后重试。",
    "media_unavailable": "暂时无法读取素材，请稍后重试。",
    "ffprobe_missing": "缺少 ffprobe，请安装后重试。",
}


class MediaError(Exception):
    """Only stable codes may leave the download boundary."""


def _target(url: str) -> tuple[str, str]:
    if not isinstance(url, str) or len(url) > 2048 or not re.fullmatch(r"[!-~]+", url):
        raise MediaError("media_restricted")
    try:
        parsed = urlsplit(url)
        host = parsed.hostname or ""
    except ValueError:
        raise MediaError("media_restricted") from None
    # Accept only direct CDN object paths. Never strip a signature and try again.
    if (parsed.scheme != "https" or parsed.netloc.lower() not in (host, host + ":443")
            or not re.fullmatch(r"[a-z0-9.-]+", host)
            or not any(host == domain or host.endswith("." + domain) for domain in HOSTS)
            or parsed.query or parsed.fragment or not re.fullmatch(r"/[\w./~-]+", parsed.path)
            or ".." in parsed.path or "//" in parsed.path
            or re.search(r"/(?:[\da-f]{32,}/[\da-f]{8,}|(?:auth|token|sign|signature|expires)[._/-])",
                         parsed.path, re.I)):
        raise MediaError("media_restricted")
    return host, parsed.path


def public_urls(urls, *, preserve_positions=False):
    result = []
    for url in urls:
        try:
            _target(url)
        except MediaError:
            if preserve_positions:
                result.append("")
        else:
            result.append(url)
    return result


class _PublicHTTPS(http.client.HTTPSConnection):
    def connect(self) -> None:
        # Check every answer, then use the exact sockaddr, never resolve the name again.
        answers = socket.getaddrinfo(self.host, 443, type=socket.SOCK_STREAM)
        if not answers:
            raise MediaError("media_unavailable")
        for _, _, _, _, addr in answers:
            ip = ipaddress.ip_address(addr[0])
            if (not ip.is_global or ip.is_multicast or ip.is_reserved or ip.is_loopback
                    or ip.is_link_local or getattr(ip, "ipv4_mapped", None)):
                raise MediaError("media_restricted")
        family, kind, proto, _, addr = answers[0]
        with socket.socket(family, kind, proto) as sock:
            sock.settimeout(self.timeout)
            sock.connect(addr)
            self.sock = self._context.wrap_socket(sock, server_hostname=self.host)


def _download(url: str, dest: Path, *, image: bool, deadline: float) -> None:
    host, path = _target(url)
    limit = IMAGE_BYTES if image else VIDEO_BYTES
    timeout = min(15, deadline - time.monotonic())
    if timeout <= 0:
        raise MediaError("media_timeout")
    conn = _PublicHTTPS(host, timeout=timeout, context=ssl.create_default_context())
    try:
        conn.request("GET", path, headers={"Accept-Encoding": "identity"})
        with conn.getresponse() as response:
            if response.status in (404, 410):
                raise MediaError("media_expired")
            if response.status in (401, 403, 429, 451) or 300 <= response.status < 400:
                raise MediaError("media_restricted")
            if response.status != 200:
                raise MediaError("media_unavailable")
            mime = response.getheader("Content-Type", "").split(";")[0].strip().lower()
            types = ("image/jpeg", "image/png", "image/webp") if image else ("video/mp4",)
            if (mime not in (*types, "application/octet-stream")
                    or response.getheader("Content-Encoding", "identity").lower() != "identity"):
                raise MediaError("media_invalid")
            length = response.getheader("Content-Length")
            expected = int(length) if length is not None else None
            if expected is not None and expected > limit:
                raise MediaError("media_too_large")
            size = 0
            with dest.open("wb") as out:
                while True:
                    if time.monotonic() >= deadline:
                        raise MediaError("media_timeout")
                    chunk = response.read1(64 * 1024)
                    if not chunk:
                        break
                    size += len(chunk)
                    if size > limit:
                        raise MediaError("media_too_large")
                    out.write(chunk)
            if not size or (expected is not None and size != expected):
                raise MediaError("media_invalid")
    except TimeoutError:
        raise MediaError("media_timeout") from None
    except (OSError, ValueError, http.client.HTTPException):
        raise MediaError("media_unavailable") from None
    finally:
        conn.close()


@dataclass
class Intake:
    source: Path | None = None
    probe: media.Probe = field(default_factory=media.Probe)
    images: list[media.Frame] = field(default_factory=list)
    public: bool = False
    error: str | None = None


def _check_file(path: Path, limit: int) -> None:
    if path.is_symlink() or not path.is_file() or not path.stat().st_size:
        raise MediaError("media_invalid")
    if path.stat().st_size > limit:
        raise MediaError("media_too_large")


def _check_video(path: Path) -> media.Probe:
    _check_file(path, VIDEO_BYTES)
    with path.open("rb") as f:
        if f.read(12)[4:8] != b"ftyp":
            raise MediaError("media_invalid")
    probe = media.probe(path)
    if not probe.ok or not probe.has_video:
        raise MediaError("ffprobe_missing" if probe.error == "ffprobe_missing" else "media_invalid")
    if (probe.width or 0) * (probe.height or 0) > 16_777_216 or (probe.duration_ms or 0) > 7_200_000:
        raise MediaError("media_too_large")
    return probe


def _remote(url: str, folder: Path, index: int, deadline: float) -> tuple[Path, media.Probe]:
    # Distinguish replacement media from a retry. Never put the URL in an asset or path.
    digest = hashlib.sha256(url.encode()).hexdigest()[:24]
    path = folder / (f"image_{index:03}_{digest}.jpg" if index else f"video_{digest}.mp4")
    if path.exists():
        if not index:
            return path, _check_video(path)
        _check_file(path, IMAGE_BYTES)
        return path, media.Probe()
    with tempfile.TemporaryDirectory(dir=folder) as staging:
        part = Path(staging) / "download.part"
        _download(url, part, image=bool(index), deadline=deadline)
        if index:
            normalized = Path(staging) / "image.jpg"
            if not media.prepare_image(part, normalized):
                raise MediaError("media_invalid")
            _check_file(normalized, IMAGE_BYTES)
            normalized.replace(path)
            return path, media.Probe()
        probe = _check_video(part)
        part.replace(path)
        return path, probe


def _local_images(folder: Path) -> list[Path]:
    directory = folder / "images"
    if directory.is_symlink() or directory.resolve().parent != folder.resolve():
        raise MediaError("media_restricted")
    files = [p for p in (directory if directory.is_dir() else folder).iterdir()
             if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")
             and (p.parent == directory or re.fullmatch(r"(?:image[_-]?)?\d+", p.stem, re.I))]
    return sorted(files, key=lambda p: [int(x) if x.isdigit() else x.lower()
                                        for x in re.split(r"(\d+)", p.name)])


def acquire(folder: Path, row: dict, payload: dict) -> Intake:
    """Use only fixed paths in this item's directory. Local inputs always win."""
    result = Intake()
    album = row.get("content_type") == "image_post"
    key = "images" if album else "play_urls"
    urls = payload.get(key) or (row.get("extra") or {}).get(key) or []
    if not isinstance(urls, list):
        urls = []
    cache = folder / "public"
    if cache.is_symlink() or cache.resolve().parent != folder.resolve():
        return Intake(error="media_restricted")
    cache.mkdir(exist_ok=True, parents=True)
    deadline = time.monotonic() + MAX_SECONDS
    try:
        if not album:
            for name in ("source.mp4", "video.mp4"):
                path = folder / name
                if path.exists():
                    try:
                        return Intake(source=path, probe=_check_video(path))
                    except MediaError as exc:
                        result.error = str(exc)
            if result.error:
                return result
            for url in urls[:6]:
                try:
                    _target(url)
                except MediaError as exc:
                    result.error = str(exc)
                    continue
                try:
                    path, probe = _remote(url, cache, 0, deadline)
                    return Intake(source=path, probe=probe, public=True)
                except MediaError as exc:
                    result.error = str(exc)
                    if result.error not in ("media_expired", "media_unavailable"):
                        break
        else:
            local = _local_images(folder)
            sources = local or urls
            result.public = not local
            if len(sources) > MAX_IMAGES:
                result.error = "media_too_large"
            for index, source in enumerate(sources[:MAX_IMAGES], 1):
                if not local:
                    try:
                        _target(source)
                    except MediaError as exc:
                        result.error = str(exc)
                        continue
                try:
                    if local:
                        _check_file(source, IMAGE_BYTES)
                        path = cache / f"local_{index:03}.jpg"
                        if path.is_symlink() or not media.prepare_image(source, path):
                            raise MediaError("media_invalid")
                    else:
                        path, _ = _remote(source, cache, index, deadline)
                    width, height = media.image_size(path)
                    if not width or not height:
                        raise MediaError("media_invalid")
                    result.images.append(media.Frame(index, path, 0, "image", width=width, height=height))
                except MediaError as exc:
                    result.error = str(exc)
                    if not local and result.error in ("media_restricted", "media_timeout"):
                        break
    except MediaError as exc:
        result.error = str(exc)
    except (OSError, ValueError, OverflowError):
        result.error = "media_unavailable"
    if not result.images and not result.source and not result.error:
        result.error = "no_media"
    return result
