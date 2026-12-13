import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Ruler, Mountain, CircleDot,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  LITHO, lithFor, depthFor, fmtDepth, PLAT, PlatChip, Tag,
  CoreBox, ItemCard, DepthRuler, CoreColumn, CoreSample,
} from './components/core.jsx'
import { Btn, Sec, Head, PanelHead, KV } from './components/ui.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 条目序号：ITEMS 的下标，贯穿全站的岩性轮换与孔深 */
const seqOf = (item) => Math.max(0, ITEMS.findIndex((x) => x.id === item.id))

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const fSeq = seqOf(first)
  const fL = lithFor(fSeq)

  /* hero 里的横向岩芯样：四段，厚度与岩性由序号决定 */
  const segs = ITEMS.map((it, n) => ({
    thickness: 2 + ((n * 3 + 1) % 4),
    lith: lithFor(n),
  }))

  return (
    <>
      {/* hero：孔口记录条 + 横向岩芯样 */}
      <div className="core-card mb-3 overflow-hidden">
        <div className="grid grid-cols-1 gap-6 px-7 py-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="mb-2.5 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ochre">
              <Ruler size={12} />
              收藏夹知识库 · 钻孔 ZK-04
            </div>
            <h1 className="text-[30px] font-semibold leading-[1.26] tracking-[-0.015em] text-ink sm:text-[34px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[560px] text-[13.5px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[11px] text-ink-mute/80">最近同步 2 小时前</span>
            </div>
          </div>

          <div className="min-w-0 lg:border-l lg:border-rule-soft lg:pl-6">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">岩芯样 · 0–14.0m</span>
              <span className="font-mono text-[10px] text-ink-mute/70">4 段</span>
            </div>
            <CoreSample segs={segs} height={62} />
            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
              {LITHO.map((l) => (
                <span key={l.key} className="inline-flex items-center gap-1.5 text-[10.5px] text-ink-mute">
                  <span className={l.lithCls} style={{ width: 12, height: 8 }} />
                  {l.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* bento：左侧大卡 + 右侧窄列两块 */}
      <div className="mb-3 flex flex-col gap-2.5 lg:flex-row">
        <div className="box-wall min-w-0 p-2 lg:flex-[2]">
          <div className="core-card flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-mute">最近入库</span>
              <span className="font-mono text-[11px] tabular-nums text-ink-mute/70">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div
                className="relative mb-4 flex h-[196px] items-center justify-center overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgba(35,33,29,.14)]"
                style={{ background: `linear-gradient(135deg, ${fL.soft}, #f7f5f0 60%, #ecebe5)` }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/85 shadow-[0_1px_3px_rgba(35,33,29,.18)] transition-transform group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-ochre" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 rounded-[2px] bg-white/90 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-ink-soft">
                  {first.duration}
                </span>
                <span className="absolute left-2 top-2"><PlatChip p={first.platform} /></span>
                <span className="absolute bottom-2 left-2 font-mono text-[10.5px] tabular-nums text-ochre">
                  {fmtDepth(depthFor(fSeq))}
                </span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-ochre">
                {first.title}
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                {first.tags.map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 lg:w-[312px] lg:shrink-0">
          {/* 右列第一块：三个指标 */}
          <div className="box-wall p-2">
            <div className="core-card flex h-full flex-col justify-between px-4 py-1.5">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-ink' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink-mute' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div
                  key={k}
                  className={`flex items-baseline justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-rule-soft' : ''}`}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={`text-[24px] font-semibold leading-none tabular-nums ${tone}`}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 右列第二块：归纳摘要 + 微型分层柱 */}
          <div className="box-wall flex-1 p-2">
            <button
              onClick={() => go('overview')}
              className="core-card group flex h-full w-full items-stretch gap-3.5 p-4 text-left transition-colors hover:shadow-[inset_0_0_0_1px_rgba(176,92,30,.45),inset_0_1px_0_rgba(255,255,255,.9),0_2px_6px_rgba(35,33,29,.10)]"
            >
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-mute">归纳</span>
                    <ChevronRight size={13} className="text-ink-mute/50 transition-all group-hover:translate-x-0.5 group-hover:text-ochre" />
                  </div>
                  <div className="text-[13px] leading-[1.75] text-ink-soft">
                    已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                  </div>
                </div>
                <div className="mt-3 font-mono text-[10.5px] tabular-nums text-ink-mute/75">分层 3 · 累计 14.0m</div>
              </div>
              {/* 微型纵向分层柱 */}
              <div className="flex w-[26px] shrink-0 flex-col overflow-hidden rounded-[2px] shadow-[inset_0_0_0_1px_rgba(35,33,29,.34)]">
                {GROUPS.map((g, n) => (
                  <span key={g.name} className={lithFor(n + 1).lithCls} style={{ height: `${[46, 26, 28][n]}%` }} />
                ))}
                <span className="flex-1 bg-[#e8e5dd]" />
              </div>
            </button>
          </div>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <CoreBox cols="sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} seq={seqOf(i)} onClick={() => go('item', i.id)} />
        ))}
      </CoreBox>
    </>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <Sidebar page={page} setPage={setPage} />
      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && <ItemDetail item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage go={go} />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}

/* ---------------- 侧栏：取芯记录板 ---------------- */

function Sidebar({ page, setPage }) {
  return (
    <aside className="log-board sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-rule px-3 py-5">
      <div className="mb-5 flex items-center gap-2 px-2">
        <span className="flex h-[22px] w-[22px] shrink-0 flex-col justify-center gap-[2px] rounded-[3px] bg-ochre p-[4px]">
          <span className="h-[2px] w-full bg-white/90" />
          <span className="h-[2px] w-full bg-white/60" />
          <span className="h-[2px] w-full bg-white/35" />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
          <span className="block font-mono text-[10px] tracking-[0.1em] text-ink-mute/80">ZK-04 · 2026</span>
        </span>
      </div>

      {/* 孔深标尺：等宽刻度 + 每 5 格加长 + 数字 */}
      <div className="mb-4 px-2">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute/80">孔深</div>
        <div className="flex h-[9px] items-end">
          {Array.from({ length: 21 }, (_, k) => (
            <span key={k} className="flex flex-1">
              <span className={`block w-px ${k % 5 === 0 ? 'h-[9px] tick-major' : 'h-[5px] tick'}`} />
            </span>
          ))}
        </div>
        <div className="mt-[2px] flex border-t border-rule/70 pt-[2px]">
          {[0, 5, 10, 15, 20].map((k) => (
            <span key={k} className="font-mono text-[10px] leading-none tabular-nums text-ink-mute/75" style={{ width: '25%' }}>
              {k}m
            </span>
          ))}
        </div>
      </div>

      <nav className="space-y-0.5">
        {NAV.map(({ key, label, Icon }) => {
          const on = page === key
          return (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={`relative flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-[7px] text-[13px] transition-all
                ${on
                  ? 'bg-ochre-soft font-medium text-ochre shadow-[inset_0_0_0_1px_rgba(176,92,30,.28)]'
                  : 'text-ink-soft hover:bg-white/60 hover:text-ink'}`}
            >
              <span className={`absolute left-0 top-1/2 h-[16px] w-[2px] -translate-y-1/2 rounded-[1px] ${on ? 'bg-ochre' : 'bg-transparent'}`} />
              <Icon size={14} className={on ? 'text-ochre' : 'text-ink-mute/70'} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto space-y-1.5 px-2.5 text-[11px] leading-relaxed text-ink-mute">
        <div className="font-mono tabular-nums">4 条 · 2 收藏夹 · 14.0m</div>
        <div className="flex items-center gap-1.5">
          网关 <span className="h-1.5 w-1.5 rounded-full bg-shale" /><span className="text-shale-edge">在线</span>
        </div>
      </div>
    </aside>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  return (
    <>
      <Head
        t="条目"
        sub="共 4 条 · 按孔深自上而下排列"
        acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
      />
      <CoreBox cols="sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((i) => (
          <ItemCard key={i.id} i={i} seq={seqOf(i)} onClick={() => go('item', i.id)} />
        ))}
      </CoreBox>
      <div className="mt-3">
        <DepthRuler n={41} major={5} unit="m" />
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemDetail({ item, back }) {
  const seq = seqOf(item)
  const L = lithFor(seq)
  const p = PLAT[item.platform]

  /* 纵向分层柱：核心要点 → 可执行步骤 → 容易踩的坑，层厚由数据量决定 */
  const layers = [
    { label: '核心要点', sub: `${item.points.length} 条记录`, thickness: 1.4 + item.points.length * 0.85, lith: LITHO[seq % 3] },
    { label: '可执行步骤', sub: `${item.steps.length} 段进尺`, thickness: 1.0 + item.steps.length * 0.7, lith: LITHO[(seq + 1) % 3] },
    { label: '容易踩的坑', sub: `${item.pitfalls.length} 处破碎带`, thickness: 0.9 + item.pitfalls.length * 0.8, lith: LITHO[(seq + 2) % 3] },
  ]
  const total = layers.reduce((s, l) => s + l.thickness, 0)

  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside={`${item.points.length} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-rule-soft py-2.5 last:border-0">
                  <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[3px] bg-ochre-soft font-mono text-[10.5px] font-bold tabular-nums text-ochre shadow-[inset_0_0_0_1px_rgba(176,92,30,.24)]">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside={`${item.steps.length} 段`} />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-rule" />
                  )}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-[#f7f5f0] font-mono text-[10px] tabular-nums text-ink-mute shadow-[inset_0_0_0_1px_rgba(35,33,29,.22)]">
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside={`${item.pitfalls.length} 处`} />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li
                  key={n}
                  className="flex gap-2.5 rounded-[3px] bg-warn-soft px-3 py-2 text-[13px] leading-[1.75] text-warn shadow-[inset_0_0_0_1px_rgba(138,90,31,.22)]"
                >
                  <AlertTriangle size={13} className="mt-[3px] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside={`${item.quotes.length} 条`} />
            {item.quotes.length ? item.quotes.map((q) => (
              <figure key={q.text} className="core-card relative my-3 px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-rule-soft" fill="currentColor" />
                <blockquote className="relative text-[14px] leading-[1.9] text-ink-soft">{q.text}</blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] tabular-nums text-ink-mute/80">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute/70">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-2.5 lg:sticky lg:top-6 lg:self-start">
          {/* signature：纵向分层柱 */}
          <div className="box-wall p-2">
            <div className="core-card px-3.5 py-3">
              <div className="mb-2.5 flex items-baseline justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">分层柱状图</span>
                <span className="font-mono text-[10px] tabular-nums text-ochre">{total.toFixed(1)}m</span>
              </div>
              <CoreColumn layers={layers} top={depthFor(seq)} height={300} width={40} showLabels={false} />
              <div className="mt-2.5 space-y-1 border-t border-rule-soft pt-2">
                {layers.map((l) => (
                  <div key={l.label} className="flex items-center gap-2 text-[11px]">
                    <span className={l.lith.lithCls} style={{ width: 10, height: 10, borderRadius: 2 }} />
                    <span className="min-w-0 truncate text-ink-soft">{l.label}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] tabular-nums text-ink-mute">
                      {l.thickness.toFixed(1)}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgba(35,33,29,.14)]"
            style={{ background: `linear-gradient(135deg, ${L.soft}, #f2efe8)` }}
          >
            <span className="text-[11.5px] text-ink-mute/80">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded-[2px] bg-white/90 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-ink-soft">
              {item.duration}
            </span>
            <span className="absolute left-2 top-2"><PlatChip p={item.platform} /></span>
          </div>

          <div className="core-card px-4 py-1.5">
            {[
              ['平台', p.label],
              ['岩性', `${L.name} ${L.code}`],
              ['孔深', fmtDepth(depthFor(seq))],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => <KV key={k} k={k} v={v} last={n === arr.length - 1} />)}
          </div>

          <div className="core-card px-4 py-3">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
          </div>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 rounded-[3px] py-2 text-[13px] font-medium transition-all hover:brightness-[0.97]"
            style={{ background: p.soft, color: p.color, boxShadow: `inset 0 0 0 1px ${p.line}` }}
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(
    (i) => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some((pt) => pt.includes(q)),
  )
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />

      <div className="core-card mb-3 flex flex-wrap items-center gap-2 p-2">
        <div className="relative min-w-[240px] flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute/70" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词"
            className="w-full rounded-[3px] bg-[#f4f1ea] py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none shadow-[inset_0_0_0_1px_rgba(35,33,29,.16)] transition-shadow placeholder:text-ink-mute/60 focus:shadow-[inset_0_0_0_1px_rgba(176,92,30,.55)]"
          />
        </div>
        <Btn primary>搜索</Btn>
        <span className="ml-1 font-mono text-[11px] tabular-nums text-ink-mute/80">
          命中 {hits.length} / {ITEMS.length}
        </span>
      </div>

      <div className="box-wall p-2">
        <div className="core-card overflow-hidden">
          {hits.length ? hits.map((i, n) => {
            const seq = seqOf(i)
            const L = lithFor(seq)
            return (
              <div
                key={i.id}
                className={`flex gap-3 px-4 py-3.5 transition-colors hover:bg-[#f7f4ee] ${n < hits.length - 1 ? 'border-b border-rule-soft' : ''}`}
              >
                <span className={`${L.bandCls} w-[4px] shrink-0 self-stretch rounded-[1px]`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] text-ink-mute">
                    <PlatChip p={i.platform} />
                    <span className="font-mono tabular-nums text-ochre">{fmtDepth(depthFor(seq))}</span>
                    <span className="font-mono tabular-nums">03:12</span>
                    <span className="text-rule">·</span>
                    <span>字幕</span>
                    <span className="ml-auto font-mono text-[10px] tracking-[0.08em]" style={{ color: L.edge }}>{L.code}</span>
                  </div>
                  <div className="text-[13.5px] font-medium leading-[1.55] text-ink">{i.title}</div>
                  <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                    …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                  </div>
                </div>
              </div>
            )
          }) : (
            <div className="py-14 text-center text-[13px] text-ink-mute/70">没有匹配的内容</div>
          )}
        </div>
      </div>

      <div className="mt-3">
        <DepthRuler n={41} major={5} unit="m" />
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div
              className={`mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[3px] text-[11px] font-semibold
                ${m.role === 'user'
                  ? 'bg-[#f2efe8] text-ink-mute shadow-[inset_0_0_0_1px_rgba(35,33,29,.16)]'
                  : 'bg-ochre text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22)]'}`}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 space-y-1.5">
                      {m.cites.map((c, k) => {
                        const src = ITEMS.find((x) => x.title === c.title)
                        const L = lithFor(src ? seqOf(src) : k)
                        return (
                          <div
                            key={c.n}
                            className="core-card group flex items-center gap-2.5 overflow-hidden py-2 pr-2.5 text-[12px] transition-shadow hover:shadow-[inset_0_0_0_1px_rgba(176,92,30,.45),inset_0_1px_0_rgba(255,255,255,.9),0_2px_6px_rgba(35,33,29,.10)]"
                          >
                            <span className={`${L.bandCls} h-full w-[4px] shrink-0 self-stretch`} aria-hidden="true" />
                            <span className="ml-1.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[2px] bg-ochre-soft font-mono text-[10px] font-bold tabular-nums text-ochre">
                              {c.n}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-ink-soft">{c.title}</span>
                            <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-mute/80">{c.t}</span>
                            <ChevronRight size={12} className="-mr-0.5 shrink-0 text-ink-mute/50 transition-all group-hover:translate-x-0.5 group-hover:text-ochre" />
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 self-start rounded-[3px] bg-[#f2efe8] px-2.5 py-1 text-[11.5px] text-ink-mute shadow-[inset_0_0_0_1px_rgba(35,33,29,.14)]">
                      <span className="h-1 w-1 rounded-full bg-ink-mute/70" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="core-card flex gap-2 p-2">
          <input
            placeholder="继续追问…"
            className="min-w-0 flex-1 rounded-[3px] bg-[#f4f1ea] px-3 py-2.5 text-[13px] outline-none shadow-[inset_0_0_0_1px_rgba(35,33,29,.16)] transition-shadow placeholder:text-ink-mute/60 focus:shadow-[inset_0_0_0_1px_rgba(176,92,30,.55)]"
          />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage({ go }) {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-2.5">
        {GROUPS.map((g, n) => {
          const L = lithFor(n + 1)
          /* 每组一根纵向分层柱：层数 = 组内条目数，厚度由序号决定 */
          const layers = g.ids.map((id, k) => {
            const it = ITEMS.find((x) => x.id === id)
            const s = it ? seqOf(it) : k
            return {
              label: it ? it.title : id,
              sub: '',
              thickness: 1.6 + ((s * 3 + k) % 4) * 0.9,
              lith: lithFor(s),
            }
          })
          const total = layers.reduce((s, l) => s + l.thickness, 0)
          return (
            <div key={g.name} className="box-wall p-2">
              <div className="core-card overflow-hidden">
                <div
                  className="flex flex-wrap items-center gap-2.5 border-b border-rule/70 px-5 py-3"
                  style={{ background: L.soft }}
                >
                  <span
                    className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[2px] font-mono text-[10.5px] font-bold tabular-nums text-white"
                    style={{ background: L.edge }}
                  >
                    {n + 1}
                  </span>
                  <Mountain size={13} style={{ color: L.edge }} className="shrink-0" />
                  <h3 className="min-w-0 text-[14.5px] font-semibold" style={{ color: L.edge }}>{g.name}</h3>
                  <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-ink-mute">
                    {g.ids.length} 条 · {total.toFixed(1)}m
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_288px]">
                  <div className="min-w-0">
                    <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                    <p className="mb-3.5 rounded-r-[3px] border-l-2 border-ochre bg-ochre-soft/60 py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-ink-soft">
                      <span className="font-semibold text-ochre">建议 </span>{g.why}
                    </p>
                    {g.ids.map((id, k) => {
                      const i = ITEMS.find((x) => x.id === id)
                      if (!i) return null
                      const s = seqOf(i)
                      return (
                        <button
                          key={id}
                          onClick={() => go('item', id)}
                          className="group flex w-full items-center gap-2.5 border-b border-rule-soft py-2 text-left text-[12.5px] transition-colors last:border-0 hover:bg-[#f7f4ee]"
                        >
                          <span className="w-4 shrink-0 font-mono text-[11px] tabular-nums text-ink-mute/70">{k + 1}</span>
                          <PlatChip p={i.platform} />
                          <span className="min-w-0 truncate text-ink transition-colors group-hover:text-ochre">{i.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-ink-mute/70">
                            {fmtDepth(depthFor(s))}
                          </span>
                          <ArrowRight size={12} className="-mr-0.5 shrink-0 text-ink-mute/40 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-ochre group-hover:opacity-100" />
                        </button>
                      )
                    })}
                  </div>

                  <div className="min-w-0 lg:border-l lg:border-rule-soft lg:pl-5">
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">分层柱状图</span>
                      <span className="font-mono text-[10px] tabular-nums text-ink-mute/80">
                        {(n * 4).toFixed(1)}–{(n * 4 + total).toFixed(1)}m
                      </span>
                    </div>
                    <CoreColumn layers={layers} top={n * 4} height={176} width={30} showLabels />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-shale', bar: 'bg-shale', txt: 'text-ink-mute' },
  run: { dot: 'bg-ochre', bar: 'bg-ochre', txt: 'text-ochre' },
  fail: { dot: 'bg-fault', bar: 'bg-fault', txt: 'text-fault' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <div className="box-wall p-2">
        <div className="core-card overflow-hidden">
          <PanelHead cols="14px minmax(0,1fr) 132px 74px" labels={['#', '工序', '进尺', '状态']} />
          {TASKS.map((t, n) => {
            const s = ST[t.s] || ST.ok
            return (
              <div
                key={n}
                className={`grid items-center gap-3 px-4 py-3 text-[13px] transition-colors hover:bg-[#f7f4ee] ${n < TASKS.length - 1 ? 'border-b border-rule-soft' : ''}`}
                style={{ gridTemplateColumns: '14px minmax(0,1fr) 132px 74px' }}
              >
                <CircleDot size={11} className="text-ink-mute/60" />
                <span className="min-w-0 truncate text-ink">{t.n}</span>
                {/* 进尺条：等宽刻度槽 */}
                <div className="hidden items-center gap-2 sm:flex">
                  <div className="relative h-[7px] flex-1 overflow-hidden rounded-[1px] bg-[#e4e0d7] shadow-[inset_0_1px_2px_rgba(35,33,29,.22)]">
                    <div className={`h-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                    <span
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(to right, rgba(35,33,29,.22) 0 1px, transparent 1px 11px)',
                      }}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="w-[30px] shrink-0 text-right font-mono text-[10.5px] tabular-nums text-ink-mute">
                    {t.p}%
                  </span>
                </div>
                <span className={`shrink-0 text-right font-mono text-[11px] tabular-nums ${s.txt}`}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          { k: '完成', v: 2, Icon: Check, tone: 'text-shale-edge' },
          { k: '运行中', v: 1, Icon: Clock, tone: 'text-ochre' },
          { k: '失败', v: 1, Icon: AlertTriangle, tone: 'text-fault' },
        ].map(({ k, v, Icon, tone }) => (
          <div key={k} className="box-wall-soft p-2">
            <div className="core-card flex items-baseline justify-between gap-3 px-4 py-3">
              <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
              <span className={`text-[22px] font-semibold leading-none tabular-nums ${tone}`}>{v}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <DepthRuler n={41} major={5} unit="m" />
      </div>
    </>
  )
}
