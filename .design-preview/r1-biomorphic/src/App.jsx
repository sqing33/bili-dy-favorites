import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw, Leaf,
} from 'lucide-react'
import { ITEMS } from './data.js'
import { cn } from './lib/utils.js'
import { Pebble, Btn, Toes, Bar } from './components/pebble.jsx'
import IndexPage from './pages/Index.jsx'
import ItemsPage from './pages/Items.jsx'
import ItemPage from './pages/Item.jsx'
import SearchPage from './pages/Search.jsx'
import AskPage from './pages/Ask.jsx'
import OverviewPage from './pages/Overview.jsx'
import TasksPage from './pages/Tasks.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

function Logo() {
  return (
    <span aria-hidden="true" className="relative block h-8 w-10 shrink-0">
      <span
        className="absolute left-0 top-[2px] block h-7 w-7"
        style={{ background: 'linear-gradient(158deg, #B9CEA6 0%, #7E9A6F 100%)', borderRadius: '52% 48% 44% 56% / 48% 52% 48% 52%' }}
      />
      <span
        className="absolute left-[9px] top-[5px] block h-7 w-7"
        style={{ background: 'linear-gradient(158deg, #DDA987 0%, #B4744F 100%)', borderRadius: '46% 54% 52% 48% / 54% 46% 52% 48%', mixBlendMode: 'multiply' }}
      />
    </span>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="relative min-h-screen">
      {/* 环境有机色块 */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <span
          className="floaty absolute block"
          style={{ left: '-180px', bottom: '-200px', height: '560px', width: '520px', borderRadius: '46% 54% 48% 52% / 52% 46% 54% 48%', background: 'radial-gradient(circle at 40% 40%, rgba(201,127,93,.20), rgba(201,127,93,0) 68%)' }}
        />
        <span
          className="absolute block"
          style={{ right: '-160px', top: '-120px', height: '480px', width: '460px', borderRadius: '54% 46% 52% 48% / 46% 54% 48% 52%', background: 'radial-gradient(circle at 50% 50%, rgba(169,190,150,.26), rgba(169,190,150,0) 70%)' }}
        />
      </div>

      {/* 侧栏 */}
      <aside className="fixed left-0 top-0 z-30 flex h-screen w-[216px] flex-col overflow-hidden border-r border-forest/10 px-3.5 pb-4 pt-5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 bottom-[-70px] block h-[260px] w-[240px] opacity-70"
          style={{ borderRadius: '48% 52% 46% 54% / 52% 48% 54% 46%', background: 'radial-gradient(circle at 45% 42%, rgba(214,194,155,.55), rgba(214,194,155,0) 70%)' }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-24 block h-[150px] w-[140px] opacity-50"
          style={{ borderRadius: '52% 48% 54% 46% / 46% 52% 48% 54%', background: 'radial-gradient(circle at 50% 50%, rgba(169,190,150,.5), rgba(169,190,150,0) 72%)' }}
        />

        <div className="relative mb-6 flex items-center gap-2.5 px-1.5">
          <Logo />
          <span className="min-w-0">
            <span className="block text-[13px] font-bold leading-tight text-ink">收藏夹知识库</span>
            <span className="mt-0.5 block text-[9px] font-semibold tracking-[0.2em] text-ink-mute">BIOME · 01</span>
          </span>
        </div>

        <nav className="relative space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} type="button" onClick={() => go(key)} className={cn('navp', active(key) && 'navp-on')}>
              <Icon size={14} strokeWidth={active(key) ? 2.4 : 1.9} />
              <span className="flex-1">{label}</span>
              <span className={cn('text-[9px] tracking-[0.14em]', active(key) ? 'text-cream/55' : 'text-ink-mute/70')}>
                {key === 'index' ? '01' : key === 'items' ? '02' : key === 'search' ? '03' : key === 'ask' ? '04' : key === 'overview' ? '05' : '06'}
              </span>
            </button>
          ))}
        </nav>

        <div className="relative mt-auto space-y-3 pt-5">
          <Pebble tone="moss" shape={5} bodyClass="px-3.5 py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-forest-deep">
              <span>4 条 · 2 收藏夹</span>
              <Toes />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] text-forest-mid">
              <span>队列</span>
              <span className="tabular-nums">62%</span>
            </div>
            <Bar v={62} tone="ok" className="mt-1.5" />
            <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-forest-mid">
              <span className="dot pulse-dot h-[6px] w-[6px] bg-forest" />
              网关在线
            </div>
          </Pebble>

          <div className="flex items-center gap-1.5 px-1.5 text-[9px] font-semibold tracking-[0.16em] text-ink-mute">
            <Leaf size={9} />
            最近同步 2 小时前
          </div>
        </div>
      </aside>

      {/* 主区 */}
      <div className="relative z-10 pl-[216px]">
        <main className="mx-auto w-full max-w-[1120px] px-8 pb-20 pt-8">
          <div key={page} className="fadeup">
            {page === 'index' && <IndexPage go={go} />}
            {page === 'items' && <ItemsPage go={go} />}
            {page === 'item' && <ItemPage item={item} back={() => setPage('items')} go={go} />}
            {page === 'search' && <SearchPage go={go} />}
            {page === 'ask' && <AskPage />}
            {page === 'overview' && <OverviewPage go={go} />}
            {page === 'tasks' && <TasksPage />}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3 text-[10px] text-ink-mute">
            <span className="h-px flex-1 bg-gradient-to-r from-forest/18 to-transparent" />
            <span>收藏夹知识库 · 4 条收藏 · 2 收藏夹 · 网关在线</span>
            <span className="text-forest/35">BIOME 01</span>
          </div>
        </main>
      </div>
    </div>
  )
}
