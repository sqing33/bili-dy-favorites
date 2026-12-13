import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ArrowRight, BookOpen,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import { SvgDefs, Bar, Hand, CornerObj, Sharpener, pad } from './components/graphite.jsx'
import Index from './pages/Index.jsx'
import ItemsPage from './pages/Items.jsx'
import ItemPage from './pages/Item.jsx'
import SearchPage from './pages/Search.jsx'
import AskPage from './pages/Ask.jsx'
import OverviewPage from './pages/Overview.jsx'
import TasksPage from './pages/Tasks.jsx'

const NAV = [
  { key: 'index', label: '总览', En: 'INDEX', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', En: 'ITEMS', Icon: List, no: '02' },
  { key: 'search', label: '检索', En: 'SEARCH', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', En: 'ASK', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', En: 'OVERVIEW', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', En: 'TASKS', Icon: RefreshCw, no: '06' },
]

/* 铅笔画的 logo：两个叠在一起的方块 */
function LogoMark() {
  return (
    <svg viewBox="0 0 34 30" width="34" height="30" aria-hidden className="shrink-0 text-graph-700">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" filter="url(#gph-wob2)">
        <path d="M3 9 L18 9 L18 25 L3 25 Z" />
        <path d="M11 3 L29 3 L29 19 L11 19 Z" />
      </g>
      <path d="M14 8 L26 8" stroke="#cdc5b7" strokeWidth="1" />
      <path d="M14 12 L22 12" stroke="#cdc5b7" strokeWidth="1" />
    </svg>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo({ top: 0 })
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const isActive = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="min-h-screen bg-paper font-sans text-graph-700">
      <SvgDefs />

      {/* ============ 左侧固定侧栏 216px ============ */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-[216px] flex-col border-r border-graph-200 bg-paper2/70">
        {/* 装订线：纸左边的一道浅色竖线 */}
        <span aria-hidden className="gph-guide-v" style={{ left: 13, top: 0, bottom: 0 }} />

        <div className="relative px-4 pb-3 pt-5">
          <div className="flex items-start gap-2.5">
            <LogoMark />
            <span className="min-w-0 pt-[1px]">
              <span className="pencil-ink block text-[14px] font-semibold leading-tight text-graph-900">
                收藏夹知识库
              </span>
              <span className="mt-[3px] block font-mono text-[9.5px] uppercase tracking-[0.18em] text-graph-400">
                Graphite · 06
              </span>
            </span>
          </div>
          <span aria-hidden className="gph-guide" style={{ left: 10, right: 10, bottom: 0 }} />
          <span aria-hidden className="gph-guide" style={{ left: 16, right: 14, bottom: 3, opacity: 0.45 }} />
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3">
          <nav className="space-y-[3px]">
            {NAV.map(({ key, label, En, Icon, no }) => {
              const on = isActive(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => go(key)}
                  className={cn('gph-nav group', on && 'gph-nav-on')}
                >
                  {on ? <span aria-hidden className="gph-nav-band" /> : null}
                  {on ? (
                    <span
                      aria-hidden
                      className="absolute -left-[3px] top-[6px] h-[calc(100%-12px)] w-[2.5px] rounded-full"
                      style={{ background: '#c0392b' }}
                    />
                  ) : null}
                  <span
                    className={cn(
                      'relative w-[15px] shrink-0 font-mono text-[9.5px] tracking-[0.06em]',
                      on ? 'text-red' : 'text-graph-400',
                    )}
                  >
                    {no}
                  </span>
                  <Icon size={15} strokeWidth={1.8} className="relative shrink-0" />
                  <span className="relative min-w-0 flex-1">
                    <span className="block text-[12.5px] font-semibold leading-tight">{label}</span>
                    <span
                      className={cn(
                        'mt-[2px] block font-mono text-[9.5px] uppercase tracking-[0.16em]',
                        on ? 'text-red/70' : 'text-graph-400',
                      )}
                    >
                      {En}
                    </span>
                  </span>
                  <ArrowRight
                    size={12}
                    strokeWidth={1.8}
                    className={cn(
                      'relative shrink-0 -translate-x-1 opacity-0 transition-all duration-150',
                      'group-hover:translate-x-0 group-hover:opacity-100',
                    )}
                  />
                </button>
              )
            })}
          </nav>

          {/* 静物：金属卷笔刀（构图角落） */}
          <div className="relative my-auto flex min-h-[132px] items-center justify-center py-4">
            <Sharpener className="h-[74px] w-[98px] opacity-90" />
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] tracking-[0.18em] text-graph-400">
              2B · 0.7mm
            </span>
          </div>
        </div>

        <div className="relative space-y-2.5 px-4 pb-4 pt-3">
          <span aria-hidden className="gph-guide" style={{ left: 10, right: 10, top: 0 }} />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-graph-500">4 条 · 2 收藏夹</span>
            <span className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.1em] text-graph-500">
              <span className="h-[6px] w-[6px] rounded-full bg-graph-500" />
              在线
            </span>
          </div>
          <Bar v={62} />
          <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] text-graph-400">
            <span>QUEUE</span>
            <Hand className="text-[14px] leading-none text-graph-600">62%</Hand>
          </div>
        </div>
      </aside>

      {/* ============ 主区 ============ */}
      <main className="relative ml-[216px]">
        <div className="mx-auto max-w-shell px-8 pb-24 pt-7">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
