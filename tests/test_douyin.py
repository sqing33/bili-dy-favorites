"""M2.0 抖音采集的离线测试。

**不碰真实网络、不启浏览器、不需要登录态。** 覆盖方案 §7.2 里那几条最容易回退的线：

* §7.2.3 webpack 骨架 —— 真的把 JS 丢进 node 的 `vm` 里跑，验证取 require、挑 moduleId、
  导出名被压缩改名时的兜底、以及三路都失败时的 `MODULE_NOT_FOUND`。
* §7.2.4 字段归一化 —— aweme_detail 的形状（desc / author.{uid,nickname,sec_uid} /
  create_time / statistics / play_addr / bit_rate / cover / music / images / share_url /
  anchor_info）。
* §7.2.5 错误码表 —— 412 / 验证码 / 403 / 429 / DELETED·PRIVATE·GEO 各自落到哪个动作。
* 断点续跑 —— 跑到一半中断，重启后从 `collect_cursors` 继续且不重复入库。
* 风控 fail-closed —— 0 次自动重试、`PAUSED_NEEDS_HUMAN`、`risk_events` 有记录。
* 日预算、采集窗口、PG 不可用走 spool、抖音条目写 `collection_items`。

只有最后一个用例碰真实 PG（游标 + collection_items 的 round-trip），它自带 teardown，
不会往共享测试库留脏行。
"""
from __future__ import annotations

import json
import shutil
import subprocess
import uuid
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import pytest

from app.collectors import douyin as dy
from app.models import NormalizedItem

SHANGHAI = ZoneInfo("Asia/Shanghai")
NODE = shutil.which("node")
requires_node = pytest.mark.skipif(NODE is None, reason="node 不可用，跳过真 JS 骨架测试")

#: 采集窗口在测试里恒为「开」——否则晚上跑测试会全红。真正的窗口逻辑单独测。
_REAL_IN_COLLECT_WINDOW = dy.in_collect_window


@pytest.fixture(autouse=True)
def _window_always_open(monkeypatch):
    monkeypatch.setattr(dy, "in_collect_window", lambda now=None: True)


# ===================================================================== fixtures
AWEME_DETAIL = {
    "aweme_id": "7300000000000000001",
    "desc": "用 ComfyUI 搭一个可复用工作流 https://example.com/workflow 记得三连",
    "create_time": 1700000000,
    "author": {"uid": "1234567", "nickname": "显存焦虑的猫", "sec_uid": "MS4wLjABAAAAsec"},
    "statistics": {"digg_count": 1234, "comment_count": 56, "collect_count": 78,
                   "share_count": 9, "play_count": 100000},
    "video": {
        "duration": 61000,
        "play_addr": {"url_list": ["https://v.example/play-1.mp4", "https://v.example/play-2.mp4"]},
        "bit_rate": [
            {"play_addr": {"url_list": ["https://v.example/br-720.mp4"]}},
            {"play_addr": {"url_list": ["https://v.example/play-1.mp4"]}},
        ],
        "origin_cover": {"url_list": ["https://c.example/origin.jpg"]},
        "cover": {"url_list": ["https://c.example/cover.jpg"]},
        "dynamic_cover": {"url_list": ["https://c.example/dyn.jpg"]},
    },
    "music": {"title": "原声", "author": "显存焦虑的猫",
              "play_url": {"url_list": ["https://m.example/m.mp3"]}},
    "images": None,
    "share_url": "https://www.douyin.com/video/7300000000000000001",
    "anchor_info": {"type": 3, "extra": {"url": "https://anchor.example/x"}, "title": "工作流下载"},
    "status": {"is_delete": 0, "private_status": 0},
}

IMAGE_POST_DETAIL = {
    "aweme_id": "7300000000000000002",
    "desc": "图文教程：三个步骤",
    "create_time": 1700000100,
    "author": {"uid": "42", "nickname": "图文号", "sec_uid": "SEC42"},
    "statistics": {"digg_count": 1, "comment_count": 2, "collect_count": 3,
                   "share_count": 4, "play_count": 5},
    "video": {"duration": 0, "play_addr": {"url_list": []}},
    "images": [
        {"display_image": {"url_list": ["https://i.example/d1.jpg"]},
         "url_list": ["https://i.example/raw1.jpg"]},
        {"url_list": ["https://i.example/raw2.jpg"]},
    ],
    "image_post_info": {"display_image": {"url_list": ["https://i.example/cover-display.jpg"]}},
    "status": {"is_delete": 0},
}

COMMENT_PAYLOAD = {
    "status_code": 0,
    "comments": [
        {"cid": "c1", "text": "显存不够的时候先降分辨率", "digg_count": 12, "create_time": 1700000200,
         "user": {"nickname": "路人甲"},
         "reply_comment": [{"cid": "c1-1", "text": "正解", "digg_count": 1,
                            "user": {"nickname": "路人乙"}}]},
        {"cid": "c2", "text": "已收藏", "digg_count": 0, "create_time": 1700000300,
         "user": {"nickname": "路人丙"}},
    ],
    "cursor": 20,
    "has_more": 1,
}


# ===================================================================== fakes
class FakeSpool:
    def __init__(self) -> None:
        self.records: list[tuple[str, dict]] = []

    def append(self, kind: str, record: dict) -> Path:
        self.records.append((kind, dict(record)))
        return Path("/tmp") / f"{kind}.jsonl"

    def kinds(self) -> list[str]:
        return [k for k, _ in self.records]


class FakeRepo:
    """repo 替身：记录调用，并按真实语义维护 items / links / cursors。"""

    def __init__(self, *, pg_down: bool = False, quota_ok: bool = True) -> None:
        self.pg_down = pg_down
        self.quota_ok = quota_ok
        self.calls: list[str] = []
        self.items: dict[str, dict] = {}
        self.item_inserts = 0
        self.item_upserts = 0
        self.collections: dict[str, dict] = {}
        self.links: list[tuple[str, str]] = []
        self.cursors: dict[tuple[str, str, str], dict] = {}
        self.blocks: list[dict] = []
        self.jobs: list[dict] = []
        self.risk: list[dict] = []
        self.account: dict | None = None
        self.stages: list[tuple] = []
        self.quota_calls: list[tuple] = []
        self.finish_calls: list[str] = []
        self.block_calls: list[tuple] = []
        self.fail_calls: list[tuple] = []
        self.retry_calls: list[tuple] = []

    # -------------------------------------------------- 内部
    def _rec(self, name: str) -> None:
        self.calls.append(name)
        if self.pg_down:
            raise RuntimeError("PG down (test)")

    # -------------------------------------------------- 游标
    def get_cursor(self, platform, collection_key, cursor_key="default"):
        self._rec("get_cursor")
        return self.cursors.get((platform, collection_key, cursor_key))

    def touch_cursor(self, platform, collection_key, cursor_key, value, has_more, last_item=None):
        self._rec("touch_cursor")
        self.cursors[(platform, collection_key, cursor_key)] = {
            "platform": platform, "collection_key": collection_key, "cursor_key": cursor_key,
            "cursor_value": value, "has_more": bool(has_more), "last_item_key": last_item,
        }
        return True

    def clear_cursor(self, platform, collection_key, cursor_key="default"):
        self._rec("clear_cursor")
        self.cursors.pop((platform, collection_key, cursor_key), None)
        return True

    # -------------------------------------------------- 配额
    def consume_quota(self, platform, bucket, limit, amount=1):
        self._rec("consume_quota")
        self.quota_calls.append((platform, bucket, limit, amount))
        return self.quota_ok

    # -------------------------------------------------- 风控 / 账号态
    def record_risk(self, platform, kind, severity, *, signal=None, detail=None, job_id=None,
                    incident_dir=None):
        self._rec("record_risk")
        row = {"platform": platform, "kind": kind, "severity": severity, "signal": signal,
               "detail": dict(detail or {}), "job_id": job_id, "incident_dir": incident_dir}
        self.risk.append(row)
        return row

    def has_open_risk(self, platform):
        self._rec("has_open_risk")
        return bool(self.risk)

    def set_account_state(self, platform, state, **kwargs):
        self._rec("set_account_state")
        self.account = {"platform": platform, "state": state, **kwargs}
        return self.account

    def get_account_state(self, platform):
        self._rec("get_account_state")
        return self.account

    # -------------------------------------------------- 事实
    def upsert_collection(self, platform, kind, platform_collection_id, name, *,
                          owner_platform_id=None, item_count=0, raw=None):
        self._rec("upsert_collection")
        row = {"id": str(uuid.uuid4()), "platform": platform, "kind": kind,
               "platform_collection_id": platform_collection_id, "name": name,
               "item_count": item_count, "raw": dict(raw or {})}
        self.collections[str(platform_collection_id)] = row
        return row

    def upsert_item(self, item):
        self._rec("upsert_item")
        uid = item.item_uid
        self.item_upserts += 1
        if uid in self.items:
            return dict(self.items[uid])
        self.item_inserts += 1
        row = {"id": str(uuid.uuid4()), "item_uid": uid,
               "platform_item_id": item.platform_item_id, "published_revision": 0, "extra": item.extra}
        self.items[uid] = row
        return dict(row)

    def link_item(self, collection_id, item_id, position=None):
        self._rec("link_item")
        pair = (str(collection_id), str(item_id))
        if pair not in self.links:
            self.links.append(pair)
        return None

    def insert_block(self, item_id, revision, kind, ordinal, text, **kwargs):
        self._rec("insert_block")
        self.blocks.append({"item_id": str(item_id), "revision": revision, "kind": kind,
                            "ordinal": ordinal, "text": text, **kwargs})
        return None

    def ensure_stage_state(self, item_id, platform):
        self._rec("ensure_stage_state")
        return {"item_id": str(item_id), "platform": platform}

    def set_stage(self, item_id, stage, status, **kwargs):
        self._rec("set_stage")
        self.stages.append((str(item_id), stage, status, kwargs))
        return None

    # -------------------------------------------------- 任务
    def create_job(self, **kwargs):
        self._rec("create_job")
        row = {"id": str(uuid.uuid4()), "status": "queued", **kwargs}
        self.jobs.append(row)
        return row

    def finish_job(self, job_id):
        self._rec("finish_job")
        self.finish_calls.append(str(job_id))
        return None

    def block_job(self, job_id, reason, code=None):
        self._rec("block_job")
        self.block_calls.append((str(job_id), reason, code))
        return True

    def fail_job(self, job_id, code, error=None, retry_in_s=None):
        self._rec("fail_job")
        self.fail_calls.append((str(job_id), code, error, retry_in_s))
        return "retry_wait"

    def retry_later(self, job_id, delay_s, code=None, error=None):
        self._rec("retry_later")
        self.retry_calls.append((str(job_id), delay_s, code, error))
        return True


class FakePage:
    """够 assert_no_verification 用的页面替身。"""

    def __init__(self, *, url="https://www.douyin.com/user/self?showTab=favorite_collection",
                 title="抖音 - 我的收藏", body="我的收藏 共 3 个收藏夹",
                 frames=(), title_error=None, evaluate_error=None) -> None:
        self.url = url
        self._title = title
        self.body = body
        self.frames = list(frames)
        self._title_error = title_error
        self._evaluate_error = evaluate_error
        self.evaluated: list[str] = []
        self.goto_url = None

    def title(self):
        if self._title_error:
            raise RuntimeError(self._title_error)
        return self._title

    def evaluate(self, js):
        self.evaluated.append(js)
        if self._evaluate_error:
            raise RuntimeError(self._evaluate_error)
        return self.body

    def wait_for_timeout(self, ms):
        return None

    def goto(self, url, **kwargs):
        self.goto_url = url

    def query_selector_all(self, selector):
        return []


class FakeSession:
    """DouyinSession 的替身：只提供 handlers 用到的那几个方法。"""

    def __init__(self, *, folders=None, pages=None, detail=None, comments=None,
                 detail_error=None, page=None) -> None:
        self._folders = folders or []
        self._pages = pages or {}
        self._detail = detail
        self._comments = comments or []
        self._detail_error = detail_error
        self.page = page or FakePage()
        self.detail_calls: list[str] = []
        self.folder_page_calls: list[tuple[str, str]] = []
        self.incidents: list[str] = []

    def folders(self):
        return list(self._folders)

    def folder_page(self, folder_id, cursor):
        self.folder_page_calls.append((str(folder_id), str(cursor)))
        page = self._pages.get((str(folder_id), str(cursor)))
        if page is None:
            raise dy.DouyinError(dy.PAGE_CHANGED,
                                 f"fixture 没有 folder={folder_id} cursor={cursor}")
        return page

    def detail(self, aweme_id):
        self.detail_calls.append(str(aweme_id))
        if self._detail_error is not None:
            raise self._detail_error
        return self._detail

    def comments(self, aweme_id):
        return list(self._comments)

    def capture_incident(self, code):
        self.incidents.append(code)
        return f"/tmp/incident-{code}"

    def check_fingerprint_consistency(self):
        return {"ua": "UA/1.0", "expected_ua": "UA/1.0", "drift": False}


# ===================================================================== helpers
def make_store(tmp_path: Path, *, repo: FakeRepo | None = None, spool: FakeSpool | None = None,
               fetch_all=None, execute=None) -> dy.DouyinStore:
    """构造一个不碰 PG 的 DouyinStore（state.json 用 tmp 里的假登录态）。"""
    state = tmp_path / "state.json"
    state.write_text(json.dumps({
        "cookies": [{"name": "sessionid", "value": "x", "domain": ".douyin.com"}],
        "origins": [],
    }), encoding="utf-8")
    store = dy.DouyinStore(
        repo_mod=repo if repo is not None else FakeRepo(),
        spool_mod=spool if spool is not None else FakeSpool(),
        state_file=state,
        db_fetch_all=fetch_all if fetch_all is not None else (lambda sql, params=(): []),
        db_execute=execute if execute is not None else (lambda sql, params=(): 0),
    )
    store.enqueued: list[dict] = []
    store.enqueue = lambda job: (store.enqueued.append(dict(job)), True)[1]  # type: ignore[assignment]
    return store


def list_item(aweme_id: str, title: str = "标题") -> dy.ListItem:
    return dy.ListItem(aweme_id=aweme_id, title=title, desc=title,
                       author_name="作者", duration_ms=1000, raw={"awemeId": aweme_id})


def item_page(ids: list[str], cursor: str, has_more: bool) -> dy.ItemPage:
    return dy.ItemPage(items=[list_item(i) for i in ids], cursor=cursor,
                       has_more=has_more, status_code=0)


def job_row(stage: str = "discover", payload: dict | None = None) -> dict:
    return {"id": str(uuid.uuid4()), "stage": stage, "payload": payload or {}}


def _node_eval(api_js: str, fixture_js: str, *, init_js: str | None = None) -> dict:
    """把 init script + 页面 fixture + api 调用一起丢进 node 的 vm 里跑真 JS。"""
    init = dy.WEBPACK_INIT_SCRIPT if init_js is None else init_js
    script = """
const vm = require('node:vm');
const sandbox = { window: {}, setInterval: () => 0, clearInterval: () => {}, console };
vm.createContext(sandbox);
vm.runInContext(%s, sandbox);
vm.runInContext(%s, sandbox);
Promise.resolve(vm.runInContext(%s, sandbox))
  .then(r => process.stdout.write(JSON.stringify({ ok: true, result: r })))
  .catch(e => process.stdout.write(JSON.stringify({ ok: false, error: String((e && e.stack) || e) })));
""" % (json.dumps(init), json.dumps(fixture_js), json.dumps(api_js))
    proc = subprocess.run([NODE, "-e", script], capture_output=True, text=True, timeout=60)
    out = (proc.stdout or "").strip()
    assert out, f"node 无输出：{proc.stderr[:500]}"
    return json.loads(out)


#: 页面 fixture：一个只含 collects/list 的干扰模块 + 一个同时含两条路径的目标模块。
FIXTURE_BOTH_PATHS = """
window.webpackChunkdouyin_web = [];
function makeRequire() {
  const req = function (id) {
    const factory = req.m[id];
    if (!factory) throw new Error('module not found: ' + id);
    const module = { exports: {} };
    factory(module, module.exports, req);
    return module.exports;
  };
  req.m = {};
  return req;
}
const req = makeRequire();
req.m['111'] = function (module, exports, require) {
  const P = '/aweme/v1/web/collects/list/';
  module.exports = { other: function () { return P; } };
};
req.m['222'] = function (module, exports, require) {
  const A = '/aweme/v1/web/collects/list/';
  const B = '/aweme/v1/web/collects/video/list/';
  module.exports = {
    So: async function (p) {
      return { statusCode: 0, cursor: 20, hasMore: false, echo: p,
               data: [{ collectionFolderId: 0, collectionFolderName: '默认收藏', videoTotal: 2 },
                      { collectionFolderId: '731', collectionFolderName: 'AI 教程', videoTotal: 5 }] };
    },
    d6: async function (p) {
      return { statusCode: 0, cursor: 40, hasMore: true, echo: p,
               data: [{ awemeId: '7001', itemTitle: '第一条', desc: 'd',
                        authorInfo: { nickname: '作者' }, video: { duration: 12000 } }] };
    }
  };
};
window.webpackChunkdouyin_web.push([['chunk-a'], {}, req]);
"""

#: 导出名被压缩改名的 fixture：没有任何模块同时含两条路径，但导出函数源码里有 video/list。
FIXTURE_EXPORT_RENAMED = """
window.webpackChunkdouyin_web = [];
const req = function (id) {
  const module = { exports: {} };
  req.m[id](module, module.exports, req);
  return module.exports;
};
req.m = {};
req.m['333'] = function (module, exports, require) {
  module.exports = {
    zz: async function (p) {
      const url = '/aweme/v1/web/collects/video/list/';
      return { statusCode: 0, cursor: 60, hasMore: false, url: url, echo: p,
               data: [{ awemeId: '9001' }] };
    }
  };
};
window.webpackChunkdouyin_web.push([['c'], {}, req]);
"""

#: chunk[2] 是 webpack runtime 回调（没有 .m），不能当 require 用。
FIXTURE_RUNTIME_CALLBACK = """
window.webpackChunkdouyin_web = [];
window.webpackChunkdouyin_web.push([['c'], {}, function (__webpack_require__) {
  __webpack_require__.m = { '9': function () {} };
}]);
"""


# ===================================================================== §7.2.3 webpack 骨架
@requires_node
def test_webpack_init_script_captures_page_require():
    """init script 必须从 chunk push 里拿到页面自己的 __webpack_require__。"""
    out = _node_eval("(() => ({ has: typeof window.__dy_require,"
                     " m: Object.keys((window.__dy_require || {}).m || {}) }))()",
                     FIXTURE_BOTH_PATHS)
    assert out["ok"], out
    assert out["result"]["has"] == "function"
    assert sorted(out["result"]["m"]) == ["111", "222"]


@requires_node
def test_webpack_picks_module_containing_both_paths():
    """§7.2.3：挑出工厂源码同时含 /collects/list/ 与 /collects/video/list/ 的 moduleId。"""
    out = _node_eval(dy.build_api_js("So", {"cursor": 0, "offset": 20},
                                    export_marker=dy.API_COLLECTS_LIST), FIXTURE_BOTH_PATHS)
    assert out["ok"], out
    res = out["result"]
    assert res["ok"] is True
    assert res["module"] == "222"
    assert res["how"] == "module"
    assert res["export"] == "So"
    # Python 镜像必须挑出同一个 id
    assert dy.select_module_id({
        "111": "const P='/aweme/v1/web/collects/list/';",
        "222": "const A='/aweme/v1/web/collects/list/';const B='/aweme/v1/web/collects/video/list/';",
    }) == res["module"]
    # 参数原样传到页面函数，游标/休眠留在 Python 侧
    assert res["res"]["echo"] == {"cursor": 0, "offset": 20}
    page = dy.parse_folder_page(res["res"])
    assert [f.folder_id for f in page.folders] == ["0", "731"]
    assert page.folders[1].name == "AI 教程"
    assert page.has_more is False


@requires_node
def test_webpack_d6_passes_collects_id_and_cursor():
    out = _node_eval(dy.build_api_js("d6", {"collectsId": "731", "cursor": 20, "offset": 20},
                                    export_marker=dy.API_COLLECTS_VIDEO_LIST), FIXTURE_BOTH_PATHS)
    assert out["ok"], out
    res = out["result"]
    assert res["module"] == "222" and res["export"] == "d6"
    assert res["res"]["echo"] == {"collectsId": "731", "cursor": 20, "offset": 20}
    page = dy.parse_item_page(res["res"])
    assert [i.aweme_id for i in page.items] == ["7001"]
    assert page.cursor == "40" and page.has_more is True


@requires_node
def test_webpack_falls_back_to_export_scan_when_name_minified():
    """导出名被压缩改名时，扫导出对象里源码含路径的函数兜底（§7.2.3）。"""
    out = _node_eval(dy.build_api_js("d6", {"collectsId": "9", "cursor": 0, "offset": 20},
                                    export_marker=dy.API_COLLECTS_VIDEO_LIST),
                     FIXTURE_EXPORT_RENAMED)
    assert out["ok"], out
    res = out["result"]
    assert res["ok"] is True
    assert res["how"] == "export"
    assert res["module"] == "333"
    assert res["export"] == "zz"
    assert [i.aweme_id for i in dy.parse_item_page(res["res"]).items] == ["9001"]


@requires_node
def test_webpack_module_not_found_when_page_pushed_nothing():
    out = _node_eval(dy.build_api_js("So", {"cursor": 0, "offset": 20},
                                    export_marker=dy.API_COLLECTS_LIST), "void 0;")
    assert out["ok"], out
    assert out["result"]["error"] == "MODULE_NOT_FOUND"
    assert out["result"]["stage"] == "require"


@requires_node
def test_webpack_module_not_found_when_no_module_matches():
    fixture = """
window.webpackChunkdouyin_web = [];
const req = function (id) { return req.m[id]; };
req.m = { '1': function () { return { nothing: 1 }; } };
window.webpackChunkdouyin_web.push([['c'], {}, req]);
"""
    out = _node_eval(dy.build_api_js("So", {"cursor": 0, "offset": 20},
                                    export_marker=dy.API_COLLECTS_LIST), fixture)
    assert out["ok"], out
    assert out["result"]["error"] == "MODULE_NOT_FOUND"
    assert out["result"]["stage"] == "module"


@requires_node
def test_webpack_runtime_callback_is_not_mistaken_for_require():
    """chunk[2] 可能是 runtime 回调而不是 require；存进去会遮住后面真正的 require。"""
    out = _node_eval("(() => typeof window.__dy_require)()", FIXTURE_RUNTIME_CALLBACK)
    assert out["ok"], out
    assert out["result"] == "undefined"


def test_build_api_js_is_injectable_and_quotes_params():
    """参数走 JSON 编码，收藏夹名里的引号/换行不会把 JS 拼坏。"""
    js = dy.build_api_js("So", {"collectsId": 'a"b\nc', "cursor": 0, "offset": 20})
    assert 'a\"b' in js or 'a\\"b' in js
    assert "window.__dy_require" in js
    assert dy.API_COLLECTS_LIST in js and dy.API_COLLECTS_VIDEO_LIST in js


# ===================================================================== 解析
def test_parse_folder_page_keeps_zero_id_and_skips_empty():
    page = dy.parse_folder_page({
        "status_code": 0,
        "data": [
            {"collectionFolderId": 0, "collectionFolderName": "默认收藏", "videoTotal": 2},
            {"collectionFolderId": "731", "collectionFolderName": "AI", "videoTotal": 5,
             "cover": {"url_list": ["https://c/x.jpg"]}},
            {"collectionFolderName": "没有 id"},
            {"collectionFolderId": "", "collectionFolderName": "空 id"},
        ],
        "cursor": 20, "has_more": 1,
    })
    assert [f.folder_id for f in page.folders] == ["0", "731"]
    assert page.folders[0].video_total == 2
    assert page.folders[1].cover == "https://c/x.jpg"
    assert page.cursor == "20" and page.has_more is True


class _JsonResponse:
    def __init__(self, payload):
        self._payload = payload

    def json(self):
        return self._payload


def _bare_session(page=None):
    import types

    s = dy.DouyinSession(store=types.SimpleNamespace(state_file=None))
    s.page = page or FakePage()
    s._before = lambda what: None
    s._trigger_more = lambda: None
    s.has_require = lambda: False
    s._folders_from_dom = lambda: []
    return s


def test_folders_treats_explicit_empty_list_as_valid_empty_state():
    """接口明确返回 0 个收藏夹（页面「暂无收藏夹」）不是改版，别 PAGE_CHANGED。"""
    s = _bare_session()
    s.capture.add(dy.API_COLLECTS_LIST,
                  _JsonResponse({"status_code": 0, "data": [], "cursor": 0, "has_more": 0}),
                  200, "xhr")
    assert s.folders() == []


def test_folders_still_blocks_when_no_path_returns_anything():
    s = _bare_session()
    with pytest.raises(dy.DouyinError) as ei:
        s.folders()
    assert ei.value.code == dy.PAGE_CHANGED


def test_goto_retries_once_when_spa_navigation_destroys_context():
    class FlakyPage(FakePage):
        def __init__(self):
            super().__init__()
            self.evaluate_calls = 0

        def evaluate(self, js):
            self.evaluate_calls += 1
            if self.evaluate_calls == 1:
                raise RuntimeError("Execution context was destroyed, most likely because of a navigation")
            return self.body

    s = _bare_session()
    s.page = FlakyPage()
    s.goto("https://www.douyin.com/user/self")
    assert s.page.evaluate_calls == 2


def test_goto_still_fails_closed_when_probe_keeps_failing():
    s = _bare_session(page=FakePage(evaluate_error="Execution context was destroyed"))
    with pytest.raises(dy.DouyinError) as ei:
        s.goto("https://www.douyin.com/user/self")
    assert ei.value.code == dy.RISK_VERIFY
    assert ei.value.signal == "probe_failed"


def test_parse_item_page_tolerates_camel_snake_and_nested_data():
    camel = dy.parse_item_page({"statusCode": 0, "hasMore": True, "cursor": 5,
                                "data": [{"awemeId": "1", "itemTitle": "t",
                                          "authorInfo": {"nickname": "n"},
                                          "video": {"duration": 1500}}]})
    assert [i.aweme_id for i in camel.items] == ["1"]
    assert camel.items[0].author_name == "n" and camel.items[0].duration_ms == 1500
    snake = dy.parse_item_page({"status_code": 0, "has_more": False, "cursor": 0,
                                "data": {"aweme_list": [{"aweme_id": "2", "desc": "d"}]}})
    assert [i.aweme_id for i in snake.items] == ["2"]
    assert snake.items[0].title == ""
    assert snake.has_more is False


def test_extract_aweme_detail_requires_matching_id():
    payload = {"status_code": 0, "aweme_detail": AWEME_DETAIL}
    assert dy.extract_aweme_detail(payload, "7300000000000000001") is not None
    assert dy.extract_aweme_detail(payload, "999") is None
    assert dy.extract_aweme_detail({"status_code": 0}, "1") is None


def test_parse_comments_keeps_inline_replies():
    out = dy.parse_comments(COMMENT_PAYLOAD)
    assert [c["cid"] for c in out] == ["c1", "c1-1", "c2"]
    assert out[1]["reply_to"] == "c1"
    assert out[0]["user"] == "路人甲" and out[0]["digg"] == 12


# ===================================================================== §7.2.4 归一化
def test_normalize_aweme_detail_maps_every_required_field():
    ni = dy.normalize_aweme_detail(AWEME_DETAIL)
    assert ni.platform == "douyin"
    assert ni.platform_item_id == "7300000000000000001"
    assert ni.content_type == "video"
    assert ni.title.startswith("用 ComfyUI")
    assert ni.author_name == "显存焦虑的猫"
    assert ni.author_id == "1234567"
    assert ni.extra["sec_uid"] == "MS4wLjABAAAAsec"
    assert ni.published_at == datetime.fromtimestamp(1700000000, tz=timezone.utc)
    assert ni.extra["published_at_local"].endswith("+08:00")
    assert ni.duration_ms == 61000
    assert ni.stats == {"digg_count": 1234, "comment_count": 56, "collect_count": 78,
                        "share_count": 9, "play_count": 100000}
    # 封面顺序 origin_cover → video_cover → cover → dynamic_cover
    assert ni.extra["cover"] == "https://c.example/origin.jpg"
    # play_addr 在前，bit_rate 在后，重复的 play-1 只留一份
    assert ni.extra["play_urls"] == ["https://v.example/play-1.mp4",
                                     "https://v.example/play-2.mp4",
                                     "https://v.example/br-720.mp4"]
    assert ni.extra["music"]["title"] == "原声"
    assert ni.extra["music"]["play_urls"] == ["https://m.example/m.mp3"]
    assert ni.url == "https://www.douyin.com/video/7300000000000000001"
    assert ni.canonical_url == "https://www.douyin.com/video/7300000000000000001"
    urls = [l["url"] for l in ni.extra["links"]]
    assert "https://example.com/workflow" in urls
    assert "https://anchor.example/x" in urls
    assert ni.extra["duration_missing"] is False


def test_normalize_image_post_switches_content_type_and_note_url():
    ni = dy.normalize_aweme_detail(IMAGE_POST_DETAIL)
    assert ni.content_type == "image_post"
    assert ni.canonical_url.endswith("/note/7300000000000000002")
    # display_image 优先
    assert ni.extra["images"] == ["https://i.example/cover-display.jpg",
                                  "https://i.example/d1.jpg",
                                  "https://i.example/raw1.jpg",
                                  "https://i.example/raw2.jpg"]
    assert ni.duration_ms is None
    assert ni.extra["duration_missing"] is True
    assert ni.extra["duration_note"] == dy.DURATION_MISSING


def test_normalize_falls_back_to_synthesised_share_url():
    detail = dict(AWEME_DETAIL)
    detail.pop("share_url")
    ni = dy.normalize_aweme_detail(detail)
    assert ni.url == "https://www.douyin.com/video/7300000000000000001"


def test_pick_cover_priority_and_duration_guard():
    assert dy.pick_cover({"dynamic_cover": {"url_list": ["d"]},
                          "cover": {"url_list": ["c"]}}) == "c"
    assert dy.pick_cover({}) is None
    ni = dy.normalize_aweme_detail({**AWEME_DETAIL, "video": {"duration": -1}})
    assert ni.duration_ms is None and ni.extra["duration_missing"] is True


def test_detail_unavailable_reason():
    assert dy.detail_unavailable_reason({"status": {"is_delete": 1}}) == "deleted"
    assert dy.detail_unavailable_reason({"status": {"private_status": 1}}) == "private"
    assert dy.detail_unavailable_reason({}, page_text="该作品已被删除") == "deleted"
    assert dy.detail_unavailable_reason({}, page_text="仅作者可见") == "private"
    assert dy.detail_unavailable_reason({}, page_text="你所在地区无法查看") == "region"
    assert dy.detail_unavailable_reason(AWEME_DETAIL) is None


def test_normalized_item_hash_ignores_volatile_stats():
    a = dy.normalize_aweme_detail(AWEME_DETAIL)
    b = dy.normalize_aweme_detail({**AWEME_DETAIL,
                                   "statistics": {**AWEME_DETAIL["statistics"], "digg_count": 999999}})
    assert a.hash() == b.hash()


# ===================================================================== §7.2.5 错误码表
def test_error_table_covers_plan_codes():
    for code in (dy.AUTH_EXPIRED, dy.RISK_VERIFY, dy.CAPTCHA, dy.RATE_LIMITED, dy.HTTP_403,
                 dy.MEDIA_403, dy.PAGE_CHANGED, dy.MODULE_NOT_FOUND, dy.DETAIL_TIMEOUT,
                 dy.DELETED, dy.PRIVATE, dy.GEO, dy.MEDIA_INVALID, dy.DURATION_MISSING,
                 dy.UNKNOWN_STATUS, dy.DISK_LOW, dy.DB_BUSY, dy.AUTH_MISSING,
                 dy.PLAYWRIGHT_MISSING, dy.BAD_PAYLOAD, dy.DOUYIN_ERROR):
        assert code in dy.ERROR_ACTIONS, code
    assert dy.ERROR_ACTIONS[dy.RATE_LIMITED].kind == dy.ACTION_COOLDOWN
    assert dy.ERROR_ACTIONS[dy.RATE_LIMITED].cooldown_s == 1800
    for code in (dy.RISK_VERIFY, dy.CAPTCHA, dy.HTTP_403, dy.UNKNOWN_STATUS):
        assert dy.ERROR_ACTIONS[code].kind == dy.ACTION_PAUSE_RISK, code
    for code in (dy.DELETED, dy.PRIVATE, dy.GEO):
        assert dy.ERROR_ACTIONS[code].kind == dy.ACTION_UNAVAILABLE, code
    assert dy.UNAVAILABLE_BY_CODE == {dy.DELETED: "deleted", dy.PRIVATE: "private",
                                      dy.GEO: "region"}
    assert dy.ERROR_ACTIONS[dy.DB_BUSY].kind == dy.ACTION_RETRY
    assert dy.ERROR_ACTIONS[dy.DISK_LOW].kind == dy.ACTION_PAUSE_DISK
    assert dy.ERROR_ACTIONS[dy.MEDIA_403].kind == dy.ACTION_RETRY_ONCE


def test_classify_api_status():
    assert dy.classify_api_status(0) is None
    assert dy.classify_api_status(8) == dy.AUTH_EXPIRED
    assert dy.classify_api_status(2154) == dy.RISK_VERIFY
    assert dy.classify_api_status(999999) == dy.UNKNOWN_STATUS
    assert dy.classify_api_status("nope") == dy.UNKNOWN_STATUS


def test_classify_http_status():
    assert dy.classify_http_status(429) == dy.RATE_LIMITED
    assert dy.classify_http_status(403) == dy.HTTP_403
    assert dy.classify_http_status(412) == dy.RISK_VERIFY
    assert dy.classify_http_status(401) == dy.AUTH_EXPIRED
    assert dy.classify_http_status(404) == dy.DELETED
    assert dy.classify_http_status(503) == dy.DOUYIN_ERROR
    assert dy.classify_http_status(418) == dy.UNKNOWN_STATUS


# ===================================================================== fail-closed 验证检测
def test_verification_signals_clean_page():
    assert dy.verification_signals(
        url="https://www.douyin.com/user/self?showTab=favorite_collection",
        title="抖音", body="我的收藏 共 3 个收藏夹") == []


def test_verification_signals_detect_captcha_and_verify_urls():
    hits = dy.verification_signals(
        url="https://www.douyin.com/verify/check",
        body="请完成安全验证，拖动滑块",
        frames=["https://verify.snssdk.com/captcha/verify"],
        responses=["https://www.douyin.com/aweme/v1/web/verify_check/"])
    assert hits
    assert any(h.startswith("url:") for h in hits)
    assert any(h.startswith("body:") for h in hits)
    assert any(h.startswith("frame:") for h in hits)


def test_response_verification_urls_ignores_static_assets():
    """正常页面加载的 secsdk / captcha / verifycenter 前端文件不能算风控。"""
    resources = [
        ("https://lf-cdn.example/secsdk.1a2b.js", "script"),
        ("https://www.douyin.com/obj/verifycenter/index.css", "stylesheet"),
        ("https://www.douyin.com/obj/captcha/bg.png", "image"),
        ("https://www.douyin.com/obj/captcha/font.woff2", "font"),
        ("https://www.douyin.com/user/self", "document"),
        ("https://www.douyin.com/aweme/v1/web/verify_check/", "xhr"),
        ("https://www.douyin.com/obj/unknown", ""),
    ]
    assert dy.response_verification_urls(resources) == [
        "https://www.douyin.com/user/self",
        "https://www.douyin.com/aweme/v1/web/verify_check/",
        "https://www.douyin.com/obj/unknown",
    ]


def test_response_capture_keeps_resource_type_for_verification_scan():
    cap = dy.ResponseCapture()
    cap.add("https://www.douyin.com/obj/secsdk.js", object(), 200, "script")
    cap.add("https://www.douyin.com/aweme/v1/web/verify_check/", object(), 200, "xhr")
    assert list(cap.urls) == [
        "https://www.douyin.com/obj/secsdk.js",
        "https://www.douyin.com/aweme/v1/web/verify_check/",
    ]
    assert dy.response_verification_urls(cap.resources) == [
        "https://www.douyin.com/aweme/v1/web/verify_check/",
    ]


def test_response_verification_urls_strips_query_strings():
    """正常 API/埋点的 query 里带 verifyFp、x-secsdk-web-signature、biz_id=verifycenter_nocaptcha。"""
    resources = [
        ("https://mon.zijieapi.com/monitor_browser/collect/batch/?biz_id=verifycenter_nocaptcha", "xhr"),
        ("https://www.douyin.com/aweme/v1/web/aweme/listcollection/"
         "?verifyFp=verify_4f1c&x-secsdk-web-signature=9a8b", "xhr"),
    ]
    urls = dy.response_verification_urls(resources)
    assert urls == [
        "https://mon.zijieapi.com/monitor_browser/collect/batch/",
        "https://www.douyin.com/aweme/v1/web/aweme/listcollection/",
    ]
    assert dy.verification_signals(responses=urls) == []


class _FakeFrameElement:
    def __init__(self, visible):
        self._visible = visible

    def is_visible(self):
        return self._visible


class _FakeFrame:
    def __init__(self, url, *, visible=True, error=None):
        self.url = url
        self._visible = visible
        self._error = error

    def frame_element(self):
        if self._error:
            raise RuntimeError(self._error)
        return _FakeFrameElement(self._visible)


def test_assert_no_verification_ignores_hidden_sdk_iframes():
    """正常收藏页常驻 display:none 的 nocaptcha iframe，不是风控。"""
    page = FakePage(frames=[_FakeFrame(
        "https://lf-rc1.yhgfb-cn-static.com/obj/rc-verifycenter/rmc-nocaptcha/1.0.0.54/index.html",
        visible=False)])
    dy.assert_no_verification(page, context="scroll")  # 不抛即通过


class _RespRef:
    """够 _is_subframe_document 用：response.frame.parent_frame。"""

    class _Frame:
        def __init__(self, parent):
            self.parent_frame = parent

    def __init__(self, parent):
        self.frame = self._Frame(parent)


def test_response_capture_drops_subframe_documents_from_verification_scan():
    """iframe 的 document 响应不是页面级风控证据（nocaptcha 容器自带 verifycenter/captcha 路径）。"""
    url = "https://lf-rc1.yhgfb-cn-static.com/obj/rc-verifycenter/rmc-nocaptcha/1.0.0.54/index.html"
    cap = dy.ResponseCapture()
    cap.add(url, _RespRef(parent=object()), 200, "document")  # 子 frame 文档
    cap.add("https://www.douyin.com/user/self", _RespRef(parent=None), 200, "document")  # 主文档
    assert dy.response_verification_urls(cap.resources) == [
        "https://www.douyin.com/user/self",
    ]


def test_assert_no_verification_ignores_hidden_iframe_document_response():
    """隐藏 nocaptcha iframe 自己的 document 响应也不是风控（真实事故回归）。"""
    url = "https://lf-rc1.yhgfb-cn-static.com/obj/rc-verifycenter/rmc-nocaptcha/1.0.0.54/index.html"
    page = FakePage(frames=[_FakeFrame(url, visible=False)])
    responses = dy.response_verification_urls([(url, "document")])
    dy.assert_no_verification(page, recent_responses=responses, context="触发加载更多")


def test_assert_no_verification_flags_visible_frame_document_response():
    url = "https://verify.snssdk.com/captcha/verify"
    page = FakePage(frames=[_FakeFrame(url, visible=True)])
    with pytest.raises(dy.DouyinError) as ei:
        dy.assert_no_verification(page, recent_responses=[url], context="触发加载更多")
    assert ei.value.code == dy.RISK_VERIFY


def test_assert_no_verification_keeps_visible_or_unprobeable_frames():
    visible = _FakeFrame("https://verify.snssdk.com/captcha/verify", visible=True)
    with pytest.raises(dy.DouyinError) as ei:
        dy.assert_no_verification(FakePage(frames=[visible]))
    assert ei.value.code == dy.RISK_VERIFY
    assert "frame:captcha" in ei.value.signal

    unknown = _FakeFrame("https://verify.snssdk.com/captcha/verify", error="frame detached")
    with pytest.raises(dy.DouyinError) as ei2:
        dy.assert_no_verification(FakePage(frames=[unknown]))
    assert ei2.value.code == dy.RISK_VERIFY


def test_assert_no_verification_passes_on_normal_douyin_traffic():
    """事故回归：隐藏 nocaptcha iframe + 埋点/API query 参数不应触发 pause_risk。"""
    page = FakePage(frames=[_FakeFrame(
        "https://lf-rc1.yhgfb-cn-static.com/obj/rc-verifycenter/rmc-nocaptcha/1.0.0.54/index.html",
        visible=False)])
    responses = dy.response_verification_urls([
        ("https://mon.zijieapi.com/monitor_browser/collect/batch/?biz_id=verifycenter_nocaptcha", "xhr"),
        ("https://www.douyin.com/aweme/v1/web/aweme/listcollection/?x-secsdk-web-signature=9a8b", "xhr"),
    ])
    dy.assert_no_verification(page, recent_responses=responses, context="触发加载更多")


def test_assert_no_verification_raises_on_captcha_page():
    page = FakePage(body="请完成安全验证 拖动滑块完成拼图")
    with pytest.raises(dy.DouyinError) as ei:
        dy.assert_no_verification(page, context="goto")
    assert ei.value.code == dy.RISK_VERIFY
    assert ei.value.action.kind == dy.ACTION_PAUSE_RISK


def test_assert_no_verification_is_fail_closed_when_probe_fails():
    """探测本身失败 = 不确定 = pause_risk（§7.2.5）。"""
    with pytest.raises(dy.DouyinError) as ei:
        dy.assert_no_verification(FakePage(evaluate_error="Execution context was destroyed"))
    assert ei.value.code == dy.RISK_VERIFY
    assert ei.value.signal == "probe_failed"
    with pytest.raises(dy.DouyinError) as ei2:
        dy.assert_no_verification(FakePage(title_error="Target closed"))
    assert ei2.value.code == dy.RISK_VERIFY


def test_assert_no_verification_passes_on_clean_page():
    dy.assert_no_verification(FakePage(), context="scroll")  # 不抛即通过


# ===================================================================== 采集窗口
def test_collect_window_parsing_and_membership():
    assert dy.parse_collect_window("08:30-23:30") == ((8, 30), (23, 30))
    assert dy.parse_collect_window("乱写") == ((0, 0), (24, 0))
    inside = datetime(2026, 5, 1, 9, 0, tzinfo=SHANGHAI)
    outside = datetime(2026, 5, 1, 3, 0, tzinfo=SHANGHAI)
    assert _REAL_IN_COLLECT_WINDOW(inside) is True
    assert _REAL_IN_COLLECT_WINDOW(outside) is False
    # 跨零点窗口
    import app.collectors.douyin as m

    orig = m._s.collect_window
    try:
        m._s.collect_window = "22:00-06:00"
        assert _REAL_IN_COLLECT_WINDOW(datetime(2026, 5, 1, 23, 0, tzinfo=SHANGHAI)) is True
        assert _REAL_IN_COLLECT_WINDOW(datetime(2026, 5, 1, 5, 0, tzinfo=SHANGHAI)) is True
        assert _REAL_IN_COLLECT_WINDOW(datetime(2026, 5, 1, 12, 0, tzinfo=SHANGHAI)) is False
    finally:
        m._s.collect_window = orig


# ===================================================================== 断点续跑
def test_walk_pages_advances_cursor_only_after_page_is_handled(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    pages = {"0": item_page(["a1", "a2"], "100", True),
             "100": item_page(["a3"], "200", False)}
    stats = dy.walk_pages(lambda c: pages[c], store, collection_key="f1", cursor_key="items",
                          on_page=lambda p: len(p.items), delay_s=0, sleep=lambda s: None)
    assert stats.pages == 2 and stats.seen == 3 and stats.finished is True
    cur = repo.cursors[("douyin", "f1", "items")]
    assert cur["cursor_value"] == "200" and cur["has_more"] is False
    assert cur["last_item_key"] == "a3"


def test_resume_after_interrupt_continues_and_does_not_duplicate(tmp_path):
    """跑到一半被 kill → 重启后从 collect_cursors 继续，且不重复入库。"""
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    pages = {"0": item_page(["a1", "a2"], "100", True),
             "100": item_page(["a3", "a4"], "200", True),
             "200": item_page(["a5"], "300", False)}
    fetched: list[str] = []

    def fetch(cursor: str) -> dy.ItemPage:
        fetched.append(cursor)
        return pages[cursor]

    armed = {"crash": True}

    def persist(page: dy.ItemPage) -> int:
        for it in page.items:
            store.upsert_item(NormalizedItem(platform="douyin", platform_item_id=it.aweme_id,
                                            url=f"https://www.douyin.com/video/{it.aweme_id}",
                                            title=it.title))
            if it.aweme_id == "a4" and armed["crash"]:
                armed["crash"] = False
                raise RuntimeError("模拟进程被杀")
        return len(page.items)

    with pytest.raises(RuntimeError):
        dy.walk_pages(fetch, store, collection_key="f1", cursor_key="items",
                      on_page=persist, delay_s=0, sleep=lambda s: None)

    # 崩在第二页中间：游标停在第一页之后，不会跳过没处理完的那页
    assert fetched == ["0", "100"]
    cur = repo.cursors[("douyin", "f1", "items")]
    assert cur["cursor_value"] == "100" and cur["has_more"] is True
    assert repo.item_inserts == 4

    # ---- 重启 ----
    fetched2: list[str] = []

    def fetch2(cursor: str) -> dy.ItemPage:
        fetched2.append(cursor)
        return pages[cursor]

    stats = dy.walk_pages(fetch2, store, collection_key="f1", cursor_key="items",
                          on_page=persist, delay_s=0, sleep=lambda s: None)
    assert fetched2 == ["100", "200"], "必须从游标继续，而不是从头再来"
    assert stats.finished is True
    # 5 条内容、5 行；a3/a4 被重放了一次但 upsert 幂等，没有产生第二行
    assert repo.item_inserts == 5
    assert len(repo.items) == 5
    assert repo.item_upserts == 7
    assert {row["platform_item_id"] for row in repo.items.values()} == {"a1", "a2", "a3", "a4", "a5"}


def test_walk_pages_rechecks_first_page_after_completed_incremental(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    calls: list[str] = []

    def fetch(cursor: str) -> dy.ItemPage:
        calls.append(cursor)
        return item_page(["z1"], "9", False)

    dy.walk_pages(fetch, store, collection_key="f1", cursor_key="items",
                  on_page=lambda p: len(p.items), sleep=lambda s: None)
    assert calls == ["0"]

    calls.clear()
    stats = dy.walk_pages(fetch, store, collection_key="f1", cursor_key="items",
                          on_page=lambda p: len(p.items), sleep=lambda s: None)
    assert calls == ["0"] and stats.finished
    calls.clear()

    # 全量模式重新走一遍
    store.clear_cursor("f1", "items")
    dy.walk_pages(fetch, store, collection_key="f1", cursor_key="items",
                  on_page=lambda p: len(p.items), sleep=lambda s: None, mode="full")
    assert calls == ["0"]


def test_walk_pages_stops_when_cursor_stalls(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    calls: list[str] = []

    def fetch(cursor: str) -> dy.ItemPage:
        calls.append(cursor)
        return dy.ItemPage(items=[list_item("x1")], cursor=cursor, has_more=True)

    stats = dy.walk_pages(fetch, store, collection_key="f1", cursor_key="items",
                          on_page=lambda p: 1, sleep=lambda s: None)
    assert stats.stopped == "cursor_stalled"
    assert calls == ["0"], "游标没动还声称有下一页时不能再请求"


def test_walk_pages_honours_should_stop(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    stats = dy.walk_pages(lambda c: item_page(["q"], "1", True), store, collection_key="f1",
                          cursor_key="items", on_page=lambda p: 1,
                          should_stop=lambda: dy.RISK_VERIFY, sleep=lambda s: None)
    assert stats.stopped == dy.RISK_VERIFY and stats.pages == 0


# ===================================================================== discover
def test_discover_enumerates_real_folders_and_enqueues_new_items(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    folders = [dy.Folder(folder_id="0", name="默认收藏", video_total=3, raw={"x": 1}),
               dy.Folder(folder_id="731", name="AI 教程", video_total=1, raw={"y": 2})]
    pages = {("0", "0"): item_page(["7001", "7002"], "100", False),
             ("731", "0"): item_page(["8001"], "200", False)}
    session = FakeSession(folders=folders, pages=pages)
    job = job_row("discover", {"run_id": "run-1", "mode": "incremental"})

    out = dy.discover(job, job["payload"], store=store, session=session, sleep=lambda s: None)

    assert out["folders"] == 2
    # 收藏夹来自接口，不是硬编码的「抖音收藏」
    assert set(repo.collections) == {"0", "731"}
    assert repo.collections["731"]["name"] == "AI 教程"
    assert repo.collections["731"]["kind"] == "favorite"
    # 每个新 aweme_id 一个 collect_item 子任务
    stages = {j["stage"] for j in repo.jobs}
    assert stages == {"collect_item"}
    assert {j["payload"]["aweme_id"] for j in repo.jobs} == {"7001", "7002", "8001"}
    assert all(j["payload"]["collection_id"] for j in repo.jobs)
    assert len(store.enqueued) == 3
    # 游标推进 + 任务收尾
    assert repo.cursors[("douyin", "0", "items")]["cursor_value"] == "100"
    assert repo.cursors[("douyin", "731", "items")]["cursor_value"] == "200"
    assert job["id"] in repo.finish_calls
    assert repo.fail_calls == [] and repo.block_calls == []


def test_discover_skips_aweme_ids_already_in_collection(tmp_path):
    repo = FakeRepo()
    known_id = str(uuid.uuid4())
    store = make_store(tmp_path, repo=repo,
                       fetch_all=lambda sql, params=(): [{"aid": "7001"}])
    folders = [dy.Folder(folder_id="0", name="默认收藏", video_total=2, raw={})]
    pages = {("0", "0"): item_page(["7001", "7002"], "100", False)}
    session = FakeSession(folders=folders, pages=pages)
    job = job_row("discover", {"run_id": "r", "mode": "incremental"})
    dy.discover(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert {j["payload"]["aweme_id"] for j in repo.jobs} == {"7002"}
    assert known_id  # 只是为了让 uuid 被引用，保持可读


def test_discover_blocks_when_folder_enumeration_fails(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)

    class Boom(FakeSession):
        def folders(self):
            raise dy.DouyinError(dy.PAGE_CHANGED, "三条路径全失败")

    job = job_row("discover", {"run_id": "r"})
    out = dy.discover(job, job["payload"], store=store, session=Boom(), sleep=lambda s: None)
    assert out["action"] == dy.ACTION_BLOCK
    assert repo.block_calls and repo.block_calls[0][1] == dy.PAGE_CHANGED
    assert job["id"] not in repo.finish_calls


# ===================================================================== collect_item
def test_collect_item_writes_item_blocks_and_collection_link(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    col = repo.upsert_collection("douyin", "favorite", "731", "AI 教程")
    session = FakeSession(detail=AWEME_DETAIL, comments=dy.parse_comments(COMMENT_PAYLOAD))
    job = job_row("collect_item", {"aweme_id": "7300000000000000001",
                                   "collection_id": str(col["id"]), "folder_id": "731",
                                   "run_id": "r"})

    out = dy.collect_item(job, job["payload"], store=store, session=session,
                          sleep=lambda s: None)

    item_id = out["item_id"]
    assert item_id
    # 归一化落库
    assert len(repo.items) == 1
    row = next(iter(repo.items.values()))
    assert row["platform_item_id"] == "7300000000000000001"
    # **collection_items**：抖音条目进收藏夹视图的关键
    assert repo.links == [(str(col["id"]), item_id)]
    # blocks：1 条 description + 3 条 comment（含内嵌回复）
    kinds = [b["kind"] for b in repo.blocks]
    assert kinds.count("description") == 1
    assert kinds.count("comment") == 3
    # 非允许域名的媒体地址以及浏览器上下文都不进入任务。
    media = [j for j in repo.jobs if j["type_"] == "understand.item"]
    assert len(media) == 1
    assert media[0]["queue"] == "media"
    assert media[0]["payload"]["play_urls"] == []
    assert {"ua", "referer", "cover"}.isdisjoint(media[0]["payload"])
    assert "play_urls" not in row["extra"]
    assert ("detail", "ok") in [(s[1], s[2]) for s in repo.stages]
    assert ("comments", "ok") in [(s[1], s[2]) for s in repo.stages]
    assert job["id"] in repo.finish_calls
    assert repo.fail_calls == [] and repo.block_calls == []


def test_collect_item_resolves_collection_id_by_folder_id(tmp_path):
    repo = FakeRepo()
    col = repo.upsert_collection("douyin", "favorite", "731", "AI 教程")
    store = make_store(tmp_path, repo=repo,
                       fetch_all=lambda sql, params=(): [{"id": col["id"]}])
    session = FakeSession(detail=AWEME_DETAIL)
    job = job_row("collect_item", {"aweme_id": "7300000000000000001", "folder_id": "731"})
    dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert repo.links and repo.links[0][0] == str(col["id"])


def test_collect_item_comments_failure_does_not_block(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)

    class NoComments(FakeSession):
        def comments(self, aweme_id):
            raise dy.DouyinError(dy.COMMENTS_SKIPPED, "评论区没加载出来")

    job = job_row("collect_item", {"aweme_id": "7300000000000000001"})
    out = dy.collect_item(job, job["payload"], store=store, session=NoComments(),
                          sleep=lambda s: None)
    assert out["item_id"]
    assert ("comments", "skipped") in [(s[1], s[2]) for s in repo.stages]
    assert job["id"] in repo.finish_calls


def test_collect_item_marks_deleted_without_retry(tmp_path):
    repo = FakeRepo()
    sqls: list[tuple[str, tuple]] = []

    def fake_execute(sql, params=()):
        sqls.append((sql, tuple(params)))
        return 1

    store = make_store(tmp_path, repo=repo, execute=fake_execute)
    session = FakeSession(detail={**AWEME_DETAIL, "status": {"is_delete": 1}})
    job = job_row("collect_item", {"aweme_id": "7300000000000000001", "folder_id": "731"})

    out = dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)

    assert out["unavailable"] == "deleted"
    assert any("unavailable_reason" in sql for sql, _ in sqls)
    assert any(p == ("deleted",) or "deleted" in p for _, p in sqls)
    assert ("detail", "unavailable") in [(s[1], s[2]) for s in repo.stages]
    assert job["id"] in repo.finish_calls
    assert repo.fail_calls == [] and repo.retry_calls == []
    assert session.detail_calls == ["7300000000000000001"]


def test_collect_item_geo_and_private_map_to_db_values(tmp_path):
    for code, reason in ((dy.PRIVATE, "private"), (dy.GEO, "region")):
        repo = FakeRepo()
        sqls: list[tuple[str, tuple]] = []
        store = make_store(tmp_path, repo=repo,
                           execute=lambda sql, params=(), _s=sqls: (_s.append((sql, tuple(params))), 1)[1])
        session = FakeSession(detail_error=dy.DouyinError(code, "不可用"))
        job = job_row("collect_item", {"aweme_id": "7300000000000000001"})
        out = dy.collect_item(job, job["payload"], store=store, session=session,
                              sleep=lambda s: None)
        assert out["unavailable"] == reason
        assert repo.fail_calls == []


def test_collect_item_rejects_bad_payload(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    job = job_row("collect_item", {})
    out = dy.collect_item(job, job["payload"], store=store, session=FakeSession(),
                          sleep=lambda s: None)
    assert out["error"] == dy.BAD_PAYLOAD
    assert repo.block_calls[0][1] == dy.BAD_PAYLOAD


# ===================================================================== 风控：0 次自动重试
@pytest.mark.parametrize("code,http_status,risk_kind", [
    (dy.RISK_VERIFY, 412, "verify"),
    (dy.HTTP_403, 403, "http_403"),
    (dy.UNKNOWN_STATUS, 200, "unknown_status"),
])
def test_risk_codes_pause_with_zero_retries(tmp_path, code, http_status, risk_kind):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    session = FakeSession(detail_error=dy.DouyinError(code, "被风控", http_status=http_status))
    job = job_row("collect_item", {"aweme_id": "7300000000000000001"})

    out = dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)

    assert out["action"] == dy.ACTION_PAUSE_RISK
    assert session.detail_calls == ["7300000000000000001"], "只请求一次，不自动重试"
    assert repo.fail_calls == [] and repo.retry_calls == []
    assert repo.block_calls == [(job["id"], code, code)]
    assert repo.account["state"] == "PAUSED_NEEDS_HUMAN"
    assert repo.account["reason_code"] == code
    assert [r["kind"] for r in repo.risk] == [risk_kind]
    assert repo.risk[0]["severity"] == "critical"
    assert repo.risk[0]["job_id"] == job["id"]
    assert session.incidents == [code]
    # 本地风控标记也置位：PG 挂了也不能继续发请求
    assert store.risk_open() is True


def test_captcha_page_pauses_before_any_retry(tmp_path):
    """验证码页 → assert_no_verification 抛 → pause_risk，且下一次调用直接被门禁挡住。"""
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)

    class CaptchaSession(FakeSession):
        def detail(self, aweme_id):
            self.detail_calls.append(str(aweme_id))
            dy.assert_no_verification(FakePage(body="请完成安全验证，拖动滑块"), context="detail")
            raise AssertionError("不该走到这里")

    session = CaptchaSession()
    job = job_row("collect_item", {"aweme_id": "7300000000000000001"})
    out = dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert out["action"] == dy.ACTION_PAUSE_RISK
    assert repo.account["state"] == "PAUSED_NEEDS_HUMAN"
    assert [r["kind"] for r in repo.risk] == ["verify"]
    assert repo.fail_calls == []

    # 再来一次：门禁直接 block，detail 一次都不该被调用
    job2 = job_row("collect_item", {"aweme_id": "7300000000000000002"})
    out2 = dy.collect_item(job2, job2["payload"], store=store, session=session,
                           sleep=lambda s: None)
    assert out2["stopped"] == dy.RISK_VERIFY
    assert session.detail_calls == ["7300000000000000001"]


def test_open_risk_blocks_discover_without_requests(tmp_path):
    repo = FakeRepo()
    repo.record_risk("douyin", "verify", "critical")
    store = make_store(tmp_path, repo=repo)
    session = FakeSession(folders=[dy.Folder(folder_id="0", name="x", raw={})])
    job = job_row("discover", {})
    out = dy.discover(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert out["stopped"] == dy.RISK_VERIFY
    assert session.folder_page_calls == []
    assert repo.block_calls[0][1] == dy.RISK_VERIFY


def test_rate_limited_cools_down_1800s_without_consuming_attempt(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    session = FakeSession(detail_error=dy.DouyinError(dy.RATE_LIMITED, "429", http_status=429))
    job = job_row("collect_item", {"aweme_id": "1"})
    out = dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert out["action"] == dy.ACTION_COOLDOWN
    assert repo.retry_calls == [(job["id"], 1800, dy.RATE_LIMITED, "429")]
    assert repo.fail_calls == [], "冷却不能走 fail_job（会消耗 attempt）"
    assert repo.risk == [] and repo.account is None
    assert session.detail_calls == ["1"]


def test_auth_expired_pauses_auth_without_losing_queue(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    session = FakeSession(detail_error=dy.DouyinError(dy.AUTH_EXPIRED, "statusCode=8",
                                                     status_code=8))
    job = job_row("collect_item", {"aweme_id": "1"})
    out = dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert out["action"] == dy.ACTION_PAUSE_AUTH
    assert repo.account["state"] == "AUTH_EXPIRED"
    assert repo.block_calls[0][1] == dy.AUTH_EXPIRED
    assert repo.fail_calls == []


def test_missing_state_blocks_with_auth_missing(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    store.state_file.write_text(json.dumps({"cookies": []}), encoding="utf-8")
    session = FakeSession(detail=AWEME_DETAIL)
    job = job_row("collect_item", {"aweme_id": "1"})
    out = dy.collect_item(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert out["stopped"] == dy.AUTH_MISSING
    assert repo.account["state"] == "AUTH_MISSING"
    assert session.detail_calls == []


# ===================================================================== 配额 / 门禁
def test_session_gate_stops_when_daily_budget_is_used_up(tmp_path):
    repo = FakeRepo(quota_ok=False)
    store = make_store(tmp_path, repo=repo)
    session = dy.DouyinSession(store=store, sleep=lambda s: None)
    session.page = FakePage()
    with pytest.raises(dy.DouyinError) as ei:
        session._before("folders")
    assert ei.value.code == dy.QUOTA_EXHAUSTED
    assert repo.quota_calls[0][1] == "requests"


def test_session_gate_checks_window_and_risk_before_quota(tmp_path, monkeypatch):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    session = dy.DouyinSession(store=store, sleep=lambda s: None)
    session.page = FakePage()
    monkeypatch.setattr(dy, "in_collect_window", lambda now=None: False)
    with pytest.raises(dy.DouyinError) as ei:
        session._before("folders")
    assert ei.value.code == dy.WINDOW_CLOSED
    assert repo.quota_calls == [], "窗口外连配额都不该消耗"

    monkeypatch.setattr(dy, "in_collect_window", lambda now=None: True)
    repo.record_risk("douyin", "verify", "critical")
    with pytest.raises(dy.DouyinError) as ei2:
        session._before("folders")
    assert ei2.value.code == dy.RISK_VERIFY
    assert repo.quota_calls == []


def test_session_gate_passes_on_clean_state(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    session = dy.DouyinSession(store=store, sleep=lambda s: None)
    session.page = FakePage()
    session._before("folders")
    session._after("folders")
    assert repo.quota_calls[0][1] == "requests"


def test_quota_falls_back_to_local_budget_when_pg_is_down(tmp_path):
    """PG 挂了也不能放开出站请求：本地日预算兜底。"""
    repo = FakeRepo(pg_down=True)
    store = make_store(tmp_path, repo=repo)
    assert store.consume_quota("requests", 2) is True
    assert store.consume_quota("requests", 2) is True
    assert store.consume_quota("requests", 2) is False


def test_daily_item_budget_gate(tmp_path):
    repo = FakeRepo()
    store = make_store(tmp_path, repo=repo)
    session = dy.DouyinSession(store=store, sleep=lambda s: None)
    session.page = FakePage()
    # detail() 先扣 items 桶；把它单独打满
    repo.quota_ok = True
    assert store.consume_quota("items", 1) is True
    repo.quota_ok = False
    with pytest.raises(dy.DouyinError) as ei:
        session.detail("1")
    assert ei.value.code == dy.QUOTA_EXHAUSTED


# ===================================================================== spool 兜底
def test_pg_down_spools_facts_and_never_calls_fail_job(tmp_path):
    repo = FakeRepo(pg_down=True)
    spool = FakeSpool()
    store = make_store(tmp_path, repo=repo, spool=spool)
    col = {"id": str(uuid.uuid4())}
    # discover：收藏夹落 spool
    folders = [dy.Folder(folder_id="731", name="AI 教程", video_total=1, raw={"a": 1})]
    session = FakeSession(folders=folders,
                          pages={("731", "0"): item_page(["7001"], "100", False)})
    job = job_row("discover", {"run_id": "r"})
    dy.discover(job, job["payload"], store=store, session=session, sleep=lambda s: None)
    assert "collection" in spool.kinds()
    rec = dict(next(r for k, r in spool.records if k == "collection"))
    assert rec["platform_collection_id"] == "731" and rec["name"] == "AI 教程"
    assert repo.fail_calls == [], "PG 不可用时不能 fail_job（它自己也要写 PG）"

    # collect_item：item 落 spool
    session2 = FakeSession(detail=AWEME_DETAIL)
    job2 = job_row("collect_item", {"aweme_id": "7300000000000000001",
                                    "collection_id": col["id"]})
    out = dy.collect_item(job2, job2["payload"], store=store, session=session2,
                          sleep=lambda s: None)
    assert out["spooled"] is True
    item_rec = dict(next(r for k, r in spool.records if k == "item"))
    assert item_rec["platform"] == "douyin"
    assert item_rec["platform_item_id"] == "7300000000000000001"
    assert isinstance(item_rec["published_at"], str)  # JSON 可序列化
    assert repo.fail_calls == []
    assert store.pg_failures > 0


def test_link_and_block_spool_when_pg_down(tmp_path):
    repo = FakeRepo(pg_down=True)
    spool = FakeSpool()
    store = make_store(tmp_path, repo=repo, spool=spool)
    assert store.link_item("c1", "i1", 0) is False
    assert store.insert_block("i1", 1, "description", 0, "文本") is False
    kinds = spool.kinds()
    assert "link" in kinds and "block" in kinds
    link_rec = dict(next(r for k, r in spool.records if k == "link"))
    assert link_rec == {"collection_id": "c1", "item_id": "i1", "position": 0}


# ===================================================================== 源码级守卫
def _code_without_docstrings(path: Path) -> str:
    """去掉注释与 docstring 的源码视图。

    「不许出现 X」这类断言必须只看真正的代码：模块 docstring 里本来就要写
    「旧版硬编码过某个固定收藏夹」这种说明，直接扫原文会把自己写的注释当成违规。
    """
    import ast

    tree = ast.parse(path.read_text(encoding="utf-8"))
    for node in ast.walk(tree):
        body = getattr(node, "body", None)
        if (isinstance(body, list) and body and isinstance(body[0], ast.Expr)
                and isinstance(body[0].value, ast.Constant)
                and isinstance(body[0].value.value, str)):
            body.pop(0)
    return ast.unparse(tree)


def test_source_keeps_the_hard_won_invariants():
    """这些是旧版回退过的点，用源码断言钉住。"""
    raw = Path(dy.__file__).read_text(encoding="utf-8")
    code = _code_without_docstrings(Path(dy.__file__))
    # 收藏夹不能硬编码（只看代码，不看说明文字）
    assert "self_collection" not in code
    assert "抖音收藏" not in code
    # 必须 headed（默认），不允许出现写死的 headless=True
    assert "headless=True" not in code
    # detail 走响应拦截，不再读 __INIT_PROPS__
    assert "__INIT_PROPS__" not in code
    assert "page.on(" in raw and '"response"' in raw
    assert "page.route(" in raw
    # 不录 HAR / trace
    assert "record_har" not in code
    assert "tracing.start" not in code
    # webpack 骨架 + DOM 降级两条路都在
    assert "webpackChunkdouyin_web" in raw
    assert "__dy_require" in raw
    assert "_folders_from_dom" in code
    # 断点续跑与 collection_items 都接上了
    assert "touch_cursor" in code and "get_cursor" in code
    assert "link_item" in code
    # 日预算与风控
    assert "consume_quota" in code
    assert "assert_no_verification" in code
    assert "PAUSED_NEEDS_HUMAN" in code


def test_dom_fallback_is_not_the_only_path():
    """DOM 选择器只能是降级路径：folders() 必须先试 webpack。"""
    import inspect

    src = inspect.getsource(dy.DouyinSession.folders)
    assert "has_require" in src
    assert src.index("has_require") < src.index("_folders_from_dom")
    assert src.index("_drain_folder_pages") < src.index("_folders_from_dom")
    assert "saw_page" in src  # 空收藏夹是合法空态，不能当改版


def test_login_module_is_the_single_source_of_fingerprint():
    """channel / headed / viewport 只在 douyin_login 定义一次，采集器 import 同一份。"""
    from app.collectors import douyin_login as dl

    assert dy.resolve_channel is dl.resolve_channel
    assert dy.resolve_headless is dl.resolve_headless
    assert dy.browser_launch_args is dl.browser_launch_args
    assert dl.resolve_headless() is False, "默认必须 headed"
    args = dl.browser_launch_args()
    assert "--disable-breakpad" in args
    assert dl.VIEWPORT == {"width": 1440, "height": 900}
    assert dl.context_kwargs()["timezone_id"] == "Asia/Shanghai"
    assert dl.RECORD_HAR is False and dl.RECORD_TRACE is False


def test_wait_for_login_returns_closed_sentinel_when_window_closed():
    """关窗后 Chrome 进程可能还活着，cookie 轮询不会报错；必须靠 is_alive 发现。"""
    from app.collectors import douyin_login as dl

    class Ctx:
        def cookies(self):
            return [{"name": "sessionid"}]

    assert dl.wait_for_login(
        Ctx(), timeout_s=10, sleep=lambda _s: None,
        now=lambda: 0.0, is_alive=lambda: False) == dl.BROWSER_CLOSED


def test_wait_for_login_detects_cookie_while_window_alive():
    from app.collectors import douyin_login as dl

    class Ctx:
        def cookies(self):
            return [{"name": "sessionid_ss"}]

    assert dl.wait_for_login(
        Ctx(), timeout_s=1, sleep=lambda _s: None,
        is_alive=lambda: True) == "sessionid_ss"


def test_login_status_reader_is_pg_free_and_total(tmp_path, monkeypatch):
    from app.collectors import douyin_login as dl

    state = tmp_path / "state.json"
    monkeypatch.setenv("DOUYIN_STATE_PATH", str(state))
    out = dl.read_login_status()
    assert out["status"] == "missing"
    assert out["novnc_url"].startswith("http://0.0.0.0:")
    # 坏 JSON 也不能抛
    state.write_text("{not json", encoding="utf-8")
    assert dl.read_login_status()["status"] in {"missing", "error"}
    state.write_text(json.dumps({"cookies": [{"name": "sessionid", "value": "x"}]}),
                     encoding="utf-8")
    assert dl.read_login_status()["status"] == "ok"
    assert dl.cookie_marker_hit([{"name": "ttwid"}, {"name": "sessionid_ss"}]) == "sessionid_ss"
    assert dl.cookie_marker_hit([{"name": "ttwid"}]) is None


def test_login_status_prefers_saved_state_over_pending_scan(tmp_path, monkeypatch):
    """state.json 还有效时，重启登录窗口不能把卡片打回「等待扫码」。"""
    from app.collectors import douyin_login as dl

    state = tmp_path / "state.json"
    monkeypatch.setenv("DOUYIN_STATE_PATH", str(state))
    state.write_text(json.dumps({"cookies": [{"name": "sessionid", "value": "x"}]}),
                     encoding="utf-8")
    (tmp_path / "login_status.json").write_text(
        json.dumps({"status": "pending", "message": "等待扫码：请打开 noVNC 链接"}),
        encoding="utf-8")
    out = dl.read_login_status()
    assert out["status"] == "ok"
    assert out["cookies_present"] is True
    assert out["login_flow"] == "pending"


def test_saved_state_has_cookies(tmp_path, monkeypatch):
    from app.collectors import douyin_login as dl

    state = tmp_path / "state.json"
    monkeypatch.setenv("DOUYIN_STATE_PATH", str(state))
    assert dl.saved_state_has_cookies() is False
    state.write_text(json.dumps({"cookies": [{"name": "ttwid"}]}), encoding="utf-8")
    assert dl.saved_state_has_cookies() is False
    state.write_text(json.dumps({"cookies": [{"name": "sessionid_ss"}]}), encoding="utf-8")
    assert dl.saved_state_has_cookies() is True


def test_require_display_refuses_silent_headless(monkeypatch):
    from app.collectors import douyin_login as dl

    monkeypatch.delenv("DISPLAY", raising=False)
    monkeypatch.setattr(dl.sys, "platform", "win32")
    assert dl.require_display(headless=False) == ""
    monkeypatch.setattr(dl.sys, "platform", "linux")
    with pytest.raises(RuntimeError):
        dl.require_display(headless=False)
    assert dl.require_display(headless=True) == ""


# ===================================================================== 真实 PG（自带 teardown）
@pytest.fixture()
def pg_cleanup():
    """记录本用例创建的 id，结束時删干净 —— 共享测试库不能留脏行。"""
    created: dict[str, list[str]] = {"items": [], "collections": [], "cursor_keys": []}
    yield created
    from app.db import execute

    for item_id in created["items"]:
        execute("DELETE FROM bdf.items WHERE id=%s", (item_id,))
    for col_id in created["collections"]:
        execute("DELETE FROM bdf.collections WHERE id=%s", (col_id,))
    for key in created["cursor_keys"]:
        execute("DELETE FROM bdf.collect_cursors WHERE platform='douyin' AND collection_key=%s",
                (key,))


def test_pg_cursor_and_collection_items_roundtrip(migrated, tmp_path, pg_cleanup):
    """真 PG：游标 round-trip + collection_items + 幂等 link。"""
    from app.db import fetch_all

    key = f"pytest-dy-{uuid.uuid4().hex[:10]}"
    pg_cleanup["cursor_keys"].append(key)
    store = dy.DouyinStore(state_file=tmp_path / "state.json")

    col = store.upsert_collection("favorite", key, "pytest 收藏夹", item_count=1, raw={"t": 1})
    assert col and col["id"]
    pg_cleanup["collections"].append(str(col["id"]))

    ni = NormalizedItem(platform="douyin", platform_item_id=f"{key}-item", part_id="",
                        content_type="video",
                        url=f"https://www.douyin.com/video/{key}-item",
                        title="pytest 条目", author_id="1")
    row = store.upsert_item(ni)
    assert row and row["id"]
    pg_cleanup["items"].append(str(row["id"]))

    assert store.link_item(str(col["id"]), str(row["id"]), 0) is True
    # 幂等：再 link 一次不产生第二行
    assert store.link_item(str(col["id"]), str(row["id"]), 1) is True
    links = fetch_all("SELECT item_id, active FROM bdf.collection_items WHERE collection_id=%s",
                      (str(col["id"]),))
    assert len(links) == 1 and links[0]["active"] is True

    # 游标：推进 → 读回 → 清除
    assert store.touch_cursor(key, "items", "1700000000000", True, ni.platform_item_id) is True
    cur = store.get_cursor(key, "items")
    assert cur["cursor_value"] == "1700000000000"
    assert cur["has_more"] is True
    assert cur["last_item_key"] == ni.platform_item_id
    assert store.existing_aweme_ids(str(col["id"])) == {ni.platform_item_id}

    # upsert 幂等：同一条再写一次不产生第二行
    row2 = store.upsert_item(ni)
    assert str(row2["id"]) == str(row["id"])

    assert store.clear_cursor(key, "items") is True
    assert store.get_cursor(key, "items") is None
