"""Domain helpers shared by collectors, pipeline and API."""
from __future__ import annotations

import hashlib
import re
import unicodedata
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

PLATFORMS = ("bilibili", "douyin")
CONTENT_TYPES = ("video", "image_post", "article", "opus", "bangumi", "cheese", "audio")


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def sha256_hex(s: str | bytes) -> str:
    if isinstance(s, str):
        s = s.encode("utf-8")
    return hashlib.sha256(s).hexdigest()


def content_hash(
    *,
    platform: str,
    platform_item_id: str,
    part_id: str,
    content_type: str,
    url: str,
    title: str,
    description: str | None,
    author_id: str | None,
    published_at: datetime | None,
    duration_ms: int | None,
) -> str:
    """Stable hash; deliberately excludes volatile stats (play/like counts)."""
    payload = "|".join(
        [
            platform,
            platform_item_id,
            part_id,
            content_type,
            url,
            title,
            description or "",
            author_id or "",
            published_at.isoformat() if published_at else "",
            str(duration_ms or 0),
        ]
    )
    return sha256_hex(payload)


def make_item_uid(platform: str, kind: str, key: str, part: str = "") -> str:
    uid = f"{platform}:{kind}:{key}"
    if part:
        uid += f":{part}"
    return uid


def storage_key(item_uid: str) -> str:
    return item_uid.replace(":", "_")


def slugify(text: str, limit: int = 80) -> str:
    t = unicodedata.normalize("NFC", text)
    t = re.sub(r'[/\\:*?"<>|\s]+', "-", t).strip("-")
    return t[:limit] or "untitled"


def norm_tag(text: str) -> str:
    t = unicodedata.normalize("NFC", text).strip().replace(" ", "-")
    t = re.sub(r"[#^|\[\]]", "", t)
    return t[:64]


@dataclass
class NormalizedItem:
    platform: str
    platform_item_id: str
    part_id: str = ""
    part_index: int = 0
    content_type: str = "video"
    url: str = ""
    canonical_url: str | None = None
    title: str = ""
    author_name: str | None = None
    author_id: str | None = None
    published_at: datetime | None = None
    duration_ms: int | None = None
    description: str | None = None
    stats: dict | None = None
    extra: dict | None = None

    @property
    def item_uid(self) -> str:
        kind = {
            "video": "video",
            "image_post": "video",
            "article": "article",
            "opus": "opus",
            "bangumi": "bangumi",
            "cheese": "cheese",
            "audio": "audio",
        }.get(self.content_type, "video")
        return make_item_uid(self.platform, kind, self.platform_item_id, self.part_id)

    def hash(self) -> str:
        return content_hash(
            platform=self.platform,
            platform_item_id=self.platform_item_id,
            part_id=self.part_id,
            content_type=self.content_type,
            url=self.url,
            title=self.title,
            description=self.description,
            author_id=self.author_id,
            published_at=self.published_at,
            duration_ms=self.duration_ms,
        )


def ms_to_label(ms: int | None) -> str:
    if ms is None:
        return ""
    s = max(0, int(ms // 1000))
    h, rem = divmod(s, 3600)
    m, sec = divmod(rem, 60)
    if h:
        return f"{h:02d}:{m:02d}:{sec:02d}"
    return f"{m:02d}:{sec:02d}"


def timestamp_url(platform: str, url: str, start_ms: int | None) -> str | None:
    if start_ms is None:
        return None
    sec = max(0, int(start_ms // 1000))
    if platform == "bilibili":
        sep = "&" if "?" in url else "?"
        return f"{url}{sep}t={sec}"
    return None
