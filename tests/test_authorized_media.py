"""Offline samples: real files/ffmpeg, no platform, model, queue or database calls."""
from __future__ import annotations

import io
import socket
import sys
import time
from types import SimpleNamespace
from unittest.mock import MagicMock, Mock

import pytest
from PIL import Image

from app import queue
from app.pipeline import authorized_media as intake, media, understand


VIDEO = "https://v1.douyinvod.com/sample.mp4"
IMAGE = "https://p1.douyinpic.com/sample.png"


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    monkeypatch.setattr(socket, "getaddrinfo", lambda *a, **kw: pytest.fail("unexpected DNS lookup"))
    monkeypatch.setattr(media.OcrEngine, "available", staticmethod(lambda: True))
    monkeypatch.setattr(media.OcrEngine, "read", staticmethod(lambda path: [{"text": "同一页文字", "score": .9}]))
    monkeypatch.setattr(understand, "Gateway", lambda: pytest.fail("unexpected gateway"))


@pytest.fixture
def pipeline(monkeypatch, tmp_path):
    row = {"platform": "douyin", "item_uid": "douyin:video:123", "content_type": "video",
           "published_revision": 0, "description": "简介", "extra": {}}
    folder = tmp_path / "media" / "douyin" / "douyin_video_123"
    folder.mkdir(parents=True)
    blocks = []
    repo = Mock()
    repo.list_blocks.side_effect = lambda item, rev, kinds=None: [
        b for b in blocks if b["revision"] == rev and (not kinds or b["kind"] in kinds)]
    repo.insert_block.side_effect = lambda item, rev, kind, ordinal, text, **kw: blocks.append(
        dict(revision=rev, kind=kind, ordinal=ordinal, text=text, **kw))
    repo.create_job.return_value = {"id": "card-job"}
    repo.start_build_revision.side_effect = lambda item: row["published_revision"] + 1
    monkeypatch.setattr(understand, "repo", repo)
    monkeypatch.setattr(understand, "fetch_one", lambda *a: row)
    monkeypatch.setattr(understand, "_s", SimpleNamespace(data_dir=tmp_path, vision_calls_per_item=0,
                                                        asr_max_bytes=4_194_304, asr_model="mock"))
    monkeypatch.setattr(understand.assets, "register_asset", Mock())
    monkeypatch.setattr(queue, "enqueue_job", Mock())
    monkeypatch.setenv("KEEP_VIDEO", "0")
    monkeypatch.setenv("BILI_KEEP_VIDEO", "0")
    attach = Mock()
    monkeypatch.setitem(sys.modules, "app.sync_runs", SimpleNamespace(attach_job=attach))
    return SimpleNamespace(row=row, repo=repo, folder=folder, blocks=blocks, attach=attach)


def respond(monkeypatch, body, mime="video/mp4", status=200, **headers):
    conn = MagicMock()
    response = conn.getresponse.return_value.__enter__.return_value
    response.status = status
    response.getheader.side_effect = {"Content-Type": mime, **headers}.get
    response.read1.side_effect = io.BytesIO(body).read1
    monkeypatch.setattr(intake, "_PublicHTTPS", Mock(return_value=conn))
    return conn


def png(color):
    data = io.BytesIO()
    Image.new("RGB", (90, 50), color).save(data, "PNG")
    return data.getvalue()


@pytest.fixture
def clip(tmp_path):
    if not media.have("ffmpeg") or not media.have("ffprobe"):
        pytest.skip("requires ffmpeg and ffprobe")
    path = tmp_path / "sample.mp4"
    code, _, err = media.run([
        "ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i", "testsrc2=s=320x240:r=8:d=3",
        "-f", "lavfi", "-i", "sine=frequency=400:duration=3", "-c:v", "mpeg4", "-c:a", "aac", str(path)])
    assert code == 0, err
    return path.read_bytes()


def test_public_video_retry_uses_saved_download_and_new_audio(monkeypatch, pipeline, clip):
    p = pipeline
    conn = respond(monkeypatch, clip)
    payload = {"play_urls": [VIDEO], "run_id": "run", "ua": "ignored", "referer": "ignored"}
    gateway = MagicMock()
    asr = gateway.return_value.__enter__.return_value.transcribe
    asr.side_effect = [RuntimeError(VIDEO), {"text": "语音内容"}]
    monkeypatch.setattr(understand, "Gateway", gateway)
    (p.folder / "audio.norm.mp3").write_bytes(b"stale")
    understand.run("id", payload=payload)
    p.repo.publish_revision.assert_called_once_with("id", 1, "partial")
    video = next((p.folder / "public").glob("*.mp4"))
    assert video.read_bytes() == clip and not asr.call_args.args[0].exists()
    assert VIDEO not in str(p.repo.mock_calls)
    p.row["published_revision"] = 1
    understand.run("id", payload=payload)
    p.repo.publish_revision.assert_called_with("id", 2, "ready")
    conn.request.assert_called_once_with("GET", "/sample.mp4", headers={"Accept-Encoding": "identity"})
    assert not video.exists()
    assert {b["kind"] for b in p.blocks if b["revision"] == 2} == {"description", "asr", "ocr"}
    assert p.repo.create_job.call_args.kwargs["payload"] == {"item_id": "id", "revision": 2, "run_id": "run"}
    p.attach.assert_called_with("run", "id", "card", {"id": "card-job"}, "card:id:2")


@pytest.mark.parametrize("platform,name", [("douyin", "video.mp4"), ("douyin", "source.mp4"),
                                           ("bilibili", "source.mp4")])
def test_local_video_survives_cleanup_and_uses_legacy_run(monkeypatch, pipeline, clip, platform, name):
    p = pipeline
    p.row["platform"] = platform
    folder = p.folder.parent.parent / platform / p.folder.name
    folder.mkdir(parents=True, exist_ok=True)
    video = folder / name
    video.write_bytes(clip)
    p.row["extra"] = {"play_urls": [VIDEO]}
    gateway = MagicMock()
    gateway.return_value.__enter__.return_value.transcribe.return_value = {"text": "本地语音"}
    monkeypatch.setattr(understand, "Gateway", gateway)
    understand.run("id")
    assert video.read_bytes() == clip
    p.repo.publish_revision.assert_called_once_with("id", 1, "ready")
    p.attach.assert_called_once_with(None, "id", "card", {"id": "card-job"}, "card:id:1")


def test_source_survives_processing_exception_without_leaking_url(pipeline, clip, caplog):
    video = pipeline.folder / "source.mp4"
    video.write_bytes(clip)
    understand.assets.register_asset.side_effect = RuntimeError(VIDEO)
    with pytest.raises(RuntimeError, match="^UNDERSTAND_FAILED$") as exc:
        understand.run("id")
    assert VIDEO not in str(exc.value) + caplog.text + str(pipeline.repo.mock_calls)
    pipeline.repo.publish_revision.assert_not_called()
    assert video.read_bytes() == clip


def test_image_pages_keep_order_and_comment_on_reused_card(pipeline):
    p = pipeline
    p.row["content_type"] = "image_post"
    p.repo.create_job.return_value = None
    images = p.folder / "images"
    images.mkdir()
    (images / "10.png").write_bytes(png("blue"))
    (images / "2.png").write_bytes(png("red"))
    p.repo.insert_block("id", 1, "comment", 0, "评论", producer="platform")
    understand.run("id", payload={"images": [IMAGE], "run_id": "album"})
    pages = [b for b in p.blocks if b["kind"] == "ocr"]
    assert [x["image_index"] for x in pages] == [1, 2]
    assert all("start_ms" not in x for x in pages)
    assert Image.open(p.folder / "public" / "local_001.jpg").getpixel((0, 0))[0] > 200
    assert [b["text"] for b in p.blocks if b["kind"] == "comment"] == ["评论"]
    p.repo.publish_revision.assert_called_once_with("id", 1, "ready")
    p.attach.assert_called_once_with("album", "id", "card", None, "card:id:1")
    queue.enqueue_job.assert_not_called()


def test_public_image_with_restricted_page_is_partial(monkeypatch, pipeline):
    p = pipeline
    p.row["content_type"] = "image_post"
    respond(monkeypatch, png("red"), "image/png")
    understand.run("id", payload={"images": [IMAGE, IMAGE + "?signature=hidden"]})
    assert len([b for b in p.blocks if b["kind"] == "ocr"]) == 1
    p.repo.publish_revision.assert_called_once_with("id", 1, "partial")
    assert "media_restricted" in str(p.repo.mock_calls) and IMAGE not in str(p.repo.mock_calls)


@pytest.mark.parametrize("url", ["http://v.douyinvod.com/item", "https://127.0.0.1/a.mp4",
    "https://evildouyinvod.com/sample.mp4", "https://v.douyinvod.com.evil.test/a",
    "https://user@v.douyinvod.com/x", "https://v.douyinvod.com:444/x", VIDEO + "?token=x",
    "https://v.douyinvod.com/" + "f" * 32 + "/1234abcd/video.mp4", "file:///video.mp4"])
def test_no_request_for_disallowed_inputs(tmp_path, url):
    result = intake.acquire(tmp_path, {}, {"play_urls": [url]})
    assert result.error == "media_restricted" and url not in repr(result)


@pytest.mark.parametrize("addr", ["127.0.0.1", "169.254.169.254", "10.0.0.1", "::1", "::ffff:127.0.0.1"])
def test_mixed_dns_never_connects(monkeypatch, tmp_path, addr):
    monkeypatch.setattr(socket, "getaddrinfo", lambda *a, **kw: [
        (2, 1, 6, "", ("1.1.1.1", 443)), (2, 1, 6, "", (addr, 443))])
    monkeypatch.setattr(socket, "socket", lambda *a: pytest.fail("unexpected socket"))
    assert intake.acquire(tmp_path, {}, {"play_urls": [VIDEO]}).error == "media_restricted"


@pytest.mark.parametrize("status,code", [(302, "media_restricted"), (403, "media_restricted"),
    (410, "media_expired"), (503, "media_unavailable")])
def test_http_failure_keeps_published_revision(monkeypatch, pipeline, status, code):
    p = pipeline
    p.row["published_revision"] = 3
    conn = respond(monkeypatch, b"", status=status, Location="https://localhost/private")
    understand.run("id", payload={"play_urls": [VIDEO]})
    assert p.repo.set_stage.call_args.kwargs["error_code"] == code
    assert VIDEO not in str(p.repo.mock_calls)
    p.repo.publish_revision.assert_not_called()
    p.repo.start_build_revision.assert_not_called()
    assert conn.request.call_count == 1 and not list((p.folder / "public").iterdir())


def test_missing_media_publishes_available_description_only(pipeline):
    understand.run("id")
    assert [b["kind"] for b in pipeline.blocks] == ["description"]
    pipeline.repo.publish_revision.assert_called_once_with("id", 1, "partial")
    assert "no_media" in str(pipeline.repo.mock_calls)


@pytest.mark.parametrize("headers", [{}, {"Content-Length": "500"}])
def test_limit_enforced_before_and_during_stream(monkeypatch, tmp_path, headers):
    monkeypatch.setattr(intake, "VIDEO_BYTES", 10)
    respond(monkeypatch, b"x" * 100, **headers)
    assert intake.acquire(tmp_path, {}, {"play_urls": [VIDEO]}).error == "media_too_large"
    assert not list((tmp_path / "public").iterdir())


def test_timeout_and_bad_content_are_safe(monkeypatch, tmp_path):
    with pytest.raises(intake.MediaError, match="media_timeout"):
        intake._download(VIDEO, tmp_path / "x", image=False, deadline=time.monotonic() - 1)
    respond(monkeypatch, b"#EXTM3U\nhttps://localhost/x")
    assert intake.acquire(tmp_path, {}, {"play_urls": [VIDEO]}).error == "media_invalid"
    assert not list((tmp_path / "public").iterdir())
