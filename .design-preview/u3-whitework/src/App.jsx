import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ArrowRight, BookmarkPlus,
} from 'lucide-react'
import { ITEMS, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import { Hem, Draw, Knot, Satin, Bar, Mark, Motif, Btn, pad } from './components/linen.jsx'
import { Index, ItemsPage, ItemPage } from './pages/browse.jsx'
import { SearchPage, AskPage, OverviewPage, TasksPage } from './pages/work.jsx'

const NAV = [
  { key: 'index', label: '总览', En: 'INDEX', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', En: 'ITEMS', Icon: List, no: '02' },
  { key: 'search', label: '检索', En: 'SEARCH', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', En: 'ASK', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', En: 'OVERVIEW', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', En: 'TASKS', Icon: RefreshCw, no: '06' },
]

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const [gq, setGq] = useState('')

  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo({ top: 0 })
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const isActive = (key) => page === key || (key === 'items' && page === 'item')
  const donePct = Math.round(
    (TASKS.reduce((a, t) => a + t.p, 0) / (TASKS.length * 100)) * 100,
  )

  return (
    <div className="ww-weave min-h-screen font-sans text-ink-2">
      {/* ============ 216px 固定左侧栏 ============ */}
      <aside className="ww-weave fixed inset-y-0 left-0 z-30 flex w-[216px] flex-col">
        <span aria-hidden className="ww-satin-v absolute inset-y-0 right-0 w-[6px]" />

        {/* 品牌 */}
        <div className="shrink-0 px-4 pb-4 pt-5">
          <div className="ww-card flex items-center gap-3 px-3 py-3">
            <Mark className="h-[30px] w-[30px] shrink-0" />
            <span className="min-w-0">
              <span className="ww-raise-sm block truncate text-[12.5px] font-semibold leading-tight text-ink">
                收藏夹知识库
              </span>
              <span className="mt-1 block text-[9px] leading-[1.5] tracking-[0.18em] text-ink-3">
                WHITEWORK · 06
              </span>
            </span>
          </div>
          <Hem className="mt-3.5" />
        </div>

        {/* 导航 */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4">
          <nav className="space-y-1.5">
            {NAV.map(({ key, label, En, Icon, no }) => {
              const on = isActive(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => go(key)}
                  className={cn(
                    'ww-nav group relative flex w-full items-center gap-2.5 px-2.5 py-2.5 text-left',
                    on && 'ww-nav-on',
                  )}
                >
                  {on ? (
                    <span
                      aria-hidden
                      className="ww-satin-sage absolute left-0 top-1/2 h-[24px] w-[4px] -translate-y-1/2 rounded-full"
                    />
                  ) : null}
                  <span
                    className={cn(
                      'w-[16px] shrink-0 text-[9.5px] leading-[1.5] tracking-[0.06em]',
                      on ? 'text-sage-deep' : 'text-ink-3',
                    )}
                  >
                    {no}
                  </span>
                  <Icon
                    size={15}
                    strokeWidth={2.2}
                    className={cn('shrink-0', on ? 'text-sage-deep' : 'text-ink-3')}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'ww-raise-sm block truncate text-[12.5px] font-semibold leading-tight',
                        on ? 'text-sage-deep' : 'text-ink',
                      )}
                    >
                      {label}
                    </span>
                    <span
                      className={cn(
                        'mt-1 block text-[8.5px] leading-[1.5] tracking-[0.16em]',
                        on ? 'text-sage-deep' : 'text-ink-3',
                      )}
                    >
                      {En}
                    </span>
                  </span>
                  <ArrowRight
                    size={12}
                    className={cn(
                      'shrink-0 -translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100',
                      on ? 'text-sage-deep' : 'text-ink-2',
                    )}
                  />
                </button>
              )
            })}
          </nav>

          {/* 绣样 */}
          <div className="my-auto py-5">
            <div className="ww-card px-3 pb-3 pt-3">
              <Motif />
              <p className="mt-2 text-center text-[9.5px] leading-[1.6] tracking-[0.12em] text-ink-3">
                一针一线，把收藏缝起来
              </p>
              <Hem sm className="mt-2.5" />
            </div>
          </div>
        </div>

        {/* 状态 */}
        <div className="shrink-0 px-4 pb-5">
          <Draw className="mb-3.5" />
          <div className="ww-card px-3 py-3">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] leading-[1.6] tracking-[0.06em] text-ink-2">
                4 条 · 2 收藏夹
              </span>
              <span className="flex items-center gap-1.5 text-[9.5px] leading-[1.6] tracking-[0.08em] text-ink-3">
                <Knot />
                在线
              </span>
            </div>
            <div className="mt-2.5">
              <Bar v={donePct} className="h-[9px]" />
            </div>
            <div className="mt-2 flex items-center justify-between text-[9px] leading-[1.6] tracking-[0.12em] text-ink-3">
              <span>QUEUE</span>
              <span>{donePct}%</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ============ 主区 ============ */}
      <main className="ml-[216px]">
        <div className="mx-auto max-w-[1120px] px-8 pb-20 pt-6">
          {/* 顶部检索条 */}
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] max-w-[440px] flex-1">
              <Search
                size={15}
                strokeWidth={2.2}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3"
              />
              <input
                value={gq}
                onChange={(e) => setGq(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') go('search')
                }}
                placeholder="搜索收藏、视频或知识…"
                className="ww-input w-full py-2.5 pl-10 pr-3.5 text-[12.5px] leading-[1.7] text-ink"
              />
            </div>
            <Satin className="hidden min-w-[16px] flex-1 sm:block" />
            <Btn onClick={() => go('items')}>
              <BookmarkPlus size={13} />
              新建收藏
            </Btn>
          </div>

          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}

          <footer className="mt-12">
            <Hem sm className="mb-3.5" />
            <div className="flex flex-wrap items-center gap-3">
              <Knot />
              <span className="text-[10.5px] leading-[1.7] tracking-[0.12em] text-ink-3">
                U3 · 白绣亚麻 WHITEWORK EMBROIDERY
              </span>
              <Satin className="min-w-[16px] flex-1" />
              <span className="text-[10.5px] leading-[1.7] tracking-[0.12em] text-ink-3">
                {pad(ITEMS.length)} 条收藏 · {pad(NAV.length)} 个视图
              </span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}
