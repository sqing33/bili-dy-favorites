import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, ArrowLeft, AlertTriangle, Check, Clock,
  Sparkles, Quote, ChevronRight, Plane, PlaneTakeoff,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import { Flap, Flaps, BoardClock, Sec, Status, PlatformTag, Btn } from './components/flap.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PAGE_CODE = {
  index: 'IDX', items: 'ITM', item: 'DET', search: 'SRC', ask: 'ASK', overview: 'GRP', tasks: 'TSK',
}

const GATE = { 1: 'A1', 2: 'B2', 3: 'C4', 4: 'B7' }
const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'
const pad2 = n => String(n).padStart(2, '0')
const gateOf = i => GATE[i.id] || 'A1'

/* 页头：翻片页码 + 航显点线 */
const Head = ({ code, t, sub, acts }) => (
  <div className="mb-8">
    <div className="mb-3 flex items-center gap-2.5">
      <Flaps text={code} size="sm" animate />
      <span className="font-mono text-[9px] tracking-[0.18em] text-bone-faint">X7 · DEPARTURE BOARD</span>
      <span aria-hidden="true" className="sf-dotline h-[2px] flex-1 opacity-50" />
      <span className="hidden font-mono text-[9px] tracking-[0.14em] text-bone-faint sm:inline">2026-11-20</span>
    </div>
    <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[25px] font-semibold leading-[1.3] tracking-[-0.01em] text-bone">{t}</h1>
        <p className="mt-1.5 text-[13px] leading-[1.7] text-bone-mute">{sub}</p>
      </div>
      {acts ? <div className="flex shrink-0 flex-wrap items-center gap-2 pt-1">{acts}</div> : null}
    </div>
  </div>
)

/* ---------------- 条目卡：翻片模块 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <article className="sf-panel group h-full transition-colors hover:bg-board-800">
    <button type="button" onClick={onClick} className="flex h-full w-full flex-col p-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <Flaps text={`KB ${pad2(i.id)}`} size="xs" />
        <span className="font-mono text-[10.5px] text-bone-mute">{i.duration}</span>
      </div>
      <div className="mt-3.5 text-[14px] font-medium leading-[1.5] text-bone transition-colors group-hover:text-amber">{i.title}</div>
      <div className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.7] text-bone-mute">{i.summary}</div>
      <div className="mt-3 flex flex-wrap gap-1">
        {i.tags.slice(0, 2).map(t => (
          <span key={t} className="sf-tag rounded-[3px] px-1.5 py-[1px] text-[10px]">{t}</span>
        ))}
        {i.tags.length > 2 ? <span className="font-mono text-[9px] leading-[18px] text-bone-faint">+{i.tags.length - 2}</span> : null}
      </div>
      <div className="mt-auto pt-3">
        <div className="flex items-center justify-between gap-2 border-t border-bone/10 pt-2.5">
          <PlatformTag p={i.platform} />
          <Status label="已入库" en="ON TIME" tone="amber" />
        </div>
      </div>
    </button>
  </article>
)

/* ---------------- 总览：出发板 + bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const metrics = [
    { k: '条目', code: 'DEPARTURES', v: '04', tone: 'amber' },
    { k: '已生成卡片', code: 'CARDS', v: '04', tone: 'bone' },
    { k: '待处理', code: 'HOLD', v: '00', tone: 'mute' },
  ]

  return (
    <>
      <section className="sf-board mb-8 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-bone/10 px-5 py-2.5 sm:px-7">
          <div className="flex items-center gap-2.5 font-mono text-[9.5px] tracking-[0.18em] text-bone-mute">
            <span aria-hidden="true" className="h-[5px] w-[5px] bg-amber" />
            <span>DEPARTURES</span>
            <span className="text-bone-faint">/</span>
            <span className="tracking-[0.06em] text-bone-soft">收藏夹知识库</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[9px] tracking-[0.16em] text-bone-faint sm:inline">TERMINAL X7</span>
            <BoardClock />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-7 px-5 py-7 sm:px-7 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="min-w-0">
            <div className="mb-4 flex items-center gap-2.5 font-mono text-[9.5px] tracking-[0.18em] text-bone-faint">
              <span>FLIGHT BOARD</span>
              <span aria-hidden="true" className="sf-dotline h-[2px] w-10 opacity-70" />
              <span className="text-amber">ONLINE</span>
            </div>
            <h1 className="text-[30px] font-semibold leading-[1.24] tracking-[-0.015em] text-bone sm:text-[37px]">
              四段收藏，<span className="text-bone-mute">一页读完</span>
            </h1>
            <p className="mt-4 max-w-[460px] text-[13.5px] leading-[1.8] text-bone-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[9px] tracking-[0.12em] text-bone-faint">SYNC · 2H AGO</span>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <div className="sf-panel p-4">
              <div className="flex items-center justify-between border-b border-bone/10 pb-2.5 font-mono text-[9px] tracking-[0.16em] text-bone-faint">
                <span>NOW BOARDING</span>
                <span className="text-amber">GATE {gateOf(first)}</span>
              </div>
              <button type="button" onClick={() => go('item', first.id)} className="group flex w-full flex-col pt-3.5 text-left">
                <div className="flex items-end justify-between gap-3">
                  <Flaps text={`KB ${pad2(first.id)}`} size="md" />
                  <span className="font-mono text-[11px] text-bone-mute">{first.duration}</span>
                </div>
                <div className="mt-3 text-[14.5px] font-medium leading-[1.55] text-bone transition-colors group-hover:text-amber">{first.title}</div>
                <div className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.7] text-bone-mute">{first.summary}</div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-bone/10 pt-2.5">
                  <PlatformTag p={first.platform} />
                  <Status label="已入库" en="ON TIME" tone="amber" />
                </div>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[['DEP', '04'], ['CARD', '04'], ['SYNC', '2H']].map(([k, v]) => (
                <div key={k} className="sf-panel-soft px-2.5 py-2">
                  <div className="font-mono text-[9px] tracking-[0.14em] text-bone-faint">{k}</div>
                  <div className="mt-1 font-mono text-[15px] leading-none tabular-nums text-bone-soft">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-bone/10 px-5 py-2.5 font-mono text-[9px] tracking-[0.1em] text-bone-faint sm:px-7">
          <span>ALL DEPARTURES ON SCHEDULE</span>
          <span aria-hidden="true" className="hidden h-[3px] w-[3px] bg-bone-faint sm:inline-block" />
          <span>4 ITEMS · 3 GROUPS · 4 TASKS</span>
          <span className="ml-auto text-bone-mute">LAST SYNC 20:04</span>
        </div>
      </section>

      {/* bento：左大卡 + 右 320 竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <div className="sf-panel group lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 font-mono text-[9.5px] tracking-[0.16em] text-bone-mute">最近入库</span>
                <span aria-hidden="true" className="sf-dotline h-[2px] w-8 shrink-0 opacity-60" />
                <span className="truncate font-mono text-[9px] tracking-[0.12em] text-bone-faint">LATEST ARRIVAL</span>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-bone-faint">01 / 04</span>
            </div>
            <button type="button" onClick={() => go('item', first.id)} className="flex flex-1 flex-col text-left">
              <div className="sf-board relative mb-4 flex h-[214px] flex-col justify-between overflow-hidden px-4 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <Flaps text={`KB ${pad2(first.id)}`} size="md" />
                  <div className="text-right">
                    <div className="font-mono text-[9px] tracking-[0.14em] text-bone-faint">GATE</div>
                    <div className="mt-1 font-mono text-[13px] text-amber">{gateOf(first)}</div>
                  </div>
                </div>
                <span aria-hidden="true" className="sf-dotline h-[2px] w-full opacity-40" />
                <div>
                  <div className="font-mono text-[9px] tracking-[0.16em] text-bone-faint">DESTINATION</div>
                  <div className="mt-1.5 text-[17px] font-medium leading-[1.45] text-bone transition-colors group-hover:text-amber">{first.title}</div>
                  <div className="mt-1.5 text-[12.5px] leading-[1.7] text-bone-mute">{first.summary}</div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-bone/10 pt-2.5">
                  <PlatformTag p={first.platform} />
                  <span className="font-mono text-[9.5px] text-bone-faint">{first.duration} · {first.added}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {first.tags.map(t => (
                  <span key={t} className="sf-tag rounded-[3px] px-1.5 py-[1px] text-[10.5px]">{t}</span>
                ))}
              </div>
              <div className="mt-auto pt-3">
                <div className="flex items-center justify-between gap-2 border-t border-bone/10 pt-2.5 text-[11px] text-bone-faint">
                  <span>{first.author}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-bone-mute">
                    OPEN FILE
                    <ArrowRight size={11} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <div className="sf-panel p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-bone-faint">
              <span>BOARD STATUS</span><span>LIVE</span>
            </div>
            {metrics.map((m, n) => (
              <div key={m.k} className={cn('flex items-center justify-between gap-3 py-2.5', n < metrics.length - 1 && 'border-b border-bone/10')}>
                <div>
                  <div className="text-[12px] text-bone-soft">{m.k}</div>
                  <div className="mt-0.5 font-mono text-[9px] tracking-[0.12em] text-bone-faint">{m.code}</div>
                </div>
                <span className={cn(
                  'font-mono text-[24px] leading-none tabular-nums',
                  m.tone === 'amber' ? 'text-amber' : m.tone === 'mute' ? 'text-bone-faint' : 'text-bone'
                )}>{m.v}</span>
              </div>
            ))}
          </div>

          <div className="sf-panel flex-1">
            <button type="button" onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[9.5px] tracking-[0.16em] text-bone-mute">归纳 / GROUPS</span>
                  <ChevronRight size={13} className="text-bone-faint transition-all group-hover:translate-x-0.5 group-hover:text-amber" />
                </div>
                <div className="text-[13px] leading-[1.75] text-bone-soft">
                  已分成 <span className="font-semibold text-bone">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-4 space-y-1.5">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2 font-mono text-[9px]">
                    <span className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[2px] bg-bone/10 text-[9px] text-amber">
                      {['A', 'B', 'C'][n]}
                    </span>
                    <span className="min-w-0 flex-1 truncate tracking-[0.04em] text-bone-mute">{g.name}</span>
                    <span className="shrink-0 text-bone-faint">{g.ids.length}</span>
                  </div>
                ))}
              </div>
            </button>
          </div>
        </div>
      </div>

      <Sec code="03" t="其余条目" aside="CLICK TO OPEN" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 条目：出发板列表 ---------------- */

function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? ITEMS : ITEMS.filter(i => i.platform === filter)
  return (
    <>
      <Head
        code={PAGE_CODE.items}
        t="条目"
        sub="共 4 条 · 按入库时间排列"
        acts={
          <div className="flex items-center gap-1.5">
            {[['all', '全部'], ['bili', 'B站'], ['dy', '抖音']].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={cn('sf-chip px-2.5 py-1 font-mono text-[10px] tracking-[0.08em]', filter === k && 'sf-chip-on')}
              >
                {label}
              </button>
            ))}
          </div>
        }
      />

      <div className="sf-board overflow-hidden">
        <div className="hidden grid-cols-[46px_54px_minmax(0,1fr)_132px_84px_14px] items-center gap-x-2.5 border-b border-bone/10 px-4 py-2.5 font-mono text-[9px] tracking-[0.14em] text-bone-faint md:grid">
          <span>NO.</span>
          <span>TIME</span>
          <span>DESTINATION / 标题</span>
          <span>TAGS</span>
          <span>STATUS</span>
          <span />
        </div>

        {list.map(i => (
          <button
            key={i.id}
            type="button"
            onClick={() => go('item', i.id)}
            className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-bone/10 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-bone/5 md:grid-cols-[46px_54px_minmax(0,1fr)_132px_84px_14px] md:gap-x-2.5"
          >
            <span className="hidden md:block"><Flaps text={pad2(i.id)} size="xs" /></span>
            <span className="hidden font-mono text-[10.5px] text-bone-mute md:block">{i.duration}</span>
            <span className="min-w-0">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate text-[13.5px] font-medium leading-[1.5] text-bone transition-colors group-hover:text-amber">{i.title}</span>
              </span>
              <span className="mt-1 flex min-w-0 items-center gap-2 text-[10.5px] text-bone-faint">
                <PlatformTag p={i.platform} />
                <span className="truncate">{i.summary}</span>
              </span>
            </span>
            <span className="hidden min-w-0 flex-nowrap gap-1 overflow-hidden md:flex">
              {i.tags.slice(0, 2).map(t => (
                <span key={t} className="sf-tag shrink-0 rounded-[3px] px-1.5 py-[1px] text-[10px]">{t}</span>
              ))}
            </span>
            <span className="justify-self-end md:justify-self-start">
              <Status label="已入库" tone="amber" />
            </span>
            <ArrowRight size={12} className="hidden shrink-0 justify-self-end text-bone-faint transition-all group-hover:translate-x-0.5 group-hover:text-amber md:block" />
          </button>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-bone/10 px-4 py-2.5 font-mono text-[9px] tracking-[0.1em] text-bone-faint">
          <span>SHOWING {pad2(list.length)} / {pad2(ITEMS.length)}</span>
          <span>SORTED BY ARRIVAL · DESC</span>
        </div>
      </div>
    </>
  )
}

/* ---------------- 详情：登机牌 ---------------- */

function ItemPage({ item, back }) {
  const p = item.platform === 'bili' ? 'B站' : '抖音'
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Btn small onClick={back}><ArrowLeft size={12} />返回条目</Btn>
        <Flaps text={PAGE_CODE.item} size="xs" animate />
        <span className="font-mono text-[9px] tracking-[0.16em] text-bone-faint">BOARDING PASS · X7</span>
        <span aria-hidden="true" className="sf-dotline hidden h-[2px] flex-1 opacity-50 sm:block" />
        <span className="font-mono text-[10px] tracking-[0.1em] text-bone-faint">SEAT 04A</span>
      </div>

      <div className="sf-board mb-8 px-6 py-5 sm:px-7">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Flaps text={`KB ${pad2(item.id)}`} size="lg" />
            <div className="min-w-0">
              <div className="font-mono text-[9px] tracking-[0.18em] text-bone-faint">DESTINATION / 收藏条目</div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <PlatformTag p={item.platform} />
                <span className="font-mono text-[10px] text-bone-faint">GATE {gateOf(item)}</span>
              </div>
            </div>
          </div>
          <Status label="已入库" en="ON TIME" tone="amber" />
        </div>
        <h1 className="max-w-[780px] text-[24px] font-semibold leading-[1.35] tracking-[-0.01em] text-bone sm:text-[28px]">{item.title}</h1>
        <p className="mt-2 max-w-[680px] text-[13px] leading-[1.75] text-bone-mute">{item.summary}</p>
        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-bone/10 pt-3.5 sm:grid-cols-4">
          {[['平台', p, 'CARRIER'], ['作者', item.author, 'PIC'], ['时长', item.duration, 'DURATION'], ['收藏于', item.added, 'DATE']].map(([k, v, code]) => (
            <div key={k}>
              <div className="font-mono text-[9px] tracking-[0.14em] text-bone-faint">{code}</div>
              <div className="mt-1 text-[12.5px] text-bone-soft">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec code="01" t="核心要点" aside="KEY POINTS" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-bone/10 py-3 last:border-0">
                  <span className="mt-[2px] shrink-0"><Flaps text={pad2(n + 1)} size="xs" /></span>
                  <span className="text-[13.5px] leading-[1.78] text-bone-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec code="02" t="可执行步骤" aside="BOARDING FLOW" />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 pl-1 last:pb-0">
                  {n < item.steps.length - 1 ? (
                    <span aria-hidden="true" className="absolute bottom-[4px] left-[16px] top-[26px] w-px bg-bone/10" />
                  ) : null}
                  <span className="relative shrink-0"><Flaps text={pad2(n + 1)} size="xs" /></span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-bone-soft">{pt}</span>
                </li>
              ))}
            </ol>
            <div className="mt-3 flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] text-bone-faint">
              <PlaneTakeoff size={11} className="text-amber" />
              ALL STEPS COMPLETE · GATE CLOSED
            </div>
          </section>

          <section className="mb-8">
            <Sec code="03" t="容易踩的坑" aside="DELAYS" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 border-l-2 border-amber bg-amber-soft px-3 py-2 text-[13px] leading-[1.7] text-bone-soft">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-amber" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec code="04" t="原文金句" aside="PA ANNOUNCEMENT" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="sf-panel relative my-3 overflow-hidden px-5 py-4">
                <Quote size={24} className="absolute right-3 top-2 text-bone/10" fill="currentColor" />
                <div className="mb-2 flex items-center gap-2 font-mono text-[9px] tracking-[0.16em] text-bone-faint">
                  <span aria-hidden="true" className="h-[4px] w-[4px] bg-amber" />
                  PA ANNOUNCEMENT · {q.t}
                </div>
                <blockquote className="relative text-[14px] italic leading-[1.85] text-bone-soft" style={{ fontFamily: SERIF }}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[9px] tracking-[0.1em] text-bone-faint">— {q.t} / RECORDED</figcaption>
              </figure>
            )) : <p className="text-[12.5px] leading-[1.7] text-bone-faint">这条没有提取到金句。</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="sf-board relative flex aspect-video flex-col justify-between overflow-hidden px-4 py-3">
            <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-bone-faint">
              <span>FRAME 01</span><span>KB {pad2(item.id)}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Flaps text="VIDEO" size="sm" />
              <span className="font-mono text-[9px] tracking-[0.12em] text-bone-faint">REPRESENTATIVE FRAME</span>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-bone-mute">{item.duration}</span>
              <span className="text-amber">GATE {gateOf(item)}</span>
            </div>
          </div>

          <div className="sf-panel px-4 py-1.5">
            {[['平台', p], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex items-center justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-bone/10')}>
                <span className="text-bone-mute">{k}</span>
                <span className="text-right text-bone-soft">{v}</span>
              </div>
            ))}
          </div>

          <div className="sf-panel px-4 py-3">
            <div className="mb-2 flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] text-bone-faint">
              <span aria-hidden="true" className="h-[4px] w-[4px] bg-amber" />GATE TAGS
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => (
                <span key={t} className="sf-tag rounded-[3px] px-1.5 py-[1px] text-[10.5px]">{t}</span>
              ))}
            </div>
          </div>

          <a href="#" className="sf-btn sf-btn-ghost flex items-center justify-center gap-1.5 py-2 text-[12.5px] font-medium">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索：出发板筛选 ---------------- */

function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const hits = ITEMS.filter(i => !q
    || i.title.includes(q)
    || i.summary.includes(q)
    || i.tags.some(t => t.includes(q))
    || i.points.some(pt => pt.includes(q)))
  const mark = q || '—'
  return (
    <>
      <Head code={PAGE_CODE.search} t="检索" sub="中文子串匹配，结果为原文片段" />

      <div className="sf-board mb-5 p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] text-bone-faint">
          <span>DEPARTURE LOOKUP</span>
          <span>{hits.length} MATCH · QUERY “{q || '—'}”</span>
        </div>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bone-faint" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              aria-label="检索关键词"
              placeholder="输入关键词，如 AI / 显存"
              className="sf-field w-full py-2.5 pl-9 pr-3 text-[13px]"
            />
          </div>
          <Btn primary>搜索</Btn>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[9px] tracking-[0.12em] text-bone-faint">RECENT</span>
          {['AI', '显存', 'Three.js'].map(s => (
            <button key={s} type="button" onClick={() => setQ(s)} className="sf-chip px-2 py-[1px] font-mono text-[10px]">{s}</button>
          ))}
        </div>
      </div>

      <div className="sf-board overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-bone/10 px-4 py-2.5 font-mono text-[9px] tracking-[0.14em] text-bone-faint">
          <span>MATCHED DEPARTURES</span><span>SNIPPET / 字幕</span>
        </div>
        {hits.length ? hits.map(i => (
          <button
            key={i.id}
            type="button"
            onClick={() => go('item', i.id)}
            className="group flex w-full items-start gap-3 border-b border-bone/10 px-4 py-3.5 text-left transition-colors last:border-b-0 hover:bg-bone/5"
          >
            <span className="mt-[1px] shrink-0"><Flaps text={pad2(i.id)} size="xs" /></span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] text-bone-faint">
                <PlatformTag p={i.platform} />
                <span className="text-bone-mute">{i.duration}</span>
                <span aria-hidden="true">·</span>
                <span>字幕 03:12</span>
                <span className="ml-auto hidden tracking-[0.12em] sm:inline">KB {pad2(i.id)}</span>
              </span>
              <span className="mt-1 block text-[13.5px] font-medium leading-[1.5] text-bone transition-colors group-hover:text-amber">{i.title}</span>
              <span className="mt-1 block text-[12.5px] leading-[1.75] text-bone-mute">
                …这一段讲<mark className="rounded-[2px] bg-amber px-0.5 text-board-950">{mark}</mark>相关的内容，先降分辨率再换模型…
              </span>
            </span>
            <ArrowRight size={12} className="mt-1 shrink-0 text-bone-faint transition-all group-hover:translate-x-0.5 group-hover:text-amber" />
          </button>
        )) : (
          <div className="px-4 py-14 text-center text-[13px] text-bone-mute">
            没有匹配的内容 <span className="font-mono text-[10px] text-bone-faint">· NO DEPARTURES FOUND</span>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-bone/10 px-4 py-2.5 font-mono text-[9px] tracking-[0.1em] text-bone-faint">
          <span>INDEX: TITLE / SUMMARY / TAGS / POINTS</span>
          <span>LOCAL · NO NETWORK</span>
        </div>
      </div>

      <p className="mt-3 text-[12.5px] leading-[1.75] text-bone-faint">
        检索范围：标题 / 摘要 / 标签 / 要点 · 结果按入库时间排序 · 高亮为原文命中片段
      </p>
    </>
  )
}

/* ---------------- 问答：PAX / AI 转写 ---------------- */

const ASK_TIME = ['20:12', '20:13', '20:14', '20:15']

function AskPage() {
  return (
    <>
      <Head code={PAGE_CODE.ask} t="问答" sub="答案只依据你的收藏，每条都带出处" />

      <div className="max-w-[740px]">
        <div className="mb-5 flex items-center gap-2.5 font-mono text-[9px] tracking-[0.16em] text-bone-faint">
          <span aria-hidden="true" className="h-[4px] w-[4px] bg-amber" />
          <span>PAX 01 / AI 01 · TRANSCRIPT</span>
          <span aria-hidden="true" className="sf-dotline h-[2px] flex-1 opacity-50" />
          <span>4 MESSAGES</span>
        </div>

        <div className="space-y-6">
          {ASK.map((m, n) => {
            const isUser = m.role === 'user'
            const paxNo = ASK.slice(0, n).filter(x => x.role === 'user').length + 1
            const code = isUser ? `PAX ${pad2(paxNo)}` : 'AI'
            return (
              <div key={n} className="flex gap-3.5">
                <span className={cn(
                  'sf-flap relative mt-0.5 flex h-[30px] w-[32px] shrink-0 items-center justify-center overflow-hidden rounded-[3px] font-mono text-[10px] font-bold',
                  !isUser && 'sf-flap-lit'
                )}>
                  {isUser ? 'P' : 'AI'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2 font-mono text-[9.5px] tracking-[0.12em]">
                    <span className={isUser ? 'text-bone-soft' : 'text-amber'}>{code}</span>
                    <span className="text-bone-faint">{ASK_TIME[n]}</span>
                    <span aria-hidden="true" className="sf-dotline h-[2px] w-8 opacity-50" />
                    <span className="text-bone-faint">{isUser ? 'YOU' : 'COPILOT'}</span>
                  </div>

                  {isUser ? (
                    <div className="sf-panel px-3.5 py-2.5">
                      <p className="text-[13.5px] leading-[1.75] text-bone">{m.text}</p>
                    </div>
                  ) : (
                    <div className="sf-panel px-4 py-3.5">
                      {m.paras.map((para, k) => (
                        <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-bone-soft last:mb-0">{para}</p>
                      ))}
                      {m.cites.length ? (
                        <div className="mt-3 space-y-1.5 border-t border-bone/10 pt-2.5">
                          <div className="font-mono text-[9px] tracking-[0.14em] text-bone-faint">SOURCES / 登机口</div>
                          {m.cites.map(c => (
                            <div key={c.n} className="group flex items-center gap-2.5 py-1 text-[12px]">
                              <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] tracking-[0.1em] text-bone-faint">
                                GATE
                                <span className="flex h-[17px] w-[17px] items-center justify-center rounded-[2px] bg-amber font-mono text-[10px] font-bold text-board-950">{c.n}</span>
                              </span>
                              <span className="truncate text-bone-soft">{c.title}</span>
                              <span className="ml-auto shrink-0 font-mono text-[10px] text-bone-faint">{c.t}</span>
                              <ChevronRight size={11} className="shrink-0 text-bone-faint transition-all group-hover:translate-x-0.5 group-hover:text-amber" />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-3 inline-flex items-center gap-1.5 border border-dashed border-bone/20 px-2.5 py-1 font-mono text-[10px] text-bone-mute">
                          <span aria-hidden="true" className="h-[4px] w-[4px] bg-steel-light" />
                          无出处 · 资料里没有
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex gap-2">
          <input
            aria-label="继续追问"
            placeholder="继续追问…"
            className="sf-field min-w-0 flex-1 px-3 py-2.5 text-[13px]"
          />
          <Btn primary>发送</Btn>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] tracking-[0.1em] text-bone-faint">
          <span>CONTEXT · 04 CARDS</span>
          <span>SOURCES ON</span>
          <span className="ml-auto">ANSWERED 20:15</span>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三个登机口 ---------------- */

function OverviewPage({ go }) {
  return (
    <>
      <Head
        code={PAGE_CODE.overview}
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn small>重新生成</Btn><Btn small>导出 Markdown</Btn></>}
      />

      <div className="mb-5 flex items-center gap-2.5 font-mono text-[9px] tracking-[0.15em] text-bone-faint">
        <span aria-hidden="true" className="h-[4px] w-[4px] bg-amber" />
        <span>3 GATES · 4 DEPARTURES ASSIGNED</span>
        <span aria-hidden="true" className="sf-dotline h-[2px] flex-1 opacity-50" />
        <span>BOARD CLOSED 14:02</span>
      </div>

      <div className="space-y-3.5">
        {GROUPS.map((g, n) => (
          <div key={g.name} className="sf-board overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b border-bone/10 px-5 py-3">
              <Flap ch={['A', 'B', 'C'][n]} size="sm" className="text-amber" />
              <div className="min-w-0">
                <div className="font-mono text-[9px] tracking-[0.16em] text-bone-faint">GATE {['A', 'B', 'C'][n]} · {g.ids.length} 条</div>
                <h3 className="text-[14.5px] font-medium leading-[1.4] text-bone">{g.name}</h3>
              </div>
              <span className="ml-auto shrink-0 font-mono text-[9px] tracking-[0.12em] text-bone-faint">
                {g.ids.length > 1 ? 'GROUP' : 'SINGLE'}
              </span>
            </div>
            <div className="px-5 py-4">
              <p className="mb-3 text-[13px] leading-[1.75] text-bone-soft">{g.one_line}</p>
              <div className="mb-4 flex gap-2.5 border-l-2 border-amber bg-amber-soft px-3 py-2 text-[12.5px] leading-[1.7] text-bone-soft">
                <span className="shrink-0 font-mono text-[9px] tracking-[0.12em] text-amber">ADVICE</span>
                <span>{g.why}</span>
              </div>
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => go('item', id)}
                    className="group flex w-full items-center gap-2.5 border-b border-bone/10 py-2.5 text-left text-[12.5px] last:border-0"
                  >
                    <span className="shrink-0"><Flaps text={pad2(k + 1)} size="xs" /></span>
                    <PlatformTag p={i.platform} />
                    <span className="min-w-0 flex-1 truncate text-bone-soft transition-colors group-hover:text-amber">{i.title}</span>
                    <span className="shrink-0 font-mono text-[10px] text-bone-faint">{i.duration}</span>
                    <ArrowRight size={11} className="shrink-0 text-bone-faint transition-all group-hover:translate-x-0.5 group-hover:text-amber" />
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[12.5px] leading-[1.75] text-bone-faint">
        分组依据：主题相似度 · 由收藏内容自动归纳 · 点行进入对应登机口
      </p>
    </>
  )
}

/* ---------------- 任务：航班状态 ---------------- */

const TASK_STATUS = {
  ok: { label: '准点', en: 'ON TIME', tone: 'mute', dot: 'bg-bone-faint', fill: 'bg-bone/40' },
  run: { label: '登机中', en: 'BOARDING', tone: 'amber', dot: 'bg-amber', fill: 'bg-amber' },
  fail: { label: '延误', en: 'DELAYED', tone: 'steel', dot: 'bg-steel-light', fill: 'bg-steel' },
}

function TaskStrip({ status, p }) {
  const total = 18
  const filled = Math.round((p / 100) * total)
  return (
    <span className="inline-flex items-end gap-[2px]">
      {Array.from({ length: total }).map((_, n) => (
        <span
          key={n}
          className={cn('sf-seg h-[14px] w-[5px]', n < filled ? TASK_STATUS[status].fill : '')}
        />
      ))}
    </span>
  )
}

function TasksPage() {
  const counts = { ok: 0, run: 0, fail: 0 }
  TASKS.forEach(t => { counts[t.s] += 1 })

  return (
    <>
      <Head
        code={PAGE_CODE.tasks}
        t="任务"
        sub="队列 1 个运行中，1 个失败"
        acts={<Btn small>重试失败</Btn>}
      />

      <div className="mb-5 grid grid-cols-3 gap-2.5">
        {[['准点', 'ok'], ['登机中', 'run'], ['延误', 'fail']].map(([label, key]) => (
          <div key={key} className="sf-panel px-3 py-2.5">
            <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.12em] text-bone-faint">
              <span aria-hidden="true" className={cn('h-[4px] w-[4px]', TASK_STATUS[key].dot)} />
              {label}
            </div>
            <div className={cn(
              'mt-1.5 font-mono text-[22px] leading-none tabular-nums',
              key === 'run' ? 'text-amber' : key === 'fail' ? 'text-steel-light' : 'text-bone'
            )}>{pad2(counts[key])}</div>
          </div>
        ))}
      </div>

      <div className="sf-board overflow-hidden">
        <div className="hidden grid-cols-[58px_minmax(0,1fr)_150px_118px_64px] items-center gap-x-2.5 border-b border-bone/10 px-4 py-2.5 font-mono text-[9px] tracking-[0.14em] text-bone-faint md:grid">
          <span>FLIGHT</span>
          <span>TASK / 内容</span>
          <span>PROGRESS</span>
          <span>STATUS</span>
          <span className="text-right">NOTE</span>
        </div>

        {TASKS.map((t, n) => {
          const s = TASK_STATUS[t.s]
          return (
            <div
              key={n}
              className="grid grid-cols-[minmax(0,1fr)_64px] items-center gap-x-3 border-b border-bone/10 px-4 py-3 transition-colors last:border-b-0 hover:bg-bone/5 md:grid-cols-[58px_minmax(0,1fr)_150px_118px_64px] md:gap-x-2.5"
            >
              <span className="hidden font-mono text-[9.5px] tracking-[0.08em] text-bone-faint md:block">TSK {pad2(n + 1)}</span>
              <div className="min-w-0">
                <div className="truncate text-[13px] leading-[1.5] text-bone-soft">{t.n}</div>
                <div className="mt-1 md:hidden"><Status label={s.label} en={s.en} tone={s.tone} /></div>
              </div>
              <span className="hidden md:block"><TaskStrip status={t.s} p={t.p} /></span>
              <span className="hidden md:block"><Status label={s.label} en={s.en} tone={s.tone} /></span>
              <span className={cn(
                'text-right font-mono text-[10.5px] tabular-nums',
                t.s === 'fail' ? 'text-steel-light' : t.s === 'run' ? 'text-amber' : 'text-bone-faint'
              )}>{t.m}</span>
            </div>
          )
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sf-panel-soft px-3.5 py-3">
          <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-bone-faint">
            <Clock size={10} /> QUEUE
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.7] text-bone-mute">
            同步 / 转写 / 抽帧 OCR 共用一条队列，失败任务不会阻塞后面的航班。
          </p>
        </div>
        <div className="sf-panel-soft px-3.5 py-3">
          <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-bone-faint">
            <Check size={10} /> LEGEND
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.7] text-bone-mute">
            准点 = 完成；登机中 = 正在处理；延误 = 失败待重试。进度带每格代表约 5%。
          </p>
        </div>
      </div>
    </>
  )
}

/* ---------------- 外壳：黑色出发板侧栏 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const activeKey = page === 'item' ? 'items' : page
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo(0, 0)
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-bone/10 bg-board-950 px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <span className="flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[3px] bg-amber">
            <Plane size={14} className="text-board-950" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-tight text-bone">收藏夹知识库</div>
            <div className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-bone-faint">SPLIT-FLAP · X7</div>
          </div>
        </div>

        <div className="mb-3 flex items-center gap-2 px-2 font-mono text-[9px] tracking-[0.16em] text-bone-faint">
          <span>DEPARTURES</span>
          <span aria-hidden="true" className="sf-dotline h-[2px] flex-1 opacity-50" />
          <span>06</span>
        </div>

        <nav className="space-y-[3px]">
          {NAV.map(({ key, label, Icon }) => {
            const on = activeKey === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                className={cn(
                  'group flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-[8px] text-left text-[13px] transition-colors',
                  on ? 'sf-nav-on font-medium' : 'text-bone-soft hover:bg-bone/5 hover:text-bone'
                )}
              >
                <span className={cn(
                  'relative flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[2px]',
                  on ? 'sf-flap sf-flap-lit sf-flip' : 'sf-flap'
                )}>
                  <span aria-hidden="true" className={cn('h-[4px] w-[4px]', on ? 'bg-board-950' : 'bg-bone-faint')} />
                </span>
                <Icon size={13} className={on ? 'text-amber' : 'text-bone-faint transition-colors group-hover:text-bone-mute'} />
                <span>{label}</span>
                {on ? <span aria-hidden="true" className="ml-auto h-[4px] w-[4px] bg-amber" /> : null}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-2 px-2.5 pt-6">
          <div aria-hidden="true" className="sf-dotline h-[2px] w-full opacity-40" />
          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.1em] text-bone-faint">
            <span>4 ITEMS</span><span>2 GROUPS</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-bone-mute">
            网关
            <span aria-hidden="true" className="h-[5px] w-[5px] bg-amber" />
            <span className="text-bone-soft">在线</span>
          </div>
          <div className="font-mono text-[9px] leading-[1.8] tracking-[0.1em] text-bone-faint">
            GATE A1 · BOARDING<br />LAST SYNC 20:04
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && <ItemPage item={item} back={() => go('items')} />}
        {page === 'search' && <SearchPage go={go} />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage go={go} />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
