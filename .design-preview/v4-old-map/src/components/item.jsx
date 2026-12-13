import React, { useState } from 'react'
import {
  ArrowLeft, ArrowUpRight, AlertTriangle, ExternalLink, Quote,
} from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Chart, Btn, Plat, Tag, Sec, Head, CompassRose, Rule, Coord,
} from './chart.jsx'
import { ChartScene, CoastSpark } from './map.jsx'

/* ============================================================
   V4 · 古航海图 —— 条目图幅 / 详情
   ============================================================ */

const ROMAN = ['I', 'II', 'III', 'IV']

export const ItemCard = ({ item, index, onOpen, compact = false }) => (
  <Chart
    frame={index % 2 ? 'c' : 'b'}
    className={cn(
      'group flex h-full shadow-chart transition-transform duration-200',
      'hover:-translate-y-[2px] hover:shadow-charthover',
    )}
  >
    <button
      type="button"
      onClick={() => onOpen(item.id)}
      className={cn('flex min-w-0 flex-1 flex-col text-left', compact ? 'p-3.5' : 'p-4')}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span className="coord text-[9.5px] text-ink-mute">PL. {String(index + 1).padStart(2, '0')}</span>
          <span aria-hidden="true" className="h-px w-4 bg-line/80" />
          <span className="smallcaps text-[9px] text-ink-faint">Isle {ROMAN[index]}</span>
        </span>
        <Plat p={item.platform} />
      </div>

      <h3 className="serif mt-2.5 text-[15.5px] font-semibold leading-[1.55] tracking-[0.005em] text-ink transition-colors group-hover:text-rust-deep">
        {item.title}
      </h3>
      <p className={cn('mt-1.5 text-[12.5px] leading-[1.8] text-ink-mute', compact && 'line-clamp-2')}>
        {item.summary}
      </p>

      <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1">
        {item.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>

      <div className="mt-auto w-full pt-3">
        <div className="flex items-center justify-between gap-2 border-t border-line/60 pt-2.5">
          <span className="min-w-0 truncate text-[10.5px] leading-[1.7] text-ink-mute">
            {item.author} <span className="text-ink-faint">· {item.added}</span>
          </span>
          <span className="coord flex shrink-0 items-center gap-1 text-[10px] text-ink-mute">
            {item.duration}
            <ArrowUpRight size={12} className="text-rust/70 transition-transform group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
          </span>
        </div>
        <CoastSpark className="mt-2 opacity-60" />
      </div>
    </button>
  </Chart>
)

/* ---------------- 条目列表 ---------------- */
const TABS = [
  { k: 'all', label: '全部' },
  { k: 'bili', label: 'B站' },
  { k: 'dy', label: '抖音' },
]

export const ItemsPage = ({ onOpen }) => {
  const [plat, setPlat] = useState('all')
  const filtered = plat === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === plat)
  const counts = {
    all: ITEMS.length,
    bili: ITEMS.filter((i) => i.platform === 'bili').length,
    dy: ITEMS.filter((i) => i.platform === 'dy').length,
  }

  return (
    <div>
      <Head
        kicker="FOLIO 02 / 条目"
        t="条目"
        sub="每一支收藏都是一幅独立图幅。按平台分色标注，点开标题即可阅览要点、步骤、暗礁与原文金句。"
        acts={<Coord>4 PLATES · LAT 23°07′ N</Coord>}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {TABS.map((tab) => (
            <Btn
              key={tab.k}
              small
              on={plat === tab.k}
              onClick={() => setPlat(tab.k)}
              aria-pressed={plat === tab.k}
            >
              {tab.label}
              <span className="coord text-[9px] opacity-70">{String(counts[tab.k]).padStart(2, '0')}</span>
            </Btn>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[10px] text-ink-mute">
          <span className="smallcaps text-ink-faint">Index of plates</span>
          <span className="h-px w-8 bg-line/80" />
          <span className="coord">{filtered.length} / {ITEMS.length}</span>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {filtered.map((item) => (
          <ItemCard key={item.id} item={item} index={ITEMS.indexOf(item)} onOpen={onOpen} />
        ))}
      </div>

      {filtered.length === 0 && (
        <Chart className="p-8 text-center">
          <p className="serif text-[14px] text-ink-soft">此海域暂无图幅。</p>
          <Btn small quiet className="mt-3" onClick={() => setPlat('all')}>回到全部</Btn>
        </Chart>
      )}

      <div className="mt-4 flex items-center gap-3">
        <span className="coord text-[9px] text-ink-faint">PLATES 01–04</span>
        <Rule className="flex-1 opacity-70" />
        <span className="smallcaps text-[9px] text-ink-faint">Arranged by date of entry</span>
      </div>
    </div>
  )
}

/* ---------------- 图幅详情 ---------------- */
const MetaRow = ({ k, children }) => (
  <div className="flex items-center justify-between gap-3 border-b border-dotted border-line/70 py-2 last:border-0 last:pb-0">
    <dt className="shrink-0 text-[11px] text-ink-mute">{k}</dt>
    <dd className="min-w-0 text-right text-[11.5px] leading-[1.7] text-ink-soft">{children}</dd>
  </div>
)

export const ItemPage = ({ item, onBack }) => {
  if (!item) return null
  const index = ITEMS.indexOf(item)
  const quote = item.quotes?.[0]

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Btn small quiet onClick={onBack}>
          <ArrowLeft size={12} /> 返回条目
        </Btn>
        <span aria-hidden="true" className="h-px w-6 bg-line/70" />
        <span className="coord text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
          Folio 02 · Plate {String(index + 1).padStart(2, '0')} / {item.duration}
        </span>
      </div>

      <header className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <Plat p={item.platform} />
          <span className="coord text-[9.5px] text-ink-faint">ISLE {ROMAN[index]}</span>
          <span aria-hidden="true" className="h-[3px] w-[3px] rotate-45 bg-gold/80" />
          <span className="smallcaps text-[9px] text-ink-faint">Annotated chart</span>
        </div>
        <h1 className="serif max-w-[850px] text-[27px] font-semibold leading-[1.4] tracking-[0.005em] text-ink">
          {item.title}
        </h1>
        <p className="mt-2.5 max-w-[760px] text-[13px] leading-[1.9] text-ink-mute">{item.summary}</p>
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-ink-mute">
          <span>著录 / {item.author}</span>
          <span aria-hidden="true" className="h-2.5 w-px bg-line/80" />
          <span className="coord">入库 {item.added}</span>
          <span aria-hidden="true" className="h-2.5 w-px bg-line/80" />
          <span className="coord">时长 {item.duration}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0 space-y-3">
          <Chart className="p-5" frame="b">
            <Sec t="核心要点" aside="TAKEAWAYS" />
            <ol>
              {item.points.map((p, i) => (
                <li
                  key={i}
                  className="flex gap-3 border-b border-line/50 py-3 first:pt-0 last:border-0 last:pb-0"
                >
                  <span className="coord mt-[2px] shrink-0 text-[10px] text-rust-deep">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="text-[13px] leading-[1.8] text-ink-soft">{p}</p>
                </li>
              ))}
            </ol>
          </Chart>

          <Chart className="p-5" frame="c">
            <Sec t="可执行步骤" aside="ROUTE" />
            <ol className="relative ml-[5px] mt-1 border-l border-line/70 pl-5">
              {item.steps.map((s, i) => (
                <li key={s} className="relative pb-4 last:pb-0">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -left-[26px] top-[5px] h-[9px] w-[9px] rotate-45 border bg-paper-light',
                      i === item.steps.length - 1 ? 'border-rust/70 bg-rust/20' : 'border-ink/45',
                    )}
                  />
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="coord text-[9px] text-ink-faint">STEP {String(i + 1).padStart(2, '0')}</span>
                    <span className="serif text-[12.5px] leading-[1.75] text-ink-soft">{s}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Chart>

          <Chart className="p-5" frame="b">
            <Sec t="容易踩的坑" aside="REEFS AHEAD" />
            <div className="space-y-2">
              {item.pitfalls.map((p, i) => (
                <div
                  key={i}
                  className="flex gap-2.5 border-l-2 border-rust/60 bg-rust/10 px-3 py-2.5"
                >
                  <AlertTriangle size={13} className="mt-[2px] shrink-0 text-rust-deep" strokeWidth={1.7} />
                  <p className="text-[12.5px] leading-[1.8] text-ink-soft">{p}</p>
                </div>
              ))}
            </div>
          </Chart>

          <Chart className="p-5" frame="c">
            <Sec t="原文金句" aside="VERBATIM" />
            {quote ? (
              <div className="relative pt-1">
                <Quote
                  aria-hidden="true"
                  size={26}
                  className="absolute -left-1 top-0 text-gold/35"
                  strokeWidth={1.3}
                />
                <blockquote className="serif pl-8 text-[15px] italic leading-[1.9] text-ink-soft">
                  “{quote.text}”
                </blockquote>
                <div className="mt-2 flex items-center justify-end gap-2">
                  <span className="h-px w-8 bg-line/80" />
                  <span className="coord text-[9.5px] text-ink-faint">VIDEO {quote.t}</span>
                </div>
              </div>
            ) : (
              <p className="text-[12.5px] leading-[1.8] text-ink-mute">本图幅未摘录原文金句。</p>
            )}
          </Chart>
        </div>

        <aside className="min-w-0 space-y-3">
          <Chart sea flat className="p-3" frame="b">
            <div className="relative h-[160px] overflow-hidden">
              <ChartScene className="absolute inset-0" compact label="Representative frame" />
              <span className="absolute left-2 top-2">
                <Plat p={item.platform} />
              </span>
              <span className="coord absolute bottom-2 right-2 border border-ink/25 bg-paper-light/75 px-1.5 py-[1px] text-[9px] text-ink-soft">
                {item.duration}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="smallcaps text-[9px] text-ink-faint">Plate {String(index + 1).padStart(2, '0')} / 04</span>
              <span className="coord text-[9px] text-ink-faint">23°07′ N</span>
            </div>
          </Chart>

          <Chart className="p-4" frame="c">
            <Sec t="图幅著录" aside="RECORD" />
            <dl>
              <MetaRow k="平台"><Plat p={item.platform} /></MetaRow>
              <MetaRow k="作者">{item.author}</MetaRow>
              <MetaRow k="入库日期"><span className="coord">{item.added}</span></MetaRow>
              <MetaRow k="时长"><span className="coord">{item.duration}</span></MetaRow>
              <MetaRow k="编号"><span className="coord">V4 · {String(index + 1).padStart(2, '0')}</span></MetaRow>
            </dl>
          </Chart>

          <Chart className="p-4" frame="b">
            <Sec t="图注" aside="MARKS" />
            <div className="flex flex-wrap gap-x-2.5 gap-y-1.5">
              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <a
                href={item.platform === 'bili' ? 'https://www.bilibili.com' : 'https://www.douyin.com'}
                target="_blank"
                rel="noreferrer"
                className="btn-chart inline-flex items-center gap-1.5 px-3 py-1.5 text-[11.5px]"
              >
                打开原收藏
                <ExternalLink size={12} />
              </a>
              <CompassRose size={40} className="opacity-60" />
            </div>
          </Chart>
        </aside>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="coord text-[9px] text-ink-faint">END OF PLATE {String(index + 1).padStart(2, '0')}</span>
        <Rule className="flex-1 opacity-70" />
        <span className="smallcaps text-[9px] text-ink-faint">Return to the index</span>
      </div>
    </div>
  )
}
