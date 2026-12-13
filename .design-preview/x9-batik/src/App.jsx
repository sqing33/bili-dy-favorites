import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Droplets,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { BatikCard, WaxRule, FlowerStamp, HeroArt } from './components/batik.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', dot: 'bg-wax/80' },
  dy: { label: '抖音', dot: 'bg-turmeric' },
}

const TILTS = ['rotate-[-1.2deg]', 'rotate-[0.9deg]', 'rotate-[-0.5deg]']

const MOTIFS = [
  { cloth: 'bt-cloth bt-cloth-flower', swatch: 'bt-swatch-flower', label: '母题 · 花' },
  { cloth: 'bt-cloth bt-cloth-bird', swatch: 'bt-swatch-bird', label: '母题 · 鸟' },
  { cloth: 'bt-cloth bt-cloth-wave', swatch: 'bt-swatch-wave', label: '母题 · 波浪' },
]

const Pill = ({ tone }) => (
  <span className="bt-pill inline-flex items-center gap-1.5 px-2 py-[1px] text-[12px] leading-[1.7]">
    <span className={cn('inline-block h-1 w-1 rounded-full', PLAT[tone].dot)} />
    {PLAT[tone].label}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={cn(
    'inline-flex items-center justify-center gap-1.5 text-[13px] font-medium transition-all',
    small ? 'px-2.5 py-1.5' : 'px-3.5 py-2',
    primary ? 'bt-btn-primary' : 'bt-btn-ghost',
    className
  )}>
    {children}
  </button>
)

const Head = ({ t, sub, acts, kicker }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-2 flex items-center gap-2.5 text-[12px] tracking-[0.18em] text-fade">
        <span className="inline-block h-[4px] w-[4px] rotate-45 bg-turmeric" />
        {kicker || 'INDIGO · BATIK'}
      </div>
      <h1 className="font-serif text-[27px] font-semibold leading-[1.35] tracking-[-0.01em] text-wax">{t}</h1>
      <p className="mt-2 max-w-[620px] text-[13px] leading-[1.8] text-mist">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="inline-block h-[5px] w-[5px] rotate-45 bg-wax/80" />
    <span className="shrink-0 text-[12px] font-semibold tracking-[0.18em] text-mist">{t}</span>
    <WaxRule className="h-[6px] min-w-0 flex-1 text-wax/25" />
    {aside && <span className="shrink-0 text-[12px] text-fade">{aside}</span>}
  </div>
)

const ClothTag = ({ children, tilt = 0 }) => (
  <span className={cn('bt-tag inline-block px-2 py-[1px] text-[12px] leading-[1.7]', TILTS[tilt % TILTS.length])}>
    {children}
  </span>
)

/* ---------------- 条目卡：靛蓝布片 + 白母题边 + 蜡裂 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <BatikCard className="bt-hover group h-full cursor-pointer">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="bt-band h-3.5 w-full shrink-0" />
      <div className="flex items-center gap-2">
        <Pill tone={i.platform} />
        <span className="text-[12px] tabular-nums text-mist">{i.duration}</span>
        <ArrowRight size={14} className="ml-auto -translate-x-1 text-fade opacity-0 transition-all group-hover:translate-x-0 group-hover:text-wax group-hover:opacity-100" />
      </div>
      <div className={cn('font-medium leading-[1.55] text-wax transition-colors group-hover:text-white', large ? 'text-[16px]' : 'text-[14px]')}>
        {i.title}
      </div>
      <div className={cn('text-[#c6c1b4]', large ? 'text-[13px] leading-[1.75]' : 'text-[12.5px] leading-[1.75]')}>
        {i.summary}
      </div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map((t, k) => <ClothTag key={t} tilt={k}>{t}</ClothTag>)}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[12px] text-mist">
        <span>{i.author}</span><span className="text-fade">·</span><span>{i.added}</span>
      </div>
    </button>
  </BatikCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：右侧白花白鸟，左侧标题 */}
      <div className="bt-card relative mb-8 overflow-hidden">
        <HeroArt className="pointer-events-none absolute right-0 top-0 h-full w-[58%]" />
        <div className="bt-hero-veil absolute inset-0" />
        <div className="bt-cracks pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative z-10 px-8 py-9">
          <div className="mb-3 flex items-center gap-2.5 text-[12px] tracking-[0.2em] text-mist">
            <span className="inline-block h-[4px] w-[4px] rotate-45 bg-turmeric" />
            收藏夹知识库 · BATIK INDIGO
          </div>
          <h1 className="font-serif text-[34px] font-semibold leading-[1.25] tracking-[-0.01em] text-wax sm:text-[40px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3 max-w-[440px] text-[13.5px] leading-[1.85] text-[#c9c4b6]">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-7 flex items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={14} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
          </div>
          <div className="mt-5 flex items-center gap-2 text-[12px] text-fade">
            <span className="inline-block h-1 w-1 rounded-full bg-turmeric" />
            最近同步 · 2 小时前 · 4 条卡片已就绪
          </div>
        </div>
      </div>

      {/* bento：左侧大卡 + 右侧 320px 竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <BatikCard className="bt-hover lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-semibold tracking-[0.16em] text-mist">最近入库</span>
              <span className="text-[12px] tabular-nums text-fade">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-[10px] bg-dye shadow-[inset_0_0_0_1px_rgba(242,237,224,.18)]">
                <span className="bt-print-flower absolute inset-0 opacity-70" />
                <span className="bt-cracks absolute inset-0 opacity-45" />
                <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-wax/95 shadow-[0_10px_24px_-12px_rgba(0,0,0,.9)] transition-transform duration-300 group-hover:scale-110">
                  <Play size={16} className="ml-0.5 text-dye" fill="currentColor" />
                </span>
                <span className="absolute bottom-2.5 right-2.5 z-10 rounded-[4px] bg-night/80 px-2 py-0.5 text-[12px] text-wax shadow-[inset_0_0_0_1px_rgba(242,237,224,.2)]">{first.duration}</span>
                <span className="absolute left-2.5 top-2.5 z-10"><Pill tone={first.platform} /></span>
                <span className="absolute right-3 top-3 z-10 text-[12px] tracking-[0.16em] text-wax/60">WAX RESIST</span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-wax transition-colors group-hover:text-white">{first.title}</div>
              <div className="mt-1.5 text-[13px] leading-[1.8] text-[#c6c1b4]">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map((t, k) => <ClothTag key={t} tilt={k}>{t}</ClothTag>)}
              </div>
            </button>
          </div>
        </BatikCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <BatikCard>
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: ITEMS.length, Icon: Hash, tone: 'text-wax' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-wax' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-fade' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-wax/10')}>
                  <span className="flex items-center gap-1.5 text-[12px] text-mist"><Icon size={12} />{k}</span>
                  <span className={cn('font-serif text-[27px] font-semibold leading-none tabular-nums', tone)}>{v}</span>
                </div>
              ))}
            </div>
          </BatikCard>

          <BatikCard className="bt-cloth bt-cloth-bird bt-hover flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[12px] font-semibold tracking-[0.16em] text-mist">归纳</span>
                  <ChevronRight size={14} className="text-fade transition-all group-hover:translate-x-0.5 group-hover:text-wax" />
                </div>
                <div className="text-[13px] leading-[1.8] text-[#c6c1b4]">
                  已分成 <span className="font-semibold text-wax">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                {['bg-wax/80', 'bg-wax/50', 'bg-wax/25'].map(c => (
                  <span key={c} className={cn('h-1 flex-1 rounded-full', c)} />
                ))}
              </div>
            </button>
          </BatikCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情：白圈要点 + 连续蜡线步骤 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} kicker="ENTRY · 蜡染样本" acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" aside="白圈为防染标记" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-wax/10 py-3 last:border-0">
                  <span className="bt-ring mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[12px] font-semibold">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.8] text-[#cfc9bb]">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" aside="一道连续的蜡线" />
            <ol className="relative">
              <svg className="pointer-events-none absolute bottom-[12px] left-[7px] top-[12px] w-[8px] text-wax/35"
                viewBox="0 0 8 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 0C1 12 7 24 4 36S1 60 4 72 7 88 4 100"
                  fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  <span className="relative z-10 mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-wax text-[12px] font-semibold text-dye shadow-[inset_0_0_0_1px_rgba(20,33,61,.28)]">{n + 1}</span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.8] text-[#cfc9bb]">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[8px] bg-night/40 px-3 py-2 text-[13px] leading-[1.8] text-[#d9c9a6] shadow-[inset_0_0_0_1px_rgba(200,149,47,.28)]">
                  <AlertTriangle size={14} className="mt-[3px] shrink-0 text-turmeric" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="bt-wax relative my-3 overflow-hidden px-5 py-4">
                <Quote size={28} className="absolute right-3 top-2 text-dye/15" fill="currentColor" />
                <blockquote className="relative font-serif text-[14px] leading-[1.9] text-dye">{q.text}</blockquote>
                <figcaption className="relative mt-2 flex items-center gap-2 text-[12px] text-dye/70">
                  <span className="inline-block h-[4px] w-[4px] rotate-45 bg-turmeric" />— {q.t}
                </figcaption>
              </figure>
            )) : <p className="text-[13px] text-fade">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[12px] bg-dye shadow-[inset_0_0_0_1px_rgba(242,237,224,.2)]">
            <span className="bt-print-wave absolute inset-0 opacity-70" />
            <span className="bt-cracks absolute inset-0 opacity-45" />
            <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-wax/95 shadow-[0_10px_24px_-14px_rgba(0,0,0,.9)]">
              <Play size={15} className="ml-0.5 text-dye" fill="currentColor" />
            </span>
            <span className="absolute bottom-2 right-2 z-10 rounded-[4px] bg-night/80 px-2 py-0.5 text-[12px] text-wax shadow-[inset_0_0_0_1px_rgba(242,237,224,.2)]">{item.duration}</span>
            <span className="absolute left-2 top-2 z-10"><Pill tone={item.platform} /></span>
            <span className="absolute right-3 top-3 z-10 text-[12px] tracking-[0.14em] text-wax/60">封面 / 代表帧</span>
          </div>

          <BatikCard>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-wax/10')}>
                  <span className="text-mist">{k}</span><span className="text-right text-wax/90">{v}</span>
                </div>
              ))}
            </div>
          </BatikCard>

          <BatikCard>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-2 text-[12px] tracking-[0.14em] text-fade">
                <span className="inline-block h-[4px] w-[4px] rotate-45 bg-wax/70" />标签
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t, k) => <ClothTag key={t} tilt={k}>{t}</ClothTag>)}
              </div>
            </div>
          </BatikCard>

          <a href="#" className="bt-btn-ghost flex items-center justify-center gap-1.5 py-2.5 text-[13px] font-medium">
            在原站打开 <ExternalLink size={13} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索：布面局部 + 白蜡底靛字 mark ---------------- */

const Highlight = ({ text, q }) => {
  if (!q) return <>{text}</>
  const parts = text.split(q)
  return (
    <>
      {parts.map((p, n) => (
        <React.Fragment key={n}>{n > 0 && <mark>{q}</mark>}{p}</React.Fragment>
      ))}
    </>
  )
}

const TERMS = ['显存', '量化', '碰撞', '雾效', 'NPC']

function SearchPage() {
  const [q, setQ] = useState('显存')
  const needle = q.trim()
  const hits = ITEMS.filter(i => !needle
    || i.title.includes(needle)
    || i.summary.includes(needle)
    || i.tags.some(t => t.includes(needle))
    || i.points.some(p => p.includes(needle)))
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段 · 像把布面局部放大来看" kicker="SEARCH · 布面局部" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fade" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="bt-field w-full py-2.5 pl-9 pr-3 text-[13px]" />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <BatikCard className="bt-cloth bt-cloth-flower">
        <div className="px-5 py-2">
          <div className="flex items-center justify-between border-b border-wax/10 py-2.5 text-[12px] text-fade">
            <span>命中 {hits.length} 条 · 摘录来自字幕</span>
            <span className="tracking-[0.14em]">CLOTH · 局部</span>
          </div>
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b border-dashed border-wax/15')}>
              <div className="mb-1.5 flex items-center gap-2 text-[12px] text-mist">
                <Pill tone={i.platform} />
                <span className="tabular-nums">{i.duration}</span>
                <span className="text-fade">·</span>
                <span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium leading-[1.7] text-wax">
                <Highlight text={i.title} q={needle} />
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-[#c6c1b4]">
                …<Highlight text={i.summary} q={needle} />；<Highlight text={i.points[0]} q={needle} />…
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-fade">没有匹配的内容</div>}
        </div>
      </BatikCard>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <BatikCard>
          <div className="px-4 py-3.5">
            <div className="mb-2 text-[12px] tracking-[0.16em] text-fade">常用词</div>
            <div className="flex flex-wrap gap-1.5">
              {TERMS.map((t, k) => (
                <button key={t} type="button" onClick={() => setQ(t)} className={cn('bt-tag inline-block px-2 py-[1px] text-[12px] leading-[1.7] transition-transform hover:-translate-y-[1px]', TILTS[k % TILTS.length])}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </BatikCard>
        <BatikCard>
          <div className="px-4 py-3.5 text-[12.5px] leading-[1.85] text-[#c6c1b4]">
            <div className="mb-1.5 text-[12px] tracking-[0.16em] text-fade">检索范围</div>
            标题、摘要、标签与要点全文都会参与匹配；不做分词，输入连续中文子串即可。点击上方常用词可快速换一次布面。
          </div>
        </BatikCard>
      </div>
    </>
  )
}

/* ---------------- 问答：蜡白布签提问，靛蓝布回答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" kicker="ASK · 蜡白与靛蓝" />
      <div className="max-w-[760px] space-y-7">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold',
              m.role === 'user' ? 'bt-wax text-dye' : 'bt-ring')}>
              {m.role === 'user' ? '我' : 'AI'}
            </span>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <div className="bt-wax max-w-[560px] px-4 py-3">
                  <div className="mb-1 flex items-center gap-2 text-[12px] tracking-[0.14em] text-dye/60">
                    <span className="inline-block h-[4px] w-[4px] rotate-45 bg-turmeric" />蜡白布签 · 提问
                  </div>
                  <p className="text-[13.5px] leading-[1.8] text-dye">{m.text}</p>
                </div>
              ) : (
                <BatikCard className="bt-cloth bt-cloth-flower overflow-hidden">
                  <div className="px-4 pb-4 pt-3.5">
                    <div className="mb-2.5 flex items-center gap-2 text-[12px] tracking-[0.14em] text-mist">
                      <span className="inline-block h-1 w-1 rounded-full bg-turmeric" />靛蓝布 · 回答
                    </div>
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-[#d5cfc0] last:mb-0">{p}</p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-4 space-y-1.5">
                        <div className="mb-1.5 text-[12px] tracking-[0.14em] text-fade">小布片 · 出处</div>
                        {m.cites.map(c => (
                          <div key={c.n} className="bt-tag group flex items-center gap-2.5 px-2.5 py-1.5 transition-transform hover:-translate-y-[1px]">
                            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-dye text-[12px] font-semibold text-wax">{c.n}</span>
                            <span className="min-w-0 flex-1 truncate text-[12px] font-medium">{c.title}</span>
                            <span className="shrink-0 text-[12px] text-dye/70">{c.t}</span>
                            <ChevronRight size={13} className="-mr-0.5 shrink-0 text-dye/50 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3.5 inline-flex items-center gap-2 border border-dashed border-wax/25 px-2.5 py-1 text-[12px] text-mist">
                        <span className="inline-block h-1 w-1 rounded-full bg-wax/60" />无出处 · 资料里没有
                      </div>
                    )}
                  </div>
                </BatikCard>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…" className="bt-field flex-1 px-3 py-2.5 text-[13px]" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三块印不同母题的布 ---------------- */

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02" kicker="GROUPS · 三块印花布"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const m = MOTIFS[n % MOTIFS.length]
          return (
            <BatikCard key={g.name} className={cn(m.cloth, 'overflow-hidden')}>
              <div className="flex items-center gap-3 border-b border-wax/15 px-5 py-3.5">
                <span className={cn('inline-block h-11 w-11 shrink-0', m.swatch)} />
                <div className="min-w-0">
                  <div className="text-[12px] tracking-[0.16em] text-fade">{m.label}</div>
                  <h3 className="truncate font-serif text-[16px] font-semibold leading-[1.5] text-wax">{g.name}</h3>
                </div>
                <span className="ml-auto shrink-0 text-[12px] text-mist">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-[#cfc9bb]">{g.one_line}</p>
                <p className="mb-4 flex gap-2 rounded-[8px] bg-night/35 px-3 py-2 text-[12.5px] leading-[1.8] text-[#ded3ba] shadow-[inset_0_0_0_1px_rgba(242,237,224,.12)]">
                  <span className="mt-[6px] inline-block h-1.5 w-1.5 shrink-0 rotate-45 bg-turmeric" />
                  <span><span className="font-semibold text-wax">建议 </span>{g.why}</span>
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className={cn('flex items-center gap-2.5 py-2.5 text-[13px]', k < g.ids.length - 1 && 'border-b border-wax/10')}>
                      <span className="w-4 shrink-0 text-[12px] tabular-nums text-fade">{k + 1}</span>
                      <Pill tone={i.platform} />
                      <span className="truncate text-wax/90">{i.title}</span>
                      <span className="ml-auto shrink-0 text-[12px] tabular-nums text-fade">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </BatikCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务：靛蓝染液上升，白蜡线推进 ---------------- */

const ST = {
  ok: { dot: 'bg-wax/85', fill: 'bt-dye-fill', txt: 'text-mist', label: '已入库' },
  run: { dot: 'bg-turmeric bt-pulse', fill: 'bt-dye-fill bt-dye-run', txt: 'text-wax', label: '染色中' },
  fail: { dot: 'border border-wax/60 bg-transparent', fill: 'bt-dye-fill bt-dye-fail', txt: 'text-wax/70', label: '中断' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败 · 进度以靛蓝染液上升表示，液面顶端的白蜡线即当前进度"
        kicker="TASKS · 染缸" acts={<Btn>重试失败</Btn>} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_284px]">
        <BatikCard>
          <div className="px-5">
            <div className="flex items-center justify-between border-b border-wax/10 py-2.5 text-[12px] text-fade">
              <span>队列</span><span className="tracking-[0.14em]">4 个任务</span>
            </div>
            {TASKS.map((t, n) => {
              const s = ST[t.s]
              return (
                <div key={n} className={cn('flex items-center gap-3 py-3.5 text-[13px]', n < TASKS.length - 1 && 'border-b border-wax/10')}>
                  <span className={cn('h-[8px] w-[8px] shrink-0 rounded-full', s.dot)} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-wax/90">{t.n}</div>
                    <div className={cn('mt-0.5 text-[12px]', s.txt)}>{s.label}</div>
                  </div>
                  <div className="bt-dye-track hidden h-[6px] w-[128px] shrink-0 overflow-hidden sm:block">
                    <span className={cn('block h-full', s.fill)} style={{ width: `${t.p}%` }} />
                  </div>
                  <span className={cn('w-[64px] shrink-0 text-right text-[12px] tabular-nums', s.txt)}>{t.m}</span>
                </div>
              )
            })}
          </div>
        </BatikCard>

        <div className="space-y-3">
          <BatikCard className="bt-cloth bt-cloth-wave">
            <div className="p-4">
              <div className="mb-3 flex items-center gap-2 text-[12px] tracking-[0.16em] text-mist"><Droplets size={13} />染缸状态</div>
              {[
                { k: '完成', v: '2', c: 'text-wax' },
                { k: '进行中', v: '1', c: 'text-wax' },
                { k: '失败', v: '1', c: 'text-wax/60' },
              ].map(({ k, v, c }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2', n < arr.length - 1 && 'border-b border-wax/10')}>
                  <span className="text-[12px] text-mist">{k}</span>
                  <span className={cn('font-serif text-[24px] font-semibold leading-none tabular-nums', c)}>{v}</span>
                </div>
              ))}
            </div>
          </BatikCard>
          <BatikCard>
            <div className="p-4 text-[12.5px] leading-[1.85] text-[#c6c1b4]">
              <div className="mb-1.5 text-[12px] tracking-[0.16em] text-fade">说明</div>
              靛蓝液面每上升一格，代表一个处理阶段完成；液面顶端的白蜡线就是当前进度。失败的任务会留在队列里，可重试，不会清空已生成的卡片。
            </div>
          </BatikCard>
        </div>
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
    <div className="flex min-h-screen">
      <aside className="bt-side sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <FlowerStamp className="h-8 w-8 shrink-0" />
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-wide text-wax">收藏夹知识库</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] tracking-[0.14em] text-fade">
              BATIK · X9
              <span className="inline-block h-1 w-1 rounded-full bg-turmeric" />
            </div>
          </div>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key
            return (
              <button key={key} onClick={() => setPage(key)}
                className={cn('group flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-[13px] transition-colors',
                  active ? 'bg-wax/5 text-wax' : 'text-mist hover:bg-wax/5 hover:text-wax')}>
                <Icon size={15} className={active ? 'text-wax' : 'text-fade transition-colors group-hover:text-mist'} />
                <span className={active ? 'font-medium' : ''}>{label}</span>
                {active && <WaxRule className="ml-auto h-[6px] w-5 shrink-0 text-wax/90" />}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-2 px-2.5 text-[12px] leading-[1.8] text-fade">
          <div className="flex items-center justify-between">
            <span>4 条 · 2 收藏夹</span>
            <span className="tracking-[0.14em]">X9</span>
          </div>
          <div className="flex items-center gap-1.5">
            网关 <span className="inline-block h-1.5 w-1.5 rounded-full bg-wax/80" /><span className="text-mist">在线</span>
          </div>
          <div className="h-px w-full bg-wax/10" />
          <div className="flex items-center gap-1.5 tracking-[0.14em]">
            <span className="inline-block h-1 w-1 rotate-45 bg-wax/40" />INDIGO / WAX
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="bt-page">
          {page === 'index' && <Index go={go} />}

          {page === 'items' && <ItemsPage go={go} />}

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

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <>
      <Head t="条目" sub={`共 4 条 · 当前显示 ${list.length} 条，每一条都是一块独立的靛蓝布片`}
        kicker="ITEMS · 布片" acts={
          <>
            {[['all', '全部'], ['bili', 'B站'], ['dy', '抖音']].map(([k, label]) => (
              <Btn key={k} small primary={f === k} onClick={() => setF(k)}>{label}</Btn>
            ))}
          </>
        } />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}
