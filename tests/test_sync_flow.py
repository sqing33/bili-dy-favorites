"""Real PG, FFmpeg and FastAPI. No live platforms or model requests."""
from datetime import datetime
from unittest.mock import MagicMock, Mock
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app import db, scheduler, worker
from app.collectors import bilibili as bili, douyin as dy
from app.main import app
from app.models import NormalizedItem
from app.pipeline import card, media, report, understand
from app.search import rag
from app.store import repo


class Sample:
    def __init__(self, platform):
        self.platform = platform
        prefix = str(uuid4().int)[:13]
        self.keys = [prefix + str(i) for i in range(7)]
        self.folders_by_id = {prefix + '7': self.keys[:3], prefix + '8': self.keys[2:5]}
        self.store = dy.DouyinStore()
        self.store.state_ok = lambda: True
        self.store.risk_open = lambda: False
        self.store.account_state = lambda: {}

    def folders(self, *args):
        if self.platform == 'douyin':
            return [dy.Folder(fid, '样本' + fid, len(ids)) for fid, ids in self.folders_by_id.items()]
        return [dict(id=fid, title='样本' + fid, media_count=len(ids)) for fid, ids in self.folders_by_id.items()]

    def folder_ids(self, fid):
        return [dict(bvid=k) for k in self.folders_by_id[fid]]

    def folder_page(self, fid, cursor, *args):
        if self.platform == 'douyin':
            ids = self.folders_by_id[fid]
            page = ids[:2] if cursor == '0' else ids[2:]
            return dy.ItemPage([dy.ListItem(k) for k in page], '2', cursor == '0')
        return dict(medias=self.folder_ids(fid), has_more=False)

    def view(self, key):
        return dict(title='样本' + key, duration=3, desc='公开课程', pages=[
            dict(page=i+1, cid=i+10) for i in range(2 if key == self.keys[2] else 1)])

    def detail(self, key):
        if key == self.keys[6]:
            raise dy.DouyinError(dy.DELETED, '已删除')
        return dict(aweme_id=key, desc='样本' + key, video={'duration': 3000})

    def comments(self, key):
        return [{'text': '配套资料'}]

    def collect(self):
        n = 0
        while jobs := repo.claim_jobs('collect', limit=1, platform=self.platform):
            job = jobs[0]
            payload = job['payload']
            n += int(job['stage'] == 'collect_item')
            if self.platform == 'douyin':
                dy.handle_ingest(job, store=self.store, session=self, sleep=lambda _: None)
                assert not self.store.pg_failures, self.store.last_pg_error
            elif job['stage'] == 'discover':
                bili._discover_folders(job, payload, self, {'mid': 123})
            else:
                bili._ingest_view(job, payload, self, payload['bvid'])
        return n


def drain(queue):
    count = 0
    while jobs := repo.claim_jobs(queue, limit=1):
        worker.dispatch(jobs[0])
        count += 1
    return count


@pytest.mark.parametrize('platform', ['bilibili', 'douyin'])
def test_sync_to_evidence_and_recovery(platform, tmp_path, monkeypatch):
    client = TestClient(app)
    sample = Sample(platform)
    keys = sample.keys
    # Expected (verbatim quote, start_ms) per source and zero-based part, independent of job order.
    if platform == 'bilibili':
        quotes = {
            (keys[0], 0): ('蓝色水壶放在窗边', 200),
            (keys[1], 0): ('烘焙杏仁先预热烤箱', 350),
            (keys[2], 0): ('剪裁布料要顺着纹理', 450),
            (keys[2], 1): ('缝制口袋记得留出折边', 650),
            (keys[3], 0): ('雨后山径冒出蘑菇', 300),
            (keys[4], 0): ('调整光圈可以虚化背景', 800),
            (keys[5], 0): ('紫色风筝飞过山谷', 950),
        }
    else:
        quotes = {
            (keys[0], 0): ('桂花糖浆淋在米糕上', 700),
            (keys[1], 0): ('沿着河岸寻找白鹭', 900),
            (keys[2], 0): ('木雕打磨需要细砂纸', 1100),
            (keys[3], 0): ('晨跑结束记得拉伸小腿', 1300),
            (keys[4], 0): ('陶土花盆底部留排水孔', 1500),
            (keys[5], 0): ('夜空中能看见北斗七星', 1700),
        }
    monkeypatch.setattr(bili, '_mark_ok', lambda: None)
    monkeypatch.setattr(dy, 'in_collect_window', lambda: True)
    monkeypatch.setattr(understand._s, 'data_dir', tmp_path)
    monkeypatch.setattr(understand._s, 'vision_calls_per_item', 0)
    offline = Mock(side_effect=RuntimeError('offline'))
    monkeypatch.setattr(card, '_call_llm', offline)
    monkeypatch.setattr(rag, 'Gateway', offline)
    monkeypatch.setattr(media.OcrEngine, 'available', staticmethod(lambda: True))
    monkeypatch.setattr(media.OcrEngine, 'read', staticmethod(lambda _: [{'text': '板书内容', 'score': .98}]))
    gateway = MagicMock()
    asr = gateway.return_value.__enter__.return_value.transcribe
    # Synthetic ASR only. More than 320 tokens keep the next segment in its own search chunk.
    lead_in = '这段模拟转写用于演示课程开场。' * 25
    monkeypatch.setenv('ASR_SLICE_FALLBACK', '0')
    if platform == 'douyin':
        audio_quotes = {}
        chunks = {}

        def split_audio(audio, out_dir, seconds):
            # Douyin extracts audio in a temporary directory under the item's media directory.
            phrase, start_ms = audio_quotes[audio.parent.parent]
            first, second = out_dir / 'first.mp3', out_dir / 'second.mp3'
            chunks[first] = (lead_in, start_ms)
            chunks[second] = (phrase, 3000 - start_ms)
            return [first, second]

        monkeypatch.setattr(understand._s, 'asr_max_bytes', 1)
        monkeypatch.setattr(media, 'split_audio', split_audio)
        monkeypatch.setattr(media, 'audio_duration_ms', lambda path: chunks[path][1])
        asr.side_effect = lambda path: {'text': chunks[path][0]}
    else:
        asr.return_value = {'text': ''}
    monkeypatch.setattr(understand, 'Gateway', gateway)
    if not media.have('ffmpeg') or not media.have('ffprobe'):
        pytest.skip('requires FFmpeg and ffprobe')

    def subtitles(row, ni, *args):
        # One short subtitle needs ASR. A failed first attempt must preserve this segment.
        phrase, start_ms = quotes[ni.platform_item_id, ni.part_index]
        end = start_ms + 500 if ni.platform_item_id == keys[3] else 3000
        repo.insert_block(str(row['id']), 1, 'cc', 0, phrase, start_ms=start_ms, end_ms=end,
                          producer='platform', lang='zh')

    monkeypatch.setattr(bili, '_fetch_assets', subtitles)

    def sync():
        res = client.post('/api/v1/sync', json={'platforms': [platform], 'all_folders': True})
        assert res.status_code == 202
        return res.json()

    rid = sync()['run_id']
    assert sync()['jobs_created'] == 0
    assert sample.collect() == 5
    status_url = '/api/v1/sync/' + rid

    def status():
        response = client.get(status_url)
        assert response.status_code == 200
        return response.json()

    before = status()
    assert before['summary']['discovered'] == 5
    assert before['summary']['searchable'] == 0 and before['state'] == 'running'
    assert before['summary']['stored'] == (6 if platform == 'bilibili' else 5)
    assert '同步结果' in client.get('/collect/runs/' + rid).text
    folders = list(sample.folders_by_id)
    scopes = {}
    for fid in folders:
        col = db.fetch_one('SELECT id FROM bdf.collections WHERE platform=%s AND platform_collection_id=%s',
                           (platform, fid))
        scopes[fid] = {'platform': platform, 'collection_id': str(col['id'])}
    item_ids = {(i['source_key'], i['part_index']): i['item_id'] for i in before['items']}
    assert item_ids.keys() == quotes.keys() - {(keys[5], 0)}
    assert len(set(item_ids.values())) == len(item_ids)
    for item in before['items']:
        if item['source_key'] == sample.keys[2]:
            assert db.fetch_one('SELECT count(*) AS n FROM bdf.collection_items WHERE item_id=%s AND active',
                                (item['item_id'],))['n'] == 2

    def supply(item):
        path = tmp_path / 'media' / platform / item['item_uid'].replace(':', '_') / 'source.mp4'
        if platform == 'douyin':
            audio_quotes[path.parent] = quotes[item['source_key'], item['part_index']]
        path.parent.mkdir(parents=True, exist_ok=True)
        code, _, err = media.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'lavfi', '-i',
                                  'testsrc2=s=320x240:r=8:d=3', '-f', 'lavfi', '-i',
                                  'sine=frequency=400:duration=3', '-c:v', 'mpeg4', '-c:a', 'aac', str(path)])
        assert code == 0, err
        return path

    for item in before['items']:
        if platform == 'bilibili' or item['source_key'] != sample.keys[3]:
            supply(item)
    assert drain('media') == (6 if platform == 'bilibili' else 5)
    assert status()['summary']['searchable'] == 0
    failed = repo.claim_jobs('index', limit=1)[0]
    repo.fail_job(failed['id'], 'CARD_FAILED', 'sample')
    drain('index')
    current = status()
    assert current['summary']['failed_items'] == 1, current
    target = next(it for it in current['items'] if it['retry_id'])
    assert target['retry_id'] == str(failed['id'])
    # A later incremental run must still expose the original failed step.
    again = sync()['run_id']
    assert sample.collect() == 0
    later = client.get('/api/v1/sync/' + again).json()
    assert later['summary']['failed_items'] == 1
    assert [it['retry_id'] for it in later['items'] if it['retry_id']] == [target['retry_id']]
    assert client.post('/api/v1/jobs/' + target['retry_id'] + '/retry').is_success
    assert drain('index') == 1
    partial = next(it for it in status()['items'] if it['result'] == 'partial')
    assert partial['source_key'] == sample.keys[3]
    assert 'source.mp4' in client.get('/collect/runs/' + rid).text

    def transcript(item_id):
        response = client.get('/api/v1/items/' + item_id + '/transcript')
        assert response.status_code == 200
        return [(s['text'], s['start_ms']) for s in response.json()['segments']]

    if platform == 'douyin':
        assert not transcript(partial['item_id'])
        path = supply(partial)
    else:
        assert transcript(partial['item_id']) == [quotes[keys[3], 0]]
        # Supplemental ASR starts at zero, before the retained short subtitle.
        asr.return_value = {'text': lead_in + '补充识别的后半句'}
    retry = status_url + '/items/' + partial['item_id'] + '/retry'
    assert client.post(retry).status_code == 202
    assert client.post(retry).status_code == 409
    assert drain('media') == drain('index') == 1
    if platform == 'douyin':
        assert path.exists() and asr.call_count == 10
    else:
        assert asr.call_count == 2
        assert (lead_in + '补充识别的后半句', 0) in transcript(partial['item_id'])
    after = status()
    assert after['summary']['searchable'] == (6 if platform == 'bilibili' else 5), after
    assert after['summary']['unavailable'] == 0
    assert after['state'] == 'done'

    def allowed_ids(fid):
        return {item_id for (key, _), item_id in item_ids.items() if key in sample.folders_by_id[fid]}

    def check_evidence(item):
        source = item['source_key'], item['part_index']
        item_id = item_ids[source]
        assert item['item_id'] == item_id
        phrase, start_ms = quotes[source]
        assert start_ms > 0
        detail = client.get('/api/v1/items/' + item_id).json()
        assert detail['card'] and detail['item']['item_id'] == item_id
        assert detail['item']['platform_item_id'] == source[0]
        assert (phrase, start_ms) in transcript(item_id)
        assert phrase in client.get('/items/' + item_id).text
        for fid, members in sample.folders_by_id.items():
            if source[0] not in members:
                continue
            for mode in ('lexical', 'vector', 'hybrid'):
                params = dict(scopes[fid], q=phrase, mode=mode)
                result = client.get('/api/v1/search', params=params).json()
                assert result['mode_used'] == ('lexical_only' if mode == 'lexical' else mode)
                hits = result['hits']
                assert {h['item_id'] for h in hits} <= allowed_ids(fid)
                matches = {(h['item_id'], h['start_ms']) for h in hits
                           if h['doc_type'] == 'transcript' and phrase in h['snippet']}
                assert matches == {(item_id, start_ms)}, (params, matches)

    for item in after['items']:
        check_evidence(item)
    from app.main import _recent_runs
    assert next(r for r in _recent_runs() if r['id'] == rid)['summary'] == after['summary']
    scope = scopes[folders[0]]
    phrase, start_ms = quotes[keys[0], 0]
    answer = client.post('/api/v1/ask', json={'question': phrase, 'scope': dict(scope, mode='hybrid')}).json()
    assert {h['item_id'] for h in answer['citations']} <= allowed_ids(folders[0])
    assert any(h['item_id'] == item_ids[keys[0], 0] and h['start_ms'] == start_ms
               and phrase in h['quote'] for h in answer['citations'])
    for page in ('items', 'search', 'ask'):
        assert client.get('/' + page, params=dict(scope, page_size=2, page=2)).is_success
    repeat = sync()['run_id']
    assert sample.collect() == 0
    assert client.get('/api/v1/sync/' + repeat).json()['summary']['reused'] == after['summary']['stored']
    sample.folders_by_id[folders[0]].insert(0, sample.keys[5])
    added_url = '/api/v1/sync/' + sync()['run_id']
    assert sample.collect() == 1
    fresh = next(i for i in client.get(added_url).json()['items'] if i['source_key'] == sample.keys[5])
    assert fresh['item_id'] not in item_ids.values()
    item_ids[keys[5], 0] = fresh['item_id']
    supply(fresh)
    assert drain('media') == drain('index') == 1
    added = client.get(added_url).json()
    assert added['state'] == 'done'
    assert added['summary']['reused'] == after['summary']['stored']
    assert added['summary']['searchable'] == after['summary']['searchable'] + 1
    check_evidence(next(i for i in added['items'] if i['source_key'] == keys[5]))
    sync()
    assert sample.collect() == drain('media') == drain('index') == 0
    if platform == 'douyin':
        for fid in folders:
            sample.folders_by_id[fid].insert(0, sample.keys[6])
        unavailable = sync()['run_id']
        assert sample.collect() == 1
        gone = client.get('/api/v1/sync/' + unavailable).json()
        assert gone['state'] == 'partial' and gone['summary']['unavailable'] == 1
        bad = next(i for i in gone['items'] if i['result'] == 'unavailable')
        assert bad['reason'] and not bad['retry_id']
        assert db.fetch_one('SELECT count(*) AS n FROM bdf.collection_items WHERE item_id=%s',
                            (bad['item_id'],))['n'] == 2
        sync()
        assert sample.collect() == drain('media') == drain('index') == 0


def test_schedule_and_closed_period_reports(monkeypatch):
    client = TestClient(app)
    clock = scheduler.get_scheduler()
    moment = datetime(2030, 1, 7, 9, 15)
    monkeypatch.setattr(repo, 'get_account_state', lambda _: {'state': 'OK'})
    monkeypatch.setattr(report, '_llm_section', Mock(side_effect=report.LlmUnavailable('offline')))
    monkeypatch.setenv('REPORT_TO_VAULT', '0')
    plan = '/api/v1/sync-schedules'
    assert not any(p['enabled'] for p in client.get(plan).json()['schedules'])
    assert not clock.sync_once(moment)
    settings = dict(platform='douyin', enabled=True, run_at='09:15')
    try:
        assert client.post(plan, json=settings).is_success
        first = clock.sync_once(moment)['douyin']
        assert first['jobs_created'] == 1
        assert not clock.sync_once(moment)
        job = repo.claim_jobs('collect', limit=1)[0]
        assert job['payload']['mode'] == 'incremental'
        repo.block_job(job['id'], 'WINDOW_CLOSED', 'WINDOW_CLOSED')
        assert client.post('/api/v1/jobs/' + str(job['id']) + '/resume').is_success
        assert repo.claim_jobs('collect', limit=1)[0]['id'] == job['id']
        repo.finish_job(job['id'])
        assert client.get('/recap').is_success
    finally:
        db.execute("DELETE FROM bdf.sync_schedules WHERE platform='douyin'")
    source = repo.upsert_item(NormalizedItem(platform='douyin', platform_item_id='202002030010',
        url='https://www.douyin.com/video/202002030010', title='离线回顾样本'))
    db.execute("UPDATE bdf.items SET first_seen_at='2020-02-03 12:00:00+08' WHERE id=%s", (source['id'],))
    for kind in ('daily', 'weekly'):
        body = {'kind': kind, 'period': '2020-02-03', 'force': True}
        url = '/api/v1/reports/generate'
        assert client.post(url, json=body).status_code == 202
        assert not client.post(url, json=body).json()['created']
        assert drain('index') == 1
        existing = client.post(url, json=dict(body, force=False)).json()
        assert not existing['created']
        download = client.get('/api/v1/reports/' + existing['report_id'] + '.md').text
        assert source['title'] in download and '本期新增 1 条收藏' in download
        page = client.get('/recap', params=body)
        assert page.is_success and body['period'] in page.text
        assert '/items/' + str(source['id']) in page.text
