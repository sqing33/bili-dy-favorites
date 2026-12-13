import React, { useState } from 'react'
import {
  ArrowRight, Layers, LayoutDashboard, List, MessageSquare, RefreshCw, Search,
} from 'lucide-react'
import { ITEMS } from './data.js'
import { Index, ItemsPage, ItemPage } from './components/pages-a.jsx'
import { SearchPage, AskPage, OverviewPage, TasksPage } from './components/pages-b.jsx'
import { LINES, LineBadge, Roundel } from './components/transit.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const NEXT_STOPS = {
  index: ['items', 'ask', 'tasks'],
  items: ['search', 'ask', 'overview'],
  item: ['items', 'overview', 'ask'],
  search: ['items', 'ask', 'tasks'],
  ask: ['items', 'overview', 'tasks'],
  overview: ['items', 'ask', 'tasks'],
  tasks: ['items', 'search', 'overview'],
}

const STOP_DESC = {
  index: '总览', items: '沿线站点', search: '关键词检索',
  ask: '换乘问答', overview: '自动分组', tasks: '后台队列',
}

const NETWORK = [
  ['red', 'L1', '收藏干线'],
  ['blue', 'B2', 'B站线'],
  ['red', 'D1', '抖音线'],
  ['green', 'L3', '归纳线'],
  ['yellow', 'L4', '任务线'],
  ['purple', 'L5', '问答线'],
]

function NextStops({ page, go }) {
  const key = page === 'item' ? 'item' : page
  const targets = (NEXT_STOPS[key] || NEXT_STOPS.index)
    .map((k) => NAV.find((x) => x.key === k))
    .filter(Boolean)
  return (
    <section className="mt-10" aria-label="继续乘车">
      <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
        <LineBadge code="L1" tone="red" size="sm" />
        <span>继续乘车 / NEXT STOPS</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        <span className="hidden sm:inline">换乘通道 · 单向行驶</span>
      </div>
      <div className="relative">
        <div aria-hidden="true" className="absolute left-2 right-2 top-[8px] h-[6px] rounded-full" style={{ background: LINES.red.hex }}>
          <ArrowRight size={13} strokeWidth={3} className="absolute -top-[4px] right-0 text-white" />
        </div>
        <div className="relative grid grid-cols-3 gap-2">
          {targets.map(({ key: k, label, Icon }) => (
            <button
              key={k}
              type="button"
              onClick={() => go(k)}
              className="group flex flex-col items-center gap-1.5 rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15 active:translate-y-px"
            >
              <span className="relative z-10 flex h-[22px] w-[22px] items-center justify-center rounded-full border-[3px] border-ink bg-canvas transition-transform duration-200 group-hover:scale-110">
                <span className="h-[4px] w-[4px] rounded-full" style={{ background: LINES.red.hex }} />
              </span>
              <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft transition-colors group-hover:text-ink">
                <Icon size={12} />{label}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-mute">{STOP_DESC[k]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const activeKey = page === 'item' ? 'items' : page
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-y-auto border-r border-hair bg-[#f6f5f1] px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <Roundel size={28} tone="red" />
          <div className="min-w-0">
            <div className="text-[13px] font-bold leading-tight tracking-tight text-ink">收藏夹知识库</div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">FAV TRANSIT · TM-04</div>
          </div>
        </div>

        <div className="mb-2 flex items-center gap-2 px-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">路线 / NETWORK</span>
          <span aria-hidden="true" className="h-px flex-1 bg-[#dfdcd5]" />
          <LineBadge code="L1" tone="red" size="sm" />
        </div>

        <nav className="relative" aria-label="主导航">
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-[16px] top-3 w-[6px] rounded-full"
            style={{ background: LINES.red.hex }}
          />
          {NAV.map(({ key, label, Icon }, i) => {
            const active = activeKey === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                aria-current={active ? 'page' : undefined}
                className="group relative flex w-full items-center gap-3 rounded-[2px] py-[9px] pl-2.5 pr-2 text-left transition-colors duration-200 active:bg-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
              >
                <span
                  aria-hidden="true"
                  className={
                    'absolute inset-y-[3px] left-8 right-1 rounded-[2px] transition-colors duration-200 ' +
                    (active ? 'bg-white/80' : 'group-hover:bg-white/50')
                  }
                />
                <span className="relative z-10 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                  {active ? (
                    <span className="flex h-[15px] w-[15px] items-center justify-center rounded-full border-[3px] border-ink bg-white">
                      <span className="h-[3px] w-[3px] rounded-full" style={{ background: LINES.red.hex }} />
                    </span>
                  ) : (
                    <span
                      className="h-[9px] w-[9px] rounded-full border-[2.5px] bg-white transition-transform duration-200 group-hover:scale-125"
                      style={{ borderColor: LINES.red.hex }}
                    />
                  )}
                </span>
                <Icon size={14} className={active ? 'relative z-10 text-ink' : 'relative z-10 text-ink-mute transition-colors duration-200 group-hover:text-ink-soft'} />
                <span className={active ? 'relative z-10 text-[13px] font-semibold text-ink' : 'relative z-10 text-[13px] text-ink-soft transition-colors duration-200 group-hover:text-ink'}>
                  {label}
                </span>
                <span aria-hidden="true" className="relative z-10 ml-auto">
                  {active ? (
                    <span className="rounded-[2px] bg-ink px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-white">HERE</span>
                  ) : (
                    <span className="font-mono text-[10px] text-ink-mute">{String(i + 1).padStart(2, '0')}</span>
                  )}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto pt-6">
          <div className="rounded-[3px] border border-[#e0ddd6] bg-white px-3 py-2.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
              <span>图例 / LEGEND</span><span>TM-04</span>
            </div>
            <div className="space-y-[7px]">
              {NETWORK.map(([tone, code, name]) => (
                <div key={code + name} className="flex items-center gap-2 font-mono text-[10px] leading-none">
                  <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: LINES[tone].hex }} />
                  <span className="w-5 text-ink-soft">{code}</span>
                  <span className="truncate text-ink-mute">{name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 space-y-1.5 px-2.5 font-mono text-[10px] leading-[1.8] text-ink-mute">
            <div className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2a9d8f]" />全线运行正常
            </div>
            <div>4 条 · 2 收藏夹</div>
            <div className="text-[#a3a099]">W4 · 地铁线路图 / 2026</div>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 max-w-[1120px] flex-1 flex-col px-8 pb-8 pt-8">
        <div key={page + (page === 'item' ? itemId : '')} className="animate-pagein">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => go('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>

        <NextStops page={page} go={go} />

        <footer className="mt-auto pt-14">
          <div className="relative h-[3px] rounded-full bg-[#eae7df]">
            <span aria-hidden="true" className="absolute left-0 top-0 h-full w-[30%] rounded-full" style={{ background: LINES.red.hex }} />
            <span aria-hidden="true" className="absolute left-[30%] top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-ink bg-white" />
            <ArrowRight size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-ink-mute" />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-[3px] w-5 rounded-full" style={{ background: LINES.red.hex }} />
              W4 地铁线路图
            </span>
            <span>TM-04 / 7 PAGES</span>
            <span>终点站 · 收藏夹</span>
            <span className="ml-auto">© 2026</span>
          </div>
        </footer>
      </main>
    </div>
  )
}
