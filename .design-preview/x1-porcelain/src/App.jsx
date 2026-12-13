import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Bloom, CobaltRule, FootBand, MiniMark, PorcelainDisc, PorcelainPlate, Seal, VineBand, VineCorner,
} from './components/porcelain.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 平台小签：B站用青花，抖音用淡青 */
const PLAT = {
  bili: { label: 'B站', cls: 'border-cobalt-600/25 bg-cobalt-50 text-cobalt-700' },
  dy: { label: '抖音', cls: 'border-celadon-500/35 bg-celadon-100 text-celadon-700' },
}

const SHARD_RADII = ['16px 5px 14px 6px', '5px 16px 6px 14px', '14px 6px 16px 5px', '6px 14px 5px 16px']
const GROUP_SEALS = ['壹', '贰', '叁']

const Pill = ({ children, tone }) => (
  <span className={cn(
    'inline-flex items-center rounded-[3px] border px-2 py-[1px] text-[10.5px] font-medium leading-[1.6]',
    PLAT[tone]?.cls || 'border-porcelain-400 bg-porcelain-100 text-ink-mute'
  )}>
    {children}
  </span>
)

const Tag = ({ children }) => (
  <span className="cobalt-chip inline-flex items-center px-1.5 py-[1px] text-[10.5px] leading-[1.6]">{children}</span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-medium transition-all active:translate-y-px',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary ? 'cobalt-btn' : 'ghost-btn',
      className
    )}
  >
    {children}
  </button>
)

const Head = ({ t, sub, acts, eyebrow, seal = '阅' }) => (
  <header className="mb-7">
    <div className="flex items-start justify-between gap-8">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-cobalt-600/60">
          <Seal ch={seal} size="sm" />
          <span className="truncate">{eyebrow || 'PORCELAIN ARCHIVE'}</span>
        </div>
        <h1 className="font-serif text-[25px] font-semibold leading-[1.4] tracking-[-0.01em] text-ink">{t}</h1>
        <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-mute">{sub}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
    </div>
    <CobaltRule className="mt-5" />
  </header>
)

const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-2.5">
    <Bloom size={12} className="text-cobalt-600/65" />
    <span className="shrink-0 text-[11px] font-semibold tracking-[0.16em] text-ink-mute">{t}</span>
    <span className="ml-1 flex flex-1 flex-col gap-[3px]">
      <span className="h-px bg-gradient-to-r from-cobalt-600/25 to-transparent" />
      <span className="h-px bg-gradient-to-r from-cobalt-600/10 to-transparent" />
    </span>
    {aside && <span className="shrink-0 font-mono text-[9px] tracking-[0.16em] text-cobalt-600/40">{aside}</span>}
  </div>
)

/* ---------------- 条目卡：白瓷片，顶上一道缠枝 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <article className="glaze-card glaze-hover group relative h-full overflow-hidden rounded-[16px]">
    <VineBand className="opacity-60" />
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 px-4 pb-3.5 pt-3 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[10.5px] text-ink-faint">{i.duration}</span>
        <ArrowRight
          size={13}
          className="ml-auto -translate-x-1 text-cobalt-600/40 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
        />
      </div>
      <div className={cn(
        'font-medium leading-[1.55] text-ink transition-colors group-hover:text-cobalt-700',
        large ? 'text-[15.5px]' : 'text-[14px]'
      )}>
        {i.title}
      </div>
      <div className={cn('text-ink-soft', large ? 'text-[13px] leading-[1.7]' : 'text-[12.5px] leading-[1.7]')}>
        {i.summary}
      </div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-faint">
        <span>{i.author}</span><span className="text-cobalt-600/30">·</span><span>{i.added}</span>
      </div>
    </button>
  </article>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  const metrics = [
    { k: '条目', v: ITEMS.length, Icon: Hash, num: 'text-cobalt-700' },
    { k: '已生成卡片', v: ITEMS.length, Icon: Check, num: 'text-cobalt-700' },
    { k: '待处理', v: 0, Icon: Clock, num: 'text-ink-faint' },
  ]

  return (
    <>
      {/* hero：左标题，右青花瓷盘 */}
      <section className="glaze-card relative mb-7 overflow-hidden rounded-[20px]">
        <span aria-hidden className="crackle pointer-events-none absolute inset-0 opacity-60" />
        <VineCorner className="pointer-events-none absolute -right-2 -top-2 h-[92px] w-[92px] opacity-50" />
        <div className="relative flex items-center gap-7 px-8 py-9 xl:px-10">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-cobalt-600/65">
              <Seal ch="青" size="sm" />
              <span>收藏夹知识库</span>
              <span className="h-[3px] w-[3px] rounded-full bg-cobalt-600/30" />
              <span>PORCELAIN ARCHIVE</span>
            </div>
            <h1 className="max-w-[560px] font-serif text-[31px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink xl:text-[38px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[520px] text-[13.5px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-2 font-mono text-[10px] tracking-[0.12em] text-ink-faint">SYNC · 2H AGO</span>
            </div>
          </div>
          <div className="hidden shrink-0 lg:block">
            <PorcelainPlate className="w-[236px] xl:w-[300px]" />
          </div>
        </div>
        <div aria-hidden className="relative h-4">
          <span className="absolute inset-x-8 top-0 h-px bg-cobalt-600/20" />
          <span className="absolute inset-x-12 top-[4px] h-px bg-cobalt-600/10" />
          <span className="absolute inset-x-0 bottom-0 h-[6px] bg-gradient-to-b from-cobalt-600/5 to-transparent" />
        </div>
      </section>

      {/* bento：左侧大卡 + 右侧 320px 竖排两块 */}
      <div className="mb-8 flex flex-col gap-3.5 lg:flex-row">
        <section className="glaze-card relative overflow-hidden rounded-[18px] lg:flex-[2]">
          <VineBand className="opacity-70" />
          <div className="flex h-full flex-col px-5 pb-4 pt-3.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.16em] text-ink-mute">
                <Bloom size={11} className="text-cobalt-600/60" />最近入库
              </span>
              <span className="font-mono text-[10.5px] text-ink-faint">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="glaze-inset relative mb-4 flex h-[210px] items-center justify-center overflow-hidden">
                <PorcelainDisc className="absolute left-1/2 top-1/2 w-[176px] -translate-x-1/2 -translate-y-1/2 opacity-90" />
                <span className="play-ring relative flex h-11 w-11 items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-cobalt-700" fill="currentColor" />
                </span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
                <span className="absolute right-2 top-2 font-mono text-[9px] tracking-[0.16em] text-cobalt-600/45">GLAZE FRAME</span>
                <span className="absolute bottom-2 right-2 rounded-[3px] bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft shadow-[inset_0_0_0_1px_rgba(30,79,143,.12)]">{first.duration}</span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-cobalt-700">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.7] text-ink-soft">{first.summary}</div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
              <div className="mt-auto flex items-center gap-2.5 pt-3 text-[11px] text-ink-faint">
                <span>{first.author}</span><span className="text-cobalt-600/30">·</span><span>{first.added}</span>
                <ArrowRight size={13} className="ml-auto -translate-x-1 text-cobalt-600/40 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </div>
              <FootBand className="mt-3" />
            </button>
          </div>
        </section>

        <div className="flex flex-col gap-3.5 lg:w-[320px] lg:shrink-0">
          <section className="glaze-card rounded-[16px] px-4 py-1.5">
            {metrics.map(({ k, v, Icon, num }, n, arr) => (
              <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-cobalt-600/10')}>
                <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} className="text-cobalt-600/50" />{k}</span>
                <span className={cn('font-serif text-[25px] font-semibold leading-none tabular-nums', num)}>{v}</span>
              </div>
            ))}
          </section>

          <section className="glaze-card flex-1 rounded-[16px]">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.16em] text-ink-mute">
                    <Bloom size={11} className="text-cobalt-600/60" />归纳
                  </span>
                  <ChevronRight size={13} className="text-cobalt-600/30 transition-all group-hover:translate-x-0.5 group-hover:text-cobalt-600" />
                </div>
                <p className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-serif text-[15px] font-semibold text-cobalt-700">3 组</span>，重复度最高的一组建议先看第 2 条。
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex flex-col items-center gap-1.5">
                    <span className="plate-disc flex h-[34px] w-[34px] items-center justify-center">
                      <Bloom size={12} className="text-cobalt-600/55" />
                    </span>
                    <span className="font-mono text-[9px] text-ink-faint">0{n + 1}</span>
                  </div>
                ))}
                <span className="ml-auto max-w-[64px] text-right font-mono text-[9px] leading-[1.7] tracking-[0.12em] text-cobalt-600/40">GROUPS</span>
              </div>
            </button>
          </section>
        </div>
      </div>

      <Sec t="其余条目" aside="CLICK TO OPEN" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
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
      <Head
        t={item.title}
        sub={item.summary}
        eyebrow={`${p.label} · ${item.duration} · ${item.added}`}
        seal="片"
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside="POINTS" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-cobalt-600/10 py-2.5 last:border-0">
                  <span className="point-seal mt-[2px] flex h-[20px] w-[20px] shrink-0 items-center justify-center font-serif text-[11px] font-semibold">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="STEPS" />
            <ol className="relative ml-1">
              <span aria-hidden className="vine-thread absolute bottom-[10px] left-[9px] top-[10px] w-[12px] opacity-80" />
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 pl-1 last:pb-0">
                  <span className="step-seal relative mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center font-serif text-[10.5px] font-semibold">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="PITFALLS" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="celadon-note flex gap-2.5 px-3 py-2 text-[12.5px] leading-[1.75]">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-celadon-700" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="QUOTE" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="glaze-card relative my-3 overflow-hidden rounded-[12px] px-5 py-4">
                <span aria-hidden className="absolute inset-y-4 left-0 w-[2px] bg-cobalt-600/25" />
                <Quote size={26} className="absolute right-3 top-2 text-cobalt-600/10" fill="currentColor" />
                <blockquote className="relative font-serif text-[13.5px] leading-[1.95] text-ink-soft">{q.text}</blockquote>
                <figcaption className="relative mt-2.5 font-mono text-[10.5px] tracking-[0.08em] text-ink-faint">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] leading-[1.8] text-ink-faint">这条没有提取到金句。</p>}
          </section>
        </div>

        <aside className="space-y-3.5 lg:sticky lg:top-6 lg:self-start">
          <div className="glaze-inset relative flex aspect-video items-center justify-center overflow-hidden">
            <PorcelainDisc className="absolute left-1/2 top-1/2 w-[150px] -translate-x-1/2 -translate-y-1/2 opacity-90" />
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
            <span className="absolute bottom-2 left-2 font-mono text-[8.5px] tracking-[0.14em] text-cobalt-600/50">PLATE / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded-[3px] bg-white/85 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{item.duration}</span>
          </div>

          <section className="glaze-card rounded-[14px] px-4 py-1.5">
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-cobalt-600/10')}>
                <span className="text-ink-mute">{k}</span><span className="text-right text-ink-soft">{v}</span>
              </div>
            ))}
          </section>

          <section className="glaze-card rounded-[14px] px-4 py-3">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-mute">
              <Bloom size={10} className="text-cobalt-600/50" />标签
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </section>

          <a href="#" className="ghost-btn flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

const Marked = ({ text, q }) => {
  if (!q) return text
  const idx = text.indexOf(q)
  if (idx < 0) return text
  return <>{text.slice(0, idx)}<mark>{q}</mark>{text.slice(idx + q.length)}</>
}

function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const key = q.trim()
  const hits = ITEMS.filter(i => !key
    || i.title.includes(key)
    || i.summary.includes(key)
    || i.points.some(p => p.includes(key))
    || i.tags.some(t => t.includes(key)))
  const snippet = (i) => {
    const pool = [i.summary, ...i.points]
    return pool.find(s => s.includes(key)) || i.summary
  }

  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果以原文片段呈现" eyebrow="SEARCH · 字幕片段" seal="鉴" />
      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt-600/40" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词，如：显存 / 碰撞 / 雾效"
            className="porcelain-input w-full py-2.5 pl-9 pr-3 text-[13px]"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.1em] text-ink-faint">
        <span>匹配 {hits.length} 条 · 共 {ITEMS.length} 条收藏</span>
        <span>索引 2026-11-20</span>
      </div>

      {hits.length ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {hits.map((i, n) => (
            <button
              key={i.id}
              onClick={() => go('item', i.id)}
              className="glaze-card glaze-hover group relative flex flex-col px-4 py-3.5 text-left"
              style={{ borderRadius: SHARD_RADII[n % SHARD_RADII.length] }}
            >
              <div className="mb-2 flex items-center gap-2">
                <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                <span className="font-mono text-[10.5px] text-ink-faint">{i.duration}</span>
                <span className="ml-auto font-mono text-[9px] tracking-[0.14em] text-cobalt-600/40">SHARD 0{n + 1}</span>
              </div>
              <div className="text-[13.5px] font-medium leading-[1.6] text-ink transition-colors group-hover:text-cobalt-700">
                <Marked text={i.title} q={key} />
              </div>
              <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">
                <Marked text={snippet(i)} q={key} />
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {i.tags.slice(0, 2).map(t => <Tag key={t}><Marked text={t} q={key} /></Tag>)}
              </div>
              <FootBand className="mt-3" />
              <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.1em] text-ink-faint">
                <span className="truncate">{i.author} · {i.added}</span>
                <span className="flex shrink-0 items-center gap-1">进入瓷片 <ArrowRight size={11} className="text-cobalt-600/40 transition-transform group-hover:translate-x-0.5" /></span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="glaze-card flex flex-col items-center justify-center rounded-[16px] px-6 py-14 text-center">
          <PorcelainDisc className="mb-4 w-[92px] opacity-80" />
          <p className="font-serif text-[15px] text-ink">没有匹配的瓷片</p>
          <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-mute">换一个关键词试试，或清空输入查看全部收藏。</p>
        </div>
      )}

      <div className="glaze-card mt-4 rounded-[14px] px-4 py-3.5">
        <div className="flex items-start gap-2.5">
          <Bloom size={13} className="mt-[4px] text-cobalt-600/60" />
          <div className="min-w-0">
            <p className="text-[12.5px] leading-[1.8] text-ink-soft">
              检索范围：标题、摘要、要点与标签。按中文子串匹配，暂不支持拼音与同义词。
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[9px] tracking-[0.14em] text-ink-faint">试试</span>
              {['显存', '碰撞', '雾效', 'NPC'].map(k => (
                <button
                  key={k}
                  onClick={() => setQ(k)}
                  className="cobalt-chip px-2 py-[2px] text-[11px] transition-colors hover:bg-cobalt-100/70"
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" eyebrow="ARCHIVE Q&A · 出处可查" seal="言" />
      <div className="max-w-[740px] space-y-5">
        {ASK.map((m, n) => (
          m.role === 'user' ? (
            <div key={n} className="flex justify-end">
              <div className="cobalt-sign flex max-w-[560px] items-start gap-2.5 px-4 py-3">
                <Seal ch="问" tone="cobalt" size="sm" className="mt-[2px]" />
                <div className="min-w-0">
                  <p className="text-[13px] leading-[1.8] text-cobalt-800">{m.text}</p>
                  <div className="mt-1 text-right font-mono text-[8.5px] tracking-[0.16em] text-cobalt-600/45">ASK</div>
                </div>
              </div>
            </div>
          ) : (
            <div key={n} className="glaze-board relative px-5 py-4">
              <VineCorner className="pointer-events-none absolute -right-1 -top-1 h-14 w-14 opacity-40" />
              <div className="mb-3 flex items-center gap-2">
                <Seal ch="答" tone="cinnabar" size="sm" />
                <span className="font-mono text-[9.5px] tracking-[0.16em] text-ink-faint">FROM YOUR ARCHIVE</span>
                {m.cites.length > 0 && (
                  <span className="ml-auto font-mono text-[10px] text-cobalt-600/55">引 {m.cites.length} 处</span>
                )}
              </div>
              {m.paras.map((p, k) => (
                <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
              ))}
              {m.cites.length > 0 ? (
                <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                  {m.cites.map((c, k) => (
                    <div
                      key={c.n}
                      className="glaze-card flex items-center gap-2.5 px-3 py-2 text-[12px] transition-colors hover:bg-porcelain-50"
                      style={{ borderRadius: SHARD_RADII[(k + 1) % SHARD_RADII.length] }}
                    >
                      <span className="point-seal flex h-[18px] w-[18px] shrink-0 items-center justify-center font-serif text-[10px] font-semibold">{c.n}</span>
                      <span className="truncate text-ink-soft">{c.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-faint">{c.t}</span>
                      <ChevronRight size={12} className="-mr-1 shrink-0 text-cobalt-600/30" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-[4px] border border-dashed border-cobalt-600/25 px-2.5 py-1 text-[11.5px] text-ink-mute">
                  <span className="h-[4px] w-[4px] rounded-full bg-cobalt-600/30" />无出处 · 资料里没有
                </div>
              )}
              <FootBand className="mt-4" />
            </div>
          )
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…" className="porcelain-input flex-1 px-3 py-2.5 text-[13px]" />
          <Btn primary>发送</Btn>
        </div>
        <p className="text-[12.5px] leading-[1.7] text-ink-faint">答案仅依据已收藏内容 · 每条带出处</p>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage({ go }) {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        eyebrow="GROUPS · 3 组青花盘"
        seal="类"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <article key={g.name} className="glaze-card relative flex flex-col gap-5 overflow-hidden rounded-[18px] p-5 sm:flex-row sm:items-center">
            <VineCorner className="pointer-events-none absolute -right-2 -top-2 h-16 w-16 opacity-30" />
            <div className="relative mx-auto h-[172px] w-[172px] shrink-0 sm:mx-0">
              <PorcelainDisc className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                <span className="font-mono text-[9px] tracking-[0.18em] text-cobalt-600/50">GROUP 0{n + 1}</span>
                <h3 className="mt-1.5 font-serif text-[13.5px] font-semibold leading-[1.65] text-cobalt-800">{g.name}</h3>
                <span aria-hidden className="mt-2 h-px w-7 bg-cobalt-600/25" />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Seal ch={GROUP_SEALS[n % GROUP_SEALS.length]} tone="ghost" size="sm" />
                <span className="font-mono text-[10px] tracking-[0.16em] text-ink-faint">{g.ids.length} 条收藏</span>
              </div>
              <p className="mt-2 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
              <p className="celadon-note mt-3 px-3 py-2 text-[12.5px] leading-[1.75]">
                <span className="font-semibold text-celadon-700">建议 </span>{g.why}
              </p>
              <div className="mt-3">
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <button
                      key={id}
                      onClick={() => go('item', i.id)}
                      className={cn(
                        'flex w-full items-center gap-2.5 py-1.5 text-left text-[12.5px] transition-colors hover:bg-cobalt-50/60',
                        k < g.ids.length - 1 && 'border-b border-cobalt-600/10'
                      )}
                    >
                      <span className="w-4 shrink-0 font-mono text-[10.5px] text-ink-faint">{k + 1}</span>
                      <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-faint">{i.duration}</span>
                      <ChevronRight size={12} className="shrink-0 text-cobalt-600/30" />
                    </button>
                  )
                })}
              </div>
              <FootBand className="mt-2" />
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { ch: '成', tone: 'cobalt', note: 'text-ink-mute', sheen: false },
  run: { ch: '作', tone: 'ghost', note: 'text-cobalt-700', sheen: true },
  fail: { ch: '败', tone: 'cinnabar', note: 'text-cinnabar', sheen: false },
}

function TasksPage() {
  const counts = TASKS.reduce((acc, t) => {
    acc[t.s] = (acc[t.s] || 0) + 1
    return acc
  }, {})
  const stats = [
    { k: '已完成', v: counts.ok || 0, Icon: Check },
    { k: '烧制中', v: counts.run || 0, Icon: RefreshCw },
    { k: '待重试', v: counts.fail || 0, Icon: AlertTriangle },
  ]

  return (
    <>
      <Head
        t="任务"
        sub="队列 1 个运行中，1 个失败"
        eyebrow="KILN QUEUE · 4 项"
        seal="窑"
        acts={<Btn>重试失败</Btn>}
      />

      <div className="glaze-card mb-4 grid grid-cols-3 rounded-[16px] px-2 py-1">
        {stats.map(({ k, v, Icon }, n, arr) => (
          <div key={k} className={cn('flex items-center gap-2.5 px-3 py-2.5', n < arr.length - 1 && 'border-r border-cobalt-600/10')}>
            <Icon size={13} className="text-cobalt-600/50" />
            <div>
              <div className="text-[10px] tracking-[0.12em] text-ink-mute">{k}</div>
              <div className="font-serif text-[23px] font-semibold leading-tight tabular-nums text-cobalt-700">{v}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="glaze-card relative overflow-hidden rounded-[16px]">
        <VineBand className="opacity-60" />
        <div className="px-5 pb-1 pt-2">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3 py-3 text-[13px]', n < TASKS.length - 1 && 'border-b border-cobalt-600/10')}>
                <Seal ch={s.ch} tone={s.tone} size="md" />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className="progress-track hidden h-[7px] w-[132px] shrink-0 sm:block">
                  {t.p > 0 && (
                    <div
                      className="progress-fill relative h-full animate-grow overflow-hidden"
                      style={{ width: `${t.p}%`, transformOrigin: 'left' }}
                    >
                      {s.sheen && <span className="progress-shine absolute inset-y-0 left-0 w-1/3 animate-task-sheen" />}
                    </div>
                  )}
                </div>
                <span className={cn('w-[64px] shrink-0 text-right font-mono text-[10.5px]', s.note)}>{t.m}</span>
              </div>
            )
          })}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-cobalt-600/10 px-5 py-2.5">
          <div className="flex items-center gap-2 text-[10.5px] text-ink-mute">
            <Seal ch="成" tone="cobalt" size="sm" /><span>完成</span>
            <Seal ch="作" tone="ghost" size="sm" className="ml-1" /><span>烧制</span>
            <Seal ch="败" tone="cinnabar" size="sm" className="ml-1" /><span>待重试</span>
          </div>
          <span className="font-mono text-[9px] tracking-[0.16em] text-ink-faint">QUEUE · 04</span>
        </div>
      </section>
      <p className="mt-3 text-[12.5px] leading-[1.8] text-ink-mute">
        进度以青花料水填充，窑位满时自动排队；失败任务会保留原始素材，可单独重试。
      </p>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const active = page === 'item' ? 'items' : page

  return (
    <div className="flex min-h-screen">
      <aside className="glaze-panel relative sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <span aria-hidden className="pointer-events-none absolute inset-y-4 right-[5px] w-px bg-cobalt-600/20" />
        <span aria-hidden className="pointer-events-none absolute inset-y-4 right-[9px] w-px bg-cobalt-600/10" />

        <div className="mb-7 px-2">
          <div className="flex items-center gap-2.5">
            <MiniMark className="h-[28px] w-[28px] shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
                <Seal ch="藏" size="sm" />
              </div>
              <div className="mt-0.5 truncate font-mono text-[8.5px] tracking-[0.16em] text-ink-faint">QINGHUA · PORCELAIN</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 font-mono text-[8.5px] tracking-[0.18em] text-cobalt-600/50">
            <span className="h-px flex-1 bg-cobalt-600/15" />X1 · 青花瓷<span className="h-px flex-1 bg-cobalt-600/15" />
          </div>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <div key={key} className="relative">
              <button
                onClick={() => setPage(key)}
                className={cn(
                  'group flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-[7px] text-[13px] transition-all',
                  active === key ? 'nav-active pr-9 font-medium' : 'text-ink-soft hover:bg-white/70 hover:text-cobalt-700'
                )}
              >
                {active === key && <span aria-hidden className="absolute inset-y-[6px] left-0 w-[2px] rounded-full bg-cobalt-600/70" />}
                <Icon size={14} className={active === key ? 'text-cobalt-700' : 'text-ink-faint transition-colors group-hover:text-cobalt-600'} />
                {label}
              </button>
              {active === key && (
                <Seal ch="阅" size="sm" className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              )}
            </div>
          ))}
        </nav>

        <div className="mt-auto space-y-2.5 px-2.5 text-[11px] leading-relaxed text-ink-mute">
          <div className="flex items-center justify-between">
            <span>4 条 · 2 收藏夹</span>
            <span className="font-mono text-[9px] tracking-[0.14em] text-ink-faint">X1</span>
          </div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-[5px] w-[5px] rounded-full bg-celadon-500" /><span className="text-celadon-700">在线</span>
          </div>
          <CobaltRule />
          <div className="font-mono text-[8.5px] tracking-[0.16em] text-ink-faint">COBALT / GLAZE</div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <Head
                t="条目"
                sub="共 4 条收藏，均已转写成结构化卡片"
                eyebrow="CATALOGUE · 04 PIECES"
                seal="录"
                acts={<><Btn small primary>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
              />
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
              </div>
            </>
          )}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
