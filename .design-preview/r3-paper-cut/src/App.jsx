import React, { useMemo, useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  Play, ArrowRight, ArrowLeft, ChevronRight, ExternalLink, AlertTriangle,
  Quote, Sparkles, Link2, Clock, Hash, Check, RotateCw, Send, BarChart3,
  FolderOpen, FileText,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Paper, Btn, PlatPill, Tag, Sec, PageHead, Sprig, PaperScene, Thumb, PLAT } from './components/paper.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* ---------------- 侧栏 ---------------- */

function Sidebar({ page, go }) {
  return (
    <aside className="sea-sheet fixed left-0 top-0 z-30 flex h-screen w-[216px] flex-col px-3.5 py-6">
      <svg
        viewBox="0 0 30 260"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -right-[25px] top-0 h-full w-[26px]"
      >
        <defs>
          <linearGradient id="seawave" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#33465a" />
            <stop offset="0.55" stopColor="#2b3a4a" />
            <stop offset="1" stopColor="#263444" />
          </linearGradient>
        </defs>
        <path d="M0 0 H13 C29 32 1 64 13 96 C29 128 1 160 13 192 C29 224 1 256 13 260 L0 260 Z" fill="url(#seawave)" />
      </svg>

      <Sprig className="pointer-events-none absolute -bottom-3 -left-4 z-0 w-[132px] rotate-[-6deg] opacity-40" tone="#9db08a" deep="#7c926a" />

      <button
        onClick={() => go('index')}
        className="group mb-7 flex items-center gap-2.5 px-1.5 text-left"
      >
        <span className="relative flex h-9 w-9 rotate-[-5deg] items-center justify-center rounded-[11px] bg-cream-light shadow-[0_4px_0_rgba(0,0,0,.28)] transition-transform duration-300 group-hover:rotate-0">
          <Play size={13} className="ml-0.5 text-coral" fill="currentColor" />
        </span>
        <span className="text-[13.5px] font-semibold leading-tight tracking-tight text-cream-light">
          收藏夹<br />知识库
        </span>
      </button>

      <nav className="relative z-10 space-y-1.5">
        {NAV.map(({ key, label, Icon }) => {
          const on = page === key || (key === 'items' && page === 'item')
          return (
            <button
              key={key}
              onClick={() => go(key)}
              aria-current={on ? 'page' : undefined}
              className={cn(
                'group/nav flex w-full items-center gap-2.5 rounded-full px-3 py-[8px] text-[13px] transition-all duration-200',
                on
                  ? 'bg-coral font-medium text-cream-light shadow-[0_3px_0_#c4604e] active:translate-y-[2px] active:shadow-[0_1px_0_#c4604e]'
                  : 'text-[#c6d2db] hover:translate-x-[2px] hover:bg-white/10 hover:text-cream-light active:translate-x-[3px]',
              )}
            >
              <Icon size={15} className={on ? 'text-cream-light' : 'text-[#8fa3b3] group-hover/nav:text-cream-light'} />
              {label}
              {on && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cream-light/80" />}
            </button>
          )
        })}
      </nav>

      <div className="relative z-10 mt-auto px-1">
        <div className="mb-3 flex items-center gap-1.5 text-[11px] text-[#93a7b6]">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          网关在线
        </div>
        <div className="rounded-[12px] border border-white/10 bg-white/5 px-2.5 py-2 text-[11px] leading-[1.85] text-[#a9bcc9]">
          4 条 · 2 收藏夹
          <br />
          最近同步 2 小时前
        </div>
        <div className="mt-4 flex gap-1.5 px-0.5" aria-hidden="true">
          <span className="h-1 w-1 rounded-full bg-[#8fa3b3]/60" />
          <span className="h-1 w-1 rounded-full bg-[#8fa3b3]/40" />
          <span className="h-1 w-1 rounded-full bg-[#8fa3b3]/25" />
        </div>
      </div>
    </aside>
  )
}

/* ---------------- 共用卡片 ---------------- */

function ItemCard({ i, onClick, tone = 'mist' }) {
  return (
    <Paper tone={tone} className="h-full">
      <button onClick={onClick} className="flex h-full w-full flex-col p-4 text-left">
        <div className="flex items-center gap-2">
          <PlatPill k={i.platform} />
          <span className="font-mono text-[11px] text-ink-mute">{i.duration}</span>
          <ArrowRight size={13} className="ml-auto text-ink-mute/70 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-ink" />
        </div>
        <div className="mt-3 text-[14px] font-semibold leading-[1.55] text-ink">{i.title}</div>
        <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-ink-mute">
          {i.author}<span className="text-ink-mute/50">·</span>{i.added}
        </div>
      </button>
    </Paper>
  )
}

function FeatureCard({ onClick, icon: Icon, title, text, action, tone = 'sand', iconClass = 'text-mist-deep' }) {
  return (
    <Paper tone={tone} hem="sm" className="flex-1">
      <button onClick={onClick} className="flex h-full w-full items-center gap-3 p-4 text-left">
        <span className="flex h-10 w-10 shrink-0 rotate-[-4deg] items-center justify-center rounded-[13px] border border-ink/10 bg-cream shadow-tile transition-transform duration-300 group-hover:rotate-0">
          <Icon size={17} className={iconClass} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-semibold text-ink">{title}</span>
            <ArrowRight size={13} className="shrink-0 text-ink-mute transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-ink" />
          </span>
          <span className="mt-1 block text-[12px] leading-[1.8] text-ink-soft">{text}</span>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-ink-mute">{action}</span>
        </span>
      </button>
    </Paper>
  )
}

/* ---------------- 总览 ---------------- */

function IndexPage({ go }) {
  const first = ITEMS[0]
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 主视觉 */}
      <Paper tone="mist" hem="lg" className="lg:col-span-8">
        <div className="flex h-full flex-col justify-between gap-5 p-6 sm:flex-row sm:p-7">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mute">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-coral" />
              PAPER CUT · 收藏夹知识库
            </div>
            <h1 className="font-serif text-[32px] leading-[1.28] text-ink sm:text-[38px]">
              四段收藏，
              <br />
              一页读完
            </h1>
            <p className="mt-3 max-w-[360px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Btn tone="primary" onClick={() => go('ask')}>
                <Sparkles size={13} />
                直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>
                看归纳 <ArrowRight size={12} />
              </Btn>
              <span className="text-[11px] text-ink-mute">最近同步 2 小时前</span>
            </div>
          </div>
          <div className="relative hidden w-[272px] shrink-0 self-end sm:block">
            <PaperScene className="h-auto w-full" />
            <Sprig className="pointer-events-none absolute -bottom-1 -right-2 w-[68px] rotate-[16deg] opacity-90" />
          </div>
        </div>
      </Paper>

      {/* 右窄列 */}
      <div className="flex flex-col gap-5 lg:col-span-4">
        <FeatureCard
          onClick={() => go('search')}
          icon={Link2}
          title="快速收藏"
          text="粘贴视频链接，一键保存到你的知识库。"
          action="去检索库内片段"
          tone="sand"
        />
        <FeatureCard
          onClick={() => go('ask')}
          icon={MessageSquare}
          title="AI 问答"
          text="基于你收藏的视频内容，快速获取答案与总结。"
          action="开始一段问答"
          tone="sage"
          iconClass="text-sage-deep"
        />
      </div>

      {/* 数字条 */}
      <Paper tone="sage" className="lg:col-span-12">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-7">
          <div className="flex shrink-0 items-center gap-3 sm:w-[236px]">
            <span className="flex h-10 w-10 rotate-[-4deg] items-center justify-center rounded-[13px] border border-ink/10 bg-cream shadow-tile">
              <BarChart3 size={16} className="text-sage-deep" />
            </span>
            <div>
              <div className="font-serif text-[15px] text-ink">收藏概览</div>
              <div className="text-[11px] leading-[1.6] text-ink-mute">你的视频收藏与知识沉淀情况</div>
            </div>
          </div>
          <div className="grid flex-1 grid-cols-3 divide-x divide-ink/10">
            {[
              { n: '04', l: '已收藏视频', Icon: Play },
              { n: '04', l: '已整理分组', Icon: Layers },
              { n: '00', l: '待处理视频', Icon: Clock },
            ].map(({ n, l, Icon }, idx) => (
              <div key={l} className={cn('flex items-center gap-2.5', idx === 0 ? 'pr-3' : 'px-3')}>
                <span className="font-serif text-[30px] leading-none text-coral tabular-nums">{n}</span>
                <span className="flex items-center gap-1.5 text-[11.5px] leading-[1.5] text-ink-soft">
                  <Icon size={12} className="shrink-0 text-ink-mute" />
                  {l}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Paper>

      {/* 底部三列 */}
      <Paper tone="mist" className="h-full lg:col-span-5">
        <div className="flex h-full flex-col p-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-[8px] bg-cream shadow-tile-sm">
                <Play size={11} className="ml-0.5 text-mist-deep" fill="currentColor" />
              </span>
              已收藏的视频
            </span>
            <button onClick={() => go('items')} className="inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] text-ink-mute transition-colors hover:bg-cream/80 hover:text-ink">
              全部 {ITEMS.length} 条 <ChevronRight size={12} />
            </button>
          </div>
          <div className="mt-2 flex-1">
            {ITEMS.map((i, n) => (
              <button
                key={i.id}
                onClick={() => go('item', i.id)}
                className="group/row flex w-full items-center gap-2.5 rounded-[10px] px-1.5 py-[8px] text-left transition-colors hover:bg-cream/80"
              >
                <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute/80">{String(n + 1).padStart(2, '0')}</span>
                <PlatPill k={i.platform} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{i.title}</span>
                <span className="shrink-0 font-mono text-[11px] text-ink-mute">{i.duration}</span>
                <ChevronRight size={12} className="shrink-0 text-ink-mute/50 transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-ink" />
              </button>
            ))}
          </div>
          <div className="mt-2 border-t border-dashed border-ink/15 pt-2.5">
            <button onClick={() => go('items')} className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[11.5px] text-ink-soft transition-colors hover:text-ink">
              查看全部条目 <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </Paper>

      <Paper tone="sand" className="h-full lg:col-span-4">
        <div className="flex h-full flex-col p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-[8px] bg-cream shadow-tile-sm">
                <Layers size={11} className="text-sage-deep" />
              </span>
              分组总结
            </span>
            <span className="font-mono text-[11px] text-ink-mute">{GROUPS.length} 组</span>
          </div>
          <div className="flex-1">
            {GROUPS.map(g => (
              <button
                key={g.name}
                onClick={() => go('overview')}
                className="group/row flex w-full items-center gap-2.5 rounded-[10px] px-1.5 py-[9px] text-left transition-colors hover:bg-cream/80"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-ink/10 bg-mist-soft">
                  <FolderOpen size={13} className="text-mist-deep" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] text-ink">{g.name}</span>
                  <span className="block truncate text-[11px] text-ink-mute">{g.ids.length} 条 · {g.one_line}</span>
                </span>
                <ChevronRight size={12} className="shrink-0 text-ink-mute/50 transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-ink" />
              </button>
            ))}
          </div>
          <div className="mt-2 border-t border-dashed border-ink/15 pt-2.5">
            <button onClick={() => go('overview')} className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 text-[11.5px] text-ink-soft transition-colors hover:text-ink">
              看完整归纳 <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </Paper>

      <Paper tone="sage" className="h-full lg:col-span-3">
        <div className="flex h-full flex-col p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-[8px] bg-cream shadow-tile-sm">
                <MessageSquare size={11} className="text-sage-deep" />
              </span>
              知识问答
            </span>
            <button onClick={() => go('ask')} className="rounded-full px-1.5 py-1 text-[11px] text-ink-mute transition-colors hover:bg-cream/80 hover:text-ink">
              换一批
            </button>
          </div>
          <div className="rounded-[12px] rounded-br-[4px] border border-ink/10 bg-mist-soft/80 px-3 py-2 text-[11.5px] leading-[1.7] text-ink shadow-tile-sm">
            AI 做游戏时，碰撞检测一般怎么写比较省事？
          </div>
          <div className="mt-2 flex-1 rounded-[12px] rounded-tl-[4px] border border-ink/10 bg-cream/80 px-3 py-2 text-[11.5px] leading-[1.8] text-ink-soft">
            用圆形距离判定，而不是矩形精确碰撞；对塔防、弹幕这类玩法，代码量比 AABB 少一半。
          </div>
          <button onClick={() => go('ask')} className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full border border-ink/15 bg-cream-light/80 px-2.5 py-1 text-[11.5px] text-ink-soft shadow-btn-plain transition-all hover:-translate-y-[1px] hover:text-ink active:translate-y-[1px] active:shadow-none">
            继续提问 <ArrowRight size={11} />
          </button>
        </div>
      </Paper>
    </div>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? ITEMS : ITEMS.filter(i => i.platform === filter)
  const f = list[0]
  const rest = list.slice(1)
  const filters = [
    { k: 'all', label: '全部', n: ITEMS.length },
    { k: 'bili', label: 'B站', n: ITEMS.filter(i => i.platform === 'bili').length },
    { k: 'dy', label: '抖音', n: ITEMS.filter(i => i.platform === 'dy').length },
  ]
  return (
    <>
      <PageHead
        eyebrow="ITEMS · 结构化卡片"
        title="条目"
        sub="共 4 条 · 2 个平台 · 全部已生成要点与步骤"
        acts={filters.map(x => (
          <button
            key={x.k}
            onClick={() => setFilter(x.k)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-[5px] text-[12px] transition-all duration-200',
              filter === x.k
                ? 'border-ink bg-ink text-cream-light shadow-[0_2px_0_rgba(43,58,74,.35)] active:translate-y-[1px]'
                : 'border-ink/15 bg-cream-light/70 text-ink-soft shadow-btn-plain hover:-translate-y-[1px] hover:border-ink/25 hover:text-ink',
            )}
          >
            {x.label}
            <span className="font-mono text-[11px] opacity-70">{String(x.n).padStart(2, '0')}</span>
          </button>
        ))}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {f && (
          <Paper tone="mist" className="sm:col-span-2" hem="md">
            <button onClick={() => go('item', f.id)} className="flex h-full w-full flex-col gap-4 p-5 text-left sm:flex-row">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <PlatPill k={f.platform} />
                  <span className="font-mono text-[11px] text-ink-mute">{f.duration}</span>
                  <span className="ml-auto rounded-full border border-ink/15 bg-cream/70 px-2 py-[1px] text-[11px] text-ink-mute">最新入库</span>
                </div>
                <h3 className="mt-3 font-serif text-[20px] leading-[1.5] text-ink">{f.title}</h3>
                <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{f.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{f.tags.map(t => <Tag key={t}>{t}</Tag>)}</div>
                <div className="mt-4 flex items-center gap-2 text-[11px] text-ink-mute">
                  {f.points.length} 个要点<span className="text-ink-mute/50">·</span>{f.steps.length} 步流程
                  <ArrowRight size={12} className="ml-auto" />
                </div>
              </div>
              <Thumb label={f.duration} className="h-[128px] w-full shrink-0 sm:h-auto sm:w-[204px]" />
            </button>
          </Paper>
        )}

        {rest.map((i, n) => <ItemCard key={i.id} i={i} tone={['sage', 'sand', 'mist'][n % 3]} onClick={() => go('item', i.id)} />)}

        <Paper tone="sand" className="h-full">
          <div className="flex h-full flex-col p-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-mute">收藏夹概览</span>
            <div className="mt-2 flex items-end gap-2">
              <span className="font-serif text-[30px] leading-none text-coral tabular-nums">04</span>
              <span className="pb-1 text-[11.5px] text-ink-mute">条已生成卡片</span>
            </div>
            <div className="mt-3 space-y-1.5 text-[11.5px] text-ink-soft">
              <div className="flex items-center justify-between border-b border-dashed border-ink/15 pb-1.5">
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-mist" />B站</span>
                <span className="font-mono">02</span>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-ink/15 pb-1.5">
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-sage" />抖音</span>
                <span className="font-mono">02</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-coral" />重复组</span>
                <span className="font-mono">01</span>
              </div>
            </div>
            <button onClick={() => go('search')} className="mt-auto inline-flex items-center gap-1.5 self-start rounded-full border border-ink/15 bg-cream-light/80 px-2.5 py-1 text-[11.5px] text-ink-soft shadow-btn-plain transition-all hover:-translate-y-[1px] hover:text-ink active:translate-y-[1px] active:shadow-none">
              去检索 <ArrowRight size={11} />
            </button>
          </div>
        </Paper>
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemPage({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <PageHead
        eyebrow={'ITEM · ' + p.label + ' · ' + item.duration}
        title={item.title}
        sub={item.summary}
        acts={<Btn size="sm" onClick={back}><ArrowLeft size={12} />返回条目</Btn>}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Paper tone="mist">
            <div className="p-5">
              <Sec right={item.points.length + ' 条'}>核心要点</Sec>
              <ol>
                {item.points.map((pt, n) => (
                  <li key={n} className={cn('flex gap-3 py-2.5', n ? 'border-t border-dashed border-ink/15' : '')}>
                    <span className="mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] border border-ink/10 bg-cream font-serif text-[12px] font-semibold text-ink shadow-tile-sm">
                      {n + 1}
                    </span>
                    <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Paper>

          <Paper tone="sage">
            <div className="p-5">
              <Sec right={item.steps.length + ' 步'}>可执行步骤</Sec>
              <ol className="relative mt-1">
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3 pb-3 last:pb-0">
                    {n < item.steps.length - 1 && (
                      <span className="absolute left-[10px] top-[24px] h-[calc(100%-16px)] border-l border-dashed border-ink/20" aria-hidden="true" />
                    )}
                    <span className="relative mt-[2px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full border border-ink/15 bg-cream-light font-mono text-[11px] text-ink-soft shadow-tile-sm">
                      {String(n + 1).padStart(2, '0')}
                    </span>
                    <span className="pt-[1px] text-[13px] leading-[1.75] text-ink-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Paper>

          <Paper tone="sand">
            <div className="p-5">
              <Sec>容易踩的坑</Sec>
              <ul className="space-y-2">
                {item.pitfalls.map((pt, n) => (
                  <li key={n} className="flex gap-2.5 rounded-[12px] border border-ink/10 bg-cream-deep/50 px-3 py-2.5">
                    <AlertTriangle size={13} className="mt-[3px] shrink-0 text-ink-mute" />
                    <span className="text-[12.5px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Paper>

          <Paper tone="mist">
            <div className="p-5">
              <Sec>原文金句</Sec>
              {item.quotes.length ? (
                item.quotes.map(q => (
                  <figure key={q.text} className="relative rounded-[16px] border border-sage/30 bg-sage-soft/60 px-4 py-3.5">
                    <Quote size={20} className="absolute right-3 top-2 text-sage/70" />
                    <blockquote className="relative font-serif text-[14.5px] italic leading-[1.9] text-ink-soft">
                      「{q.text}」
                    </blockquote>
                    <figcaption className="mt-1.5 font-mono text-[11px] text-ink-mute">— {q.t}</figcaption>
                  </figure>
                ))
              ) : (
                <p className="text-[12.5px] text-ink-mute">这条没有提取到金句</p>
              )}
            </div>
          </Paper>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-4 lg:self-start">
          <Paper tone="mist" hem="sm">
            <div className="p-3">
              <Thumb label={item.duration} className="aspect-video w-full" />
            </div>
          </Paper>

          <Paper tone="sand">
            <div className="p-4">
              <Sec>条目信息</Sec>
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 ? 'border-b border-dashed border-ink/15' : '')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Paper>

          <Paper tone="sage">
            <div className="p-4">
              <Sec>标签</Sec>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-mute">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" />
                已生成卡片 · 可检索
              </div>
            </div>
          </Paper>

          <Btn tone="primary" className="w-full">
            在原站打开 <ExternalLink size={12} />
          </Btn>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function Hi({ text, q }) {
  if (!q) return text
  const i = text.indexOf(q)
  if (i < 0) return text
  return (
    <span>
      {text.slice(0, i)}
      <mark className="rounded-[4px] bg-mist-soft px-[2px] py-[1px] text-ink">{q}</mark>
      {text.slice(i + q.length)}
    </span>
  )
}

function SearchPage() {
  const [q, setQ] = useState('')
  const hits = useMemo(() => ITEMS.filter(i => {
    if (!q) return true
    const k = q.toLowerCase()
    return i.title.includes(q) || i.summary.includes(q) || i.tags.some(t => t.toLowerCase().includes(k)) || i.points.some(p => p.includes(q))
  }), [q])

  const tagCounts = useMemo(() => {
    const m = new Map()
    ITEMS.forEach(i => i.tags.forEach(t => m.set(t, (m.get(t) || 0) + 1)))
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7)
  }, [])

  const snippets = ['显存', '碰撞', '雾', '塔防', 'NPC']

  return (
    <>
      <PageHead eyebrow="SEARCH · 全文检索" title="检索" sub="中文子串匹配，结果为原文片段" />

      <Paper tone="mist" className="mb-5">
        <div className="p-4">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="输入关键词，例如 显存 / 碰撞 / 雾"
                className="w-full rounded-full border border-ink/15 bg-cream-light py-2.5 pl-9 pr-3 text-[13px] text-ink shadow-[inset_0_1px_2px_rgba(43,58,74,.08)] transition-colors placeholder:text-ink-mute/70 focus:border-mist focus:ring-2 focus:ring-mist/25"
              />
            </div>
            <Btn tone="primary">搜索</Btn>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-ink-mute">试试</span>
            {snippets.map(s => (
              <button
                key={s}
                onClick={() => setQ(s)}
                className={cn(
                  'rounded-full border px-2.5 py-[2px] text-[11.5px] transition-all duration-200',
                  q === s
                    ? 'border-ink bg-ink text-cream-light'
                    : 'border-ink/15 bg-cream/60 text-ink-soft hover:border-ink/30 hover:bg-cream hover:text-ink',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </Paper>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Paper tone="sage" className="lg:col-span-8">
          <div className="flex h-full flex-col p-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[12px] text-ink-soft">
                命中 <span className="font-serif text-[16px] text-coral tabular-nums">{hits.length}</span> 条，共 {ITEMS.length} 条
              </span>
              <span className="font-mono text-[11px] text-ink-mute">{q ? '关键词：' + q : '全部'}</span>
            </div>
            {hits.length ? (
              <div>
                {hits.map((i, n) => {
                  const src = i.points.find(p => p.includes(q)) || i.summary
                  return (
                    <button
                      key={i.id}
                      className={cn(
                        'group/row block w-full rounded-[12px] px-3 py-3 text-left transition-colors hover:bg-cream/80',
                        n ? 'border-t border-dashed border-ink/15' : '',
                      )}
                    >
                      <div className="mb-1 flex items-center gap-2">
                        <PlatPill k={i.platform} />
                        <span className="font-mono text-[11px] text-ink-mute">{i.duration}</span>
                        <span className="text-ink-mute/50">·</span>
                        <span className="text-[11px] text-ink-mute">字幕</span>
                        <ArrowRight size={12} className="ml-auto text-ink-mute/60 transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-ink" />
                      </div>
                      <div className="text-[13px] font-medium text-ink">{i.title}</div>
                      <div className="mt-1 text-[12px] leading-[1.8] text-ink-soft">
                        …{<Hi text={src} q={q} />}…
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        {i.tags.slice(0, 3).map(t => <Tag key={t}>{t}</Tag>)}
                        <span className="ml-auto font-mono text-[11px] text-ink-mute">{i.points.length} 要点</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16">
                <Sprig className="w-16 opacity-60" />
                <p className="text-[12.5px] text-ink-mute">没有匹配的内容，换个说法试试</p>
              </div>
            )}
          </div>
        </Paper>

        <div className="space-y-5 lg:col-span-4">
          <Paper tone="sand">
            <div className="p-4">
              <Sec>平台</Sec>
              {[['全部', ITEMS.length, 'all'], ['B站', 2, 'bili'], ['抖音', 2, 'dy']].map(([label, n, k], idx) => (
                <div key={label} className={cn('flex items-center justify-between py-2 text-[12px]', idx < 2 ? 'border-b border-dashed border-ink/15' : '')}>
                  <span className="flex items-center gap-2 text-ink-soft">
                    <span className={cn('h-2 w-2 rounded-[2px]', k === 'bili' ? 'bg-mist' : k === 'dy' ? 'bg-sage' : 'bg-ink-mute')} />
                    {label}
                  </span>
                  <span className="font-mono text-ink-mute">{String(n).padStart(2, '0')}</span>
                </div>
              ))}
            </div>
          </Paper>

          <Paper tone="mist">
            <div className="p-4">
              <Sec>标签</Sec>
              <div className="flex flex-wrap gap-1.5">
                {tagCounts.map(([t, n]) => (
                  <button
                    key={t}
                    onClick={() => setQ(t)}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-cream-light/70 px-2 py-[2px] text-[11px] text-ink-soft transition-all duration-200 hover:-translate-y-[1px] hover:border-ink/30 hover:text-ink active:translate-y-0"
                  >
                    {t}
                    <span className="font-mono text-[11px] text-ink-mute">{n}</span>
                  </button>
                ))}
              </div>
            </div>
          </Paper>

          <Paper tone="sage">
            <div className="flex items-start gap-2.5 p-4">
              <FileText size={14} className="mt-[3px] shrink-0 text-sage-deep" />
              <p className="text-[11.5px] leading-[1.8] text-ink-soft">
                检索范围包含标题、摘要、标签与要点；点击命中条目可查看完整卡片。
              </p>
            </div>
          </Paper>
        </div>
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  const cites = ASK.filter(m => m.role === 'ai').flatMap(m => m.cites)
  return (
    <>
      <PageHead
        eyebrow="ASK · 依据收藏回答"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处"
        acts={<Btn size="sm"><RotateCw size={12} />换一批</Btn>}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {ASK.map((m, n) =>
            m.role === 'user' ? (
              <div key={n} className="flex justify-end">
                <div className="max-w-[86%] rounded-[18px] rounded-br-[6px] border border-ink/10 bg-mist-soft/85 px-4 py-3 text-[13px] leading-[1.8] text-ink shadow-[0_3px_0_rgba(93,127,152,.20)]">
                  {m.text}
                </div>
              </div>
            ) : (
              <Paper key={n} tone={n === 1 ? 'sand' : 'sage'} hem="sm">
                <div className="p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-6 w-6 rotate-[-3deg] items-center justify-center rounded-[8px] bg-ink text-[11px] font-semibold text-cream-light">
                      AI
                    </span>
                    <span className="text-[11px] text-ink-mute">
                      {m.cites.length ? '基于 4 条收藏 · ' + m.cites.length + ' 处引用' : '基于 4 条收藏 · 无匹配'}
                    </span>
                  </div>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-2.5 text-[13px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length ? (
                    <div className="mt-4 space-y-2 border-t border-dashed border-ink/15 pt-3">
                      {m.cites.map(c => (
                        <button
                          key={c.n}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-left transition-colors hover:bg-cream/80"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] bg-coral font-mono text-[11px] font-bold text-cream-light shadow-tile-sm">
                            {c.n}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-[12px] text-ink-soft">{c.title}</span>
                          <span className="shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="shrink-0 text-ink-mute/70" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-dashed border-ink/25 px-3 py-1 text-[11px] text-ink-mute">
                      <span className="h-1.5 w-1.5 rounded-full bg-ink-mute/60" />
                      无出处 · 资料里没有
                    </div>
                  )}
                </div>
              </Paper>
            ),
          )}

          <Paper tone="mist" hem="sm">
            <div className="flex items-center gap-2 p-3">
              <input
                placeholder="继续追问…"
                className="min-w-0 flex-1 rounded-full border border-ink/15 bg-cream-light px-4 py-2.5 text-[13px] text-ink shadow-[inset_0_1px_2px_rgba(43,58,74,.08)] placeholder:text-ink-mute/70 transition-colors focus:border-mist focus:ring-2 focus:ring-mist/25"
              />
              <Btn tone="primary">发送 <Send size={12} /></Btn>
            </div>
          </Paper>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-4 lg:self-start">
          <Paper tone="sand">
            <div className="p-4">
              <Sec>回答规则</Sec>
              <ol className="space-y-2.5">
                {['只引用已入库的 4 条卡片', '每条结论必须带编号出处', '资料没有就直说，不编造'].map((t, n) => (
                  <li key={t} className="flex gap-2.5 text-[12px] leading-[1.75] text-ink-soft">
                    <span className="mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[6px] border border-ink/10 bg-cream font-mono text-[11px] text-ink-mute shadow-tile-sm">
                      {n + 1}
                    </span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>
          </Paper>

          <Paper tone="sage">
            <div className="p-4">
              <Sec right={cites.length + ' 处'}>已引用来源</Sec>
              {cites.map(c => (
                <div key={c.n} className="flex items-center gap-2 border-b border-dashed border-ink/15 py-2 text-[11.5px] last:border-0">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] bg-coral-soft font-mono text-[11px] font-bold text-coral-deep">
                    {c.n}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink-soft">{c.title}</span>
                  <span className="shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                </div>
              ))}
            </div>
          </Paper>

          <Paper tone="mist">
            <div className="flex items-start gap-2.5 p-4">
              <AlertTriangle size={13} className="mt-[3px] shrink-0 text-mist-deep" />
              <p className="text-[11.5px] leading-[1.8] text-ink-soft">
                没有出处的回答会被标记为「资料里没有」，建议先补一条相关收藏。
              </p>
            </div>
          </Paper>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const groupTags = g =>
  [...new Set(g.ids.flatMap(id => (ITEMS.find(x => x.id === id) || {}).tags || []))].slice(0, 3)

const groupQuote = g => {
  const i = ITEMS.find(x => x.id === g.ids[0])
  return i && i.quotes && i.quotes[0]
}

function OverviewPage({ go }) {
  return (
    <>
      <PageHead
        eyebrow="OVERVIEW · 自动分组"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={
          <>
            <Btn size="sm"><RotateCw size={12} />重新生成</Btn>
            <Btn size="sm"><FileText size={12} />导出 Markdown</Btn>
          </>
        }
      />

      <Paper tone="sand" className="mb-5">
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:divide-x sm:divide-ink/10">
          {[
            { n: '03', l: '个主题分组', d: '按内容聚类' },
            { n: '04', l: '条收藏覆盖', d: '无遗漏' },
            { n: '01', l: '组重复度高', d: '建议先去重' },
          ].map(({ n, l, d }, idx) => (
            <div key={l} className={cn('flex items-center gap-3', idx ? 'sm:pl-5' : '')}>
              <span className="font-serif text-[30px] leading-none text-coral tabular-nums">{n}</span>
              <span>
                <span className="block text-[12.5px] text-ink">{l}</span>
                <span className="block text-[11px] text-ink-mute">{d}</span>
              </span>
            </div>
          ))}
        </div>
      </Paper>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {GROUPS.map((g, n) => (
          <Paper
            key={g.name}
            tone={['mist', 'sage', 'sand'][n % 3]}
            className={cn('h-full', n === 0 ? 'lg:col-span-7' : n === 1 ? 'lg:col-span-5' : 'lg:col-span-12')}
          >
            <div className={cn('p-5', n === 2 && 'sm:flex sm:items-start sm:gap-8')}>
              <div className={cn(n === 2 && 'sm:max-w-[380px] sm:shrink-0')}>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 rotate-[-4deg] items-center justify-center rounded-[10px] border border-ink/10 bg-cream font-serif text-[15px] text-ink shadow-tile-sm">
                    {n + 1}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-serif text-[16.5px] leading-[1.45] text-ink">{g.name}</h2>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-mute">
                      <span>{g.ids.length} 条内容</span>
                      <span className="text-ink-mute/50">·</span>
                      <span className="font-mono">GROUP {String(n + 1).padStart(2, '0')}</span>
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[12.5px] leading-[1.85] text-ink-soft">{g.one_line}</p>
                <div className="mt-3 rounded-[12px] border border-ink/10 bg-cream-deep/50 px-3 py-2 text-[12px] leading-[1.8] text-ink-soft">
                  <span className="mr-1.5 font-semibold text-ink">建议</span>
                  {g.why}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {groupTags(g).map(t => <Tag key={t}>{t}</Tag>)}
                </div>
                {n === 2 && groupQuote(g) && (
                  <div className="mt-3 border-l-2 border-sage bg-sage-soft/50 px-3 py-2 font-serif text-[12px] italic leading-[1.85] text-ink-soft">
                    「{groupQuote(g).text}」
                  </div>
                )}
              </div>

              <div className={cn('mt-4', n === 2 ? 'sm:mt-0 sm:min-w-0 sm:flex-1' : '')}>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  if (!i) return null
                  return (
                    <button
                      key={id}
                      onClick={() => go('item', id)}
                      className={cn(
                        'group/row flex w-full items-center gap-2.5 rounded-[10px] px-2 py-2.5 text-left transition-colors hover:bg-cream/80',
                        k ? 'border-t border-dashed border-ink/15' : '',
                      )}
                    >
                      <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute/80">{k + 1}</span>
                      <PlatPill k={i.platform} />
                      <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{i.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-ink-mute">{i.duration}</span>
                      <ChevronRight size={12} className="shrink-0 text-ink-mute/50 transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-ink" />
                    </button>
                  )
                })}
                {n < 2 && groupQuote(g) && (
                  <div className="mt-2.5 border-l-2 border-sage bg-sage-soft/50 px-3 py-2 font-serif text-[12px] italic leading-[1.85] text-ink-soft">
                    「{groupQuote(g).text}」
                    <span className="ml-1.5 font-mono text-[11px] not-italic text-ink-mute">{groupQuote(g).t}</span>
                  </div>
                )}
              </div>
            </div>
          </Paper>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const TASK_STYLE = {
  ok: { dot: 'bg-sage', bar: 'bg-sage', text: 'text-ink-mute' },
  run: { dot: 'bg-mist pulse-soft', bar: 'bg-mist', text: 'text-ink-mute' },
  fail: { dot: 'bg-coral', bar: 'bg-coral', text: 'text-coral-deep' },
}

function TasksPage() {
  const [retried, setRetried] = useState(false)
  return (
    <>
      <PageHead
        eyebrow="TASKS · 采集与转写"
        title="任务"
        sub="队列 1 个运行中，1 个失败"
        acts={
          <>
            <Btn size="sm" onClick={() => setRetried(true)}><RotateCw size={12} />重试失败</Btn>
            <Btn size="sm" tone="primary"><Play size={12} />新建任务</Btn>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Paper tone="sage" className="lg:col-span-8">
          <div className="flex h-full flex-col p-4">
            <div className="mb-1 flex items-center justify-between px-1">
              <span className="text-[12.5px] font-semibold text-ink">队列</span>
              <button className="inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] text-ink-mute transition-colors hover:bg-cream/80 hover:text-ink">
                <RefreshCw size={11} />刷新
              </button>
            </div>
            <div>
              {TASKS.map((t, n) => {
                const s = retried && t.s === 'fail' ? 'run' : t.s
                const st = TASK_STYLE[s] || TASK_STYLE.ok
                const pct = retried && t.s === 'fail' ? 4 : t.p
                const label = retried && t.s === 'fail' ? '重新排队' : t.m
                return (
                  <div key={n} className={cn('flex items-center gap-3 rounded-[10px] px-2 py-3 text-[12.5px] transition-colors hover:bg-cream/70', n ? 'border-t border-dashed border-ink/15' : '')}>
                    <span className={cn('h-[7px] w-[7px] shrink-0 rounded-full', st.dot)} />
                    <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                    <div className="track hidden h-[7px] w-[112px] shrink-0 overflow-hidden rounded-full bg-cream-deep sm:block">
                      <div className={cn('h-full rounded-full transition-all duration-500', st.bar)} style={{ width: pct + '%' }} />
                    </div>
                    <span className={cn('w-[64px] shrink-0 text-right font-mono text-[11px]', st.text)}>{label}</span>
                    {s === 'fail' && (
                      <button onClick={() => setRetried(true)} className="shrink-0 rounded-full border border-ink/15 bg-cream-light/80 px-2 py-[1px] text-[11px] text-ink-soft transition-all hover:-translate-y-[1px] hover:text-ink active:translate-y-0">
                        重试
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
            {retried && (
              <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-sage/40 bg-sage-soft/60 px-3 py-2 text-[11.5px] text-ink-soft">
                <Check size={12} className="text-sage-deep" />
                失败任务已重新加入队列，正在等待可用转写通道。
              </div>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream-light/75 px-2.5 py-[2px] text-[11px] text-ink-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-sage" />asr-local · 空闲
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream-light/75 px-2.5 py-[2px] text-[11px] text-ink-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-mist" />ocr-local · 占用
              </span>
            </div>
            <div className="mt-auto flex items-center gap-2 border-t border-dashed border-ink/15 pt-3 text-[11px] text-ink-mute">
              <Clock size={11} />
              最近一次同步 2 小时前 · 通道 asr-local
            </div>
          </div>
        </Paper>

        <div className="space-y-5 lg:col-span-4">
          <Paper tone="sand">
            <div className="p-4">
              <Sec right="共 4 条">队列状态</Sec>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { n: '04', l: '任务总数' },
                  { n: '02', l: '已完成' },
                  { n: '01', l: '进行中' },
                  { n: '01', l: '失败' },
                ].map(({ n, l }) => (
                  <div key={l} className="rounded-[12px] border border-ink/10 bg-cream/60 px-3 py-2">
                    <div className="font-serif text-[22px] leading-none text-ink tabular-nums">{n}</div>
                    <div className="mt-1 text-[11px] text-ink-mute">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </Paper>

          <Paper tone="mist">
            <div className="flex items-start gap-2.5 p-4">
              <Clock size={13} className="mt-[3px] shrink-0 text-mist-deep" />
              <p className="text-[11.5px] leading-[1.85] text-ink-soft">
                转写与 OCR 在本地流水线执行，失败任务会在 30 分钟后自动重试一次。
              </p>
            </div>
          </Paper>
        </div>

        <Paper tone="sand" className="lg:col-span-12">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="flex items-center gap-2 text-[12px] font-semibold text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-[8px] bg-cream shadow-tile-sm">
                <Hash size={11} className="text-mist-deep" />
              </span>
              流水线
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {['入库', '转写 ASR', '抽帧 OCR', '要点归纳', '写回卡片'].map((s, n) => (
                <React.Fragment key={s}>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream-light/75 px-2.5 py-[3px] text-[11.5px] text-ink-soft transition-colors hover:border-ink/30 hover:text-ink">
                    <span className="font-mono text-[11px] text-ink-mute">{String(n + 1).padStart(2, '0')}</span>
                    {s}
                  </span>
                  {n < 4 && <ArrowRight size={12} className="text-ink-mute/60" />}
                </React.Fragment>
              ))}
            </div>
            <span className="text-[11px] text-ink-mute sm:ml-auto">平均 4 分 12 秒 / 条</span>
          </div>
        </Paper>
      </div>
    </>
  )
}

/* ---------------- 外壳 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="relative min-h-screen">
      <div aria-hidden="true" className="paper-grain pointer-events-none fixed inset-0 z-0" />
      <Sidebar page={page} go={go} />

      <main className="relative z-10 ml-[216px] px-8 pb-20 pt-9">
        <div className="mx-auto w-full max-w-[1120px]">
          <div key={page + '-' + itemId} className="page-in">
            {page === 'index' && <IndexPage go={go} />}
            {page === 'items' && <ItemsPage go={go} />}
            {page === 'item' && <ItemPage item={item} back={() => go('items')} />}
            {page === 'search' && <SearchPage />}
            {page === 'ask' && <AskPage />}
            {page === 'overview' && <OverviewPage go={go} />}
            {page === 'tasks' && <TasksPage />}
          </div>

          <footer className="mt-12 flex flex-wrap items-center gap-3 border-t border-dashed border-ink/15 pt-4 text-[11px] text-ink-mute">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              剪纸叠层 · R3
            </span>
            <span className="text-ink-mute/50">/</span>
            <span>四段收藏 · 演示数据来自本地收藏夹</span>
            <span className="ml-auto font-mono">2026-11-20 14:02</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
