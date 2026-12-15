"""Gateway client for an explicitly configured OpenAI-compatible endpoint.

Only three capabilities are used in this project:
  * chat.completions  -> card generation / global overview / QA synthesis
  * audio.transcriptions -> ASR (model=asr-1.0)
  * chat vision (image_url content parts) -> frame understanding

Vector retrieval runs locally and never calls this client.
"""
from __future__ import annotations

import base64
import json
import logging
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable, Iterator

import httpx
from tenacity import retry, retry_if_exception_type, stop_after_attempt, wait_exponential_jitter

from ..config import get_settings

log = logging.getLogger("bdf.gateway")


class GatewayError(RuntimeError):
    def __init__(self, message: str, *, status: int | None = None, body: str = "", code: str = "gateway_error"):
        super().__init__(message)
        self.status = status
        self.body = body[:512]
        self.code = code


class RetryableGatewayError(GatewayError):
    pass


@dataclass
class ChatResult:
    text: str
    model: str
    usage: dict
    latency_ms: int
    raw: dict


class Gateway:
    def __init__(self, base_url: str | None = None, api_key: str | None = None, timeout: float = 120.0):
        s = get_settings()
        self.base_url = (s.gateway_base_url if base_url is None else base_url).strip().rstrip("/")
        self.api_key = api_key if api_key is not None else s.gateway_key
        self._client = httpx.Client(
            base_url=self.base_url,
            timeout=httpx.Timeout(connect=5.0, read=timeout, write=60.0, pool=5.0),
            headers=self._headers(),
            follow_redirects=False,
            trust_env=False,  # never route gateway calls through the host proxy
        )

    def _require_configured(self) -> None:
        if not self.api_key.strip() or not self.base_url:
            raise GatewayError("模型网关未配置，已保留本地证据", code="gateway_disabled")

    def _headers(self) -> dict[str, str]:
        # Deliberately no Content-Type here: the ASR endpoint posts multipart and httpx
        # must generate the boundary itself. A default application/json header silently
        # breaks it — the gateway then ignores `model` and falls back to its own default
        # (observed: "No available channel for model whisper-1").
        h = {"Accept": "application/json"}
        if self.api_key:
            h["Authorization"] = f"Bearer {self.api_key}"
        return h

    def close(self) -> None:
        self._client.close()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()

    # ---------------- chat ----------------
    def chat(
        self,
        messages: list[dict],
        *,
        model: str | None = None,
        temperature: float = 0.2,
        max_tokens: int | None = None,
        json_mode: bool = False,
        timeout: float | None = None,
        _retried: bool = False,
    ) -> ChatResult:
        self._require_configured()
        s = get_settings()
        body: dict[str, Any] = {
            "model": model or s.chat_model,
            "messages": messages,
            "temperature": temperature,
        }
        if max_tokens:
            body["max_tokens"] = max_tokens
        if json_mode:
            body["response_format"] = {"type": "json_object"}
        started = time.monotonic()
        try:
            r = self._client.post("/v1/chat/completions", json=body, timeout=timeout or 120.0)
        except httpx.HTTPError as e:
            raise RetryableGatewayError(f"gateway network error: {e}", code="network") from e
        latency = int((time.monotonic() - started) * 1000)
        if r.status_code in (429, 500, 502, 503, 504):
            raise RetryableGatewayError(f"gateway {r.status_code}", status=r.status_code, body=r.text, code=f"http_{r.status_code}")
        if r.status_code >= 400:
            raise GatewayError(f"gateway {r.status_code}", status=r.status_code, body=r.text, code=f"http_{r.status_code}")
        data = r.json()
        try:
            msg = data["choices"][0]["message"]
        except (KeyError, IndexError, TypeError) as e:
            raise GatewayError("malformed gateway response", body=r.text[:512], code="malformed") from e
        text = msg.get("content") or ""
        finish = (data["choices"][0] or {}).get("finish_reason")
        if not text.strip():
            # This gateway returns reasoning_content and can spend the whole budget on it.
            # One retry with a larger budget; if it is still empty, surface it as an error
            # instead of silently returning "".
            if finish == "length" and not _retried:
                bigger = int((max_tokens or 1200) * 3)
                log.info("empty content with finish_reason=length, retrying with max_tokens=%s", bigger)
                return self.chat(messages, model=model, temperature=temperature, max_tokens=bigger,
                                 json_mode=json_mode, timeout=timeout, _retried=True)
            raise GatewayError(f"empty completion (finish_reason={finish})", body=r.text[:512],
                               code="empty_completion")
        log.info("gateway.chat model=%s tokens=%s latency_ms=%s", data.get("model"), data.get("usage"), latency)
        return ChatResult(text=text, model=data.get("model", body["model"]), usage=data.get("usage") or {}, latency_ms=latency, raw=data)

    def chat_stream(
        self,
        messages: list[dict],
        *,
        model: str | None = None,
        temperature: float = 0.2,
        max_tokens: int | None = None,
        timeout: float | None = None,
    ) -> Iterator[str]:
        """流式 chat：逐段 yield 正文增量（已剔除 reasoning_content）。

        与 chat() 的三点差别：
        - 不支持 json_mode：SSE 与 response_format 的组合在本网关未实测过。
        - 不做「空正文就用 3 倍预算重试」：流式下 finish_reason 只在末尾出现，
          在这里偷偷重发会重复计费，交给调用方降级。
        - reasoning_content 只在 delta 里出现且不进正文，直接忽略。
        """
        self._require_configured()
        s = get_settings()
        body: dict[str, Any] = {
            "model": model or s.chat_model,
            "messages": messages,
            "temperature": temperature,
            "stream": True,
        }
        if max_tokens:
            body["max_tokens"] = max_tokens
        started = time.monotonic()
        try:
            with self._client.stream(
                "POST", "/v1/chat/completions", json=body, timeout=timeout or 120.0
            ) as r:
                if r.status_code >= 400:
                    detail = r.read().decode("utf-8", "replace")[:512]
                    if r.status_code in (429, 500, 502, 503, 504):
                        raise RetryableGatewayError(
                            f"gateway {r.status_code}", status=r.status_code,
                            body=detail, code=f"http_{r.status_code}",
                        )
                    raise GatewayError(
                        f"gateway {r.status_code}", status=r.status_code,
                        body=detail, code=f"http_{r.status_code}",
                    )
                for raw in r.iter_lines():
                    if not raw:
                        continue
                    line = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else raw
                    line = line.strip()
                    if not line.startswith("data:"):
                        continue
                    payload = line[5:].strip()
                    if payload == "[DONE]":
                        break
                    try:
                        chunk = json.loads(payload)
                    except json.JSONDecodeError:
                        continue
                    for ch in chunk.get("choices") or []:
                        delta = ch.get("delta") or {}
                        piece = delta.get("content")
                        if piece:
                            yield piece
        except httpx.HTTPError as e:
            raise RetryableGatewayError(f"gateway network error: {e}", code="network") from e
        log.info("gateway.chat_stream model=%s latency_ms=%s", body["model"],
                 int((time.monotonic() - started) * 1000))

    # ---------------- vision ----------------
    def vision(
        self,
        prompt: str,
        image_paths: Iterable[Path],
        *,
        model: str | None = None,
        json_mode: bool = False,
        max_tokens: int = 1200,
    ) -> ChatResult:
        self._require_configured()
        s = get_settings()
        parts: list[dict] = [{"type": "text", "text": prompt}]
        for p in image_paths:
            b64 = base64.b64encode(Path(p).read_bytes()).decode()
            parts.append({"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}})
        return self.chat(
            [{"role": "user", "content": parts}],
            model=model or s.vision_model,
            temperature=0.1,
            max_tokens=max_tokens,
            json_mode=json_mode,
            timeout=120.0,
        )

    # ---------------- asr ----------------
    def transcribe(self, audio_path: Path, *, model: str | None = None, language: str = "zh") -> dict:
        self._require_configured()
        s = get_settings()
        path = Path(audio_path)
        if path.stat().st_size > s.asr_max_bytes:
            raise GatewayError(f"audio too large: {path.stat().st_size}", code="asr_too_large")
        started = time.monotonic()
        try:
            with path.open("rb") as fh:
                r = self._client.post(
                    "/v1/audio/transcriptions",
                    files={"file": (path.name, fh, "audio/mpeg")},
                    data={"model": model or s.asr_model, "language": language, "temperature": "0"},
                    timeout=httpx.Timeout(connect=5.0, read=300.0, write=120.0, pool=5.0),
                )
        except httpx.HTTPError as e:
            raise RetryableGatewayError(f"asr network error: {e}", code="network") from e
        latency = int((time.monotonic() - started) * 1000)
        if r.status_code in (429, 500, 502, 503, 504):
            raise RetryableGatewayError(f"asr {r.status_code}", status=r.status_code, body=r.text, code=f"http_{r.status_code}")
        if r.status_code >= 400:
            raise GatewayError(f"asr {r.status_code}", status=r.status_code, body=r.text, code=f"http_{r.status_code}")
        data = r.json()
        log.info("gateway.asr model=%s latency_ms=%s chars=%s", s.asr_model, latency, len(data.get("text", "")))
        return data


def retrying_chat(gw: Gateway, messages: list[dict], **kw) -> ChatResult:
    @retry(
        retry=retry_if_exception_type(RetryableGatewayError),
        stop=stop_after_attempt(4),
        wait=wait_exponential_jitter(initial=1, max=8),
        reraise=True,
    )
    def _call() -> ChatResult:
        return gw.chat(messages, **kw)

    return _call()


def parse_json_object(text: str) -> dict:
    """Extract the first JSON object from an LLM reply (handles ```json fences)."""
    t = text.strip()
    if t.startswith("```"):
        t = reflow_fence(t)
    try:
        return json.loads(t)
    except json.JSONDecodeError:
        pass
    start = t.find("{")
    end = t.rfind("}")
    if start != -1 and end > start:
        try:
            return json.loads(t[start : end + 1])
        except json.JSONDecodeError:
            pass
    raise GatewayError("model did not return JSON", code="bad_json")


def reflow_fence(t: str) -> str:
    lines = t.splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines)
