import React, { useState } from 'react'
import {
  LayoutGrid, ScrollText, Search, MessageSquare, Layers, RefreshCw,
  ArrowRight, ArrowUpRight, Play, Compass,
} from 'lucide-react'
import { ITEMS, GROUPS, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  ChartDefs, Chart, Btn, Plat, Tag, Sec, CompassRose, Rule, VRule,
} from './components/chart.jsx'
import { Archipelago, ChartScene, CoastSpark } from './components/map.jsx'
import { ItemCard, ItemsPage, ItemPage } from './components/item.jsx'
import { SearchPage, AskPage, OverviewPage, TasksPage } from './components/pages.jsx'

/* ============================================================
   V4 · 古航海图（Antique Nautical Chart）
   17 世纪海图册：羊皮纸 / 墨褐海岸线 / 罗盘 / 方位线 / 双线图框
   ============================================================ */

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutGrid },
  { key: 'items', label: '条目', Icon: ScrollText },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const ROMAN = ['I', 'II', 'III', 'IV']
const HUE = ['#a4553f', '#5f7f78', '#a98a4f']

/* ---------------- 侧栏 ---------------- */
const Sidebar = ({ page, onGo }) => (
  <aside
    className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-y-auto px-4 py-6"
    style={{
      background: 'linear-gradient(180deg, rgba(244,234,213,.84), rgba(230,215,184,.5))',
      boxShadow: 'inset -1px 0 0 rgba(74,56,38,.38), inset -5px 0 0 -4px rgba(74,56,38,.2)',
    }}
  >
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-[9px] w-[3px] opacity-40"
      style={{
        backgroundImage: 'repeating-linear-gradient(180deg, rgba(74,56,38,.45) 0 1px, transparent 1px 15px)',
      }}
    />

    <div className="relative z-[1]">
      <div className="flex items-center gap-2.5">
        <span className="relative flex h-8 w-8 shrink-0 rotate-45 items-center justify-center border border-ink/40 bg-paper-light/35">
          <Compass size={15} strokeWidth={1.4} className="-rotate-45 text-rust" />
        </span>
        <div className="min-w-0">
          <p className="serif truncate text-[14px] font-semibold leading-[1.4] tracking-[0.03em] text-ink">
            收藏夹知识库
          </p>
          <p className="smallcaps mt-0.5 text-[8px] leading-[1.5] text-ink-faint">Collected Waters</p>
        </div>
      </div>

      <div className="mb-2 mt-7 flex items-center justify-between">
        <span className="text-[10px] tracking-[0.2em] text-ink-mute">航路</span>
        <span className="smallcaps text-[7.5px] text-ink-faint">Route · 06</span>
      </div>

      <nav className="flex flex-col gap-0.5">
        {NAV.map(({ key, label, Icon }) => {
          const active = page === key || (page === 'item' && key === 'items')
          return (
            <button
              key={key}
              type="button"
              onClick={() => onGo(key)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'nav-ink group flex w-full items-center gap-2.5 px-2.5 py-[7px] text-left text-[12.5px]',
                active && 'on font-medium',
              )}
            >
              <Icon
                size={13.5}
                strokeWidth={1.5}
                className={cn('shrink-0', active ? 'text-rust' : 'text-ink-faint group-hover:text-ink-soft')}
              />
              <span className="min-w-0 flex-1">{label}</span>
              <span
                aria-hidden="true"
                className={cn('nav-mark h-[5px] w-[5px] shrink-0 border', active ? 'border-rust/80' : 'border-ink/30')}
              />
            </button>
          )
        })}
      </nav>
    </div>

    <div className="relative z-[1] mt-auto pt-6">
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <span className="smallcaps text-[7.5px] text-ink-faint">Scale of leagues</span>
          <span className="coord text-[8px] text-ink-faint">1 : 400</span>
        </div>
        <div className="relative mt-1.5 h-[7px]">
          <span aria-hidden="true" className="absolute left-0 right-0 top-[3px] h-px bg-ink/40" />
          {[0, 25, 50, 75, 100].map((p) => (
            <span
              key={p}
              aria-hidden="true"
              className="absolute top-0 h-[7px] w-px bg-ink/40"
              style={{ left: `${p}%` }}
            />
          ))}
        </div>
        <div className="coord mt-1 flex justify-between text-[8px] text-ink-faint">
          <span>0</span><span>5</span><span>10</span><span>15</span>
        </div>
      </div>

      <div className="border-t border-line/60 pt-3">
        <div className="flex items-center justify-between text-[10.5px]">
          <span className="text-ink-mute">网关</span>
          <span className="flex items-center gap-1.5 text-verd-deep">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-verd" />
            在线
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="coord text-[8.5px] text-ink-faint">23.5°N · 113.4°E</span>
          <span className="coord text-[8.5px] text-ink-faint">4 / 2</span>
        </div>
        <p className="mt-1.5 text-[10px] leading-[1.7] text-ink-mute">4 条收藏 · 2 个收藏夹</p>
      </div>
    </div>
  </aside>
)

/* ---------------- 总览 · 收藏群岛图 hero ---------------- */
const Hero = ({ onGo, onOpen }) => (
  <Chart sea className="mb-4" frame="b">
    <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_0.98fr]">
      <div className="relative z-[1] px-7 pb-5 pt-7">
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <span className="coord text-[9px] uppercase tracking-[0.14em] text-ink-mute">Fig. 01</span>
          <span aria-hidden="true" className="h-px w-7 bg-line/80" />
          <span className="smallcaps text-[8.5px] text-ink-faint">The Collected Isles</span>
          <span aria-hidden="true" className="h-[3px] w-[3px] rotate-45 bg-rust/70" />
          <span className="coord text-[9px] text-ink-faint">4 CHARTS</span>
        </div>

        <h1 className="serif text-[34px] font-semibold leading-[1.3] tracking-[0.01em] text-ink">
          四段收藏，<br />一页读完。
        </h1>
        <p className="mt-3 max-w-[430px] text-[13px] leading-[1.9] text-ink-soft">
          把视频里的做法、坑和原话，整理成一张能按图索骥的收藏海图。每一支收藏，都是一座可点开的岛。
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <Btn primary onClick={() => onGo('ask')}>
            直接提问
            <ArrowRight size={13} />
          </Btn>
          <Btn onClick={() => onGo('overview')}>看归纳</Btn>
        </div>

        <div className="mt-7 flex items-center gap-3">
          <span className="coord text-[9px] text-ink-faint">N 23°07′ · E 113°16′</span>
          <span aria-hidden="true" className="h-px flex-1 bg-line/50" />
          <span className="smallcaps text-[8px] text-ink-faint">4 Isles · V4</span>
        </div>
      </div>

      <div className="relative hidden min-h-[324px] lg:block">
        <span aria-hidden="true" className="absolute left-0 top-0 h-full">
          <VRule className="h-full" />
        </span>
        <div className="absolute inset-y-2 left-2 right-2">
          <Archipelago onGo={onOpen} />
        </div>
      </div>
    </div>
  </Chart>
)

/* ---------------- 最近入库大卡 ---------------- */
const RecentCard = ({ item, onOpen }) => (
  <Chart className="group flex min-w-0 flex-[1.9] flex-col" frame="c">
    <div className="flex flex-col p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="serif text-[13px] font-semibold text-ink">最近入库</span>
          <span className="smallcaps text-[8px] text-ink-faint">Latest chart</span>
        </div>
        <span className="coord text-[8.5px] text-ink-faint">PL. 01 / 04</span>
      </div>

      <button
        type="button"
        onClick={() => onOpen(item.id)}
        className="relative block h-[154px] w-full overflow-hidden text-left"
        aria-label={`打开图幅：${item.title}`}
      >
        <ChartScene className="absolute inset-0" compact label="Approaches to the street corner" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] border border-ink/25" />
        <span className="absolute left-3 top-3"><Plat p={item.platform} /></span>
        <span className="coord absolute right-3 top-3 border border-ink/25 bg-paper-light/70 px-1.5 py-[1px] text-[8.5px] text-ink-soft">
          FIG. 01
        </span>
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/50 bg-paper-light/70 text-ink transition-transform duration-200 group-hover:scale-110">
            <Play size={14} fill="currentColor" className="ml-[1px]" />
          </span>
        </span>
        <span className="coord absolute bottom-3 left-3 border border-ink/25 bg-paper-light/70 px-1.5 py-[1px] text-[9px] text-ink-soft">
          {item.duration}
        </span>
        <span className="smallcaps absolute bottom-3 right-3 text-[8px] text-ink-mute">Open plate ↗</span>
      </button>

      <button
        type="button"
        onClick={() => onOpen(item.id)}
        className="mt-3 text-left"
      >
        <h2 className="serif text-[17px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-rust-deep">
          {item.title}
        </h2>
        <p className="mt-1 text-[12.5px] leading-[1.8] text-ink-mute">{item.summary}</p>
      </button>

      <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1">
        {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/60 pt-2.5">
        <span className="min-w-0 truncate text-[10.5px] text-ink-mute">
          {item.author} <span className="text-ink-faint">· {item.added}</span>
        </span>
        <button
          type="button"
          onClick={() => onOpen(item.id)}
          className="flex shrink-0 items-center gap-1 text-[10.5px] text-rust-deep transition-colors hover:text-rust"
        >
          查看图幅
          <ArrowUpRight size={11} />
        </button>
      </div>
    </div>
  </Chart>
)

/* ---------------- 馆藏计量 ---------------- */
const Metrics = () => {
  const pending = TASKS.filter((t) => t.s !== 'ok').length
  const items = [
    { label: '条目', value: ITEMS.length },
    { label: '归纳图幅', value: GROUPS.length },
    { label: '待处理', value: pending },
  ]
  return (
    <Chart className="p-3.5" frame="b">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="serif text-[12.5px] font-semibold text-ink">馆藏计量</span>
        <span className="smallcaps text-[8px] text-ink-faint">Inventory</span>
      </div>
      <div className="grid grid-cols-3 divide-x divide-line/50">
        {items.map((m, i) => (
          <div key={m.label} className={cn('min-w-0', i === 0 ? 'pr-2.5' : 'px-2.5')}>
            <div className="serif text-[23px] leading-none text-ink">{String(m.value).padStart(2, '0')}</div>
            <div className="mt-1.5 text-[9.5px] leading-[1.6] text-ink-mute">{m.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-dotted border-line/70 pt-2">
        <span className="smallcaps text-[7.5px] text-ink-faint">N 23°07′</span>
        <span className="coord text-[8px] text-ink-faint">E 113°16′</span>
      </div>
    </Chart>
  )
}

/* ---------------- 归纳图幅速览 ---------------- */
const GroupsBrief = ({ onOpen }) => (
  <Chart className="flex flex-1 flex-col p-3.5" frame="c">
    <div className="flex items-center justify-between gap-2">
      <span className="serif text-[12.5px] font-semibold text-ink">归纳图幅</span>
      <span className="coord text-[8px] text-ink-faint">FIG. 03</span>
    </div>
    <p className="mt-1 text-[11px] leading-[1.75] text-ink-mute">三条主线，从游戏循环到显存取舍。</p>

    <div className="mt-2.5 flex flex-1 flex-col justify-between">
      {GROUPS.map((g, i) => (
        <button
          key={g.name}
          type="button"
          onClick={() => onOpen('overview')}
          className="group block w-full py-1 text-left"
        >
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[5px] w-[5px] shrink-0 rotate-45" style={{ background: HUE[i] }} />
            <span className="min-w-0 flex-1 truncate text-[11px] leading-[1.65] text-ink-soft transition-colors group-hover:text-rust-deep">
              {g.name}
            </span>
            <span className="coord shrink-0 text-[8px] text-ink-faint">{String(g.ids.length).padStart(2, '0')}</span>
          </div>
          <div className="mt-1 h-[3px] w-full bg-ink/10">
            <span
              className="block h-full"
              style={{ width: `${(g.ids.length / ITEMS.length) * 100}%`, background: HUE[i], opacity: 0.75 }}
            />
          </div>
        </button>
      ))}
    </div>

    <button
      type="button"
      onClick={() => onOpen('overview')}
      className="mt-2 flex items-center gap-1 border-t border-line/50 pt-2 text-[10px] text-rust-deep transition-colors hover:text-rust"
    >
      查看归纳
      <ArrowRight size={10} />
    </button>
  </Chart>
)

/* ---------------- 总览 ---------------- */
const Index = ({ onGo, onOpen }) => {
  const latest = ITEMS[0]
  return (
    <div>
      <Hero onGo={onGo} onOpen={onOpen} />

      <section className="mb-5 flex flex-col gap-3 lg:flex-row">
        <RecentCard item={latest} onOpen={onOpen} />
        <div className="flex w-full flex-col gap-3 lg:w-[320px] lg:flex-none">
          <Metrics />
          <GroupsBrief onOpen={onGo} />
        </div>
      </section>

      <Sec t="其余图幅" aside="ISLES II–IV" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.slice(1).map((item, i) => (
          <ItemCard
            key={item.id}
            item={item}
            index={i + 1}
            onOpen={onOpen}
            compact
          />
        ))}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <span className="coord text-[9px] text-ink-faint">4 CHARTS · 2 PLATFORMS</span>
        <Rule className="flex-1 opacity-70" />
        <span className="smallcaps text-[8px] text-ink-faint">Compiled from the collected waters</span>
        <CoastSpark className="w-16 opacity-50" />
      </div>
    </div>
  )
}

/* ---------------- App ---------------- */
export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState(null)

  const go = (key) => {
    setPage(key)
    setItemId(null)
    window.scrollTo(0, 0)
  }

  const openItem = (id) => {
    setItemId(id)
    setPage('item')
    window.scrollTo(0, 0)
  }

  const currentItem = itemId ? ITEMS.find((i) => i.id === itemId) : null

  return (
    <div className="flex min-h-screen">
      <ChartDefs />
      <Sidebar page={page} onGo={go} />

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={`${page}-${itemId || ''}`} className="animate-pagein">
          {page === 'index' && <Index onGo={go} onOpen={openItem} />}
          {page === 'items' && <ItemsPage onOpen={openItem} />}
          {page === 'item' && <ItemPage item={currentItem} onBack={() => go('items')} />}
          {page === 'search' && <SearchPage onOpen={openItem} />}
          {page === 'ask' && <AskPage onOpen={openItem} />}
          {page === 'overview' && <OverviewPage onOpen={openItem} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
