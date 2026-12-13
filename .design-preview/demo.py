"""本地样式预览：三种布局变体，用真实语料结构演示。

运行：.venv/bin/python .design-preview/demo.py
然后打开 http://127.0.0.1:8099/
"""
from fastapi import FastAPI, Request, Form
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

BASE = Path(__file__).parent
app = FastAPI()
app.mount("/static", StaticFiles(directory=BASE), name="static")

ITEMS = [
    {
        "id": "1", "platform": "bilibili", "title": "用 Three.js 纯代码渲染薄雾电车街角",
        "summary": "不制作三维模型，以网页代码实时搭建并渲染微缩街景。",
        "tags": ["Three.js", "程序化场景", "实时渲染"],
        "points": [
            "先定视觉主题与构图：黄昏街角，明确远/中/近景层次",
            "用基础几何体或程序化代码搭建道路、建筑、路灯、电车与轨道",
            "湿地面用高光泽度+暗反射，让暖光在路面形成光斑",
            "加薄雾并限制可见范围，远景自然隐入雾中",
        ],
        "pitfalls": [
            "雾效过浓会遮住主体，过薄则没有氛围，需按相机距离逐层调",
            "湿地面只靠高光材质而缺少合适灯光，倒影不明显",
            "重复建筑、粒子、实时反射都会增加开销",
        ],
        "quotes": [{"text": "不要先想模型，先想画面里要有哪几层光。", "t": "03:12"}],
        "steps": ["确定主题与构图", "建立场景与相机", "程序化搭建几何体", "调湿地面与雾", "布置灯光层次", "加动画循环"],
        "duration": "08:24", "author": "某UP主", "added": "2026-11-03",
    },
    {
        "id": "2", "platform": "douyin", "title": "AI 做塔防游戏：从零到能玩只用了两小时",
        "summary": "用 AI 生成关卡与敌人波次，重点在碰撞判定和数值平衡。",
        "tags": ["AI编程", "游戏开发", "塔防"],
        "points": [
            "先定核心循环：放塔→出怪→扣血→结算，其它都后置",
            "碰撞判定用圆形距离而不是矩形，代码量少一半",
            "波次数值用指数曲线，手填表格容易过难",
            "让 AI 写测试用例，比让它写业务代码更有用",
        ],
        "pitfalls": ["一开始就想做多人联机，结果三个月没做出单机", "把美术资源当第一优先级"],
        "quotes": [{"text": "能玩比好看重要一百倍。", "t": "00:47"}],
        "steps": ["定核心循环", "写碰撞", "配波次", "加失败重来", "找手感"],
        "duration": "12:31", "author": "独立开发者", "added": "2026-11-07",
    },
    {
        "id": "3", "platform": "bilibili", "title": "显存不够怎么办：五种降级方案实测",
        "summary": "从降分辨率到换模型再到量化，逐个对比显存占用与画质损失。",
        "tags": ["显存", "量化", "本地部署"],
        "points": [
            "降分辨率是最不伤画质的：先降到 720p 再谈别的",
            "量化到 int8 通常省一半显存，肉眼几乎无差",
            "换更小的模型比硬塞大模型效果好",
        ],
        "pitfalls": ["只看显存数字不看吞吐，量化后可能更慢"],
        "quotes": [{"text": "先降分辨率，再考虑换模型。", "t": "05:20"}],
        "steps": ["测基线", "降分辨率", "量化", "换模型", "对比"],
        "duration": "15:08", "author": "技术博主", "added": "2026-11-11",
    },
    {
        "id": "4", "platform": "douyin", "title": "Claude 帮我写了个 NPC 对话系统",
        "summary": "把角色设定塞进系统提示，用状态机控制话题边界。",
        "tags": ["AI编程", "游戏开发", "NPC"],
        "points": ["角色设定要写清禁止事项，否则 AI 会自由发挥", "用状态机兜住话题边界"],
        "pitfalls": ["上下文一长，NPC 就忘了人设"],
        "quotes": [], "steps": ["写人设", "接状态机", "测边界"], "duration": "06:15",
        "author": "某游戏UP", "added": "2026-11-14",
    },
]

GROUPS = [
    {"name": "AI 做游戏：核心循环与手感", "one_line": "都在讲先把玩法跑通、再谈美术和联机。", "ids": ["2", "4"], "why": "重复度最高的一组，建议先看第 2 条"},
    {"name": "程序化场景与实时渲染", "one_line": "用代码而非模型搭场景，重点是光照层次。", "ids": ["1"], "why": "唯一一条，含可复用的构图方法"},
    {"name": "本地部署与显存取舍", "one_line": "降分辨率 → 量化 → 换模型的优先级。", "ids": ["3"], "why": "实操性强，可直接照做"},
]

STYLE = """
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0f1115; --panel:#161a21; --panel2:#1c222b; --line:#262d38;
  --fg:#e6e9ef; --fg2:#9aa4b2; --fg3:#6b7685;
  --acc:#5b9cf8; --acc2:#7bd88f; --warn:#e8b04b; --err:#f87171;
  --bili:#00a1d6; --dy:#fe2c55;
}
html[data-theme="light"]{
  --bg:#fbfcfe; --panel:#ffffff; --panel2:#f4f6fa; --line:#e3e8f0;
  --fg:#1a1f28; --fg2:#5b6675; --fg3:#8b95a3;
  --acc:#2563eb; --acc2:#16a34a; --warn:#b45309; --err:#dc2626;
  --bili:#0284c7; --dy:#e11d48;
}
body{background:var(--bg);color:var(--fg);font:14px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--acc);text-decoration:none}
a:hover{text-decoration:underline}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em;background:var(--panel2);padding:1px 5px;border-radius:4px}

/* 布局 */
.shell{display:flex;min-height:100vh}
.side{width:216px;flex:0 0 216px;border-right:1px solid var(--line);background:var(--panel);padding:18px 12px;position:sticky;top:0;height:100vh;overflow:auto}
.brand{display:flex;align-items:center;gap:9px;padding:0 8px 16px;font-weight:650;letter-spacing:.2px}
.brand .dot{width:9px;height:9px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 18%,transparent)}
.nav{display:flex;flex-direction:column;gap:2px}
.nav a{display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:7px;color:var(--fg2);font-size:13.5px}
.nav a:hover{background:var(--panel2);color:var(--fg);text-decoration:none}
.nav a.on{background:color-mix(in srgb,var(--acc) 14%,transparent);color:var(--acc);font-weight:600}
.nav .ico{width:16px;text-align:center;opacity:.9}
.side .foot{margin-top:auto;padding:16px 10px 0;color:var(--fg3);font-size:11.5px;line-height:1.6}
.main{flex:1;min-width:0;padding:26px 32px 60px;max-width:1180px}

/* 页头 */
.head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:22px}
.head h1{font-size:20px;font-weight:650;letter-spacing:.2px}
.head p{color:var(--fg2);font-size:13.5px;margin-top:4px}
.head .actions{display:flex;gap:8px;flex-shrink:0}

/* 按钮 */
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font-size:13px;cursor:pointer;transition:.15s}
.btn:hover{background:var(--panel2);border-color:color-mix(in srgb,var(--fg3) 40%,var(--line))}
.btn.primary{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}
.btn.primary:hover{filter:brightness(1.08)}
.btn.sm{padding:4px 10px;font-size:12px}
.btn[disabled]{opacity:.45;cursor:not-allowed}

/* 卡片 */
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px 20px}
.card+.card{margin-top:14px}
.grid{display:grid;gap:14px}
.grid.c2{grid-template-columns:repeat(auto-fill,minmax(330px,1fr))}
.grid.c3{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}

/* 条目卡 */
.item{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px 18px;transition:.15s;display:flex;flex-direction:column;gap:10px}
.item:hover{border-color:color-mix(in srgb,var(--acc) 45%,var(--line));transform:translateY(-1px)}
.item .top{display:flex;align-items:center;gap:8px;font-size:11.5px}
.pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;letter-spacing:.2px}
.pill.bili{background:color-mix(in srgb,var(--bili) 16%,transparent);color:var(--bili)}
.pill.dy{background:color-mix(in srgb,var(--dy) 16%,transparent);color:var(--dy)}
.pill.gray{background:var(--panel2);color:var(--fg2);font-weight:500}
.item h3{font-size:14.5px;font-weight:620;line-height:1.45}
.item .sum{color:var(--fg2);font-size:13px;line-height:1.6}
.item .meta{display:flex;gap:12px;color:var(--fg3);font-size:11.5px;margin-top:auto;padding-top:4px}
.tags{display:flex;flex-wrap:wrap;gap:5px}
.tag{padding:1px 7px;border-radius:5px;background:var(--panel2);color:var(--fg2);font-size:11px;border:1px solid transparent}
.tag:hover{border-color:var(--line);color:var(--fg)}

/* 详情页 */
.detail{display:grid;grid-template-columns:1fr 300px;gap:22px;align-items:start}
@media(max-width:900px){.detail{grid-template-columns:1fr}}
.section{margin-bottom:20px}
.section h2{font-size:12px;letter-spacing:.9px;text-transform:uppercase;color:var(--fg3);font-weight:650;margin-bottom:10px;display:flex;align-items:center;gap:8px}
.section h2::after{content:"";flex:1;height:1px;background:var(--line)}
.ol{list-style:none;counter-reset:n}
.ol li{counter-increment:n;position:relative;padding:7px 0 7px 30px;color:var(--fg);font-size:13.5px;border-bottom:1px solid color-mix(in srgb,var(--line) 55%,transparent)}
.ol li:last-child{border-bottom:0}
.ol li::before{content:counter(n);position:absolute;left:0;top:7px;width:19px;height:19px;border-radius:5px;background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc);font-size:11px;font-weight:700;display:grid;place-items:center}
.ul{list-style:none}
.ul li{position:relative;padding:6px 0 6px 18px;font-size:13.5px;color:var(--fg2);line-height:1.65}
.ul li::before{content:"";position:absolute;left:2px;top:14px;width:5px;height:5px;border-radius:50%;background:var(--fg3)}
.ul.warn li::before{background:var(--warn)}
blockquote{border-left:2px solid var(--acc);padding:2px 0 2px 14px;margin:8px 0;color:var(--fg);font-size:13.5px;font-style:italic}
blockquote .ts{display:inline-block;margin-left:8px;font-style:normal;font-size:11.5px;color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,transparent);padding:1px 7px;border-radius:5px;cursor:pointer}

/* 侧栏信息 */
.aside{position:sticky;top:26px;display:flex;flex-direction:column;gap:12px}
.kv{display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:12.5px;border-bottom:1px solid color-mix(in srgb,var(--line) 55%,transparent)}
.kv:last-child{border:0}
.kv .k{color:var(--fg3)}
.kv .v{color:var(--fg);text-align:right}
.cover{aspect-ratio:16/9;border-radius:10px;background:linear-gradient(135deg,#1e2a3a,#0f1419);border:1px solid var(--line);display:grid;place-items:center;color:var(--fg3);font-size:12px;position:relative;overflow:hidden}
.cover .ts{position:absolute;right:8px;bottom:8px;background:#000a;color:#fff;padding:1px 6px;border-radius:4px;font-size:11px}

/* 归纳报告 */
.group{border:1px solid var(--line);border-radius:12px;background:var(--panel);overflow:hidden}
.group .gh{padding:14px 18px;border-bottom:1px solid var(--line);display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.group .gh .n{font-size:11px;font-weight:700;color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,transparent);padding:2px 7px;border-radius:5px}
.group .gh h3{font-size:14.5px;font-weight:640}
.group .gh .cnt{margin-left:auto;color:var(--fg3);font-size:11.5px}
.group .gb{padding:12px 18px 16px}
.group .gb .one{color:var(--fg2);font-size:13px;margin-bottom:10px}
.group .why{font-size:12px;color:var(--warn);background:color-mix(in srgb,var(--warn) 9%,transparent);border:1px solid color-mix(in srgb,var(--warn) 22%,transparent);padding:7px 10px;border-radius:7px;margin-bottom:10px}
.rep{display:flex;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid color-mix(in srgb,var(--line) 55%,transparent);font-size:13px}
.rep:last-child{border:0}
.rep .idx{color:var(--fg3);font-size:11.5px;width:16px;flex:0 0 16px}

/* 搜索 */
.searchbar{display:flex;gap:8px;margin-bottom:18px}
.input{flex:1;padding:9px 13px;border-radius:9px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font-size:13.5px;outline:none}
.input:focus{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 16%,transparent)}
.hit{padding:12px 0;border-bottom:1px solid color-mix(in srgb,var(--line) 60%,transparent)}
.hit:last-child{border:0}
.hit .h{display:flex;gap:8px;align-items:center;font-size:12px;color:var(--fg3);margin-bottom:4px}
.hit .t{font-size:14px;font-weight:600}
.hit .sn{color:var(--fg2);font-size:13px;margin-top:3px}
.hit mark{background:color-mix(in srgb,var(--warn) 30%,transparent);color:var(--fg);padding:0 2px;border-radius:3px}

/* 问答 */
.chat{display:flex;flex-direction:column;gap:14px;max-width:780px}
.msg{display:flex;gap:11px}
.msg .av{width:26px;height:26px;border-radius:7px;flex:0 0 26px;display:grid;place-items:center;font-size:11px;font-weight:700}
.msg.u .av{background:var(--panel2);color:var(--fg2)}
.msg.a .av{background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--acc)}
.msg .body{flex:1;min-width:0;font-size:13.5px;line-height:1.72}
.msg.u .body{color:var(--fg)}
.cites{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.cite{display:flex;gap:8px;align-items:baseline;font-size:12px;color:var(--fg2);background:var(--panel2);border-radius:7px;padding:6px 10px}
.cite .n{color:var(--acc);font-weight:700;font-size:11px}
.cite .ts{margin-left:auto;color:var(--acc);font-size:11.5px;white-space:nowrap}

/* 任务 */
.task{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid color-mix(in srgb,var(--line) 60%,transparent);font-size:13px}
.task:last-child{border:0}
.task .nm{flex:1;min-width:0}
.bar{height:5px;border-radius:3px;background:var(--panel2);overflow:hidden;width:120px;flex:0 0 120px}
.bar i{display:block;height:100%;background:var(--acc);border-radius:3px}
.dotst{width:7px;height:7px;border-radius:50%;flex:0 0 7px}
.dotst.ok{background:var(--acc2)} .dotst.run{background:var(--acc)} .dotst.fail{background:var(--err)}

.muted{color:var(--fg3);font-size:12.5px}
.hr{height:1px;background:var(--line);margin:18px 0}
.badge{font-size:11px;padding:1px 7px;border-radius:5px;background:var(--panel2);color:var(--fg2)}
.empty{padding:40px;text-align:center;color:var(--fg3);font-size:13px}
"""


def page(title: str, active: str, body: str, extra_head: str = "") -> HTMLResponse:
    nav = [("index", "总览", "◎"), ("items", "条目", "▤"), ("search", "检索", "⌕"),
           ("ask", "问答", "✦"), ("overview", "归纳", "◈"), ("tasks", "任务", "⟳")]
    links = "".join(
        f'<a class="{"on" if k == active else ""}" href="/{k}"><span class="ico">{ic}</span>{nm}</a>'
        for k, nm, ic in nav
    )
    return HTMLResponse(f"""<!doctype html><html lang="zh-CN" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · 收藏夹知识库</title>
<link rel="stylesheet" href="/x.css">{extra_head}
<script src="/static/htmx.min.js"></script>
</head><body><div class="shell">
<aside class="side">
  <div class="brand"><span class="dot"></span>收藏夹知识库</div>
  <nav class="nav">{links}</nav>
  <div class="foot">
    <div>4 条 · 2 收藏夹</div>
    <div style="margin-top:6px">网关 <span style="color:var(--acc2)">在线</span></div>
    <div style="margin-top:10px"><a href="#" onclick="t();return false">切换明暗</a></div>
  </div>
</aside>
<main class="main">{body}</main>
</div>
<script>
function t(){{const h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark';}}
</script></body></html>""")


@app.get("/x.css")
def css():
    from fastapi.responses import Response
    return Response(STYLE, media_type="text/css")


@app.get("/", response_class=HTMLResponse)
def index():
    cards = "".join(f"""
    <a class="item" href="/item/{i['id']}">
      <div class="top">
        <span class="pill {'bili' if i['platform']=='bilibili' else 'dy'}">{'B站' if i['platform']=='bilibili' else '抖音'}</span>
        <span class="muted">{i['duration']}</span>
      </div>
      <h3>{i['title']}</h3>
      <div class="sum">{i['summary']}</div>
      <div class="tags">{''.join(f'<span class="tag">{t}</span>' for t in i['tags'])}</div>
      <div class="meta"><span>{i['author']}</span><span>收藏 {i['added']}</span></div>
    </a>""" for i in ITEMS)
    body = f"""
    <div class="head">
      <div><h1>总览</h1><p>4 条内容已入库 · 最近同步 2 小时前</p></div>
      <div class="actions"><button class="btn">同步收藏夹</button><button class="btn primary">生成归纳</button></div>
    </div>
    <div class="grid c3" style="margin-bottom:22px">
      <div class="card"><div class="muted">条目</div><div style="font-size:24px;font-weight:650;margin-top:2px">4</div></div>
      <div class="card"><div class="muted">已生成卡片</div><div style="font-size:24px;font-weight:650;margin-top:2px;color:var(--acc2)">4</div></div>
      <div class="card"><div class="muted">待处理</div><div style="font-size:24px;font-weight:650;margin-top:2px">0</div></div>
    </div>
    <div class="section"><h2>最近入库</h2></div>
    <div class="grid c2">{cards}</div>"""
    return page("总览", "index", body)


@app.get("/items", response_class=HTMLResponse)
def items():
    cards = "".join(f"""
    <a class="item" href="/item/{i['id']}">
      <div class="top"><span class="pill {'bili' if i['platform']=='bilibili' else 'dy'}">{'B站' if i['platform']=='bilibili' else '抖音'}</span><span class="muted">{i['duration']}</span></div>
      <h3>{i['title']}</h3><div class="sum">{i['summary']}</div>
      <div class="meta"><span>{i['author']}</span><span>收藏 {i['added']}</span></div>
    </a>""" for i in ITEMS)
    body = f"""
    <div class="head"><div><h1>条目</h1><p>共 4 条</p></div>
      <div class="actions"><button class="btn">全部</button><button class="btn">B站</button><button class="btn">抖音</button></div></div>
    <div class="grid c2">{cards}</div>"""
    return page("条目", "items", body)


@app.get("/item/{iid}", response_class=HTMLResponse)
def item(iid: str):
    i = next((x for x in ITEMS if x["id"] == iid), ITEMS[0])
    pts = "".join(f"<li>{p}</li>" for p in i["points"])
    pit = "".join(f"<li>{p}</li>" for p in i["pitfalls"])
    stp = "".join(f"<li>{p}</li>" for p in i["steps"])
    qts = "".join(f'<blockquote>{q["text"]}<span class="ts">{q["t"]}</span></blockquote>' for q in i["quotes"])
    tags = "".join(f'<span class="tag">{t}</span>' for t in i["tags"])
    body = f"""
    <div class="head"><div><h1>{i['title']}</h1><p>{i['summary']}</p></div>
      <div class="actions"><a class="btn" href="/items">返回</a></div></div>
    <div class="detail">
      <div>
        <div class="section"><h2>核心要点</h2><ul class="ol">{pts}</ul></div>
        <div class="section"><h2>可执行步骤</h2><ul class="ol">{stp}</ul></div>
        <div class="section"><h2>容易踩的坑</h2><ul class="ul warn">{pit}</ul></div>
        <div class="section"><h2>原文金句</h2>{qts or '<div class="muted">这条没有提取到金句</div>'}</div>
      </div>
      <aside class="aside">
        <div class="cover">封面 / 代表帧<span class="ts">{i['duration']}</span></div>
        <div class="card" style="padding:14px 16px">
          <div class="kv"><span class="k">平台</span><span class="v">{'B站' if i['platform']=='bilibili' else '抖音'}</span></div>
          <div class="kv"><span class="k">作者</span><span class="v">{i['author']}</span></div>
          <div class="kv"><span class="k">时长</span><span class="v">{i['duration']}</span></div>
          <div class="kv"><span class="k">收藏于</span><span class="v">{i['added']}</span></div>
        </div>
        <div class="card" style="padding:14px 16px"><div class="muted" style="margin-bottom:8px">标签</div><div class="tags">{tags}</div></div>
        <a class="btn" href="#" style="justify-content:center">在原站打开</a>
      </aside>
    </div>"""
    return page(i["title"], "items", body)


@app.get("/search", response_class=HTMLResponse)
def search(q: str = ""):
    hits = ITEMS
    if q:
        hits = [i for i in ITEMS if q in i["title"] or q in i["summary"] or any(q in p for p in i["points"])]
    rows = "".join(f"""
      <div class="hit">
        <div class="h"><span class="pill {'bili' if i['platform']=='bilibili' else 'dy'}">{'B站' if i['platform']=='bilibili' else '抖音'}</span><span>03:12</span><span>·</span><span>字幕</span></div>
        <div class="t">{i['title']}</div>
        <div class="sn">…这一段讲<mark>{q or '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…</div>
      </div>""" for i in hits) or '<div class="empty">没有匹配的内容</div>'
    body = f"""
    <div class="head"><div><h1>检索</h1><p>中文子串匹配，结果为原文片段</p></div></div>
    <form class="searchbar" action="/search" method="get">
      <input class="input" name="q" value="{q}" placeholder="输入关键词，例如：显存 占用" autofocus>
      <button class="btn primary">搜索</button>
    </form>
    <div class="card">{rows}</div>"""
    return page("检索", "search", body)


@app.get("/ask", response_class=HTMLResponse)
def ask():
    body = """
    <div class="head"><div><h1>问答</h1><p>答案只依据你的收藏，每条都带出处</p></div></div>
    <div class="chat">
      <div class="msg u"><div class="av">我</div><div class="body">AI 做游戏时，碰撞检测一般怎么写比较省事？</div></div>
      <div class="msg a"><div class="av">AI</div><div class="body">
        用圆形距离判定，而不是矩形精确碰撞。对塔防、弹幕这类玩法，圆与圆的距离比较就够用，
        代码量比 AABB 少一半，也不容易出现"看起来碰到了却没判定"[1]。<br><br>
        数值上建议先定核心循环（放塔→出怪→扣血→结算），把碰撞放在第二步，
        等手感稳定后再加特效[1]。另外，让 AI 帮你写测试用例比让它写业务代码更有用[1]。
        <div class="cites">
          <div class="cite"><span class="n">[1]</span><span>AI 做塔防游戏：从零到能玩只用了两小时</span><span class="ts">00:47</span></div>
          <div class="cite"><span class="n">[2]</span><span>Claude 帮我写了个 NPC 对话系统</span><span class="ts">02:10</span></div>
        </div>
      </div></div>
      <div class="msg u"><div class="av">我</div><div class="body">那如果要做多人联机呢？</div></div>
      <div class="msg a"><div class="av">AI</div><div class="body">
        <span class="muted">资料中未找到相关依据。</span><br><br>
        你收藏的内容里没有讲到联机同步的部分。可以先补一条相关视频，或者问"塔防的波次数值怎么配"。
      </div></div>
    </div>
    <div class="searchbar" style="margin-top:22px;max-width:780px">
      <input class="input" placeholder="追问…">
      <button class="btn primary">发送</button>
    </div>"""
    return page("问答", "ask", body)


@app.get("/overview", response_class=HTMLResponse)
def overview():
    gs = ""
    for n, g in enumerate(GROUPS, 1):
        reps = ""
        for idx, iid in enumerate(g["ids"], 1):
            i = next(x for x in ITEMS if x["id"] == iid)
            reps += f'<div class="rep"><span class="idx">{idx}</span><span>{i["title"]}</span><span class="muted" style="margin-left:auto">{i["duration"]}</span></div>'
        gs += f"""
        <div class="group">
          <div class="gh"><span class="n">{n}</span><h3>{g['name']}</h3><span class="cnt">{len(g['ids'])} 条</span></div>
          <div class="gb">
            <div class="one">{g['one_line']}</div>
            <div class="why">建议：{g['why']}</div>
            {reps}
          </div>
        </div>"""
    body = f"""
    <div class="head"><div><h1>归纳</h1><p>读完 4 条卡片后自动分组 · 2026-11-20 14:02</p></div>
      <div class="actions"><button class="btn">重新生成</button><button class="btn">导出 Markdown</button></div></div>
    <div class="grid" style="gap:14px">{gs}</div>"""
    return page("归纳", "overview", body)


@app.get("/tasks", response_class=HTMLResponse)
def tasks():
    rows = """
      <div class="task"><span class="dotst ok"></span><span class="nm">同步 B站收藏夹「AI 相关」</span><div class="bar"><i style="width:100%"></i></div><span class="muted">完成</span></div>
      <div class="task"><span class="dotst ok"></span><span class="nm">转写 用 Three.js 纯代码渲染薄雾电车街角</span><div class="bar"><i style="width:100%"></i></div><span class="muted">完成</span></div>
      <div class="task"><span class="dotst run"></span><span class="nm">抽帧 OCR AI 做塔防游戏</span><div class="bar"><i style="width:62%"></i></div><span class="muted">62%</span></div>
      <div class="task"><span class="dotst fail"></span><span class="nm">转写 某条无音轨内容</span><div class="bar"><i style="width:0%"></i></div><span class="muted" style="color:var(--err)">asr_failed</span></div>
    """
    body = f"""
    <div class="head"><div><h1>任务</h1><p>队列 1 个运行中，1 个失败</p></div>
      <div class="actions"><button class="btn">重试失败</button></div></div>
    <div class="card">{rows}</div>"""
    return page("任务", "tasks", body)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8099, log_level="warning")
