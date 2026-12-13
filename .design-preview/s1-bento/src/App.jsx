import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Spotlight, TextureCard } from './components/texture.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', cls: 'border-bili-line bg-bili-soft text-bili' },
  dy: { label: '抖音', cls: 'border-dy-line bg-dy-soft text-dy' },
}

const Pill = ({ children, tone }) => (
  <span className={`inline-flex items-center rounded-full border px-2 py-[1px] text-[11px] font-medium ${PLAT[tone]?.cls || 'border-stone-200 bg-stone-50 text-stone-600'}`}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-[13px] font-medium transition-all
    ${small ? 'px-2.5 py-1' : 'px-3.5 py-1.5'}
    ${primary
      ? 'border-ember bg-ember text-white hover:bg-[#a8380a] shadow-[0_1px_2px_rgba(194,65,12,.25)]'
      : 'border-stone-300/80 bg-white/70 text-ink-soft hover:bg-white hover:border-stone-400/70 hover:text-ink'}
    ${className}`}>
    {children}
  </button>
)

/* 衬线标题，Noto Serif CJK 系统字体 */
const SerifH = ({ children, className = '' }) => (
  <h1 className={`grad-title font-serif font-semibold tracking-[-0.01em] ${className}`}
    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>
    {children}
  </h1>
)

const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-stone-300/80 to-transparent" />
    {aside && <span className="shrink-0 text-[11px] italic text-ink-mute/70">{aside}</span>}
  </div>
)

const Head = ({ t, sub, acts, serif = true }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      {serif
        ? <SerifH className="text-[26px] leading-[1.3]">{t}</SerifH>
        : <h1 className="grad-title text-[19px] font-semibold leading-snug tracking-tight">{t}</h1>}
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 卡片 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <TextureCard className="group h-full cursor-pointer transition-transform duration-300 hover:-translate-y-[2px]">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[11px] text-ink-mute/80">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-stone-300 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-ember group-hover:opacity-100" />
      </div>
      <div className={`font-medium leading-[1.5] text-ink ${large ? 'text-[15.5px]' : 'text-[14px]'}`}>{i.title}</div>
      <div className={`leading-relaxed text-ink-soft ${large ? 'text-[13px]' : 'text-[12.5px]'}`}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-md border border-stone-200/80 bg-white/60 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-mute/80">
        <span>{i.author}</span><span className="text-stone-300">·</span><span>{i.added}</span>
      </div>
    </button>
  </TextureCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：spotlight + 大字 */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-stone-200/70 bg-gradient-to-b from-white to-paper px-8 py-9">
        <Spotlight className="-top-40 left-0 md:-top-20 md:left-1/4" />
        <div className="relative z-10">
          <div className="mb-2.5 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-ember">
            <span className="h-1 w-1 rounded-full bg-ember" />收藏夹知识库
          </div>
          <SerifH className="text-[32px] leading-[1.25] sm:text-[38px]">四段收藏，一页读完</SerifH>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 text-[11.5px] text-ink-mute/80">最近同步 2 小时前</span>
          </div>
        </div>
      </div>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <TextureCard className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">最近入库</span>
              <span className="font-mono text-[11px] text-ink-mute/60">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-xl border border-stone-200/80"
                style={{ background: 'linear-gradient(135deg,#fdf2f8,#fff7ed 55%,#faf9f7)' }}>
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/70 shadow-sm backdrop-blur transition-transform group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-ember" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 rounded bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{first.duration}</span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-ember">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-ink-mute/80">
                {first.tags.map(t => <span key={t} className="rounded border border-stone-200 bg-white/60 px-1.5 py-[1px]">{t}</span>)}
              </div>
            </button>
          </div>
        </TextureCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标竖排 */}
          <TextureCard>
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-emerald-700' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div key={k} className={`flex items-baseline justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-stone-200/60' : ''}`}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={`text-[24px] font-semibold leading-none tabular-nums ${tone}`}>{v}</span>
                </div>
              ))}
            </div>
          </TextureCard>

          {/* 右列第二块：归纳摘要 */}
          <TextureCard className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">归纳</span>
                  <ChevronRight size={13} className="text-stone-300 transition-all group-hover:translate-x-0.5 group-hover:text-ember" />
                </div>
                <div className="text-[13px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                {['#7c3aed', '#d97706', '#059669'].map(c => (
                  <span key={c} className="h-1 flex-1 rounded-full" style={{ background: c, opacity: .7 }} />
                ))}
              </div>
            </button>
          </TextureCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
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

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" />
            <ol className="space-y-0">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-stone-200/60 py-2.5 last:border-0">
                  <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-md bg-ember-soft font-mono text-[10.5px] font-bold text-ember">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" />
            <ol className="relative ml-1 space-y-0">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-stone-200" />}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-stone-300 bg-paper font-mono text-[10px] text-ink-mute">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-lg border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-[13px] leading-relaxed text-amber-900">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-amber-600" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden rounded-xl border border-stone-200/80 bg-white px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-stone-100" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.85] text-ink-soft"
                  style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] text-ink-mute/70">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute/60">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-stone-200"
            style={{ background: `linear-gradient(135deg, ${item.platform === 'bili' ? '#fdf2f8' : '#fff1f2'}, #faf9f7)` }}>
            <span className="text-[11.5px] text-ink-mute/70">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <TextureCard>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-stone-200/60' : ''}`}>
                  <span className="text-ink-mute">{k}</span><span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </TextureCard>

          <TextureCard>
            <div className="px-4 py-3">
              <div className="mb-2 text-[11px] uppercase tracking-[0.12em] text-ink-mute">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-md border border-stone-200 bg-white/70 px-1.5 py-[1px] text-[11px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </TextureCard>

          <a href="#" className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[13px] font-medium transition-colors ${p.cls} hover:brightness-[0.97]`}>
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
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute/60" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="w-full rounded-lg border border-stone-300/80 bg-white/80 py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-stone-400 focus:border-ember/50 focus:ring-2 focus:ring-ember/10" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <TextureCard>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-stone-200/60' : ''}`}>
              <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                <span className="font-mono">03:12</span><span className="text-stone-300">·</span><span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-ink-mute/60">没有匹配的内容</div>}
        </div>
      </TextureCard>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div className={`mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold
              ${m.role === 'user' ? 'border border-stone-200 bg-white text-ink-mute' : 'bg-ember text-white'}`}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-relaxed text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 space-y-1.5">
                      {m.cites.map((c, k) => (
                        <div key={c.n} className="group flex items-center gap-2.5 rounded-lg border border-stone-200/80 bg-white px-3 py-2 text-[12px] transition-colors hover:border-ember/40">
                          <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-ember-soft font-mono text-[10px] font-bold text-ember">{c.n}</span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute/70">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-stone-300 transition-all group-hover:translate-x-0.5 group-hover:text-ember" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-dashed border-stone-300 px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-stone-400" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…"
            className="flex-1 rounded-lg border border-stone-300/80 bg-white/80 px-3 py-2.5 text-[13px] outline-none placeholder:text-stone-400 focus:border-ember/50 focus:ring-2 focus:ring-ember/10" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const HUES = [
  { c: '#7c3aed', soft: '#f5f3ff', line: '#ddd6fe' },
  { c: '#b45309', soft: '#fffbeb', line: '#fde68a' },
  { c: '#047857', soft: '#ecfdf5', line: '#a7f3d0' },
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
            <TextureCard key={g.name}>
              <div className="overflow-hidden">
                <div className="flex items-center gap-2.5 border-b px-5 py-3"
                  style={{ background: h.soft, borderColor: h.line }}>
                  <span className="flex h-[19px] w-[19px] items-center justify-center rounded-md font-mono text-[10.5px] font-bold text-white"
                    style={{ background: h.c }}>{n + 1}</span>
                  <h3 className="text-[14.5px] font-semibold" style={{ color: h.c }}>{g.name}</h3>
                  <span className="ml-auto text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
                </div>
                <div className="px-5 py-4">
                  <p className="mb-3 text-[13px] leading-[1.75] text-ink-soft">{g.one_line}</p>
                  <p className="mb-3.5 rounded-r-md border-l-2 border-amber-400 bg-amber-50/60 py-2 pl-3 pr-2 text-[12.5px] leading-relaxed text-amber-900">
                    <span className="font-semibold">建议 </span>{g.why}
                  </p>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className="flex items-center gap-2.5 border-b border-stone-200/50 py-2 text-[12.5px] last:border-0">
                        <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute/60">{k + 1}</span>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute/60">{i.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </TextureCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = { ok: { dot: 'bg-emerald-500', bar: 'bg-emerald-500', txt: 'text-ink-mute' }, run: { dot: 'bg-amber-500', bar: 'bg-amber-500', txt: 'text-ink-mute' }, fail: { dot: 'bg-rose-500', bar: 'bg-rose-500', txt: 'text-rose-600' } }

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <TextureCard>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-stone-200/60' : ''}`}>
                <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${s.dot}`} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className="hidden h-[3px] w-[112px] shrink-0 overflow-hidden rounded-full bg-stone-200/70 sm:block">
                  <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                </div>
                <span className={`w-[62px] shrink-0 text-right font-mono text-[11px] ${s.txt}`}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </TextureCard>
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
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-stone-200/70 bg-white/50 px-3 py-5 backdrop-blur">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-ember">
            <span className="h-[3px] w-[3px] rounded-full bg-white" />
          </span>
          <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] transition-all
                ${page === key
                  ? 'bg-ember-soft font-medium text-ember shadow-[inset_0_0_0_1px_rgba(194,65,12,.08)]'
                  : 'text-ink-soft hover:bg-white/70 hover:text-ink'}`}>
              <Icon size={14} className={page === key ? 'text-ember' : 'text-ink-mute/70'} />{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1.5 px-2.5 text-[11px] leading-relaxed text-ink-mute/80">
          <div>4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /><span className="text-emerald-700">在线</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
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
