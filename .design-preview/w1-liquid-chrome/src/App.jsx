import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Droplets,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { ChromeCard, LiquidChrome } from './components/chrome.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 平台徽章：低饱和虹彩只出现在描边上 */
const PLAT = {
  bili: { label: 'B站', cls: 'border-iris-violet/30 bg-iris-violet/10 text-[#d8cef2]' },
  dy: { label: '抖音', cls: 'border-iris-rose/30 bg-iris-rose/10 text-[#f0d2dc]' },
}

const Pill = ({ children, tone }) => (
  <span className={cn(
    'inline-flex items-center rounded-full border px-2 py-[1px] text-[11px] font-medium',
    PLAT[tone]?.cls || 'border-chrome-400/20 bg-white/5 text-ink-mute'
  )}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={cn(
    'inline-flex items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-medium transition-all',
    small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
    primary ? 'lq-btn-chrome font-semibold' : 'lq-btn-ghost',
    className
  )}>
    {children}
  </button>
)

/* 页头：铬字标题 */
const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="chrome-text text-[26px] font-semibold leading-[1.3] tracking-[-0.01em]">{t}</h1>
      <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 小节标题：铬珠 + 逐渐隐没的金属细线（全站 signature） */
const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="lq-bead h-[6px] w-[6px]" />
    <span className="shrink-0 text-[11px] font-semibold tracking-[0.16em] text-ink-mute">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-line-hi via-line to-transparent" />
    {aside && <span className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-ink-faint">{aside}</span>}
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <ChromeCard className="lq-hover group h-full cursor-pointer">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[11px] text-ink-faint">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-ink-faint opacity-0 transition-all group-hover:translate-x-0 group-hover:text-chrome-100 group-hover:opacity-100" />
      </div>
      <div className={cn('font-medium leading-[1.5] text-ink transition-colors group-hover:text-white', large ? 'text-[15.5px]' : 'text-[14px]')}>{i.title}</div>
      <div className={cn('text-ink-soft', large ? 'text-[13px] leading-[1.7]' : 'text-[12.5px] leading-[1.7]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-[5px] border border-chrome-400/10 bg-white/5 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-faint">
        <span>{i.author}</span><span className="text-chrome-500/40">·</span><span>{i.added}</span>
      </div>
    </button>
  </ChromeCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：液态铬球在右后方缓慢融合 / 分离，文字永远不进滤镜 */}
      <div className="lq-card relative mb-8 overflow-hidden rounded-[14px]">
        <LiquidChrome id="hero" className="absolute inset-y-0 right-0 h-full w-[70%] opacity-95" />
        <div className="lq-hero-veil absolute inset-0" />
        <div className="relative z-10 px-8 py-9">
          <div className="mb-3 flex items-center gap-2 font-mono text-[10.5px] tracking-[0.18em] text-ink-mute">
            <span className="lq-bead h-[5px] w-[5px]" />收藏夹知识库 · LIQUID CHROME
          </div>
          <h1 className="chrome-text max-w-[560px] text-[32px] font-semibold leading-[1.22] tracking-[-0.015em] sm:text-[38px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3 max-w-[520px] text-[13.5px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 font-mono text-[10px] tracking-[0.1em] text-ink-faint">SYNC · 2H AGO</span>
          </div>
        </div>
      </div>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <ChromeCard className="lq-hover lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10.5px] tracking-[0.16em] text-ink-mute">最近入库</span>
              <span className="font-mono text-[11px] text-ink-faint">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="lq-pool relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-[10px] border border-chrome-300/10">
                <span className="lq-orb absolute left-1/2 top-1/2 h-[150px] w-[280px] animate-pool-drift" />
                <span className="absolute inset-x-8 bottom-5 h-px bg-gradient-to-r from-transparent via-chrome-200/25 to-transparent" />
                <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-chrome-100/40 bg-black/60 shadow-bead transition-transform duration-300 group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-chrome-100" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 z-10 rounded-[5px] border border-white/10 bg-black/60 px-1.5 py-0.5 font-mono text-[11px] text-chrome-200">{first.duration}</span>
                <span className="absolute left-2 top-2 z-10"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
                <span className="absolute right-3 top-3 z-10 font-mono text-[9px] tracking-[0.14em] text-ink-faint">CHROME POOL</span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-white">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.7] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[5px] border border-chrome-400/10 bg-white/5 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </ChromeCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标竖排 */}
          <ChromeCard className="rounded-[10px]">
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'chrome' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'ok' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'ink' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-white/5')}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={cn(
                    'text-[24px] font-semibold leading-none tabular-nums',
                    tone === 'chrome' && 'chrome-text',
                    tone === 'ok' && 'text-ok',
                    tone === 'ink' && 'text-ink'
                  )}>{v}</span>
                </div>
              ))}
            </div>
          </ChromeCard>

          {/* 右列第二块：归纳摘要 */}
          <ChromeCard className="lq-hover flex-1 rounded-[14px]">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[10.5px] tracking-[0.16em] text-ink-mute">归纳</span>
                  <ChevronRight size={13} className="text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-chrome-100" />
                </div>
                <div className="text-[13px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                {['#b9a8e8', '#a8d8e8', '#e8b3c4'].map(c => (
                  <span key={c} className="h-1 flex-1 rounded-full" style={{ background: c, opacity: .7 }} />
                ))}
              </div>
            </button>
          </ChromeCard>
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
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-white/5 py-2.5 last:border-0">
                  <span className="lq-rim mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[6px] font-mono text-[10.5px] font-bold text-chrome-200">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.78] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-gradient-to-b from-chrome-400/30 to-line" />}
                  <span className="lq-bead relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center font-mono text-[9.5px] font-bold text-[#15151a]">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[9px] border border-warn/25 bg-warn/10 px-3 py-2 text-[13px] leading-[1.7] text-[#e6d6b4]">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-warn" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden rounded-[12px] border border-chrome-300/10 bg-white/5 px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-white/10" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.85] text-ink-soft"
                  style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] text-ink-faint">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-faint">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="lq-pool relative flex aspect-video items-center justify-center overflow-hidden rounded-[12px] border border-chrome-300/10">
            <LiquidChrome id="cover" className="absolute inset-0 h-full w-full opacity-80" />
            <span className="relative z-10 font-mono text-[10px] tracking-[0.12em] text-ink-faint">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 z-10 rounded-[5px] border border-white/10 bg-black/60 px-1.5 py-0.5 font-mono text-[11px] text-chrome-200">{item.duration}</span>
            <span className="absolute left-2 top-2 z-10"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <ChromeCard>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-white/5')}>
                  <span className="text-ink-mute">{k}</span><span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </ChromeCard>

          <ChromeCard>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-ink-mute">
                <span className="lq-bead h-[4px] w-[4px]" />标签
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-[5px] border border-chrome-400/10 bg-white/5 px-1.5 py-[1px] text-[11px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </ChromeCard>

          <a href="#" className="lq-btn-ghost flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-[13px] font-medium">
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
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="lq-field w-full py-2.5 pl-9 pr-3 text-[13px]" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <ChromeCard>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn(
              'group -mx-2 rounded-[8px] px-2 py-3.5 transition-colors hover:bg-white/5',
              n < hits.length - 1 && 'border-b border-white/5'
            )}>
              <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                <span className="font-mono">03:12</span><span className="text-chrome-500/40">·</span><span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.7] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-ink-faint">没有匹配的内容</div>}
        </div>
      </ChromeCard>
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
            {m.role === 'user' ? (
              <span className="lq-rim mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[8px] text-[11px] font-semibold text-ink-mute">我</span>
            ) : (
              <span className="lq-bead mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center font-mono text-[10px] font-bold text-[#15151a]">AI</span>
            )}
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.75] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 space-y-1.5">
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex items-center gap-2.5 rounded-[9px] border border-white/10 bg-white/5 px-3 py-2 text-[12px] transition-colors hover:border-chrome-200/30 hover:bg-white/10">
                          <span className="lq-bead flex h-[17px] w-[17px] shrink-0 items-center justify-center font-mono text-[9px] font-bold text-[#15151a]">{c.n}</span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-faint">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-chrome-100" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-[7px] border border-dashed border-chrome-400/20 px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="lq-bead h-[4px] w-[4px]" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…" className="lq-field flex-1 px-3 py-2.5 text-[13px]" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const HUES = [
  { c: '#b9a8e8', ink: '#d8cef2', soft: 'rgba(185,168,232,.07)', line: 'rgba(185,168,232,.22)' },
  { c: '#a8d8e8', ink: '#cfeaf3', soft: 'rgba(168,216,232,.06)', line: 'rgba(168,216,232,.20)' },
  { c: '#e8b3c4', ink: '#f3d3dd', soft: 'rgba(232,179,196,.06)', line: 'rgba(232,179,196,.20)' },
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
            <ChromeCard key={g.name} className="overflow-hidden">
              <div>
                <div className="flex items-center gap-2.5 border-b px-5 py-3"
                  style={{ background: h.soft, borderColor: h.line }}>
                  <span className="flex h-[19px] w-[19px] items-center justify-center rounded-[6px] font-mono text-[10.5px] font-bold text-night"
                    style={{ background: h.c }}>{n + 1}</span>
                  <h3 className="text-[14.5px] font-semibold" style={{ color: h.ink }}>{g.name}</h3>
                  <span className="ml-auto font-mono text-[11px] text-ink-mute">{g.ids.length} 条</span>
                </div>
                <div className="px-5 py-4">
                  <p className="mb-3 text-[13px] leading-[1.75] text-ink-soft">{g.one_line}</p>
                  <p className="mb-3.5 rounded-r-[6px] border-l-2 border-warn bg-warn/5 py-2 pl-3 pr-2 text-[12.5px] leading-[1.7] text-[#e6d6b4]">
                    <span className="font-semibold text-warn">建议 </span>{g.why}
                  </p>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className={cn('flex items-center gap-2.5 py-2 text-[12.5px]', k < g.ids.length - 1 && 'border-b border-white/5')}>
                        <span className="w-4 shrink-0 font-mono text-[11px] text-ink-faint">{k + 1}</span>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-faint">{i.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </ChromeCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-ok', bar: '', txt: 'text-ink-mute' },
  run: { dot: 'bg-warn animate-soft-pulse', bar: 'lq-bar-run', txt: 'text-warn' },
  fail: { dot: 'bg-fail', bar: 'lq-bar-fail', txt: 'text-fail' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <ChromeCard>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn(
                'flex items-center gap-3 py-3 text-[13px] transition-colors hover:bg-white/5',
                n < TASKS.length - 1 && 'border-b border-white/5'
              )}>
                <span className={cn('h-[7px] w-[7px] shrink-0 rounded-full', s.dot)} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className={cn('lq-bar hidden h-[3px] w-[112px] shrink-0 sm:block', s.bar)}>
                  <i style={{ width: `${t.p}%` }} />
                </div>
                <span className={cn('w-[62px] shrink-0 text-right font-mono text-[11px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </ChromeCard>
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
      <aside className="lq-metal sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-white/5 px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <span className="lq-bead flex h-[26px] w-[26px] items-center justify-center">
            <Droplets size={13} className="text-[#15151a]" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</div>
            <div className="mt-0.5 font-mono text-[8.5px] tracking-[0.18em] text-ink-faint">LIQUID CHROME</div>
          </div>
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={cn(
                'group flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-[7px] text-[13px] transition-all',
                page === key
                  ? 'lq-rim font-medium text-ink'
                  : 'text-ink-soft hover:bg-white/5 hover:text-ink'
              )}>
              <Icon size={14} className={page === key ? 'text-chrome-100' : 'text-ink-faint transition-colors group-hover:text-ink-mute'} />
              {label}
              {page === key && <span className="lq-bead ml-auto h-[5px] w-[5px]" />}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-2 px-2.5 text-[11px] leading-relaxed text-ink-mute">
          <div className="flex items-center justify-between">
            <span>4 条 · 2 收藏夹</span>
            <span className="font-mono text-[9px] tracking-[0.14em] text-ink-faint">W1</span>
          </div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 rounded-full bg-ok" /><span className="text-ok">在线</span>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-chrome-400/30 via-iris-violet/20 to-transparent" />
          <div className="font-mono text-[9px] tracking-[0.16em] text-ink-faint">CHROME / GRAPHITE</div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-rise">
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
        </div>
      </main>
    </div>
  )
}
