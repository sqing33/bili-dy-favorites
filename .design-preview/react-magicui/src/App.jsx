import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ChevronRight, AlertTriangle, Sparkles, ArrowUpRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { NumberTicker } from './components/magicui/number-ticker.jsx'
import { BorderBeam } from './components/magicui/border-beam.jsx'
import { ShineBorder } from './components/magicui/shine-border.jsx'
import { AnimatedShinyText } from './components/magicui/animated-shiny-text.jsx'
import { Marquee } from './components/magicui/marquee.jsx'
import { Meteors } from './components/magicui/meteors.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const Pill = ({ children, tone = 'muted' }) => {
  const cls = tone === 'bili' ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
    : tone === 'dy' ? 'bg-rose-50 text-rose-600 border-rose-200'
    : 'bg-violet-50 text-violet-700 border-violet-200'
  return <span className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium tracking-tight ${cls}`}>{children}</span>
}

const Btn = ({ children, primary, small, ...p }) => (
  <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-md border text-[13px] transition-all
    ${small ? 'px-2.5 py-1' : 'px-3.5 py-1.5'}
    ${primary
      ? 'border-violet-600 bg-violet-600 text-white hover:bg-violet-700 font-medium shadow-sm shadow-violet-600/25'
      : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900'}`}>
    {children}
  </button>
)

// 卡片：Magic UI MagicCard 的思路 —— 跟随鼠标的紫色光晕 + 边框高亮
const GlowCard = ({ children, className = '', glow = 'rgba(139,92,246,0.10)', onClick, as: Tag = 'div' }) => {
  const ref = React.useRef(null)
  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <Tag
      ref={ref}
      onMouseMove={onMove}
      onClick={onClick}
      className={`group relative overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors hover:border-violet-300 ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(320px circle at var(--mx,50%) var(--my,50%), ${glow}, transparent 70%)` }}
      />
      <div className="relative">{children}</div>
    </Tag>
  )
}

const ItemCard = ({ i, onClick }) => (
  <GlowCard as="button" onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left hover:shadow-[0_0_0_1px_rgba(139,92,246,0.25),0_8px_24px_-12px_rgba(139,92,246,0.4)]">
    <div className="flex items-center gap-2">
      <Pill tone={i.platform}>{i.platform === 'bili' ? 'B站' : '抖音'}</Pill>
      <span className="font-mono text-[11px] text-zinc-500">{i.duration}</span>
      <ArrowUpRight size={12} className="ml-auto text-zinc-300 transition-colors group-hover:text-violet-500" />
    </div>
    <div className="text-[14px] font-medium leading-snug text-zinc-900">{i.title}</div>
    <div className="text-[12.5px] leading-relaxed text-zinc-600">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <span key={t} className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] text-zinc-500">{t}</span>)}
    </div>
    <div className="mt-auto flex items-center gap-3 pt-1 text-[11px] text-zinc-500">
      <span>{i.author}</span><span>收藏 {i.added}</span>
    </div>
  </GlowCard>
)

const Sec = ({ t }) => (
  <div className="mb-3 flex items-center gap-3">
    <span className="whitespace-nowrap text-[11px] font-medium uppercase tracking-wider text-zinc-500">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-violet-200 to-transparent" />
  </div>
)

function Index({ go }) {
  return (
    <>
      {/* 顶部 hero：meteors 背景 + shiny text */}
      <div className="relative mb-7 overflow-hidden rounded-xl border border-zinc-200 bg-gradient-to-br from-violet-50/70 via-white to-fuchsia-50/50 px-6 py-6">
        <Meteors number={14} />
        <div className="relative flex items-start justify-between gap-6">
          <div>
            <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900">总览</h1>
            <p className="mt-1 text-[13px] text-zinc-600">
              <AnimatedShinyText className="inline text-[13px]">4 条内容已入库 · 最近同步 2 小时前</AnimatedShinyText>
            </p>
          </div>
          <div className="flex shrink-0 gap-2"><Btn>同步收藏夹</Btn><Btn primary>生成归纳 <Sparkles size={13} /></Btn></div>
        </div>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[['条目', 4, ''], ['已生成卡片', 4, 'text-emerald-600'], ['待处理', 0, '']].map(([k, v, c], n) => (
          <div key={k} className="relative overflow-hidden rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
            {n === 1 && <BorderBeam size={90} duration={7} colorFrom="#8b5cf6" colorTo="#ec4899" borderWidth={1} />}
            <div className="text-[11.5px] text-zinc-600">{k}</div>
            <div className={`mt-0.5 text-[22px] font-semibold leading-tight ${c || 'text-zinc-900'}`}>
              <NumberTicker value={v} delay={0.1 * n} />
            </div>
          </div>
        ))}
      </div>

      <Sec t="最近入库" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>

      {/* marquee 标签带 —— 展示这层动效 */}
      <div className="mt-8 overflow-hidden rounded-lg border border-zinc-200 bg-white">
        <div className="border-b border-zinc-100 px-4 py-2 text-[11px] uppercase tracking-wider text-zinc-500">标签</div>
        <Marquee pauseOnHover className="[--duration:24s] py-3">
          {['Three.js', '程序化场景', '实时渲染', 'AI编程', '游戏开发', '塔防', '显存', '量化', '本地部署', 'NPC'].map(t => (
            <span key={t} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[12px] text-violet-700">{t}</span>
          ))}
        </Marquee>
      </div>
    </>
  )
}

function Item({ item, back }) {
  return (
    <>
      <div className="mb-7 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[19px] font-semibold leading-snug tracking-tight text-zinc-900">{item.title}</h1>
          <p className="mt-1 text-[13px] text-zinc-600">{item.summary}</p>
        </div>
        <Btn onClick={back}>返回</Btn>
      </div>
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <section className="mb-6">
            <Sec t="核心要点" />
            <ol>
              {item.points.map((p, n) => (
                <li key={n} className="flex gap-3 border-b border-zinc-100 py-2 last:border-0">
                  <span className="mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded bg-violet-600 font-mono text-[10.5px] font-bold text-white">{n + 1}</span>
                  <span className="text-[13px] leading-relaxed text-zinc-700">{p}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="mb-6">
            <Sec t="可执行步骤" />
            <ol>
              {item.steps.map((p, n) => (
                <li key={n} className="flex gap-3 border-b border-zinc-100 py-2 last:border-0">
                  <span className="mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded bg-violet-600 font-mono text-[10.5px] font-bold text-white">{n + 1}</span>
                  <span className="text-[13px] leading-relaxed text-zinc-700">{p}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="mb-6">
            <Sec t="容易踩的坑" />
            <ul className="space-y-1.5">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="flex gap-2.5 text-[13px] leading-relaxed text-zinc-600">
                  <AlertTriangle size={13} className="mt-1 shrink-0 text-amber-600" /><span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="mb-6">
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="my-1.5 border-l-2 border-violet-400 pl-3.5">
                <span className="text-[13px] italic text-zinc-700">{q.text}</span>
                <span className="ml-2 rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[11px] not-italic text-violet-700">{q.t}</span>
              </figure>
            )) : <p className="text-[13px] text-zinc-500">这条没有提取到金句</p>}
          </section>
        </div>
        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-gradient-to-br from-violet-100 via-fuchsia-50 to-white text-[11.5px] text-zinc-500">
            <Meteors number={8} className="bg-violet-300" />
            封面 / 代表帧
            <span className="absolute bottom-2 right-2 rounded bg-white/90 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700">{item.duration}</span>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5">
            <ShineBorder shineColor={['#a78bfa', '#f0abfc']} duration={9} />
            {[['平台', item.platform === 'bili' ? 'B站' : '抖音'], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-zinc-100 py-1.5 text-[12px] last:border-0">
                <span className="text-zinc-600">{k}</span><span className="text-right text-zinc-800">{v}</span>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white px-3.5 py-3">
            <div className="mb-2 text-[11px] uppercase tracking-wider text-zinc-600">标签</div>
            <div className="flex flex-wrap gap-1.5">{item.tags.map(t => <span key={t} className="rounded border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[11px] text-violet-700">{t}</span>)}</div>
          </div>
          <a href="#" className="flex items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white py-1.5 text-[13px] text-zinc-700 hover:bg-zinc-50">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <div className="mb-6">
        <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900">检索</h1>
        <p className="mt-1 text-[13px] text-zinc-600">中文子串匹配，结果为原文片段</p>
      </div>
      <div className="mb-5 flex gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
          className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-violet-500 focus:ring-1 focus:ring-violet-200" />
        <Btn primary>搜索</Btn>
      </div>
      <div className="rounded-lg border border-zinc-200 bg-white px-4">
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className={`py-3 ${n < hits.length - 1 ? 'border-b border-zinc-100' : ''}`}>
            <div className="mb-1 flex items-center gap-2 text-[11px] text-zinc-500">
              <Pill tone={i.platform}>{i.platform === 'bili' ? 'B站' : '抖音'}</Pill>
              <span className="font-mono">03:12</span><span>·</span><span>字幕</span>
            </div>
            <div className="text-[13.5px] font-medium text-zinc-900">{i.title}</div>
            <div className="mt-0.5 text-[12.5px] text-zinc-600">
              …这一段讲<span className="rounded bg-violet-200/70 px-0.5 text-zinc-900">{q || '显存'}</span>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : <div className="py-12 text-center text-[13px] text-zinc-500">没有匹配的内容</div>}
      </div>
    </>
  )
}

function AskPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900">问答</h1>
        <p className="mt-1 text-[13px] text-zinc-600">答案只依据你的收藏，每条都带出处</p>
      </div>
      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3">
            <div className={`mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded text-[11px] font-medium ${m.role === 'user' ? 'bg-zinc-100 text-zinc-600' : 'bg-violet-600 text-white'}`}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? <p className="text-[13px] text-zinc-800">{m.text}</p> : (
                <>
                  {m.paras.map((p, k) => <p key={k} className="mb-2.5 text-[13px] leading-relaxed text-zinc-700 last:mb-0">{p}</p>)}
                  {m.cites.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {m.cites.map(c => (
                        <div key={c.n} className="flex items-baseline gap-2 rounded border border-zinc-200 bg-violet-50/40 px-2.5 py-1.5 text-[12px]">
                          <span className="font-mono text-[11px] font-semibold text-violet-600">[{c.n}]</span>
                          <span className="truncate text-zinc-600">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-500">{c.t}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div className="flex gap-2 pt-2">
          <input placeholder="追问…" className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-violet-500" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

function OverviewPage() {
  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900">归纳</h1>
          <p className="mt-1 text-[13px] text-zinc-600">读完 4 条卡片后自动分组 · 2026-11-20 14:02</p>
        </div>
        <div className="flex gap-2"><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></div>
      </div>
      <div className="space-y-3">
        {GROUPS.map((g, n) => (
          <GlowCard key={g.name} glow="rgba(168,85,247,0.08)" className="px-0 py-0">
            <div className="flex flex-wrap items-baseline gap-2.5 border-b border-zinc-100 px-4 py-3">
              <span className="rounded bg-violet-600 px-1.5 py-0.5 font-mono text-[10.5px] text-white">{n + 1}</span>
              <h3 className="text-[14px] font-medium text-zinc-900">{g.name}</h3>
              <span className="ml-auto text-[11.5px] text-zinc-500">{g.ids.length} 条</span>
            </div>
            <div className="px-4 py-3">
              <p className="mb-2.5 text-[12.5px] text-zinc-600">{g.one_line}</p>
              <p className="mb-2.5 border-l-2 border-amber-400 pl-2.5 text-[12px] text-amber-700">建议：{g.why}</p>
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <div key={id} className="flex items-center gap-2.5 border-b border-zinc-100 py-1.5 text-[12.5px] last:border-0">
                    <span className="w-4 shrink-0 font-mono text-[11px] text-zinc-500">{k + 1}</span>
                    <span className="truncate text-zinc-800">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-500">{i.duration}</span>
                  </div>
                )
              })}
            </div>
          </GlowCard>
        ))}
      </div>
    </>
  )
}

function TasksPage() {
  return (
    <>
      <div className="mb-6 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[19px] font-semibold tracking-tight text-zinc-900">任务</h1>
          <p className="mt-1 text-[13px] text-zinc-600">队列 1 个运行中，1 个失败</p>
        </div>
        <Btn>重试失败</Btn>
      </div>
      <div className="relative overflow-hidden rounded-lg border border-zinc-200 bg-white px-4">
        {TASKS.map((t, n) => (
          <div key={n} className={`flex items-center gap-3 py-2.5 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-zinc-100' : ''}`}>
            <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${t.s === 'ok' ? 'bg-emerald-500' : t.s === 'run' ? 'bg-violet-500' : 'bg-rose-500'}`} />
            <span className="min-w-0 flex-1 truncate text-zinc-800">{t.n}</span>
            <div className="relative hidden h-[3px] w-[110px] shrink-0 overflow-hidden rounded-full bg-zinc-200 sm:block">
              <div className={`h-full ${t.s === 'fail' ? 'bg-rose-500' : 'bg-violet-500'}`} style={{ width: `${t.p}%` }} />
            </div>
            <span className={`w-[64px] shrink-0 text-right font-mono text-[11px] ${t.s === 'fail' ? 'text-rose-600' : 'text-zinc-600'}`}>{t.m}</span>
          </div>
        ))}
      </div>
    </>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[212px] shrink-0 flex-col border-r border-zinc-200 bg-white px-3 py-4">
        <div className="mb-5 flex items-center gap-2 px-2 text-[13px] font-semibold tracking-tight text-zinc-900">
          <span className="h-2 w-2 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500" />收藏夹知识库
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] transition-colors
                ${page === key ? 'bg-violet-50 font-medium text-violet-700' : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'}`}>
              <Icon size={14} />{label}
              {page === key && <ChevronRight size={12} className="ml-auto text-violet-400" />}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1 px-2.5 text-[11px] leading-relaxed text-zinc-500">
          <div>4 条 · 2 收藏夹</div>
          <div>网关 <span className="text-emerald-600">在线</span></div>
        </div>
      </aside>
      <main className="min-w-0 max-w-[1140px] flex-1 px-8 pb-16 pt-7">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <div className="mb-6 flex items-start justify-between gap-6">
              <div><h1 className="text-[19px] font-semibold tracking-tight text-zinc-900">条目</h1><p className="mt-1 text-[13px] text-zinc-600">共 4 条</p></div>
              <div className="flex gap-2"><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
            </div>
          </>
        )}
        {page === 'item' && <Item item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
