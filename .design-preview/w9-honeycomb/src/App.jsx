import React, { useState } from 'react'
import {
  LayoutDashboard, Layers, List, MessageSquare, RefreshCw, Search,
} from 'lucide-react'
import { ITEMS } from './data.js'
import { cn } from './lib/utils.js'
import { Bee, Hex } from './components/ui.jsx'
import {
  AskPage, Index, Item, ItemsPage, OverviewPage, SearchPage, TasksPage,
} from './components/pages.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="comb-page flex min-h-screen">
      <aside className="comb-dark sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-hidden border-r border-[#24170d]/70 px-3 py-5 text-cream">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-honey/40 to-transparent"
          aria-hidden="true"
        />

        <div className="relative mb-6 flex items-center gap-2.5 px-2">
          <Hex size={31} tone="honey">
            <Bee className="h-[18px] w-[22px]" />
          </Hex>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-tight text-cream">收藏夹知识库</div>
            <div className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.2em] text-honey/60">
              honeycomb · w9
            </div>
          </div>
        </div>

        <nav className="relative space-y-1" aria-label="主导航">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex w-full items-center gap-2.5 rounded-lg px-2 py-[7px] text-left text-[13px] transition-all active:translate-y-px',
                  active
                    ? 'bg-gradient-to-r from-honey-200 via-honey to-honey-500 font-medium text-bark shadow-[inset_0_1px_0_rgba(255,255,255,.65),0_3px_8px_-3px_rgba(0,0,0,.35)]'
                    : 'text-cream/65 hover:bg-honey/10 hover:text-cream'
                )}
              >
                <span
                  className={cn(
                    'hex-clip flex h-[21px] w-[19px] shrink-0 items-center justify-center transition-colors',
                    active ? 'bg-bark/15' : 'bg-cream/5 group-hover:bg-honey/15'
                  )}
                >
                  <Icon size={12.5} className={active ? 'text-bark' : 'text-honey/70'} />
                </span>
                <span className="tracking-wide">{label}</span>
                {active && (
                  <span className="ml-auto flex items-center gap-[2px]" aria-hidden="true">
                    <span className="hex-clip h-[5px] w-[4px] bg-bark/30" />
                    <span className="hex-clip h-[7px] w-[6px] bg-bark/45" />
                    <span className="hex-clip h-[5px] w-[4px] bg-bark/30" />
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="relative mt-auto space-y-2 px-2.5 text-[11px] leading-relaxed text-cream/50">
          <div className="flex items-center gap-2">
            <span className="hex-clip h-[7px] w-[6px] bg-honey/70" />
            4 条 · 2 收藏夹
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a9c487] shadow-[0_0_7px_rgba(169,196,135,.8)]" />
            网关 <span className="text-[#bfd6a1]">在线</span>
          </div>
          <div className="flex items-center gap-1.5 pt-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-cream/25">
            <span className="h-px w-6 bg-honey/25" />
            comb · 04
          </div>
        </div>

        <Bee className="bee-float pointer-events-none absolute bottom-[132px] right-2 h-6 w-7 opacity-25" />
      </aside>

      {/* 宽屏右缘的一串蜂巢 + 蜜蜂：全站固定的签名细节 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-6 top-1/2 hidden -translate-y-1/2 flex-col items-center opacity-70 min-[1440px]:flex"
      >
        {[0, 1, 2, 3].map(k => (
          <Hex key={k} size={27} tone={k === 1 ? 'honey' : 'cream'} className={k === 0 ? '' : '-mt-[4px]'}>
            <span className={k === 1 ? 'h-[3px] w-[3px] rounded-full bg-bark/50' : 'h-[3px] w-[3px] rounded-full bg-wax/50'} />
          </Hex>
        ))}
        <Bee className="bee-float mt-2 h-9 w-11" />
        <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.2em] text-wax/60">hive</span>
      </div>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && <Item item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}

        <footer className="mt-12 flex items-center gap-2.5 border-t border-wax/20 pt-4 text-[10px] uppercase tracking-[0.16em] text-bark-mute/70">
          <span className="flex items-end gap-[3px]" aria-hidden="true">
            <span className="hex-clip h-[7px] w-[6px] bg-wax/35" />
            <span className="hex-clip h-[10px] w-[8px] bg-honey/60" />
            <span className="hex-clip h-[7px] w-[6px] bg-wax/35" />
          </span>
          <span>蜂巢知识库 · 4 cells</span>
          <span className="ml-auto font-mono text-[9px] tracking-[0.16em]">W9 / HONEYCOMB</span>
        </footer>
      </main>
    </div>
  )
}
