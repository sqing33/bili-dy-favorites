"""Foreground launcher for a single-machine installation, including Windows."""
from __future__ import annotations

import os
import signal
import subprocess
import sys
import time

from .config import get_settings
from .store.migrate import migrate


def main() -> int:
    required = ('PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'REDIS_URL')
    missing = [key for key in required if not os.environ.get(key, '').strip()]
    if missing:
        raise SystemExit('请先配置 config/local.env，缺少 ' + ', '.join(missing))
    settings = get_settings()
    host = '127.0.0.1'
    services = [
        ('app.collectors.bilibili', '--serve', '--worker', '--host', host, '--port', '8011'),
        ('app.collectors.douyin', '--serve', '--worker', '--host', host, '--port', '8010'),
        ('app.worker', '--queue', 'media'),
        ('app.worker', '--queue', 'index'),
        ('uvicorn', 'app.main:app', '--host', host, '--port', str(settings.app_port)),
    ]
    settings.ensure_dirs()
    migrate()
    # Share the same process-local fallback across all five children.
    env = dict(os.environ, INTERNAL_TOKEN=settings.internal_token,
               BILI_COLLECTOR_URL=f'http://{host}:8011', DOUYIN_COLLECTOR_URL=f'http://{host}:8010')
    children = []
    try:
        for args in services:
            children.append(subprocess.Popen([sys.executable, '-m', *args], env=env))
        print(f'正在启动 http://{host}:{settings.app_port} ，按 Ctrl+C 停止全部服务。', flush=True)
        while True:
            for child in children:
                if child.poll() is not None:
                    print(f'{child.args[2]} 提前退出，正在关闭其他进程。', file=sys.stderr)
                    return child.returncode or 1
            time.sleep(0.5)
    except KeyboardInterrupt:
        return 0
    finally:
        for child in reversed(children):
            if child.poll() is None:
                child.terminate()
        for child in children:
            try:
                child.wait(timeout=8)
            except subprocess.TimeoutExpired:
                child.kill()
                child.wait()


if __name__ == '__main__':
    signal.signal(signal.SIGTERM, signal.default_int_handler)
    sys.exit(main())
