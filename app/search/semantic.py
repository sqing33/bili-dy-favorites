"""Offline sparse concept vectors and corpus-derived, second-order similarity.

The inverted index is a candidate generator. For a matrix X of unit document
vectors, X.T @ (X @ q) projects q into its local co-occurrence context. Search
that context too, so a chunk need not contain any query word or known synonym.
Both passes see only the requested scope and the same published revisions.
"""
from __future__ import annotations

import json
import math
import os
import re
from collections import Counter, defaultdict
from pathlib import Path

# Shared dimensions for common concepts, including cold-start collections.
# BDF_SEMANTIC_CONCEPTS may point to a local JSON array of extra alias groups.
_GROUPS = (
    ("显存", "显卡内存", "显卡存储器", "图形内存", "gpu memory", "vram", "video memory"),
    ("人工智能", "ai", "artificial intelligence"),
    ("大语言模型", "大模型", "llm", "语言模型"),
    ("模型量化", "低比特", "量化", "quantization", "int8"),
    ("提示词", "提示语", "prompt"),
    ("语音识别", "语音转文字", "转写", "asr"),
    ("文字识别", "图文识别", "ocr"),
    ("编程", "写代码", "程序设计", "coding"),
    ("碰撞检测", "碰撞判定", "碰撞测试", "collision detection"),
    ("非玩家角色", "非玩家人物", "npc"),
    ("角色设定", "人设", "人物设定"),
    ("光照", "灯光", "布光", "打光", "lighting"),
    ("自行车", "单车", "脚踏车", "bicycle", "bike"),
    ("汽车", "轿车", "小轿车", "car", "automobile"),
    ("摄影", "拍照", "照相", "photography"),
    ("减肥", "减脂", "瘦身", "减重", "体重管理", "weight loss"),
    ("健身", "锻炼", "健体", "fitness"),
    ("烹饪", "做饭", "做菜", "下厨", "烹调", "cooking"),
    ("旅行", "旅游", "出游", "游玩", "travel"),
    ("睡眠", "睡觉", "入睡", "sleep"),
    ("求职", "找工作", "应聘"),
    ("薪资", "薪水", "工资", "报酬"),
)
_STOP = set("怎么 怎样 什么 如何 哪些 为什么 可以 一下 一个 这个 那个 时候 没有 需要 我们 你们 他们 以及 如果 就是 关于 方法 教程 视频 分享 the and for with how to of is".split())


def _terms(text: str) -> set[str]:
    """Chinese bigrams and whole ASCII words, also used by migration 0012."""
    terms = set()
    for word in re.findall(r"[一-鿿]{2,}|[a-z0-9]{2,}", text.lower()):
        if word.isascii():
            if len(word) <= 128:  # keep oversized opaque identifiers out of the GIN index
                terms.add(word)
        else:
            terms.update(word[i:i+2] for i in range(len(word) - 1))
    return terms - _STOP


def _unit(weights: dict[str, float]) -> dict[str, float]:
    norm = math.sqrt(sum(w * w for w in weights.values())) or 1.0
    return {t: w / norm for t, w in weights.items()}


def _cosine(a: dict, b: dict) -> float:
    return sum(w * b.get(t, 0.0) for t, w in a.items())


class ConceptModel:
    def __init__(self):
        groups = list(_GROUPS)
        path = os.getenv("BDF_SEMANTIC_CONCEPTS")
        if path:
            extra = json.loads(Path(path).read_text(encoding="utf-8"))
            if not isinstance(extra, list) or not all(
                isinstance(g, list) and len(g) >= 2 and all(isinstance(s, str) and _terms(s) for s in g)
                for g in extra
            ):
                raise ValueError("BDF_SEMANTIC_CONCEPTS requires JSON arrays of aliases")
            groups.extend(extra)
        self.aliases = {f"@{n}": group for n, group in enumerate(groups)}
        self.features = {key: set().union(*map(_terms, group)) for key, group in self.aliases.items()}

    def encode(self, text: str) -> dict[str, float]:
        terms = _terms(text)
        weights = dict.fromkeys(terms, 1.0)
        text = text.lower()
        for key, aliases in self.aliases.items():
            if terms.isdisjoint(self.features[key]):
                continue
            for alias in aliases:
                word = alias.lower()
                if word in text and (not word.isascii() or re.search(
                    r"(?<![a-z0-9])" + re.escape(word) + r"(?![a-z0-9])", text
                )):
                    weights[key] = 3.0
                    break
        return _unit(weights)

    def evidence(self, text: str, doc: dict, query: dict) -> str:
        """Find the strongest matched feature in the original passage for citation."""
        shared = doc.keys() & query.keys()
        key = max(shared, key=lambda t: (doc[t] * query[t], len(t), t))
        for alias in self.aliases.get(key, (key,)):
            match = re.search(re.escape(alias), text, re.IGNORECASE)
            if match:
                return match.group()
        return ""

    def probes(self, vector: dict) -> list[str]:
        words = set()
        for key in sorted(vector, key=lambda t: (-vector[t], t)):
            words.update(self.features.get(key, {key}))
            if len(words) >= 64:
                break
        return sorted(words)[:64]


_CANDIDATES = """
    SELECT c.id AS chunk_id, c.item_id, c.doc_type, c.text AS body, c.start_ms, c.end_ms,
           coalesce(nullif(i.title, ''), c.title) AS title, i.platform, i.url
    FROM bdf.chunks c JOIN bdf.items i ON i.id = c.item_id AND c.revision = i.published_revision
    CROSS JOIN (SELECT %s::text[] AS terms, %s::text AS platform, %s::uuid AS collection_id,
                       %s::text AS tag, %s::timestamptz AS since, %s::timestamptz AS until_ts) q
    WHERE i.state IN ('ready','partial') AND i.duplicate_of IS NULL
      AND (q.platform IS NULL OR i.platform = q.platform)
      AND (q.collection_id IS NULL OR EXISTS (
            SELECT 1 FROM bdf.collection_items ci WHERE ci.item_id = i.id
            AND ci.collection_id = q.collection_id AND ci.active))
      AND (q.tag IS NULL OR q.tag = ANY(c.tags))
      AND (q.since IS NULL OR i.published_at >= q.since)
      AND (q.until_ts IS NULL OR i.published_at < q.until_ts)
      AND c.semantic_terms && q.terms
    ORDER BY (SELECT count(*) FROM unnest(q.terms) t WHERE t = ANY(c.semantic_terms))
             / sqrt(cardinality(c.semantic_terms)) DESC, c.id
    LIMIT %s
"""


def vector_rows(cur, query: str, filters: tuple, limit: int) -> list[dict]:
    model = ConceptModel()
    q = model.encode(query)
    if not q:
        return []
    docs = {}

    def retrieve(vector: dict):
        cur.execute(_CANDIDATES, (model.probes(vector), *filters, max(256, limit * 4)))
        for row in cur.fetchall():
            if row["chunk_id"] not in docs:
                docs[row["chunk_id"]] = (row, model.encode(row["body"]))

    retrieve(q)
    # Require independent support. A repeated card and transcript from a single
    # item should not teach the query unrelated associations.
    context = Counter()
    support = defaultdict(set)
    for row, doc in docs.values():
        similarity = _cosine(q, doc)
        if similarity > 0:
            for term, weight in doc.items():
                if term not in q:
                    context[term] += similarity * weight
                    support[term].add(row["item_id"])
    learned = _unit({t: w for t, w in context.most_common() if len(support[t]) >= 2})
    if learned:
        retrieve(learned)

    ranked = []
    for row, doc in docs.values():
        direct = _cosine(q, doc)
        related = _cosine(learned, doc)
        if direct <= 0 and (related < 0.15 or len(learned.keys() & doc.keys()) < 2):
            continue
        score = direct if not learned else (direct + 0.45 * related) / math.hypot(1, 0.45)
        anchor = model.evidence(row["body"], doc, q if direct else learned)
        ranked.append(dict(row, score=min(score, 1.0), lex_rank=None, anchor=anchor))
    ranked.sort(key=lambda r: (-r["score"], r["chunk_id"]))
    return ranked[:limit]
