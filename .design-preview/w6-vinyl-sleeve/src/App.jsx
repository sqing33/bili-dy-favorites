import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw, Disc,
} from 'lucide-react'
import { ITEMS } from './data.js'
import { CoverArt } from './components/record.jsx'
import { CatalogBar } from './components/ui.jsx'
import { Index, ItemCard, ShelfEnd } from './components/pages-home.jsx'
import { ItemPage, SearchPage, AskPage, OverviewPage, TasksPage } from './components/pages-main.jsx'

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
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-hidden bg-ink px-4 py-5 text-paper">
        <button onClick={() => setPage('index')} className="mb-7 flex items-center gap-2.5 px-1 text-left">
          <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-sleeve-orange">
            <Disc size={15} className="text-ink" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold leading-none tracking-tight">收藏夹唱片</span>
            <span className="mt-1 block font-mono text-[8px] uppercase leading-none tracking-[0.18em] text-paper/45">
              FAVORITE PRESSINGS
            </span>
          </span>
        </button>

        <div className="mb-2 flex items-center justify-between px-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-paper/40">
          <span>目录 / CATALOG</span>
          <span>2026</span>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }, n) => {
            const active = page === key || (page === 'item' && key === 'items')
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                aria-current={active ? 'page' : undefined}
                data-no={`0${n + 1}`}
                className={`nav-tab group flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-[8px] text-left text-[13px] transition-all duration-200
                  ${
                    active
                      ? 'bg-paper text-ink shadow-[inset_3px_0_0_#d95f2b]'
                      : 'text-paper/70 hover:bg-paper/10 hover:text-paper'
                  }`}
              >
                <Icon size={14} className={active ? 'text-ink' : 'text-paper/45'} />
                <span>{label}</span>
                {active && <Disc size={11} className="ml-auto text-ink/40" />}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto">
          <div className="mb-4 border-t border-paper/15 pt-3">
            <div className="flex items-end gap-2.5">
              <div className="cover-inner relative h-[52px] w-[52px] shrink-0 overflow-hidden" style={{ background: '#c9a227' }}>
                <CoverArt variant="comp" hex="#c9a227" />
              </div>
              <div className="font-mono text-[8px] uppercase leading-[1.9] tracking-[0.14em] text-paper/45">
                <div>VOL. 01</div>
                <div>4 TRACKS</div>
                <div>33⅓ RPM</div>
              </div>
            </div>
          </div>
          <div className="space-y-1.5 px-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-paper/45">
            <div className="flex items-center gap-1.5">
              网关 <span className="h-1.5 w-1.5 rounded-full bg-sleeve-green" />
              <span className="text-sleeve-green">在线</span>
            </div>
            <div>4 条 · 2 收藏夹</div>
          </div>
        </div>

        <span className="spine-text pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 font-mono text-[8px] uppercase tracking-[0.22em] text-paper/20">
          收藏夹唱片 · KOL–2026 · STEREO
        </span>
      </aside>

      <main className="flex min-h-screen min-w-0 max-w-[1120px] flex-1 flex-col px-8 pb-8 pt-6">
        <CatalogBar page={page} item={page === 'item' ? item : null} />
        <div className="flex-1">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage go={go} />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-ink/20 pt-3 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute/80">
          <span>收藏夹唱片 · FAVORITE PRESSINGS · VOL.01</span>
          <span>℗ 2026 · 4 TRACKS · MADE FOR LISTENING</span>
        </footer>
      </main>
    </div>
  )
}

/* 条目页：一整面唱片架 */
function ItemsPage({ go }) {
  const actions = [
    { k: '全部', n: 4 },
    { k: 'B站', n: 2 },
    { k: '抖音', n: 2 },
  ]
  return (
    <>
      <header className="mb-6 flex items-end justify-between gap-6 border-b border-ink/20 pb-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[9.5px] uppercase tracking-[0.22em] text-ink-mute">
            <span className="h-[3px] w-6 shrink-0" style={{ background: '#2e5fa3' }} />
            KOL–100 · 唱片架 / SHELF
          </div>
          <h1 className="text-[26px] font-bold leading-[1.25] tracking-[-0.015em] text-ink">条目</h1>
          <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">
            共 4 条 · 按入库顺序编号 KOL–001 → 004 · 悬停让黑胶滑出封套
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 pb-1">
          {actions.map(({ k, n }, i) => (
            <button
              key={k}
              className={`inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1 text-[12px] transition-all duration-200 active:translate-y-px
                ${i === 0
                  ? 'border-ink bg-ink text-paper hover:bg-ink-soft'
                  : 'border-ink/30 text-ink-soft hover:border-ink/70 hover:bg-paper-cream hover:text-ink'}`}
            >
              {k}
              <span className={`font-mono text-[9px] ${i === 0 ? 'text-paper/55' : 'text-ink-mute/70'}`}>{`0${n}`}</span>
            </button>
          ))}
        </div>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((i) => <ItemCard key={i.id} item={i} onClick={() => go('item', i.id)} />)}
        <ShelfEnd />
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-ink/15 pt-2 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute/80">
        <span>4 TITLES · 2 PRESSING PLANTS</span>
        <span>SHELF A · 33⅓ RPM</span>
      </div>
    </>
  )
}
