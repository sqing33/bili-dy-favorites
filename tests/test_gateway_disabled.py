"""Unconfigured model calls must stop before loading media or sending HTTP."""
from unittest.mock import Mock

import httpx
import pytest

from app.config import Settings
from app.gateway import client


@pytest.mark.parametrize('url,key', [('', ''), ('', 'dummy'), ('http://127.0.0.1:1', '')])
def test_disabled_gateway_is_local(monkeypatch, tmp_path, url, key):
    settings = Settings(secrets_dir=tmp_path, gateway_base_url=url, gateway_api_key=key)
    monkeypatch.setattr(client, 'get_settings', lambda: settings)
    send = Mock(side_effect=AssertionError('unexpected outbound request'))
    monkeypatch.setattr(httpx.Client, 'send', send)
    with client.Gateway() as gateway:
        for operation in (lambda: gateway.chat([]), lambda: list(gateway.chat_stream([])),
                          lambda: gateway.vision('sample', [tmp_path / 'missing.jpg']),
                          lambda: gateway.transcribe(tmp_path / 'missing.mp3')):
            with pytest.raises(client.GatewayError) as exc:
                operation()
            assert exc.value.code == 'gateway_disabled'
    send.assert_not_called()

    from app import preflight
    monkeypatch.setattr(preflight, 'STRICT', False)
    probe = Mock(return_value=(True, 'ok'))
    monkeypatch.setattr(preflight, 'tcp', probe)
    report = preflight.Report()
    preflight.check_tcp(report, settings)
    assert probe.call_count == 2
    assert not preflight.check_gateway(report, settings)['ok']
    assert not report.fatal
    send.assert_not_called()
