import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw, ArrowRight, Bell, User,
} from 'lucide-react'
import { ITEMS } from './data.js'
import { cn } from './lib/utils.js'
import { Bar, DimH, Corners } from './components/draft.jsx'
import { LogoMark, SetSquare, ScaleRuler } from './components/art.jsx'
import Index from './pages/Index.jsx'
import ItemsPage from './pages/Items.jsx'
import ItemPage from './pages/ItemDetail.jsx'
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

const SHEET = { index: '00', items: '01', item: '02', search: '03', ask: '04', overview: '05', tasks: '06' }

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
    <div className="paper-grid min-h-screen font-sans text-ink">
      {/* ================= 左侧固定侧栏 ================= */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-[216px] flex-col border-r border-line/50">
        <span aria-hidden className="absolute inset-y-0 right-[3px] w-px bg-line/25" />

        <div className="border-b border-line/30 px-3 py-3">
          <div className="dcard relative flex items-center gap-2.5 px-2.5 py-2.5">
            <Corners />
            <LogoMark className="text-line-hi" />
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold leading-tight text-ink">
                收藏夹知识库
              </span>
              <span className="mt-[3px] block font-mono text-[9.5px] tracking-[0.14em] text-ink-mute">
                DRAFT · U2
              </span>
            </span>
          </div>
          <DimH label="216" className="mt-2.5" />
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3">
          <nav className="space-y-1.5">
            {NAV.map(({ key, label, En, Icon, no }) => {
              const on = isActive(key)
              return (
                <button key={key} type="button" onClick={() => go(key)} className={cn('dnav group', on && 'dnav-on')}>
                  <Icon
                    size={15}
                    strokeWidth={1.6}
                    className={cn('shrink-0', on ? 'text-mark' : 'text-line-hi')}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-[12.5px] font-semibold leading-tight', on ? 'text-mark' : 'text-ink')}>
                      {label}
                    </span>
                    <span className="mt-[3px] block font-mono text-[9.5px] tracking-[0.16em] text-ink-mute">
                      {En}
                    </span>
                  </span>
                  {on ? (
                    <span aria-hidden className="hatch-mark h-[17px] w-[14px] shrink-0 border border-mark/45" />
                  ) : (
                    <ArrowRight
                      size={12}
                      className="shrink-0 -translate-x-1 text-line opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                    />
                  )}
                  <span className={cn('shrink-0 font-mono text-[10px]', on ? 'text-mark' : 'text-ink-mute')}>
                    {no}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="my-auto flex flex-col items-center gap-2 py-5">
            <SetSquare />
            <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink-mute">45° 剖面 · 1:1</span>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-line/30 p-3">
          <div className="border border-line/45 bg-white/45 px-2.5 py-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] text-ink-soft">4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1 font-mono text-[10px] text-line-hi">
                <span aria-hidden className="h-[6px] w-[6px] rounded-full border border-line-hi bg-white" />
                在线
              </span>
            </div>
            <Bar v={62} className="mt-2 h-[8px]" />
            <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.1em] text-ink-mute">
              <span>QUEUE</span>
              <span>62%</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= 主区 ================= */}
      <main className="ml-[216px]">
        <div className="mx-auto max-w-[1120px] px-8 pb-16 pt-6">
          {/* 图签栏 */}
          <div className="dcard relative flex flex-wrap items-center gap-x-5 gap-y-1 px-3 py-2">
            <Corners />
            <span className="font-mono text-[10px] tracking-[0.12em] text-line-hi">
              图号 U2-{SHEET[page]}
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-ink-mute">比例 1:1</span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-ink-mute">图幅 A3</span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-ink-mute">白底蓝图</span>
            <span className="ml-auto flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">最近同步 2 小时前</span>
              <span className="flex items-center gap-2 text-line-hi">
                <Bell size={13} strokeWidth={1.6} />
                <User size={13} strokeWidth={1.6} />
              </span>
            </span>
          </div>

          <DimH label="1120" className="mb-6 mt-2.5" />

          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}

          {/* 图尾：比例尺 */}
          <footer className="mt-10 border-t border-line/30 pt-4">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              <div className="min-w-[280px] flex-1">
                <ScaleRuler />
              </div>
              <div className="font-mono text-[10px] tracking-[0.12em] text-ink-mute">
                比例尺 1:1 · 单位 px · U2 白底蓝图
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}
