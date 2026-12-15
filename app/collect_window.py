"""Shared Shanghai collection hours for Douyin's scheduler and collector."""
from __future__ import annotations

import re
from datetime import datetime
from zoneinfo import ZoneInfo

from .config import get_settings

SHANGHAI = ZoneInfo("Asia/Shanghai")


def parse_collect_window(spec: str | None = None) -> tuple[tuple[int, int], tuple[int, int]]:
    """`COLLECT_WINDOW=08:30-23:30` → ((8,30),(23,30))。解析不了就全天。"""
    raw = (spec if spec is not None else get_settings().collect_window) or ""
    m = re.match(r"^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$", raw)
    if not m:
        return (0, 0), (24, 0)
    a = (int(m.group(1)), int(m.group(2)))
    b = (int(m.group(3)), int(m.group(4)))
    return a, b


def in_collect_window(now: datetime | None = None) -> bool:
    """窗口外不发页面 API（§7.2.5）。跨零点窗口（22:00-06:00）也支持。"""
    now = now or datetime.now(SHANGHAI)
    local = now.astimezone(SHANGHAI) if now.tzinfo else now.replace(tzinfo=SHANGHAI)
    (sh, sm), (eh, em) = parse_collect_window()
    cur = local.hour * 60 + local.minute
    start = sh * 60 + sm
    end = eh * 60 + em
    if start == end:
        return True
    if start < end:
        return start <= cur < end
    return cur >= start or cur < end


def window_label() -> str:
    (sh, sm), (eh, em) = parse_collect_window()
    if (sh, sm) == (eh, em) or (sh, sm, eh, em) == (0, 0, 24, 0):
        return "上海时间全天"
    day = "次日" if (sh, sm) > (eh, em) else ""
    return f"上海时间 {sh:02}:{sm:02}（含）至{day} {eh:02}:{em:02}（不含）"
