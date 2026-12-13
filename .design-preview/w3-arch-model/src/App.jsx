import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, ArrowLeft, AlertTriangle, Sparkles, Play, ChevronRight,
  Quote,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Board, Tape, Mono, PlatTag, Chip, Btn, PageHead, Sec, TitleBlock, MaterialLegend, PlanSheet,
} from './components/parts.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', en: 'BL' },
  dy: { label: '抖音', en: 'DY' },
}

/* 泡沫板 / 木板 / 牛皮纸板混排：同一张卡的背板材质轮换 */
const CARD_FRAME = { '1': 'foam', '2': 'wood', '3': 'foam', '4': 'kraft' }

/* ---------------- 条目卡：带厚度的板材 + 内嵌泡沫标签纸 ---------------- */

function ItemCard({ i, onClick, frame = 'foam' }) {
  const p = PLAT[i.platform]
  return (
    <Board material={frame} lift className="group relative h-full">
      <span
        aria-hidden="true"
        className="tape pointer-events-none absolute -left-1.5 top-6 h-3 w-7 -rotate-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
      <div className="flex h-full p-[5px]">
        <button onClick={onClick} className="flex h-full w-full flex-col border border-cut/20 bg-foam p-4 text-left">
          <div className="flex items-center gap-2">
            <PlatTag platform={i.platform} label={p.label} />
            <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute/80">{p.en}-0{i.id}</span>
            <span className="ml-auto font-mono text-[10px] text-ink-mute/80">{i.duration}</span>
          </div>
          <div className="mt-2.5 text-[14px] font-medium leading-[1.55] text-ink transition-colors duration-150 group-hover:text-mark">
            {i.title}
          </div>
          <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{i.summary}</div>
          <div className="mt-2.5 flex flex-wrap gap-1">
            {i.tags.map(t => <Chip key={t}>{t}</Chip>)}
          </div>
          <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] leading-[1.6] text-ink-mute/90">
            <span>{i.author}</span>
            <span className="h-2.5 w-px bg-cut/30" />
            <span className="font-mono text-[10px]">{i.added}</span>
            <ArrowRight
              size={13}
              className="ml-auto -translate-x-1 text-cut/50 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-mark group-hover:opacity-100"
            />
          </div>
        </button>
      </div>
    </Board>
  )
}

/* ---------------- 总览：总平面 hero + bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const stats = [
    { code: '01', k: '条目', v: 4 },
    { code: '02', k: '已生成卡片', v: 4 },
    { code: '03', k: '待处理', v: 0 },
  ]
  const SAMPLE_MATS = ['board-wood', 'board-kraft', 'board-mat']
  const SAMPLE_NAMES = ['AI 游戏', '程序化场景', '本地部署']

  return (
    <>
      {/* 工作台总平面 */}
      <Board material="foam" className="relative mb-8">
        <Tape className="absolute -top-2 left-7 z-10 -rotate-2 px-3 py-1 shadow-[0_2px_4px_rgba(90,60,30,.25)]">
          总平面 · SITE PLAN
        </Tape>
        <div className="flex items-stretch">
          <div className="min-w-0 flex-1 px-8 pb-6 pt-8">
            <div className="flex items-center gap-2">
              <Tape className="h-[7px] w-6 px-0" />
              <Mono>BASE SHEET 00 · 工作台总览</Mono>
            </div>
            <h1 className="mt-2.5 text-[31px] font-semibold leading-[1.28] tracking-[-0.02em] text-ink sm:text-[35px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-2.5 max-w-[520px] text-[13.5px] leading-[1.8] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
            </div>
            <div className="mt-6 flex items-center gap-2.5">
              <span className="ruler h-[5px] w-20" />
              <Mono className="normal-case tracking-[0.08em]">最近同步 2 小时前 · 4 条 / 3 组</Mono>
            </div>
          </div>
          <div className="relative hidden w-[400px] shrink-0 items-center justify-center border-l border-cut/20 bg-[#e9e6dd] px-4 py-4 lg:flex">
            <PlanSheet />
            <span className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-cut/40" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-cut/40" />
          </div>
        </div>
      </Board>

      {/* bento：左侧「最近入库」大卡 + 右侧 320px 两卡 + 底部三列 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <div className="min-w-0 flex-1">
          <Board material="foam" className="relative h-full">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[6px] board-wood" />
            <div className="flex h-full flex-col p-5 pt-6">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tape className="h-[7px] w-5 px-0" />
                  <span className="text-[11px] font-semibold tracking-[0.08em] text-ink-soft">最近入库</span>
                </div>
                <Mono className="text-ink-mute/80">01 / 04 · A-01</Mono>
              </div>
              <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
                <div className="board-mat relative mb-4 flex h-[180px] items-center justify-center border border-cut/30">
                  <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-[#5f705a]/50" />
                  <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t border-[#5f705a]/50" />
                  <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-[#5f705a]/50" />
                  <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-[#5f705a]/50" />
                  <span className="absolute left-3 top-3">
                    <PlatTag platform={first.platform} label={PLAT[first.platform].label} />
                  </span>
                  <span className="relative flex h-12 w-12 items-center justify-center border border-white/70 bg-foam/90 shadow-[0_3px_0_rgba(120,114,102,.25)] transition-transform duration-200 group-hover:scale-105">
                    <Play size={16} className="ml-0.5 text-mark" fill="currentColor" />
                  </span>
                  <span className="absolute bottom-2.5 left-3 font-mono text-[10px] tracking-[0.1em] text-[#43503f]">FRAME 01 · 代表帧</span>
                  <span className="absolute bottom-2.5 right-3 font-mono text-[10px] tracking-[0.1em] text-[#43503f]">{first.duration}</span>
                </div>
                <div className="text-[16px] font-semibold leading-[1.5] text-ink transition-colors duration-150 group-hover:text-mark">
                  {first.title}
                </div>
                <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
                <div className="mt-auto flex flex-wrap items-center gap-1 pt-3">
                  {first.tags.map(t => <Chip key={t}>{t}</Chip>)}
                  <span className="ml-auto font-mono text-[10px] text-ink-mute/80">{first.author}</span>
                </div>
              </button>
            </div>
          </Board>
        </div>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          <Board material="foam">
            <div className="p-4">
              <div className="mb-0.5 flex items-center justify-between">
                <Mono>物料清单</Mono>
                <Mono className="text-ink-mute/60">B.O.M</Mono>
              </div>
              {stats.map(({ code, k, v }, n) => (
                <div key={k} className={cn('flex items-baseline gap-2 py-2', n < stats.length - 1 && 'score-b')}>
                  <span className="font-mono text-[10px] text-ink-mute/70">{code}</span>
                  <span className="text-[11.5px] leading-[1.6] text-ink-mute">{k}</span>
                  <span className="ml-auto text-[22px] font-semibold leading-none tabular-nums text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Board>

          <Board material="foam" lift className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col p-4 text-left">
              <div className="mb-2 flex items-center justify-between">
                <Mono>归纳 · 材料样本</Mono>
                <ChevronRight size={13} className="text-cut/60 transition-all group-hover:translate-x-0.5 group-hover:text-mark" />
              </div>
              <div className="text-[12.5px] leading-[1.7] text-ink-soft">
                已分成 <span className="font-semibold text-ink">3 组</span>，按材料归类。
              </div>
              <div className="mt-auto space-y-1.5 pt-2">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2">
                    <span className={cn('chip h-4 w-7', SAMPLE_MATS[n])} />
                    <span className="truncate text-[11.5px] leading-[1.6] text-ink-soft">{SAMPLE_NAMES[n]}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute/70">{g.ids.length} 条</span>
                  </div>
                ))}
              </div>
            </button>
          </Board>
        </div>
      </div>

      <Sec code="02" t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} frame={CARD_FRAME[i.id]} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  return (
    <>
      <PageHead
        code="W3-01"
        sheet="条目册 / CATALOG"
        t="条目"
        sub="共 4 条 · 按收藏时间排列"
        acts={<><Btn small primary>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map(i => <ItemCard key={i.id} i={i} frame={CARD_FRAME[i.id]} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemPage({ item, back }) {
  const p = PLAT[item.platform]
  const rows = [
    ['平台', p.label],
    ['作者', item.author],
    ['时长', item.duration],
    ['收藏于', item.added],
    ['比例', '1:20'],
    ['图号', `A-0${item.id}`],
  ]

  return (
    <>
      <PageHead
        code={`A-0${item.id}`}
        sheet="详情 / DETAIL SHEET"
        t={item.title}
        sub={item.summary}
        acts={<Btn onClick={back}><ArrowLeft size={12} />返回条目</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec code="K-01" t="核心要点" aside={`${item.points.length} 项`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className={cn('flex gap-3.5 py-2.5', n < item.points.length - 1 && 'score-b')}>
                  <span className="chip mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center board-wood font-mono text-[10px] font-semibold text-[#5b421d]">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec code="S-02" t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span aria-hidden="true" className="absolute left-[9px] top-[22px] h-[calc(100%_-_14px)] w-px bg-cut/30" />
                  )}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-cut/40 bg-foam font-mono text-[10px] text-ink-mute shadow-[inset_0_0_0_1px_rgba(255,255,255,.8)]">
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec code="P-03" t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="relative flex gap-2.5 overflow-hidden border border-kraft/40 bg-[#f1eadf] py-2 pl-4 pr-3 text-[13px] leading-[1.7] text-[#4a3520]">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-mark" />
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-mark-deep" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec code="Q-04" t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <Board key={q.text} material="wood" className="my-3">
                <div className="relative m-[5px] bg-foam px-5 py-4">
                  <Quote size={24} className="absolute right-3 top-2 text-[#e6e2d7]" fill="currentColor" />
                  <blockquote className="relative font-serif text-[14px] italic leading-[1.85] text-ink-soft">
                    {q.text}
                  </blockquote>
                  <figcaption className="relative mt-2 font-mono text-[10px] text-ink-mute/80">— {q.t}</figcaption>
                </div>
              </Board>
            )) : <p className="text-[13px] leading-[1.7] text-ink-mute/70">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="board-mat relative flex aspect-video items-center justify-center overflow-hidden border border-cut/35">
            <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-[#5f705a]/50" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-[#5f705a]/50" />
            <span className="flex h-11 w-11 items-center justify-center border border-white/70 bg-foam/90 shadow-[0_3px_0_rgba(120,114,102,.25)]">
              <Play size={15} className="ml-0.5 text-mark" fill="currentColor" />
            </span>
            <span className="absolute bottom-2.5 left-3 font-mono text-[10px] tracking-[0.1em] text-[#43503f]">FRAME 01</span>
            <span className="absolute bottom-2.5 right-3 font-mono text-[10px] tracking-[0.1em] text-[#43503f]">{item.duration}</span>
            <span className="absolute left-3 top-3"><PlatTag platform={item.platform} label={p.label} /></span>
          </div>

          <Board material="foam">
            <div className="flex items-center justify-between border-b border-cut/25 bg-kraft/30 px-3 py-1.5">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#4a3520]">图签</span>
              <span className="font-mono text-[10px] tracking-[0.1em] text-[#4a3520]">TITLE BLOCK</span>
            </div>
            <div className="px-3 py-1">
              {rows.map(([k, v], n) => (
                <div key={k} className={cn('flex justify-between gap-3 py-1.5 text-[11.5px] leading-[1.6]', n < rows.length - 1 && 'score-b')}>
                  <span className="shrink-0 text-ink-mute">{k}</span>
                  <span className="truncate text-right font-mono text-[10.5px] text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Board>

          <Board material="foam">
            <div className="px-3 py-3">
              <Mono>标注 · TAGS</Mono>
              <div className="mt-2 flex flex-wrap gap-1">
                {item.tags.map(t => <Chip key={t}>{t}</Chip>)}
              </div>
            </div>
          </Board>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 border border-cut/35 bg-foam py-2 text-[12.5px] font-medium text-ink-soft shadow-[0_3px_0_#d6d2c7] transition-all hover:border-mark/40 hover:text-mark active:translate-y-[1px] active:shadow-[0_1px_0_#d6d2c7]"
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

const QUICK = ['显存', '碰撞', '雾', 'Three.js']

function Highlight({ text, q }) {
  if (!q || !text.includes(q)) return <>{text}</>
  return (
    <>
      {text.split(q).map((part, n) => (
        <React.Fragment key={n}>
          {n > 0 && <mark>{q}</mark>}
          {part}
        </React.Fragment>
      ))}
    </>
  )
}

function SearchPage({ go }) {
  const [q, setQ] = useState('')
  const needle = q.trim()
  const hits = ITEMS.filter(i =>
    !needle || i.title.includes(needle) || i.summary.includes(needle) || i.points.some(p => p.includes(needle))
  )

  return (
    <>
      <PageHead
        code="W3-02"
        sheet="检索 / INDEX"
        t="检索"
        sub="中文子串匹配，结果为原文片段"
        acts={<Mono className="normal-case tracking-[0.1em]">4 条入库</Mono>}
      />

      <div className="mb-4 flex gap-2.5">
        <div className="well flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5">
          <Search size={14} className="shrink-0 text-ink-mute/70" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词，如 显存 / 碰撞 / 雾"
            className="w-full min-w-0 bg-transparent text-[13px] leading-[1.6] text-ink outline-none placeholder:text-ink-mute/60 focus-visible:outline-none"
          />
          <span className="hidden shrink-0 font-mono text-[10px] text-ink-mute/60 sm:block">{hits.length} / 4</span>
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        <Mono className="mr-1">快速查询</Mono>
        {QUICK.map(t => (
          <button
            key={t}
            onClick={() => setQ(t)}
            className={cn(
              'border px-2 py-[2px] text-[11px] leading-[1.6] transition-colors',
              q === t
                ? 'border-mark/50 bg-mark-soft text-mark-deep'
                : 'border-cut/30 bg-foam/60 text-ink-mute hover:border-cut/50 hover:text-ink'
            )}
          >
            {t}
          </button>
        ))}
        {q ? (
          <button onClick={() => setQ('')} className="ml-1 font-mono text-[10px] text-ink-mute/70 underline decoration-cut/40 underline-offset-2 hover:text-mark">
            清除
          </button>
        ) : null}
      </div>

      <Board material="foam">
        <div className="px-5">
          <div className="flex items-center justify-between py-2.5 score-b">
            <Mono>图纸索引 · INDEX</Mono>
            <Mono className="text-ink-mute/70">{hits.length} 条命中</Mono>
          </div>
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-3.5', n < hits.length - 1 && 'score-b')}>
              <div className="mb-1 flex items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.1em] text-mark">R-0{n + 1}</span>
                <PlatTag platform={i.platform} label={PLAT[i.platform].label} />
                <span className="font-mono text-[10px] text-ink-mute/80">{i.duration}</span>
                <span className="ml-auto font-mono text-[10px] tracking-[0.1em] text-ink-mute/60">字幕</span>
              </div>
              <button onClick={() => go('item', i.id)} className="group block w-full text-left">
                <div className="text-[13.5px] font-medium leading-[1.7] text-ink transition-colors group-hover:text-mark">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">
                  …<Highlight text={i.summary} q={needle} />…
                </div>
              </button>
            </div>
          )) : (
            <div className="my-10 border border-dashed border-cut/40 px-4 py-8 text-center">
              <div className="font-mono text-[10px] tracking-[0.16em] text-mark">NO MATCH</div>
              <p className="mt-2 text-[12.5px] leading-[1.7] text-ink-mute">没有匹配的图纸。换个关键词试试。</p>
            </div>
          )}
        </div>
      </Board>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage({ go }) {
  return (
    <>
      <PageHead
        code="W3-03"
        sheet="问答 / Q&A LOG"
        t="问答"
        sub="答案只依据你的收藏，每条都带出处"
        acts={<Mono className="normal-case tracking-[0.1em]">04 条记录</Mono>}
      />

      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => m.role === 'user' ? (
          <div key={n} className="flex gap-3">
            <span className="chip flex h-[26px] w-[26px] shrink-0 items-center justify-center bg-foam font-mono text-[10px] text-ink-mute">问</span>
            <div className="min-w-0 pt-[1px]">
              <div className="mb-1 font-mono text-[10px] tracking-[0.12em] text-ink-mute/70">
                QUERY {String(n + 1).padStart(2, '0')}
              </div>
              <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
            </div>
          </div>
        ) : (
          <div key={n} className="flex gap-3">
            <span className="tape flex h-[26px] w-[26px] shrink-0 items-center justify-center font-mono text-[10px] font-semibold text-white">
              AI
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2">
                <Mono>答复 / ANSWER</Mono>
                <span className="h-px flex-1 bg-cut/20" />
              </div>
              <Board material="foam">
                <div className="p-4">
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 space-y-1">
                      {m.cites.map(c => {
                        const target = ITEMS.find(x => x.title === c.title)
                        return (
                          <button
                            key={c.n}
                            onClick={() => target && go('item', target.id)}
                            className="group flex w-full items-center gap-2 border border-cut/25 bg-[#efeee8] px-2.5 py-1.5 text-left text-[11.5px] leading-[1.6] transition-colors hover:border-mark/40 hover:bg-foam"
                          >
                            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-mark/50 font-mono text-[10px] font-semibold text-mark">{c.n}</span>
                            <span className="truncate text-ink-soft">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute/70">{c.t}</span>
                            <ChevronRight size={12} className="shrink-0 text-cut/60 transition-all group-hover:translate-x-0.5 group-hover:text-mark" />
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 border border-dashed border-cut/50 px-2.5 py-1 text-[11.5px] leading-[1.6] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-cut" />无出处 · 资料里没有
                    </div>
                  )}
                </div>
              </Board>
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <div className="well flex min-w-0 flex-1 items-center px-3 py-2.5">
            <input
              placeholder="继续追问…"
              className="w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-ink-mute/60 focus-visible:outline-none"
            />
          </div>
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GROUP_FRAMES = ['wood', 'kraft', 'mat']
const GROUP_MATS = ['board-wood', 'board-kraft', 'board-mat']
const GROUP_LABEL = [['G-01', '椴木'], ['G-02', '牛皮纸'], ['G-03', '切割垫']]

function OverviewPage() {
  return (
    <>
      <PageHead
        code="W3-04"
        sheet="归纳 / GROUPING"
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />

      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <Board key={g.name} material={GROUP_FRAMES[n]}>
            <div className="p-[5px]">
              <div className="border border-cut/20 bg-foam">
                <div className="flex items-center gap-2.5 border-b border-cut/25 px-4 py-2.5">
                  <span className={cn('chip h-3.5 w-6', GROUP_MATS[n])} />
                  <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-mark">{GROUP_LABEL[n][0]}</span>
                  <h3 className="text-[14px] font-semibold leading-[1.5] text-ink">{g.name}</h3>
                  <span className="ml-auto shrink-0 font-mono text-[10px] tracking-[0.1em] text-ink-mute/70">
                    {GROUP_LABEL[n][1]} · {g.ids.length} 条
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <p className="text-[13px] leading-[1.75] text-ink-soft">{g.one_line}</p>
                  <p className="mt-2.5 flex gap-2 border-l-[3px] border-mark bg-mark-soft/60 px-2.5 py-1.5 text-[12.5px] leading-[1.7] text-[#6a3418]">
                    <span className="mt-[1px] shrink-0 font-mono text-[10px] font-semibold text-mark-deep">建议</span>
                    <span>{g.why}</span>
                  </p>
                  <div className="mt-3">
                    {g.ids.map((id, k) => {
                      const i = ITEMS.find(x => x.id === id)
                      return (
                        <div
                          key={id}
                          className={cn('flex items-center gap-2.5 py-2 text-[12.5px] leading-[1.7]', k < g.ids.length - 1 && 'score-b')}
                        >
                          <span className="w-4 shrink-0 font-mono text-[10px] text-ink-mute/60">{k + 1}</span>
                          <PlatTag platform={i.platform} label={PLAT[i.platform].label} />
                          <span className="truncate text-ink">{i.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute/70">{i.duration}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </Board>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-cut/70', bar: 'bg-cut/50', txt: 'text-ink-mute' },
  run: { dot: 'bg-mark', bar: 'tape-stripe', txt: 'text-mark-deep' },
  fail: { dot: 'bg-fail', bar: 'bg-fail', txt: 'text-fail' },
}

function TasksPage() {
  return (
    <>
      <PageHead
        code="W3-05"
        sheet="任务 / WORK QUEUE"
        t="任务"
        sub="队列 1 个运行中，1 个失败"
        acts={<Btn>重试失败</Btn>}
      />

      <Board material="foam">
        <div className="px-5">
          <div className="flex items-center justify-between py-2.5 score-b">
            <Mono>制作队列 · WORK QUEUE</Mono>
            <Mono className="text-ink-mute/70">04 项</Mono>
          </div>
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3 py-3', n < TASKS.length - 1 && 'score-b')}>
                <span className="w-6 shrink-0 font-mono text-[10px] tracking-[0.06em] text-ink-mute/70">T-0{n + 1}</span>
                <span className={cn('h-[6px] w-[6px] shrink-0', s.dot)} />
                <span className="min-w-0 flex-1 truncate text-[13px] leading-[1.7] text-ink">{t.n}</span>
                <div className="well hidden h-[6px] w-[120px] shrink-0 overflow-hidden sm:block">
                  <div className={cn('h-full', s.bar)} style={{ width: `${t.p}%` }} />
                </div>
                <span className={cn('w-[64px] shrink-0 text-right font-mono text-[10px] leading-[1.6]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-cut/25 px-5 py-2.5">
          <Mono>共 4 项</Mono>
          <Mono className="text-ink-mute/70">2 完成</Mono>
          <Mono className="text-mark-deep">1 运行</Mono>
          <Mono className="text-fail">1 失败</Mono>
          <span className="ml-auto font-mono text-[10px] tracking-[0.1em] text-ink-mute/60">SYNC 2026-11-26 11:42</span>
        </div>
      </Board>
    </>
  )
}

/* ---------------- 外壳 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-cut/30 bg-[#e6e4de] px-3 py-5 shadow-[inset_-1px_0_0_rgba(255,255,255,.5)]">
        <span aria-hidden="true" className="ruler-v pointer-events-none absolute right-0 top-0 h-full w-[5px] opacity-50" />

        <div className="mb-6 flex items-center gap-2 px-2">
          <span aria-hidden="true" className="chip relative h-7 w-7 shrink-0 overflow-hidden board-wood">
            <span className="absolute inset-x-[3px] top-[4px] h-[3px] bg-mark" />
            <span className="absolute inset-x-[3px] top-[9px] h-[3px] bg-foam/80" />
            <span className="absolute inset-x-[3px] top-[14px] h-[3px] bg-kraft/80" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold leading-[1.3] text-ink">收藏夹知识库</span>
            <span className="block font-mono text-[10px] tracking-[0.12em] text-ink-mute/70">ARCHIVE MODEL</span>
          </span>
        </div>

        <div className="mb-2 flex items-center justify-between px-2">
          <Mono>图册</Mono>
          <Mono className="text-ink-mute/60">INDEX</Mono>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }, n) => {
            const active = page === key || (key === 'items' && page === 'item')
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={cn(
                  'group relative flex w-full items-center gap-2 border px-2 py-[6px] text-left text-[12.5px] transition-all duration-150',
                  active
                    ? 'chip board-foam border-cut/40 text-ink'
                    : 'border-transparent text-ink-soft hover:border-cut/25 hover:bg-white/50 hover:text-ink'
                )}
              >
                {active && (
                  <span aria-hidden="true" className="tape absolute -left-[1px] top-1/2 h-4 w-[3px] -translate-y-1/2" />
                )}
                <span aria-hidden="true" className={cn('w-4 shrink-0 font-mono text-[10px]', active ? 'text-mark' : 'text-ink-mute/60')}>
                  {String(n + 1).padStart(2, '0')}
                </span>
                <Icon size={13} className={cn('shrink-0', active ? 'text-mark' : 'text-ink-mute/70')} />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        <MaterialLegend />

        <div className="mt-auto pt-4">
          <TitleBlock />
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage go={go} />}
        {page === 'ask' && <AskPage go={go} />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
