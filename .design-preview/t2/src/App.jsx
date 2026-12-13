import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw, ChevronRight,
} from 'lucide-react'
import { ITEMS } from './data.js'
import { cn } from './lib/utils.js'
import { ArchiveMark } from './components/album.jsx'
import Index from './pages/Index.jsx'
import { ItemsPage, ItemDetail } from './pages/Items.jsx'
import SearchPage from './pages/SearchPage.jsx'
import AskPage from './pages/AskPage.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import TasksPage from './pages/TasksPage.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

const TITLE = {
  index: '总览',
  items: '条目',
  item: '条目详情',
  search: '检索',
  ask: '问答',
  overview: '归纳',
  tasks: '任务',
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="min-h-screen">
      <aside className="cover fixed left-0 top-0 z-40 flex h-screen w-[216px] flex-col px-3.5 py-5">
        <div className="mb-4 flex items-center gap-2.5 px-1">
          <ArchiveMark className="h-8 w-8 shrink-0 text-[#D6BC85]" />
          <div className="min-w-0">
            <div className="font-serif text-[15px] font-semibold leading-tight tracking-[0.1em] text-[#F4EEDC]">收藏夹知识库</div>
            <div className="mt-1 font-mono text-[8.5px] tracking-[0.18em] text-[#D6BC85]/70">PHILATELIC ARCHIVE</div>
          </div>
        </div>
        <div className="foil-rule mb-4 h-px w-full opacity-70" />

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon, no }) => (
            <button
              key={key}
              type="button"
              onClick={() => setPage(key)}
              className={cn(
                'navrow group relative flex w-full items-center gap-2.5 px-2.5 py-2.5 text-left text-[12.5px]',
                active(key) && 'navrow-on',
              )}
            >
              {active(key) ? <span aria-hidden="true" className="absolute left-0 top-0 h-full w-[3px] bg-verm" /> : null}
              <span className="font-mono text-[9px] tracking-[0.1em] opacity-60">{no}</span>
              <Icon size={13} className="shrink-0" />
              <span className="flex-1">{label}</span>
              <ChevronRight
                size={12}
                className={cn('shrink-0 transition-opacity', active(key) ? 'opacity-60' : 'opacity-0 group-hover:opacity-60')}
              />
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-3 pt-5">
          <div className="border border-[#F4EEDC]/15 bg-[#F4EEDC]/5 px-2.5 py-2.5">
            <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.06em] text-[#E8E0CB]/75">
              <span>4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1.5">
                <span className="h-[5px] w-[5px] bg-[#D6BC85]" />
                在线
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-[5px] flex-1 border border-[#F4EEDC]/25">
                <span className="block h-full w-[62%] bg-[#F4EEDC]/70" />
              </span>
              <span className="font-mono text-[8.5px] text-[#E8E0CB]/55">62%</span>
            </div>
          </div>
          <div className="px-1 font-mono text-[8.5px] leading-[1.8] tracking-[0.14em] text-[#E8E0CB]/40">
            NO.04 · 2026
            <br />
            胶版 · 齿孔 13 度
          </div>
        </div>
      </aside>

      <div className="ml-[216px]">
        <main className="mx-auto w-full max-w-[1120px] px-8 pb-16 pt-7">
          <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-ink/15 pb-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-mute">第 04 册 / {TITLE[page]}</span>
            <span className="h-px flex-1 bg-ink/10" />
            <span className="font-mono text-[9px] tracking-[0.1em] text-mute">2026-11-20 · 14:02 更新</span>
            <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.1em] text-mute">
              <span className="h-[5px] w-[5px] bg-ink/50" />
              网关在线
            </span>
          </div>

          <div key={page} className="animate-fadeup">
            {page === 'index' ? <Index go={go} /> : null}
            {page === 'items' ? <ItemsPage go={go} /> : null}
            {page === 'item' ? <ItemDetail item={item} back={() => setPage('items')} go={go} /> : null}
            {page === 'search' ? <SearchPage go={go} /> : null}
            {page === 'ask' ? <AskPage /> : null}
            {page === 'overview' ? <OverviewPage go={go} /> : null}
            {page === 'tasks' ? <TasksPage /> : null}
          </div>
        </main>
      </div>
    </div>
  )
}
