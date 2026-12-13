"""Demo seed: 4 items with real evidence blocks, so search/QA/UI work without platform login.

This is the local development path. Real data comes from the collectors.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from .models import NormalizedItem
from .store import repo

DEMO = [
    {
        "platform": "bilibili", "id": "BV1TEST01", "cid": "1001",
        "title": "用 Three.js 纯代码渲染薄雾电车街角",
        "author": "某UP主", "author_id": "10001", "duration_ms": 504_000,
        "desc": "不制作三维模型，以网页代码实时搭建并渲染微缩街景。重点是光照层次与雾的浓度控制。",
        "tags": ["Three.js", "程序化场景", "实时渲染"],
        "points": [
            "先定视觉主题与构图：黄昏街角，明确远/中/近景层次",
            "用基础几何体或程序化代码搭建道路、建筑、路灯、电车与轨道",
            "湿地面用高光泽度+暗反射，让暖光在路面形成光斑",
            "加薄雾并限制可见范围，远景自然隐入雾中",
        ],
        "steps": ["确定主题与构图", "建立场景与相机", "程序化搭建几何体", "调湿地面与雾", "布置灯光层次", "加动画循环"],
        "pitfalls": ["雾效过浓会遮住主体，过薄则没有氛围，需按相机距离逐层调", "湿地面只靠高光材质而缺少合适灯光，倒影不明显"],
        "quotes": [{"text": "不要先想模型，先想画面里要有哪几层光。", "start_ms": 192_000}],
        "transcript": [
            (0, 32000, "今天讲一下怎么用纯代码渲染一个薄雾电车街角的微缩场景。"),
            (32000, 65000, "第一步不要急着建模，先想画面里要有哪几层光，黄昏街角至少三层。"),
            (65000, 98000, "道路和建筑都用基础几何体，程序化生成，不用任何模型文件。"),
            (98000, 130000, "湿地面要给高光泽度加暗反射，这样暖光才能在路面上形成光斑。"),
            (130000, 192000, "雾要限制可见范围，远景自然隐进去，不要一股脑全糊掉。"),
        ],
    },
    {
        "platform": "douyin", "id": "7412345678901", "cid": "",
        "title": "AI 做塔防游戏：从零到能玩只用了两小时",
        "author": "独立开发者", "author_id": "20002", "duration_ms": 751_000,
        "desc": "用 AI 生成关卡与敌人波次，重点在碰撞判定和数值平衡。",
        "tags": ["AI编程", "游戏开发", "塔防"],
        "points": [
            "先定核心循环：放塔→出怪→扣血→结算，其它都后置",
            "碰撞判定用圆形距离而不是矩形，代码量少一半",
            "波次数值用指数曲线，手填表格容易过难",
            "让 AI 写测试用例，比让它写业务代码更有用",
        ],
        "steps": ["定核心循环", "写碰撞", "配波次", "加失败重来", "找手感"],
        "pitfalls": ["一开始就想做多人联机，结果三个月没做出单机", "把美术资源当第一优先级"],
        "quotes": [{"text": "能玩比好看重要一百倍。", "start_ms": 47_000}],
        "transcript": [
            (0, 25000, "两小时做一个能玩的塔防，核心就是先把循环跑通。"),
            (25000, 47000, "放塔、出怪、扣血、结算，这四步跑通就有游戏了。"),
            (47000, 72000, "碰撞判定用圆形距离，不要用矩形精确碰撞，代码量少一半。"),
            (72000, 110000, "波次数值用指数曲线，手填表格特别容易过难。"),
            (110000, 150000, "让 AI 写测试用例比让它写业务代码更有用，真的。"),
        ],
    },
    {
        "platform": "bilibili", "id": "BV1TEST02", "cid": "2002",
        "title": "显存不够怎么办：五种降级方案实测",
        "author": "技术博主", "author_id": "30003", "duration_ms": 908_000,
        "desc": "从降分辨率到换模型再到量化，逐个对比显存占用与画质损失。",
        "tags": ["显存", "量化", "本地部署"],
        "points": [
            "降分辨率是最不伤画质的：先降到 720p 再谈别的",
            "量化到 int8 通常省一半显存，肉眼几乎无差",
            "换更小的模型比硬塞大模型效果好",
        ],
        "steps": ["测基线", "降分辨率", "量化", "换模型", "对比"],
        "pitfalls": ["只看显存数字不看吞吐，量化后可能更慢"],
        "quotes": [{"text": "先降分辨率，再考虑换模型。", "start_ms": 320_000}],
        "transcript": [
            (0, 40000, "显存不够的时候有五种降级方案，我一个一个实测给你看。"),
            (40000, 90000, "第一种是降分辨率，这是最不伤画质的，先降到 720p 再谈别的。"),
            (90000, 140000, "第二种是量化到 int8，通常能省一半显存，肉眼几乎看不出差别。"),
            (140000, 200000, "第三种是换更小的模型，比硬塞大模型效果好得多。"),
            (200000, 260000, "注意只看显存数字不看吞吐，量化之后可能反而更慢。"),
        ],
    },
    {
        "platform": "douyin", "id": "7498765432109", "cid": "",
        "title": "Claude 帮我写了个 NPC 对话系统",
        "author": "某游戏UP", "author_id": "40004", "duration_ms": 375_000,
        "desc": "把角色设定塞进系统提示，用状态机控制话题边界。",
        "tags": ["AI编程", "游戏开发", "NPC"],
        "points": ["角色设定要写清禁止事项，否则 AI 会自由发挥", "用状态机兜住话题边界"],
        "steps": ["写人设", "接状态机", "测边界"],
        "pitfalls": ["上下文一长，NPC 就忘了人设"],
        "quotes": [],
        "transcript": [
            (0, 30000, "角色设定一定要写清禁止事项，不然 AI 会自由发挥。"),
            (30000, 70000, "用状态机兜住话题边界，比在提示词里反复强调有效。"),
            (70000, 110000, "上下文一长 NPC 就忘了人设，所以要做定期重置。"),
        ],
    },
]


def seed_demo() -> dict:
    now = datetime.now(timezone.utc)
    created = {"collections": 0, "items": 0, "blocks": 0, "cards": 0}
    cols = {}
    for plat, name in (("bilibili", "AI 相关"), ("douyin", "游戏开发")):
        col = repo.upsert_collection(plat, "favorite", f"demo_{plat}", name, item_count=2,
                                      raw={"demo": True})
        cols[plat] = str(col["id"])
        created["collections"] += 1

    for d in DEMO:
        ni = NormalizedItem(
            platform=d["platform"], platform_item_id=d["id"], part_id=d["cid"],
            content_type="video",
            url=("https://www.bilibili.com/video/" + d["id"]) if d["platform"] == "bilibili"
                else f"https://www.douyin.com/video/{d['id']}",
            title=d["title"], author_name=d["author"], author_id=d["author_id"],
            published_at=now - timedelta(days=len(d["title"])), duration_ms=d["duration_ms"],
            description=d["desc"], stats={"view": 12345}, extra={"demo": True},
        )
        row = repo.upsert_item(ni)
        item_id = str(row["id"])
        repo.ensure_stage_state(item_id, d["platform"])
        repo.link_item(cols[d["platform"]], item_id)
        created["items"] += 1
        rev = row["published_revision"] or 0
        rev = repo.start_build_revision(item_id) if rev == 0 else rev
        # evidence
        for i, (s, e, text) in enumerate(d["transcript"]):
            repo.insert_block(item_id, rev, "asr", i, text, start_ms=s, end_ms=e,
                              producer="seed", lang="zh")
            created["blocks"] += 1
        if d["desc"]:
            repo.insert_block(item_id, rev, "description", 0, d["desc"], producer="seed", lang="zh")
            created["blocks"] += 1
        # transcript row
        repo.save_transcript(item_id, rev, source="asr_gateway", language="zh", coverage=1.0,
                             timestamp_precision="segment", asr_status="ok", asr_model="seed",
                             asr_chunks=1, asr_errors=[],
                             text_chars=sum(len(t) for _, _, t in d["transcript"]))
        # publish + card + chunks
        repo.publish_revision(item_id, rev, "ready")
        card = {
            "title": d["title"], "summary": d["desc"],
            "points": d["points"], "scenarios": [], "steps": d["steps"],
            "pitfalls": d["pitfalls"], "extensions": [],
            "quotes": [{"text": q["text"], "block_uid": None, "start_ms": q["start_ms"],
                        "end_ms": (q["start_ms"] or 0) + 4000, "quote_verified": True}
                       for q in d["quotes"]],
            "links": [], "tags": d["tags"], "evidence": [], "extra": {},
        }
        from .pipeline.card import write_chunks

        repo.save_card(item_id, rev, card, model="seed", prompt_version="card-v1.2",
                       input_hash="0" * 64, quality_status="ok")
        repo.sync_tags(item_id, d["tags"], source="rule")
        blocks = repo.list_blocks(item_id, rev)
        write_chunks(item_id, rev, card, blocks, row)
        created["cards"] += 1
        repo.set_stage(item_id, "asr", "ok")
        repo.set_stage(item_id, "card", "ok")
    return created
