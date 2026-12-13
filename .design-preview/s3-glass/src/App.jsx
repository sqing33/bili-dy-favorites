import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, AlertTriangle, Check, Clock, Sparkles, Play,
  Hash, Quote, ChevronRight, ArrowRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', pill: 'bg-pink-50/80 text-pink-700 border-pink-200/80', grad: 'from-pink-200/50 via-rose-100/40 to-transparent' },
  dy: { label: '抖音', pill: 'bg-rose-50/80 text-rose-700 border-rose-200/80', grad: 'from-rose-200/50 via-pink-100/40 to-transparent' },
}

const Pill = ({ children, tone }) => (
  <span className={`inline-flex items-center rounded-full border px-2 py-[1px] text-[11px] font-medium backdrop-blur-sm ${PLAT[tone]?.pill || 'border-ink/10 bg-white/70 text-ink-soft'}`}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, onClick, className = '' }) => (
  <button onClick={onClick}
    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border text-[13px] font-medium transition-all
      ${small ? 'px-3 py-1' : 'px-4 py-1.5'}
      ${primary
        ? 'border-iris/30 bg-gradient-to-b from-[#6c5ce7] to-[#5b4bdb] text-white shadow-[0_1px_2px_rgba(91,75,219,.4),0_8px_20px_-10px_rgba(91,75,219,.65)] hover:brightness-105'
        : 'border-white/90 bg-white/70 text-ink-soft shadow-[0_1px_1px_rgba(255,255,255,.8)_inset,0_1px_2px_rgba(20,19,38,.05)] backdrop-blur hover:bg-white/90 hover:text-ink'}
      ${className}`}>
    {children}
  </button>
)

const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-ink/10 to-transparent" />
    {aside && <span className="shrink-0 text-[11px] text-ink-mute/70">{aside}</span>}
  </div>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="bg-gradient-to-b from-[#141326] to-[#3f3c58] bg-clip-text text-[26px] font-semibold leading-[1.3] tracking-[-0.02em] text-transparent">
        {t}
      </h1>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

const ItemCard = ({ i, onClick }) => (
  <button onClick={onClick}
    className="glass glass-edge group flex h-full flex-col gap-2.5 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float">
    <div className="flex items-center gap-2">
      <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
      <span className="font-mono text-[11px] text-ink-mute/80">{i.duration}</span>
      <ArrowRight size={13} className="ml-auto -translate-x-1 text-ink-mute/30 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-iris group-hover:opacity-100" />
    </div>
    <div className="text-[14px] font-medium leading-[1.5] text-ink">{i.title}</div>
    <div className="text-[12.5px] leading-relaxed text-ink-soft">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => (
        <span key={t} className="rounded-md border border-white/90 bg-white/60 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
      ))}
    </div>
    <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-mute/80">
      <span>{i.author}</span><span className="text-ink/15">·</span><span>{i.added}</span>
    </div>
  </button>
)

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  const [first] = ITEMS
  return (
    <>
      {/* 玻璃 hero */}
      <div className="glass-strong glass-edge relative mb-6 overflow-hidden px-8 py-8">
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${PLAT[first.platform].grad} opacity-70`} />
        <div className="relative">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-iris">
            <span className="h-1 w-1 rounded-full bg-iris" />收藏夹知识库
          </div>
          <h1 className="bg-gradient-to-b from-[#141326] via-[#2a2740] to-[#4b4766] bg-clip-text text-[30px] font-semibold leading-[1.28] tracking-[-0.025em] text-transparent sm:text-[36px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3 max-w-[560px] text-[13.5px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 text-[11.5px] text-ink-mute/80">最近同步 2 小时前</span>
          </div>
        </div>
      </div>

      {/* 指标 */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
          { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-mint' },
          { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
        ].map(({ k, v, Icon, tone }) => (
          <div key={k} className="glass glass-edge px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-mute"><Icon size={11} />{k}</div>
            <div className={`mt-1 text-[24px] font-semibold leading-none tabular-nums ${tone}`}>{v}</div>
          </div>
        ))}
      </div>

      {/* 首条大卡 + 归纳 */}
      <div className="mb-8 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="glass glass-edge overflow-hidden">
          <button onClick={() => go('item', first.id)} className="group flex h-full w-full flex-col p-4 text-left">
            <div className={`relative mb-4 flex h-[190px] items-center justify-center overflow-hidden rounded-xl border border-white/80 bg-gradient-to-br ${PLAT[first.platform].grad}`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/90 bg-white/80 shadow-sm backdrop-blur transition-transform group-hover:scale-110">
                <Play size={16} className="ml-0.5 text-iris" fill="currentColor" />
              </span>
              <span className="absolute bottom-2.5 right-2.5 rounded-md bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft backdrop-blur">{first.duration}</span>
              <span className="absolute left-2.5 top-2.5"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-mute/60">01 / 04</span>
            </div>
            <div className="mt-1 text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-iris">{first.title}</div>
            <div className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{first.summary}</div>
            <div className="mt-auto flex items-center gap-2 pt-3">
              {first.tags.map(t => (
                <span key={t} className="rounded-md border border-white/90 bg-white/60 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
              ))}
            </div>
          </button>
        </div>

        <div className="glass glass-edge flex flex-col p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">归纳</span>
            <ChevronRight size={13} className="text-ink-mute/40" />
          </div>
          <div className="space-y-3">
            {GROUPS.map((g, n) => (
              <button key={g.name} onClick={() => go('overview')} className="group block w-full text-left">
                <div className="flex items-baseline gap-2">
                  <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-md bg-iris-soft font-mono text-[10px] font-bold text-iris">{n + 1}</span>
                  <span className="truncate text-[13px] font-medium text-ink transition-colors group-hover:text-iris">{g.name}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute/60">{g.ids.length}</span>
                </div>
                <div className="mt-0.5 pl-[25px] text-[11.5px] leading-[1.6] text-ink-mute">{g.one_line}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.slice(1).map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0 space-y-4">
          <div className="glass glass-edge p-5">
            <Sec t="核心要点" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/[.06] py-2.5 last:border-0">
                  <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-md bg-iris-soft font-mono text-[10.5px] font-bold text-iris">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="glass glass-edge p-5">
            <Sec t="可执行步骤" />
            <ol className="relative ml-0.5">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-ink/10" />}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-ink/15 bg-white/70 font-mono text-[10px] text-ink-mute">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="glass glass-edge p-5">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-lg border border-amber-200/60 bg-amber-50/60 px-3 py-2 text-[13px] leading-relaxed text-amber-900">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-amber-600" /><span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass glass-edge p-5">
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative overflow-hidden rounded-xl border border-white/90 bg-white/60 px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-iris/10" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.85] text-ink-soft">{q.text}</blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] text-ink-mute/70">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute/60">这条没有提取到金句</p>}
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className={`relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-white/80 bg-gradient-to-br ${p.grad}`}>
            <span className="text-[11.5px] text-ink-mute/70">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded-md bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <div className="glass glass-edge px-4 py-1.5">
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-ink/[.06]' : ''}`}>
                <span className="text-ink-mute">{k}</span><span className="text-right text-ink-soft">{v}</span>
              </div>
            ))}
          </div>

          <div className="glass glass-edge px-4 py-3">
            <div className="mb-2 text-[11px] uppercase tracking-[0.12em] text-ink-mute">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => (
                <span key={t} className="rounded-md border border-white/90 bg-white/60 px-1.5 py-[1px] text-[11px] text-ink-soft">{t}</span>
              ))}
            </div>
          </div>

          <a href="#" className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[13px] font-medium backdrop-blur transition-colors hover:brightness-[0.98] ${p.pill}`}>
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute/60" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="w-full rounded-xl border border-white/90 bg-white/70 py-2.5 pl-9 pr-3 text-[13px] text-ink shadow-[0_1px_1px_rgba(255,255,255,.8)_inset,0_1px_2px_rgba(20,19,38,.04)] backdrop-blur outline-none placeholder:text-ink-mute/50 focus:border-iris/40 focus:ring-2 focus:ring-iris/10" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <div className="glass glass-edge px-5">
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-ink/[.06]' : ''}`}>
            <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-mute">
              <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
              <span className="font-mono">03:12</span><span className="text-ink/15">·</span><span>字幕</span>
            </div>
            <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : <div className="py-14 text-center text-[13px] text-ink-mute/60">没有匹配的内容</div>}
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-4">
        {ASK.map((m, n) => (
          <div key={n} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            {m.role === 'user' ? (
              <div className="max-w-[78%] rounded-2xl rounded-tr-md border border-iris/20 bg-gradient-to-b from-[#6c5ce7] to-[#5b4bdb] px-4 py-2.5 text-[13.5px] leading-relaxed text-white shadow-[0_8px_24px_-14px_rgba(91,75,219,.8)]">
                {m.text}
              </div>
            ) : (
              <div className="glass glass-edge w-full px-5 py-4">
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="flex h-[19px] w-[19px] items-center justify-center rounded-md bg-iris text-[9.5px] font-bold text-white">AI</span>
                  <span className="text-[10.5px] uppercase tracking-[0.14em] text-ink-mute">依据你的收藏</span>
                </div>
                {m.paras.map((p, k) => (
                  <p key={k} className="mb-2.5 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                ))}
                {m.cites.length > 0 ? (
                  <div className="mt-3.5 grid gap-1.5 sm:grid-cols-2">
                    {m.cites.map(c => (
                      <div key={c.n} className="group flex items-center gap-2 rounded-lg border border-white/90 bg-white/70 px-2.5 py-2 text-[12px] backdrop-blur transition-colors hover:border-iris/30">
                        <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-iris-soft font-mono text-[10px] font-bold text-iris">{c.n}</span>
                        <span className="truncate text-ink-soft">{c.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute/70">{c.t}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/15 bg-white/50 px-2.5 py-1 text-[11.5px] text-ink-mute">
                    <span className="h-1 w-1 rounded-full bg-ink-mute/50" />无出处 · 资料里没有
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        <div className="glass glass-edge flex items-center gap-2 p-2">
          <input placeholder="继续追问…"
            className="flex-1 bg-transparent px-2 py-1.5 text-[13px] outline-none placeholder:text-ink-mute/50" />
          <Btn primary small>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const HUES = [
  { c: '#5b4bdb', soft: 'rgba(91,75,219,.09)', line: 'rgba(91,75,219,.18)' },
  { c: '#b45309', soft: 'rgba(180,83,9,.08)', line: 'rgba(180,83,9,.18)' },
  { c: '#0f9d7f', soft: 'rgba(15,157,127,.08)', line: 'rgba(15,157,127,.18)' },
]

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-3.5">
        {GROUPS.map((g, n) => {
          const h = HUES[n % 3]
          return (
            <div key={g.name} className="glass glass-edge overflow-hidden">
              <div className="flex items-center gap-2.5 border-b px-5 py-3"
                style={{ background: h.soft, borderColor: h.line }}>
                <span className="flex h-[19px] w-[19px] items-center justify-center rounded-md font-mono text-[10.5px] font-bold text-white"
                  style={{ background: h.c }}>{n + 1}</span>
                <h3 className="text-[14.5px] font-semibold" style={{ color: h.c }}>{g.name}</h3>
                <span className="ml-auto text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.75] text-ink-soft">{g.one_line}</p>
                <p className="mb-3.5 rounded-r-lg border-l-2 border-amber-400 bg-amber-50/60 py-2 pl-3 pr-2 text-[12.5px] leading-relaxed text-amber-900">
                  <span className="font-semibold">建议 </span>{g.why}
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b border-ink/[.06] py-2 text-[12.5px] last:border-0">
                      <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute/60">{k + 1}</span>
                      <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute/60">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  const ST = { ok: ['#0f9d7f', 'text-ink-mute'], run: ['#d97706', 'text-ink-mute'], fail: ['#e11d48', 'text-rose-600'] }
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <div className="glass glass-edge px-5">
        {TASKS.map((t, n) => {
          const [c, txt] = ST[t.s]
          return (
            <div key={n} className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-ink/[.06]' : ''}`}>
              <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: c }} />
              <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
              <div className="hidden h-[3px] w-[112px] shrink-0 overflow-hidden rounded-full bg-ink/[.07] sm:block">
                <div className="h-full rounded-full" style={{ width: `${t.p}%`, background: c }} />
              </div>
              <span className={`w-[62px] shrink-0 text-right font-mono text-[11px] ${txt}`}>{t.m}</span>
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="relative flex min-h-screen">
      <aside className="sticky top-0 z-10 flex h-screen w-[212px] shrink-0 flex-col border-r border-white/70 bg-white/40 px-3 py-5 backdrop-blur-xl">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-lg bg-gradient-to-br from-[#7c6cf0] to-[#5b4bdb] shadow-sm">
            <span className="h-[3px] w-[3px] rounded-full bg-white" />
          </span>
          <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-[7px] text-[13px] transition-all
                ${page === key
                  ? 'border border-white/90 bg-white/80 font-medium text-iris shadow-[0_1px_1px_rgba(255,255,255,.9)_inset,0_2px_6px_-3px_rgba(20,19,38,.16)]'
                  : 'border border-transparent text-ink-soft hover:bg-white/50 hover:text-ink'}`}>
              <Icon size={14} className={page === key ? 'text-iris' : 'text-ink-mute/70'} />{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1.5 px-2.5 text-[11px] leading-relaxed text-ink-mute/80">
          <div>4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 rounded-full bg-mint" /><span className="text-mint">在线</span>
          </div>
        </div>
      </aside>

      <main className="relative z-10 min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head t="条目" sub="共 4 条" acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
