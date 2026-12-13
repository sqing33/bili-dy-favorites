import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, TriangleAlert, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Gauge, Droplet, PenLine,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Rec, ChartCurve, Spark, PenArm, ScaleRail } from './components/chart.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 平台标：墨水蓝 / 中性灰（两种「笔」） */
const PLAT = {
  bili: { label: 'B站', cls: 'border-inkblue-line bg-inkblue-soft text-inkblue' },
  dy: { label: '抖音', cls: 'border-[#d4d7d6] bg-[#eceeed] text-[#5d6169]' },
}

const Pill = ({ children, tone }) => (
  <span className={`inline-flex items-center rounded-[2px] border px-1.5 py-[1px] font-mono text-[10.5px] font-medium tracking-[0.04em] ${PLAT[tone]?.cls || 'border-[#d8d4c8] bg-white/70 text-ink-mute'}`}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-[3px] text-[13px] font-medium transition-all
    ${small ? 'px-2.5 py-1' : 'px-3.5 py-1.5'}
    ${primary
      ? 'btn-ink text-white'
      : 'btn-paper text-ink-soft hover:text-inkblue'}
    ${className}`}>
    {children}
  </button>
)

const SerifH = ({ children, className = '' }) => (
  <h1 className={`font-semibold tracking-[-0.01em] text-ink ${className}`}
    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>
    {children}
  </h1>
)

const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-inkblue/70">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-inkblue/25 to-transparent" />
    {aside && <span className="shrink-0 font-mono text-[10.5px] text-ink-mute/70">{aside}</span>}
  </div>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <SerifH className="text-[26px] leading-[1.3]">{t}</SerifH>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 记录带：代表帧 / 封面位置做成一小段自记纸 */
const Strip = ({ h = 128, seed = 0, label }) => (
  <div className="relative overflow-hidden rounded-[2px] bg-paper"
    style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.16)' }}>
    <span aria-hidden className="rec-grid pointer-events-none absolute inset-0 opacity-70" />
    <span aria-hidden className="rec-grid-hour pointer-events-none absolute inset-0 opacity-60" />
    <div className="relative flex items-center justify-center" style={{ height: h }}>
      <Spark seed={seed} className="absolute bottom-3 right-3 opacity-90" />
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(29,92,122,.35), 0 1px 3px rgba(42,48,56,.12)' }}>
        <Play size={14} className="ml-0.5 text-penred" fill="currentColor" />
      </span>
      {label && <span className="absolute left-3 top-2.5 font-mono text-[10px] tracking-[0.1em] text-inkblue/60">{label}</span>}
    </div>
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <Rec className="group h-full transition-transform duration-300 hover:-translate-y-[2px]">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 py-4 pl-[22px] pr-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="num font-mono text-[11px] text-ink-mute/80">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-ink-mute/40 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-penred group-hover:opacity-100" />
      </div>
      <div className={`font-medium leading-[1.5] text-ink ${large ? 'text-[15.5px]' : 'text-[14px]'}`}>{i.title}</div>
      <div className={`leading-relaxed text-ink-soft ${large ? 'text-[13px]' : 'text-[12.5px]'}`}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-[2px] bg-white/70 px-1.5 py-[1px] font-mono text-[10.5px] text-ink-mute"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.13)' }}>{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-mute/80">
        <span>{i.author}</span><span className="text-ink-mute/40">·</span><span className="num font-mono">{i.added}</span>
        <Spark seed={i.id.charCodeAt(0) % 4} className="ml-auto opacity-60" />
      </div>
    </button>
  </Rec>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：自记纸 + 横穿的笔尖红曲线 */}
      <Rec className="mb-8 overflow-hidden" holes>
        <div className="relative z-10 px-8 pt-8">
          <div className="mb-2.5 flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-inkblue">
            <span className="h-1 w-1 rounded-full bg-penred" />收藏夹知识库
            <span className="ml-1 text-ink-mute/70">CHART No.2026-11</span>
          </div>
          <SerifH className="text-[32px] leading-[1.25] sm:text-[38px]">四段收藏，一页读完</SerifH>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 font-mono text-[11px] text-ink-mute/80">最近同步 2 小时前</span>
          </div>
        </div>

        {/* 记录带：曲线 + 气压刻度 + 时间轴（标注与 6h 印刷线严格对齐） */}
        <div className="relative mt-7 h-[172px]">
          <ScaleRail className="absolute left-[17px] top-[8px] z-10 w-[26px]" />
          <ChartCurve height={172} />
          <div className="absolute inset-x-0 bottom-0 h-[22px] border-t border-inkblue/20">
            <span className="absolute inset-y-0 left-0 w-px bg-inkblue/45" />
            {['00', '06', '12', '18', '24'].map((t, n) => (
              <span key={t}
                className={`num absolute top-[3px] font-mono text-[10px] leading-none tracking-[0.06em] text-inkblue/65 ${n === 4 ? '-translate-x-full' : n === 0 ? '' : '-translate-x-1/2'}`}
                style={{ left: `${n * 25}%` }}>{t}</span>
            ))}
          </div>
          <span className="absolute right-8 top-2 font-mono text-[10px] tracking-[0.12em] text-penred/70">hPa</span>
        </div>
      </Rec>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Rec className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5 pl-[26px]">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-inkblue/70">最近入库</span>
              <span className="num font-mono text-[11px] text-ink-mute/60">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4">
                <Strip h={210} seed={1} label="TRACE 01" />
                <span className="num absolute bottom-2 right-2 rounded-[2px] bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{first.duration}</span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-penred">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-ink-mute/80">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[2px] bg-white/60 px-1.5 py-[1px] font-mono"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.13)' }}>{t}</span>
                ))}
              </div>
            </button>
          </div>
        </Rec>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个读数 */}
          <Rec>
            <div className="flex h-full flex-col justify-between py-1 pl-[22px] pr-4">
              {[
                { k: '条目', v: 4, Icon: Hash, cls: 'text-inkblue' },
                { k: '已生成卡片', v: 4, Icon: Check, cls: 'text-moss' },
                { k: '待处理', v: 0, Icon: Clock, cls: 'text-ink' },
              ].map(({ k, v, Icon, cls }, n, arr) => (
                <div key={k} className={`flex items-baseline justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-inkblue/15' : ''}`}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={`num text-[24px] font-semibold leading-none tabular-nums ${cls}`}>{v}</span>
                </div>
              ))}
            </div>
          </Rec>

          {/* 右列第二块：归纳摘要 */}
          <Rec className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between py-4 pl-[22px] pr-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-inkblue/70">归纳</span>
                  <ChevronRight size={13} className="text-ink-mute/40 transition-all group-hover:translate-x-0.5 group-hover:text-penred" />
                </div>
                <div className="text-[13px] leading-[1.75] text-ink-soft">
                  已分成 <span className="num font-semibold text-inkblue">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                {['#1d5c7a', '#a8382c', '#3f6b5a'].map(c => (
                  <span key={c} className="h-1 flex-1 rounded-full" style={{ background: c, opacity: .75 }} />
                ))}
              </div>
            </button>
          </Rec>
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

      {/* 详情页自记带：整条曲线 + 时间轴 */}
      <Rec className="mb-8 overflow-hidden">
        <div className="relative flex items-stretch">
          <ScaleRail className="w-[34px] shrink-0 py-2 pl-[18px]" />
          <div className="relative min-w-0 flex-1">
            <div className="relative h-[96px]">
              <ChartCurve height={96} />
            </div>
            <div className="relative h-[20px] border-t border-inkblue/20">
              {['00', '04', '08', '12', '16', '20', '24'].map((t, n) => (
                <span key={t}
                  className={`num absolute top-[3px] font-mono text-[10px] leading-none text-inkblue/60 ${n === 6 ? '-translate-x-full' : n === 0 ? '' : '-translate-x-1/2'}`}
                  style={{ left: `${(n * 100) / 6}%` }}>{t}</span>
              ))}
            </div>
          </div>
          <div className="flex w-[104px] shrink-0 flex-col justify-center gap-1.5 border-l border-inkblue/15 px-3 py-3">
            <span className="flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-ink-mute"><Gauge size={10} />气压</span>
            <span className="num text-[19px] font-semibold leading-none text-inkblue">1024</span>
            <span className="flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-ink-mute"><Droplet size={10} />湿度</span>
            <span className="num text-[19px] font-semibold leading-none text-penred">62%</span>
          </div>
        </div>
      </Rec>

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside={`${item.points.length} 条`} />
            <ol className="space-y-0">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-inkblue/15 py-2.5 last:border-0">
                  <span className="num mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[2px] bg-inkblue-soft font-mono text-[10.5px] font-bold text-inkblue"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(29,92,122,.28)' }}>{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="按时序记录" />
            <ol className="relative ml-1 space-y-0">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-inkblue/25" />}
                  <span className="num relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-paper-light font-mono text-[10px] text-inkblue"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(29,92,122,.35)' }}>{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[3px] bg-penred-soft px-3 py-2 text-[13px] leading-relaxed text-[#7a2b21]"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(168,56,44,.22)' }}>
                  <TriangleAlert size={13} className="mt-[3px] shrink-0 text-penred" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden rounded-[3px] bg-white px-5 py-4"
                style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.14)' }}>
                <span aria-hidden className="pen-note absolute inset-y-0 left-0 w-[3px]" />
                <Quote size={26} className="absolute right-3 top-2 text-inkblue/10" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.85] text-ink-soft"
                  style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>
                  {q.text}
                </blockquote>
                <figcaption className="num relative mt-2 font-mono text-[11px] text-penred/80">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute/60">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative">
            <Strip h={148} seed={2} label="代表帧" />
            <span className="num absolute bottom-2 right-2 rounded-[2px] bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <Rec>
            <div className="py-1.5 pl-[22px] pr-4">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-inkblue/15' : ''}`}>
                  <span className="text-ink-mute">{k}</span><span className="num text-right font-mono text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Rec>

          <Rec>
            <div className="py-3 pl-[22px] pr-4">
              <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-inkblue/70">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-[2px] bg-white/70 px-1.5 py-[1px] font-mono text-[11px] text-ink-soft"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.14)' }}>{t}</span>
                ))}
              </div>
            </div>
          </Rec>

          <a href="#" className={`flex items-center justify-center gap-1.5 rounded-[3px] border py-2 text-[13px] font-medium transition-all hover:brightness-[0.97] ${p.cls}`}>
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
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-inkblue/50" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="field w-full rounded-[3px] py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-ink-mute/60" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <Rec>
        <div className="pl-[22px] pr-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-inkblue/15' : ''}`}>
              <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                <span className="num font-mono">03:12</span><span className="text-ink-mute/40">·</span><span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-ink-mute/60">没有匹配的内容</div>}
        </div>
      </Rec>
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
            <div className={`mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[3px] font-mono text-[11px] font-semibold
              ${m.role === 'user'
                ? 'bg-white/80 text-ink-mute'
                : 'btn-ink text-white'}`}
              style={m.role === 'user' ? { boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.18)' } : undefined}>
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
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex items-center gap-2.5 rounded-[3px] bg-white/80 px-3 py-2 text-[12px] transition-colors hover:bg-white"
                          style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.14)' }}>
                          <span className="num flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-penred font-mono text-[10px] font-bold text-white">{c.n}</span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="num ml-auto shrink-0 font-mono text-[11px] text-ink-mute/70">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-mute/40 transition-all group-hover:translate-x-0.5 group-hover:text-penred" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-ink-mute/40 px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-ink-mute/60" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…"
            className="field flex-1 rounded-[3px] px-3 py-2.5 text-[13px] outline-none placeholder:text-ink-mute/60" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

/* 三支笔：墨水蓝 / 笔尖红 / 湿度绿（字面量映射，不拼类名） */
const HUES = [
  { c: '#1d5c7a', soft: '#e3edf3', line: '#b9d3e0' },
  { c: '#a8382c', soft: '#f6e9e5', line: '#e6c6bd' },
  { c: '#3f6b5a', soft: '#e6efea', line: '#c2d8cd' },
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
            <Rec key={g.name}>
              <div className="overflow-hidden rounded-[3px]">
                <div className="flex items-center gap-2.5 border-b py-3 pl-[26px] pr-5"
                  style={{ background: h.soft, borderColor: h.line }}>
                  <span className="num flex h-[19px] w-[19px] items-center justify-center rounded-[2px] font-mono text-[10.5px] font-bold text-white"
                    style={{ background: h.c }}>{n + 1}</span>
                  <h3 className="text-[14.5px] font-semibold" style={{ color: h.c }}>{g.name}</h3>
                  <span className="num ml-auto font-mono text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
                </div>
                <div className="py-4 pl-[26px] pr-5">
                  <p className="mb-3 text-[13px] leading-[1.75] text-ink-soft">{g.one_line}</p>
                  <p className="relative mb-3.5 rounded-r-[2px] bg-penred-soft py-2 pl-3 pr-2 text-[12.5px] leading-relaxed text-[#7a2b21]">
                    <span aria-hidden className="pen-note absolute inset-y-0 left-0 w-[2px]" />
                    <span className="font-semibold">建议 </span>{g.why}
                  </p>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className="flex items-center gap-2.5 border-b border-inkblue/15 py-2 text-[12.5px] last:border-0">
                        <span className="num w-4 shrink-0 font-mono text-[11px] text-ink-mute/60">{k + 1}</span>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="num ml-auto shrink-0 font-mono text-[11px] text-ink-mute/60">{i.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Rec>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: '#3f6b5a', bar: '#3f6b5a', txt: 'text-ink-mute' },
  run: { dot: '#1d5c7a', bar: '#1d5c7a', txt: 'text-inkblue' },
  fail: { dot: '#a8382c', bar: '#a8382c', txt: 'text-penred' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <Rec>
        <div className="pl-[22px] pr-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-inkblue/15' : ''}`}>
                <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: s.dot }} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                {/* 进度做成走纸上的笔迹段 */}
                <div className="hidden h-[6px] w-[112px] shrink-0 overflow-hidden rounded-[1px] bg-white/70 sm:block"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(42,48,56,.16)' }}>
                  <div className="h-full" style={{ width: `${t.p}%`, background: s.bar, opacity: .82 }} />
                </div>
                <span className={`num w-[76px] shrink-0 text-right font-mono text-[11px] ${s.txt}`}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </Rec>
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
      <aside className="panel sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-[2px] bg-inkblue">
            <PenLine size={12} className="text-white" />
          </span>
          <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`flex w-full items-center gap-2.5 rounded-[3px] py-[7px] pl-2.5 pr-2 text-[13px] transition-all
                ${page === key
                  ? 'nav-mark font-medium text-inkblue'
                  : 'text-ink-soft hover:bg-white/60 hover:text-ink'}`}
              style={page === key ? { boxShadow: 'inset 0 0 0 1px rgba(29,92,122,.18)' } : undefined}>
              <span aria-hidden className={`h-[13px] w-[2px] shrink-0 rounded-full transition-colors ${page === key ? 'bg-penred' : 'bg-transparent'}`} />
              <Icon size={14} className={page === key ? 'text-inkblue' : 'text-ink-mute/70'} />{label}
            </button>
          ))}
        </nav>

        {/* 笔臂 + 墨水瓶 */}
        <div className="mt-auto">
          <PenArm className="animate-sway mx-auto block origin-left" />
          <div className="mt-2 space-y-1.5 px-2.5 text-[11px] leading-relaxed text-ink-mute">
            <div className="num font-mono">4 条 · 2 收藏夹</div>
            <div className="flex items-center gap-1.5">
              网关 <span className="h-1.5 w-1.5 rounded-full bg-moss" /><span className="text-moss">在线</span>
            </div>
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
