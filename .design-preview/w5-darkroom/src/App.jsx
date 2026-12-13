import React, { useState } from 'react'
import { Aperture, Film, Layers, MessageSquare, RefreshCw, Search } from 'lucide-react'
import { ITEMS } from './data.js'
import Index from './components/Index.jsx'
import Items from './components/Items.jsx'
import Item from './components/Item.jsx'
import SearchPage from './components/Search.jsx'
import AskPage from './components/Ask.jsx'
import OverviewPage from './components/Overview.jsx'
import TasksPage from './components/Tasks.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: Aperture, no: '01' },
  { key: 'items', label: '条目', Icon: Film, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const idx = ITEMS.indexOf(item)

  return (
    <div className="flex min-h-screen bg-room">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-white/10 bg-room-deep px-3 py-5">
        <div className="relative mb-7 px-2">
          <div className="pointer-events-none absolute -left-3 -top-5 h-24 w-40"
            style={{ background: 'radial-gradient(ellipse at left top, rgba(192,57,43,.22), transparent 70%)' }} aria-hidden="true" />
          <div className="relative flex items-center gap-2">
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-safelight/50 bg-safelight/10">
              <span className="h-2.5 w-2.5 animate-safe-flicker rounded-full bg-safelight shadow-[0_0_12px_2px_rgba(224,90,78,.55)]" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold leading-tight tracking-tight text-cream">收藏夹知识库</div>
              <div className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.2em] text-ash">DARKROOM / 暗房</div>
            </div>
          </div>
        </div>

        <div className="mb-2 px-2.5 font-mono text-[7.5px] uppercase tracking-[0.24em] text-ash/60">CONTACT INDEX</div>
        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon, no }) => {
            const on = page === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={`group flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-2 text-left text-[13px] transition-all active:translate-y-px
                  ${on
                    ? 'bg-safelight/10 font-medium text-cream shadow-[inset_2px_0_0_#c0392b,inset_0_0_0_1px_rgba(224,90,78,.12)]'
                    : 'text-bone hover:bg-white/5 hover:text-cream'}`}
              >
                <span aria-hidden="true" className={`w-4 shrink-0 font-mono text-[8.5px] tracking-[0.06em] ${on ? 'text-safelight-bright' : 'text-ash/50'}`}>{no}</span>
                <Icon size={14} className={on ? 'text-safelight-bright' : 'text-ash transition-colors group-hover:text-bone'} />
                <span>{label}</span>
                {on && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-safelight-bright shadow-[0_0_8px_1px_rgba(224,90,78,.5)]" />}
              </button>
            )
          })}
        </nav>

        <div className="mt-6 flex items-center justify-between px-1" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, n) => (
            <span key={n} className="h-[7px] w-[10px] rounded-[1.5px] border border-white/10 bg-room" />
          ))}
        </div>
        <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[7px] uppercase tracking-[0.16em] text-ash/35">
          <span>ROLL 001</span><span>35MM</span>
        </div>

        <div className="mt-auto space-y-2 px-2.5 pb-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ash/80">
          <div className="flex items-center justify-between">
            <span>4 条 · 2 收藏夹</span><span className="text-ash/50">001</span>
          </div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 animate-safe-flicker rounded-full bg-safelight-bright" /><span className="text-safelight-bright">在线</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-ash/50">
            <span>35MM · ISO 400</span><span>20°C</span>
          </div>
        </div>
      </aside>

      {/* 贯穿全站的齿孔片边：暗房与工作台之间的一条 35mm 片基 */}
      <div className="sticky top-0 h-screen w-[14px] shrink-0 overflow-hidden bg-[#151515]" aria-hidden="true">
        <svg width="14" height="100%" className="block" focusable="false">
          <defs>
            <pattern id="rail-perf" width="14" height="30" patternUnits="userSpaceOnUse">
              <rect x="2.5" y="8" width="9" height="13" rx="2.2" fill="#0b0b0b" />
            </pattern>
          </defs>
          <rect width="14" height="100%" fill="#151515" />
          <rect width="14" height="100%" fill="url(#rail-perf)" />
        </svg>
        <span
          className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[7px] uppercase tracking-[0.3em] text-ash/40"
          style={{ writingMode: 'vertical-rl' }}
        >
          KODAK 400TX · 35MM · SAFETY FILM
        </span>
      </div>

      <main className="darkroom-bg min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <Items go={go} />}
        {page === 'item' && <Item item={item} idx={idx} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage go={go} />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage go={go} />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
