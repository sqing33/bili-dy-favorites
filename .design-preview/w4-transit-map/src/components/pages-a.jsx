import React, { useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Clock, ChevronRight,
  ExternalLink, Play, Quote, Sparkles,
} from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import { cn } from '../lib/utils'
import {
  LINES, PLAT, lineOf, LineBadge, StationDot, PlatformEdge, Btn,
  PageHead, SectionHead, Roundel, Tag, MiniNetwork, StationMap,
} from './transit.jsx'

/* ---------------- 总览 ---------------- */

const METRIC = [
  { k: '条目', v: 4, tone: 'blue' },
  { k: '已生成', v: 4, tone: 'green' },
  { k: '待处理', v: 0, tone: 'yellow' },
]

const GROUP_TONES = ['green', 'purple', 'yellow']

function MiniItemPlate({ item }) {
  const l = LINES.blue
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-3">
      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
        <span>ST. 01</span>
        <span>{item.duration}</span>
      </div>
      <svg viewBox="0 0 190 132" className="my-1 h-auto w-full" aria-hidden="true">
        <path d="M -8 96 H 44 L 68 72 H 124 L 148 48 H 198" fill="none" stroke={l.hex} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 184 41 L 200 48 L 184 55 Z" fill={l.hex} />
        <circle cx="34" cy="96" r="4" fill="#ffffff" stroke={l.hex} strokeWidth="2.6" />
        <circle cx="96" cy="72" r="4" fill="#ffffff" stroke={l.hex} strokeWidth="2.6" />
        <circle cx="68" cy="72" r="9" fill="#ffffff" stroke="#171717" strokeWidth="3" />
        <circle cx="68" cy="72" r="2.2" fill={l.hex} />
        <circle cx="158" cy="48" r="4" fill="#ffffff" stroke={l.hex} strokeWidth="2.6" />
        <text x="12" y="120" fontSize="10" fontFamily="ui-monospace, Menlo, monospace" fill="#8b877f">B2 · 薄雾线</text>
      </svg>
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">街角 / 雨</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-ink bg-white transition-transform duration-300 group-hover:scale-110">
          <Play size={10} className="ml-0.5 text-ink" fill="currentColor" />
        </span>
      </div>
    </div>
  )
}

function StatsCard() {
  return (
    <article className="rounded-[3px] border border-hair bg-white">
      <div className="p-4">
        <div className="mb-3.5 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">运营数据 / SERVICE</span>
          <span aria-hidden="true" className="h-[6px] w-9 rounded-full" style={{ background: LINES.green.hex }} />
        </div>
        <div className="relative grid grid-cols-3 gap-2">
          <span aria-hidden="true" className="absolute left-0 right-1 top-[5px] h-[2px] bg-hair" />
          {METRIC.map((m) => {
            const l = lineOf(m.tone)
            return (
              <div key={m.k} className="relative">
                <span
                  className="relative z-10 block h-[13px] w-[13px] rounded-full border-[2.5px] bg-white"
                  style={{ borderColor: l.hex }}
                />
                <div className="mt-2 text-[23px] font-semibold leading-none tabular-nums text-ink">
                  {String(m.v).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-[10.5px] text-ink-mute">{m.k}</div>
              </div>
            )
          })}
        </div>
      </div>
    </article>
  )
}

function SummaryCard({ go }) {
  return (
    <article className="group flex flex-1 flex-col rounded-[3px] border border-hair bg-white transition-colors duration-200 hover:border-[#cfcabf]">
      <button
        type="button"
        onClick={() => go('overview')}
        className="flex h-full flex-col p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
      >
        <div className="mb-2 flex items-center gap-2">
          <LineBadge code="L3" tone="green" size="sm" />
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">归纳 / CLUSTER</span>
          <ChevronRight size={13} className="ml-auto text-ink-mute transition-transform duration-200 group-hover:translate-x-0.5" />
        </div>
        <div className="text-[12.5px] leading-[1.8] text-ink-soft">
          已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
        </div>
        <div className="mt-auto space-y-2 pt-3">
          {GROUPS.map((g, i) => (
            <div key={g.name} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: LINES[GROUP_TONES[i]].hex }} />
              <span className="truncate text-[10.5px] text-ink-soft">{g.name}</span>
              <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute">{g.ids.length}</span>
            </div>
          ))}
        </div>
      </button>
    </article>
  )
}

export function ItemCard({ i, onClick }) {
  const p = PLAT[i.platform]
  const l = lineOf(p.tone)
  return (
    <article className="group relative flex h-full flex-col rounded-[3px] border border-hair bg-white transition-all duration-300 hover:-translate-y-[2px] hover:border-[#cfcabf] hover:shadow-lift">
      <button
        type="button"
        onClick={onClick}
        className="flex flex-1 flex-col p-4 pb-7 text-left transition-colors duration-200 hover:bg-[#fdfcfa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
      >
        <div className="mb-3 flex items-center gap-2">
          <LineBadge code={p.code} tone={p.tone} size="sm" />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">{p.label} · {i.duration}</span>
          <span className="ml-auto font-mono text-[18px] leading-none text-[#e6e3db]">ST.{i.id.padStart(2, '0')}</span>
        </div>
        <h3 className="text-[13.5px] font-semibold leading-[1.6] text-ink">{i.title}</h3>
        <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="truncate font-mono text-[10px] text-ink-mute">{i.author} · {i.added}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: l.ink }}>
            进站 <ArrowRight size={11} />
          </span>
        </div>
      </button>
      <PlatformEdge tone={p.tone} />
    </article>
  )
}

export function Index({ go }) {
  const [first, ...rest] = ITEMS
  const f = PLAT[first.platform]
  return (
    <>
      <section className="mb-4 overflow-hidden rounded-[3px] border border-hair bg-white">
        <div className="grid xl:grid-cols-[minmax(0,1fr)_408px]">
          <div className="relative px-7 py-5">
            <div className="mb-4 flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
              <Roundel size={27} tone="red" />
              <span className="text-ink-soft">收藏夹知识库</span>
              <span aria-hidden="true" className="h-3 w-px bg-hair" />
              <span>私人线路图</span>
              <span className="ml-auto hidden text-ink-mute sm:inline">TM-04 / 2026</span>
            </div>
            <h1 className="text-[34px] font-extrabold leading-[1.24] tracking-[-0.035em] text-ink">
              四段收藏，<br className="hidden sm:block" />一页读完<span style={{ color: LINES.red.hex }}>。</span>
            </h1>
            <p className="mt-3 max-w-[470px] text-[13px] leading-[1.9] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Btn variant="line" tone="red" onClick={() => go('ask')}>
                <Sparkles size={13} />直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>
                看归纳<ArrowRight size={13} />
              </Btn>
              <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">最近同步 / 2H AGO</span>
            </div>
            <div className="mt-5 flex items-center gap-3 border-t border-hair pt-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">L1</span>
              <div className="relative h-[3px] flex-1 bg-[#eeece6]">
                <span className="absolute left-0 top-0 h-full w-[42%]" style={{ background: LINES.red.hex }} />
                <span className="absolute left-[42%] top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-ink bg-white" />
              </div>
              <span className="font-mono text-[10px] text-ink-mute">下一班 09:42</span>
            </div>
          </div>

          <div className="relative hidden border-l border-hair bg-[#f7f6f2] p-4 map-grid xl:flex xl:flex-col">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">
              <span>线路示意图 / NETWORK</span>
              <span>04 STOPS · 03 LINES</span>
            </div>
            <div className="flex flex-1 items-center py-1">
              <MiniNetwork />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#e5e1d8] pt-2.5">
              {[['red', 'L1', '收藏干线'], ['blue', 'B2', 'B站线'], ['red', 'D1', '抖音线'], ['purple', 'L5', '问答线']].map(([tone, code, name]) => (
                <span key={code} className="inline-flex items-center gap-1.5 font-mono text-[10px] text-ink-mute">
                  <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: LINES[tone].hex }} />
                  <span className="text-ink-soft">{code}</span>{name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="group relative flex flex-col rounded-[3px] border border-hair bg-white transition-all duration-300 hover:border-[#cfcabf] hover:shadow-lift">
          <div className="flex h-full flex-col p-5 pb-7">
            <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">
              <span className="text-ink-soft">最近入库</span>
              <span aria-hidden="true" className="h-px w-6 bg-hair" />
              <span>01 / 04</span>
              <span className="ml-auto inline-flex items-center gap-1"><Clock size={11} /> 2 小时前</span>
            </div>
            <button
              type="button"
              onClick={() => go('item', first.id)}
              className="group flex flex-1 flex-col gap-4 text-left focus-visible:outline-none sm:flex-row"
            >
              <div className="relative min-h-[182px] w-full shrink-0 overflow-hidden rounded-[3px] border border-hair bg-[#f7f6f2] map-grid-soft sm:w-[190px]">
                <MiniItemPlate item={first} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-2">
                  <LineBadge code={f.code} tone={f.tone} size="sm" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">{f.label} · {first.duration}</span>
                </div>
                <h2 className="mt-2 text-[16.5px] font-semibold leading-[1.5] text-ink">{first.title}</h2>
                <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {first.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="truncate font-mono text-[10px] text-ink-mute">{first.author} · {first.added}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: LINES.blue.ink }}>
                    进站 <ArrowUpRight size={12} />
                  </span>
                </div>
              </div>
            </button>
          </div>
          <PlatformEdge tone="blue" arrow />
        </article>

        <div className="flex flex-col gap-4">
          <StatsCard />
          <SummaryCard go={go} />
        </div>
      </div>

      <div className="mb-3 flex items-center gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">其余条目 / 03 STATIONS</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
          开往 详情 <ArrowRight size={11} />
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */

function FilterChip({ active, tone = 'red', children, onClick }) {
  const l = lineOf(tone)
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-[3px] border px-2 font-mono text-[10px] uppercase tracking-[0.06em] transition-all duration-200 active:translate-y-px',
        active ? 'border-transparent text-white' : 'border-hair bg-white text-ink-soft hover:border-[#c9c5bb] hover:text-ink',
      )}
      style={active ? { background: l.hex, color: tone === 'yellow' ? '#2b220d' : '#ffffff' } : undefined}
    >
      {children}
    </button>
  )
}

export function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === filter)
  return (
    <>
      <PageHead
        title="条目"
        sub="共 4 条 · B2 与 D1 两条线路 · 全部已生成卡片"
        tone="blue"
        code="B2"
        en="ITEMS / 沿线站点"
        acts={
          <>
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>全部 {ITEMS.length}</FilterChip>
            <FilterChip active={filter === 'bili'} tone="blue" onClick={() => setFilter('bili')}>B2 B站</FilterChip>
            <FilterChip active={filter === 'dy'} tone="red" onClick={() => setFilter('dy')}>D1 抖音</FilterChip>
          </>
        }
      />
      <div className="mb-4 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">
        <span>当前 {list.length} 站</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        <span>换乘 B2 / D1</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {list.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
      {!list.length && (
        <div className="rounded-[3px] border border-dashed border-[#d5d1c7] py-16 text-center font-mono text-[10.5px] text-ink-mute">
          该线路暂无列车 · 换条线路看看
        </div>
      )}
    </>
  )
}

/* ---------------- 详情 ---------------- */

function RailHead({ n, title, tone, aside }) {
  const l = lineOf(tone)
  return (
    <div className="relative mb-3 flex items-center gap-2.5">
      <span className="absolute -left-[27px] top-1/2 flex h-[15px] w-[15px] -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-ink bg-white">
        <span className="h-[3px] w-[3px] rounded-full" style={{ background: l.hex }} />
      </span>
      <span className="font-mono text-[10px] font-semibold tracking-[0.08em]" style={{ color: l.ink }}>{n}</span>
      <span aria-hidden="true" className="h-[5px] w-6 rounded-full" style={{ background: l.hex }} />
      <h2 className="text-[13px] font-bold text-ink">{title}</h2>
      <span aria-hidden="true" className="h-px flex-1 bg-hair" />
      {aside && <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">{aside}</span>}
    </div>
  )
}

export function ItemPage({ item, back }) {
  const p = PLAT[item.platform]
  const l = lineOf(p.tone)
  return (
    <>
      <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
        <button
          type="button"
          onClick={back}
          className="inline-flex items-center gap-1 rounded-[2px] px-1 py-0.5 text-ink-soft transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
        >
          <ArrowLeft size={12} /> 返回 条目
        </button>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        <span>ST.{item.id.padStart(2, '0')} / {p.code}</span>
      </div>

      <PageHead
        title={item.title}
        sub={item.summary}
        tone={p.tone}
        code={p.code}
        en="STATION DETAIL / 站点详情"
        titleSize="text-[24px]"
        acts={<Btn onClick={back} size="sm">返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <article className="relative min-w-0 pl-7">
          <span aria-hidden="true" className="absolute bottom-8 left-[7px] top-2 w-[3px] rounded-full" style={{ background: l.hex, opacity: .25 }} />

          <section className="mb-8">
            <RailHead n="01" title="核心要点" tone={p.tone} aside="CORE" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="relative flex gap-3 pb-3.5 last:pb-0">
                  {n < item.points.length - 1 && (
                    <span aria-hidden="true" className="absolute bottom-0 left-[9px] top-[21px] w-[2px] bg-[#e7e3db]" />
                  )}
                  <span
                    className="relative z-10 mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border-[2.5px] bg-white font-mono text-[10px] font-semibold"
                    style={{ borderColor: l.hex, color: l.ink }}
                  >
                    {n + 1}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <RailHead n="02" title="可执行步骤" tone={p.tone} aside={`${item.steps.length} STOPS`} />
            <ol>
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3 pb-3 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span aria-hidden="true" className="absolute bottom-0 left-[9px] top-[21px] w-[2px]" style={{ background: l.hex, opacity: .25 }} />
                  )}
                  <span className="relative z-10 mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-white font-mono text-[10px] font-semibold text-ink">
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <RailHead n="03" title="容易踩的坑" tone="yellow" aside="CAUTION" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="relative overflow-hidden rounded-[3px] border border-[#eadfc1] bg-[#fdf9ee] py-2.5 pl-4 pr-3 text-[12.5px] leading-[1.8] text-[#4a3f28]">
                  <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[5px]" style={{ background: LINES.yellow.hex }} />
                  <span className="mr-2 inline-flex h-[18px] w-[18px] translate-y-[2px] items-center justify-center rounded-full border border-[#d8c48c] bg-white font-mono text-[10px] font-semibold text-[#7a5f17]">
                    {n + 1}
                  </span>
                  {pt}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <RailHead n="04" title="原文金句" tone={p.tone} aside="ON AIR" />
            {item.quotes.length ? item.quotes.map((q) => (
              <figure key={q.text} className="relative overflow-hidden rounded-[3px] bg-[#181818] px-5 pb-4 pt-5">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[6px]" style={{ background: LINES.yellow.hex }} />
                <Quote size={34} className="absolute right-4 top-4 text-white/10" fill="currentColor" />
                <div className="relative mb-2.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
                  <span className="flex h-[14px] w-[14px] items-center justify-center rounded-full border border-white/50">
                    <span className="h-[3px] w-[3px] rounded-full bg-white" />
                  </span>
                  站内广播 / ANNOUNCEMENT
                  <span className="ml-auto">{q.t}</span>
                </div>
                <blockquote className="relative text-[14px] font-medium leading-[1.9] text-[#f4f1e9]">
                  “{q.text}”
                </blockquote>
              </figure>
            )) : (
              <div className="rounded-[3px] border border-dashed border-[#d8d4ca] px-4 py-5 text-center font-mono text-[10.5px] text-ink-mute">
                本站暂无广播
              </div>
            )}
          </section>
        </article>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <StationMap tone={p.tone} code={p.code} />

          <div className="rounded-[3px] border border-hair bg-white px-4 py-1.5">
            <div className="flex items-center justify-between border-b border-hair py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
              <span>站点信息 / INFO</span><span>{p.code} · {item.id.padStart(2, '0')}</span>
            </div>
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-hair')}>
                <span className="shrink-0 text-ink-mute">{k}</span>
                <span className="text-right text-ink-soft">{v}</span>
              </div>
            ))}
          </div>

          <div className="rounded-[3px] border border-hair bg-white px-4 py-3">
            <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
              标签 / TAGS<span aria-hidden="true" className="h-px flex-1 bg-hair" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
          </div>

          <a
            href="#"
            className="group flex items-center justify-between gap-2 rounded-[3px] border border-dashed border-[#cfcabf] bg-white px-3.5 py-2.5 text-[12px] text-ink-soft transition-all duration-200 hover:border-ink hover:bg-ink hover:text-white active:translate-y-px"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] opacity-70">TICKET / 原站</span>
            <span className="inline-flex items-center gap-1">在原站打开 <ExternalLink size={12} /></span>
          </a>
        </aside>
      </div>
    </>
  )
}
