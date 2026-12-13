import React, { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ITEMS } from './data.js'
import { IsoGlyph } from './components/iso.jsx'
import { Barcode, Qty } from './components/flat.jsx'
import { cn } from './lib/utils.js'
import IndexPage from './components/IndexPage.jsx'
import ItemsPage from './components/ItemsPage.jsx'
import ItemPage from './components/ItemPage.jsx'
import SearchPage from './components/SearchPage.jsx'
import AskPage from './components/AskPage.jsx'
import OverviewPage from './components/OverviewPage.jsx'
import TasksPage from './components/TasksPage.jsx'

const NAV = [
  { key: 'index', label: '总览', num: '01' },
  { key: 'items', label: '条目', num: '02' },
  { key: 'search', label: '检索', num: '03' },
  { key: 'ask', label: '问答', num: '04' },
  { key: 'overview', label: '归纳', num: '05' },
  { key: 'tasks', label: '任务', num: '06' },
]

const SHEET = { index: '01', items: '02', item: '03', search: '04', ask: '05', overview: '06', tasks: '07' }

const PACK = [['条目', 4], ['分组', 3], ['页面', 7]]

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (next, id) => {
    setPage(next)
    if (id) setItemId(id)
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const sheet = SHEET[page] || '01'

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r-2 border-ink bg-white px-3.5 py-5">
        <div className="mb-7 flex items-start gap-2.5 px-1">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-ink">
            <IsoGlyph />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold leading-[1.3] tracking-tight text-ink">收藏夹知识库</div>
            <div className="mt-1 font-mono text-[8px] uppercase leading-[1.4] tracking-[0.16em] text-ink-mute">Flat-pack edition</div>
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between px-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
          <span>目录 / contents</span>
          <span>01–06</span>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, num }) => {
            const active = page === key || (page === 'item' && key === 'items')
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                aria-label={label}
                className={cn(
                  'flex w-full items-center gap-2.5 border-2 px-2 py-[5px] text-left text-[13px] transition-all active:translate-y-[1px]',
                  active
                    ? 'border-brand bg-brand font-medium text-white'
                    : 'border-transparent text-ink-soft hover:border-ink hover:bg-brand-soft hover:text-brand',
                )}
              >
                <span className={cn(
                  'flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border-2 font-mono text-[9px] font-bold leading-none',
                  active ? 'border-white bg-white text-brand' : 'border-ink bg-ink text-white',
                )}>{num}</span>
                <span>{label}</span>
                {active && <ArrowRight size={12} className="ml-auto" />}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto">
          <div className="mb-2 flex items-center justify-between border-t-2 border-ink pt-2 px-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
            <span>包装清单 / parts</span>
            <span>{ITEMS.length}</span>
          </div>
          <div className="px-1">
            {PACK.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-[3px] text-[11px] text-ink-soft">
                <span className="flex items-center gap-1.5">
                  <span className="h-[3px] w-[3px] bg-ink" />{k}
                </span>
                <Qty n={v} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t-2 border-ink px-1 pt-2">
            <Barcode />
            <span className="font-mono text-[9px] tracking-[0.06em] text-ink-soft">W10·8161</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 px-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
            <span className="h-[7px] w-[7px] border-2 border-brand bg-brand" />
            网关在线
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1120px] px-8 pb-16 pt-8">
          {page === 'index' && <IndexPage go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} go={go} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage go={go} />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}

          <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
            <span>W10 · 家具说明书 / FLAT-PACK MANUAL</span>
            <span className="hidden sm:inline">四段收藏 · 一页读完</span>
            <span className="flex items-center gap-2">
              <Barcode />
              <span>SHEET {sheet}</span>
            </span>
          </footer>
        </div>
      </main>
    </div>
  )
}
