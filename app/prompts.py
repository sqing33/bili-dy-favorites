"""Prompt loading. Prompts are versioned files under prompts/."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from .config import get_settings


@lru_cache(maxsize=64)
def load(name: str) -> str:
    p = Path(get_settings().prompts_dir) / name
    return p.read_text(encoding="utf-8")


def card_prompt() -> tuple[str, str]:
    """Return (text, version)."""
    return load("card-v1.2.md"), "card-v1.2"


def screen_card_prompt() -> tuple[str, str]:
    return load("card_screen_v1.1.md"), "card_screen-v1.1"


def vision_prompt() -> tuple[str, str]:
    return load("vision_frame_v1.0.md"), "vision_frame-v1.0"
