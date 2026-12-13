import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, ArrowLeft, AlertTriangle, Check, Clock,
  Sparkles, Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  GLASS, BANDS, segGradient, GlassBand, Arch, RoseWindow, LancetTrio, ArchLight,
} from './components/glass.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, tone: 'ruby' },
  { key: 'items', label: '条目', Icon: List, tone: 'sapphire' },
  { key: 'search', label: '检索', Icon: Search, tone: 'emerald' },
  { key: 'ask', label: '问答', Icon: MessageSquare, tone: 'amber' },
  { key: 'overview', label: '归纳', Icon: Layers, tone: 'violet' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, tone: 'ruby' },
]

const PLAT = {
  bili: {
    label: 'B站',
    text: 'text-[#f0c3ca]',
    bg: 'linear-gradient(150deg, rgba(199,107,121,.55), rgba(75,15,25,.82))',
  },
  dy: {
    label: '抖音',
    text: 'text-[#c5d4f0]',
    bg: 'linear-gradient(150deg, rgba(125,155,210,.5), rgba(18,37,68,.85))',
  },
}

const BTN_VARIANT = {
  primary: 'btn-amber font-semibold',
  stone: 'btn-stone font-medium',
}

const POINT_TONES = ['ruby', 'sapphire', 'emerald', 'amber', 'violet']
const CITE_TONES = ['ruby', 'sapphire', 'emerald', 'amber', 'violet']

const ITEM_BANDS = [
  ['ruby', 'sapphire', 'emerald', 'amber', 'violet'],
  ['sapphire', 'amber', 'ruby', 'emerald'],
  ['emerald', 'violet', 'amber', 'sapphire'],
  ['amber', 'ruby', 'sapphire', 'emerald', 'violet'],
]

const GROUP_UI = [
  { tone: 'ruby', accent: 'violet', ink: '#e0a3ac' },
  { tone: 'sapphire', accent: 'emerald', ink: '#b7c8ea' },
  { tone: 'emerald', accent: 'amber', ink: '#a8d2c2' },
]

const TASK_STATE = {
  ok: {
    Icon: Check,
    tone: 'emerald',
    label: '完成',
    text: 'text-emerald-lit',
    fill: 'linear-gradient(180deg,#74c2a3 0%,#1f5c46 62%,#0e3022 100%)',
  },
  run: {
    Icon: RefreshCw,
    tone: 'amber',
    label: '运行中',
    text: 'text-amber-lit',
    fill: 'linear-gradient(180deg,#eccb8b 0%,#b8862f 60%,#6b4a16 100%)',
  },
  fail: {
    Icon: AlertTriangle,
    tone: 'ruby',
    label: '失败',
    text: 'text-ruby-lit',
    fill: 'linear-gradient(180deg,#c76b79 0%,#8e2030 60%,#4b0f19 100%)',
  },
}

const TASK_STATS = [
  { label: '已完成', value: '2', note: '已写入卡片', cls: 'text-emerald-lit', tones: ['emerald', 'sapphire'] },
  { label: '运行中', value: '1', note: '转写 / 抽帧', cls: 'text-amber-lit', tones: ['amber', 'ruby'] },
  { label: '失败', value: '1', note: '等待重试', cls: 'text-ruby-lit', tones: ['ruby', 'violet'] },
]

const Pill = ({ tone }) => {
  const p = PLAT[tone]
  return (
    <span
      className={cn('glass-pill inline-flex items-center px-1.5 py-[1px] text-[12px] font-medium leading-[1.5]', p.text)}
      style={{ backgroundImage: p.bg }}
    >
      {p.label}
    </span>
  )
}

const Btn = ({ variant = 'stone', small = false, className = '', children, ...rest }) => (
  <button
    type="button"
    {...rest}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 text-[13px] transition-all duration-200',
      small ? 'px-2.5 py-[5px]' : 'px-3.5 py-[7px]',
      BTN_VARIANT[variant],
      className
    )}
  >
    {children}
  </button>
)

const Head = ({ t, sub, acts, tones = BANDS.warm, titleClass = '' }) => (
  <div className="mb-7">
    <div className="flex items-start justify-between gap-8">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2.5">
          <GlassBand tones={tones} className="h-[6px] w-[28px] shrink-0 overflow-hidden rounded-[1px]" />
          <span className="truncate text-[12px] tracking-[0.18em] text-mute">收藏夹知识库 · STAINED GLASS</span>
        </div>
        <h1 className={cn('font-serif text-[27px] font-semibold leading-[1.32] text-ivory', titleClass)}>{t}</h1>
        <p className="mt-1.5 max-w-[760px] text-[13px] leading-[1.75] text-mute">{sub}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-6">{acts}</div>
    </div>
    <GlassBand tones={tones} className="mt-4 h-[3px] w-full overflow-hidden rounded-[1px]" />
  </div>
)

const SecBand = ({ t, aside, tones = BANDS.five }) => (
  <div
    className="glass-rail mb-4 flex h-[27px] items-stretch overflow-hidden rounded-[3px]"
    style={{ '--segs': segGradient(tones) }}
  >
    <span className="flex shrink-0 items-center gap-2 bg-[#0b0c10] px-2.5 text-[12px] font-semibold tracking-[0.16em] text-ivory">
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        <span className="h-[7px] w-[2px] bg-ruby" />
        <span className="h-[10px] w-[2px] bg-sapphire" />
        <span className="h-[5px] w-[2px] bg-emerald" />
        <span className="h-[9px] w-[2px] bg-amber" />
      </span>
      {t}
    </span>
    <span className="min-w-0 flex-1" />
    {aside ? (
      <span className="flex shrink-0 items-center bg-[#0b0c10] px-2 font-mono text-[12px] tracking-[0.06em] text-mute">
        {aside}
      </span>
    ) : null}
  </div>
)

const ArchNum = ({ n, tone, className = '' }) => (
  <Arch tone={tone} className={className}>
    <span
      className="font-mono text-[12px] font-semibold leading-none text-[#fbf3df]"
      style={{ textShadow: '0 1px 2px rgba(0,0,0,.9)' }}
    >
      {n}
    </span>
  </Arch>
)

/* ---------------- 条目卡：铅条玻璃窗格 ---------------- */

function ItemCard({ i, onClick, index = 0, large = false }) {
  const band = ITEM_BANDS[index % ITEM_BANDS.length]
  return (
    <div className="stone-card group overflow-hidden transition-all duration-300 hover:-translate-y-[2px]">
      <button type="button" onClick={onClick} className="flex h-full w-full flex-col text-left">
        <GlassBand
          tones={band}
          className="h-[8px] w-full shrink-0 transition-all duration-300 group-hover:brightness-125"
        />
        <div className="flex flex-1 flex-col gap-2.5 p-4">
          <div className="flex items-center gap-2">
            <Pill tone={i.platform} />
            <span className="font-mono text-[12px] text-faint">{i.duration}</span>
            <ArrowRight
              size={13}
              className="ml-auto -translate-x-1 text-faint opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-amber-lit group-hover:opacity-100"
            />
          </div>
          <div className={cn('font-medium leading-[1.55] text-ivory', large ? 'text-[16px]' : 'text-[14px]')}>
            {i.title}
          </div>
          <div className="text-[12.5px] leading-[1.75] text-soft">{i.summary}</div>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {i.tags.map(t => (
              <span key={t} className="tag-chip px-1.5 py-[2px] text-[12px] leading-[1.5]">{t}</span>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-2 pt-1.5 text-[12px] text-faint">
            <span>{i.author}</span>
            <span className="text-vault-600">·</span>
            <span>{i.added}</span>
          </div>
        </div>
      </button>
    </div>
  )
}

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：左标题 / 右大玫瑰窗 */}
      <section className="stone-card relative mb-6 overflow-hidden">
        <GlassBand tones={BANDS.five} className="h-[6px] w-full" />
        <div className="grid items-center gap-6 px-6 py-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2.5">
              <span aria-hidden="true" className="flex items-end gap-[3px]">
                <span className="h-[7px] w-[3px] bg-ruby" />
                <span className="h-[10px] w-[3px] bg-sapphire" />
                <span className="h-[8px] w-[3px] bg-emerald" />
                <span className="h-[11px] w-[3px] bg-amber" />
                <span className="h-[6px] w-[3px] bg-violet" />
              </span>
              <span className="text-[12px] tracking-[0.2em] text-mute">收藏夹知识库 · STAINED GLASS</span>
            </div>
            <h1 className="font-serif text-[32px] font-semibold leading-[1.24] tracking-[0.01em] text-ivory lg:text-[35px] xl:text-[40px]">
              四段收藏，<span className="relative inline-block">一页读完
                <span
                  aria-hidden="true"
                  className="glass-band absolute -bottom-1 left-0 h-[3px] w-full rounded-[1px]"
                  style={{ '--segs': segGradient(BANDS.five) }}
                />
              </span>
            </h1>
            <p className="mt-4 max-w-[540px] text-[13.5px] leading-[1.8] text-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn variant="primary" onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[12px] tracking-[0.08em] text-faint">SYNC · 2H AGO</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-vault-700/60 pt-3 text-[12px] text-mute">
              <span>4 条收藏</span>
              <span aria-hidden="true" className="h-[8px] w-[3px] bg-ruby" />
              <span>3 组归纳</span>
              <span aria-hidden="true" className="h-[8px] w-[3px] bg-emerald" />
              <span>2 个收藏夹</span>
            </div>
          </div>
          <div className="hidden justify-self-end lg:block lg:w-full">
            <RoseWindow className="ml-auto max-w-[300px] xl:max-w-[340px]" />
          </div>
        </div>
      </section>

      {/* bento：左侧大卡 + 右侧 320px 竖排两块 */}
      <div className="mb-7 flex flex-col gap-3 lg:flex-row">
        <div className="stone-card group min-w-0 overflow-hidden lg:flex-[2]">
          <GlassBand tones={BANDS.five} className="h-[7px] w-full" />
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] tracking-[0.16em] text-mute">最近入库</span>
              <span className="font-mono text-[12px] text-faint">01 / 04</span>
            </div>
            <button type="button" onClick={() => go('item', first.id)} className="flex flex-1 flex-col text-left">
              <div className="inset-line relative mb-4 h-[210px] overflow-hidden rounded-[6px] bg-vault-900">
                <LancetTrio className="absolute inset-0" />
                <span className="absolute left-2 top-2 z-10"><Pill tone={first.platform} /></span>
                <span className="inset-lead absolute bottom-2 right-2 z-10 rounded-[3px] bg-[#0c0e12]/85 px-1.5 py-0.5 font-mono text-[12px] text-soft">
                  {first.duration}
                </span>
                <span className="absolute left-1/2 top-1/2 z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0c0e12]/80 shadow-[inset_0_0_0_1px_rgba(226,189,121,0.45)] transition-transform duration-300 group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-amber-lit" fill="currentColor" />
                </span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-ivory transition-colors group-hover:text-white">
                {first.title}
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="tag-chip px-1.5 py-[2px] text-[12px] leading-[1.5]">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <div className="stone-card overflow-hidden">
            <GlassBand tones={BANDS.deep} className="h-[5px] w-full" />
            <div className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] tracking-[0.16em] text-mute">指标</span>
                <span className="font-mono text-[12px] text-faint">TODAY</span>
              </div>
              {[
                { k: '条目', v: 4, Icon: Hash, cls: 'text-amber-lit' },
                { k: '已生成卡片', v: 4, Icon: Check, cls: 'text-emerald-lit' },
                { k: '待处理', v: 0, Icon: Clock, cls: 'text-ivory' },
              ].map(({ k, v, Icon, cls }, n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-baseline justify-between gap-3 py-2',
                    n < arr.length - 1 && 'border-b border-vault-700/60'
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[12px] text-mute"><Icon size={12} />{k}</span>
                  <span className={cn('font-serif text-[26px] font-semibold leading-none tabular-nums', cls)}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="stone-card flex flex-1 flex-col overflow-hidden">
            <GlassBand tones={BANDS.mixed} className="h-[5px] w-full" />
            <button
              type="button"
              onClick={() => go('overview')}
              className="group flex h-full w-full flex-col p-4 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] tracking-[0.16em] text-mute">归纳</span>
                <ChevronRight size={13} className="text-faint transition-all group-hover:translate-x-0.5 group-hover:text-amber-lit" />
              </div>
              <div className="mt-2 text-[13px] leading-[1.75] text-soft">
                已分成 <span className="font-semibold text-ivory">3 组</span>，重复度最高的一组建议先看第 2 条。
              </div>
              <div aria-hidden="true" className="mt-auto flex items-end gap-1.5 pt-4">
                {[
                  { tone: 'ruby', h: 'h-[42px]' },
                  { tone: 'sapphire', h: 'h-[27px]' },
                  { tone: 'emerald', h: 'h-[27px]' },
                ].map(({ tone, h }) => (
                  <span
                    key={tone}
                    className={cn('inset-lead flex-1 rounded-[1px]', h)}
                    style={{
                      backgroundImage: `linear-gradient(180deg, ${GLASS[tone].light}, ${GLASS[tone].base} 58%, ${GLASS[tone].deep})`,
                    }}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[12px] text-faint">
                <span>AI 游戏 2</span><span>场景 1</span><span>部署 1</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <SecBand t="其余条目" aside="点击进入详情" tones={BANDS.cool} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} index={n + 1} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  const [pf, setPf] = useState('all')
  const list = pf === 'all' ? ITEMS : ITEMS.filter(i => i.platform === pf)
  const filters = [
    { k: 'all', label: '全部' },
    { k: 'bili', label: 'B站' },
    { k: 'dy', label: '抖音' },
  ]
  return (
    <>
      <Head
        t="条目"
        sub="共 4 条 · B站 2 · 抖音 2，每张卡片都是一扇铅条窗格"
        tones={BANDS.cool}
        acts={filters.map(({ k, label }) => (
          <button
            key={k}
            type="button"
            onClick={() => setPf(k)}
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-[5px] text-[12px] transition-colors',
              pf === k ? 'tab-active text-ivory' : 'rounded-[4px] text-mute hover:bg-white/5 hover:text-ivory'
            )}
          >
            {label}
            {pf === k && <span aria-hidden="true" className="h-[7px] w-[7px] rounded-[1px] bg-amber" />}
          </button>
        ))}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard key={i.id} i={i} index={n} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemPage({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head
        t={item.title}
        sub={item.summary}
        tones={BANDS.warm}
        titleClass="text-[26px]"
        acts={<Btn onClick={back}><ArrowLeft size={13} />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-7">
            <SecBand t="核心要点" aside="POINTS" tones={BANDS.five} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-vault-700/60 py-2.5 last:border-0">
                  <ArchNum n={n + 1} tone={POINT_TONES[n % 5]} className="mt-[2px] h-[30px] w-[25px] shrink-0" />
                  <span className="text-[13.5px] leading-[1.8] text-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-7">
            <SecBand t="可执行步骤" aside="STEPS" tones={BANDS.cool} />
            <ol className="space-y-1.5">
              {item.steps.map((pt, n) => {
                const tone = POINT_TONES[(n + 1) % 5]
                return (
                  <li key={n} className="stone-step relative flex items-center gap-3 py-2.5 pl-4 pr-3">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[4px] rounded-l-[5px]"
                      style={{
                        backgroundImage: `linear-gradient(180deg, ${GLASS[tone].light}, ${GLASS[tone].base} 58%, ${GLASS[tone].deep})`,
                      }}
                    />
                    <ArchNum n={n + 1} tone={tone} className="h-[24px] w-[20px] shrink-0" />
                    <span className="text-[13.5px] leading-[1.75] text-soft">{pt}</span>
                  </li>
                )
              })}
            </ol>
          </section>

          <section className="mb-7">
            <SecBand t="容易踩的坑" aside="PITFALLS" tones={['ruby', 'ruby', 'amber']} />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="pit-pane flex gap-2.5 px-3 py-2 text-[13px] leading-[1.7] text-[#e6c9c8]">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-ruby-lit" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SecBand t="原文金句" aside="QUOTES" tones={BANDS.warm} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="stone-card relative mt-3 overflow-hidden px-5 py-4">
                <GlassBand tones={BANDS.warm} className="absolute inset-x-0 top-0 h-[4px]" />
                <Quote size={24} className="absolute right-3 top-3 text-vault-600" fill="currentColor" />
                <blockquote className="relative font-serif text-[14px] italic leading-[1.85] text-soft">
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[12px] text-faint">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-faint">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="stone-card relative aspect-video overflow-hidden">
            <LancetTrio className="absolute inset-0" />
            <span className="absolute left-2 top-2 z-10"><Pill tone={item.platform} /></span>
            <span className="inset-lead absolute bottom-2 right-2 z-10 rounded-[3px] bg-[#0c0e12]/85 px-1.5 py-0.5 font-mono text-[12px] text-soft">
              {item.duration}
            </span>
          </div>

          <div className="stone-card overflow-hidden">
            <GlassBand tones={BANDS.cool} className="h-[4px] w-full" />
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex justify-between gap-3 py-2 text-[12px]',
                    n < arr.length - 1 && 'border-b border-vault-700/60'
                  )}
                >
                  <span className="text-mute">{k}</span>
                  <span className="text-right text-soft">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="stone-card p-3">
            <div className="mb-2 flex items-center gap-2 text-[12px] tracking-[0.14em] text-mute">
              <span aria-hidden="true" className="h-[9px] w-[3px] bg-emerald" />标签
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => (
                <span key={t} className="tag-chip px-1.5 py-[2px] text-[12px] leading-[1.5]">{t}</span>
              ))}
            </div>
          </div>

          <a
            href="#"
            onClick={e => e.preventDefault()}
            className="btn-stone flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium"
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function Highlight({ text, q }) {
  if (!q) return text
  const at = text.indexOf(q)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark className="glass-mark px-[2px]">{q}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

function SearchPage() {
  const [q, setQ] = useState('游戏')
  const hits = ITEMS.filter(i => {
    if (!q) return true
    return [i.title, i.summary, i.tags.join(' '), ...i.points].join(' ').includes(q)
  })
  return (
    <>
      <Head t="检索" sub="中文子串匹配 · 结果以原文片段呈现" tones={BANDS.cool} />
      <div className="mb-5 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            aria-label="输入关键词"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="well-field w-full py-2.5 pl-9 pr-3 text-[13px]"
          />
        </div>
        <Btn variant="primary">搜索</Btn>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-3 text-[12px] text-mute">
        <span>共 <span className="text-ivory">{hits.length}</span> 条结果</span>
        <span className="text-vault-600">·</span>
        <span>琥珀玻璃为原文命中</span>
        <span className="ml-auto flex items-center gap-2">
          试试
          {['游戏', '显存', '碰撞'].map(k => (
            <button
              key={k}
              type="button"
              onClick={() => setQ(k)}
              className="rounded-[3px] px-1.5 py-[1px] text-[12px] text-soft transition-colors hover:bg-white/5 hover:text-amber-lit"
            >
              {k}
            </button>
          ))}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {hits.length ? hits.map(i => {
          const snippet = i.summary.includes(q) || !q
            ? i.summary
            : `${i.tags.join('、')} · ${i.summary}`
          return (
            <div key={i.id} className="stone-card overflow-hidden">
              <GlassBand tones={i.platform === 'bili' ? BANDS.warm : BANDS.cool} className="h-[6px] w-full" />
              <div className="px-4 py-3">
                <div className="mb-1 flex items-center gap-2 text-[12px] text-mute">
                  <Pill tone={i.platform} />
                  <span className="font-mono">{i.duration}</span>
                  <span className="text-vault-600">·</span>
                  <span>字幕</span>
                  <span className="ml-auto font-mono text-faint">#{i.id}</span>
                </div>
                <div className="text-[13.5px] font-medium text-ivory">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.75] text-soft">
                  …<Highlight text={snippet} q={q} />…
                </div>
              </div>
            </div>
          )
        }) : (
          <div className="stone-card flex flex-col items-center gap-2 px-6 py-14 text-center">
            <Arch tone="sapphire" className="h-[34px] w-[28px]"><Search size={13} className="text-[#f7efdc]" /></Arch>
            <div className="text-[13px] text-soft">没有匹配的内容</div>
            <div className="text-[12px] text-faint">换一个关键词，或清空输入查看全部 4 条。</div>
          </div>
        )}
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="只依据你的收藏作答 · 每条结论都带出处" tones={BANDS.warm} />
      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => m.role === 'user' ? (
          <div key={n} className="ml-auto w-full max-w-[600px]">
            <div className="amber-pane px-4 py-3">
              <div className="mb-1 flex items-center justify-between text-[12px] font-semibold tracking-[0.14em] text-[#4a3410]">
                <span>提问</span>
                <span className="font-mono">YOU</span>
              </div>
              <p className="text-[13.5px] leading-[1.8] text-[#241a08]">{m.text}</p>
            </div>
          </div>
        ) : (
          <div key={n} className="flex items-start gap-3">
            <Arch tone="violet" className="mt-1 h-[32px] w-[27px] shrink-0">
              <Sparkles size={13} className="text-[#f7efdc]" />
            </Arch>
            <div className="stone-card min-w-0 flex-1 overflow-hidden">
              <GlassBand tones={BANDS.cool} className="h-[5px] w-full" />
              <div className="p-4">
                <div className="mb-2.5 flex items-center gap-2 text-[12px] text-mute">
                  <span className="tracking-[0.14em]">收藏夹回答</span>
                  <span className="ml-auto font-mono text-faint">GROUNDED</span>
                </div>
                {m.paras.map((p, k) => (
                  <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-soft last:mb-0">{p}</p>
                ))}
                {m.cites.length ? (
                  <div className="mt-3.5 space-y-1.5">
                    <div className="text-[12px] tracking-[0.12em] text-mute">出处</div>
                    {m.cites.map((c, k) => (
                      <div
                        key={c.n}
                        className="inset-line flex items-center gap-2.5 rounded-[5px] bg-vault-950/80 px-2.5 py-2 text-[12px] transition-colors hover:bg-vault-800"
                      >
                        <ArchNum n={c.n} tone={CITE_TONES[k % 5]} className="h-[22px] w-[19px] shrink-0" />
                        <span className="min-w-0 flex-1 truncate text-soft">{c.title}</span>
                        <span className="shrink-0 font-mono text-[12px] text-faint">{c.t}</span>
                        <ChevronRight size={12} className="shrink-0 text-faint" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="inset-line mt-3 inline-flex items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-[12px] text-mute">
                    <span aria-hidden="true" className="h-[8px] w-[3px] bg-vault-600" />
                    无出处 · 资料里没有
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input
            aria-label="继续追问"
            placeholder="继续追问…"
            className="well-field min-w-0 flex-1 px-3 py-2.5 text-[13px]"
          />
          <Btn variant="primary">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三扇尖拱长窗 ---------------- */

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        tones={BANDS.mixed}
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {GROUPS.map((g, n) => {
          const ui = GROUP_UI[n % 3]
          return (
            <div key={g.name} className="stone-card flex flex-col overflow-hidden">
              <ArchLight tone={ui.tone} accent={ui.accent} className="w-full" />
              <GlassBand tones={[ui.tone, ui.accent, 'amber']} className="h-[3px] w-full" />
              <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                <div className="flex items-center justify-between font-mono text-[12px] text-faint">
                  <span>WINDOW 0{n + 1}</span>
                  <span>{g.ids.length} 条</span>
                </div>
                <h3 className="mt-1 font-serif text-[17px] font-semibold leading-[1.45]" style={{ color: ui.ink }}>
                  {g.name}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.75] text-soft">{g.one_line}</p>
                <p
                  className="mt-3 rounded-[4px] px-2.5 py-2 text-[12.5px] leading-[1.7] text-[#e8d3a8] shadow-[inset_0_0_0_1px_rgba(184,134,47,0.28)]"
                  style={{ backgroundImage: 'linear-gradient(135deg, rgba(184,134,47,.14), rgba(184,134,47,.05))' }}
                >
                  <span className="font-semibold">建议 </span>{g.why}
                </p>
                <div className="mt-3">
                  {g.ids.map((id, k) => {
                    const it = ITEMS.find(x => x.id === id)
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-2 border-t border-vault-700/60 py-2 text-[12.5px] first:border-t-0"
                      >
                        <span className="w-3 shrink-0 font-mono text-[12px] text-faint">{k + 1}</span>
                        <span
                          aria-hidden="true"
                          className="h-[9px] w-[5px] shrink-0 rounded-[1px]"
                          style={{
                            backgroundImage: it.platform === 'bili'
                              ? `linear-gradient(180deg,${GLASS.ruby.light},${GLASS.ruby.deep})`
                              : `linear-gradient(180deg,${GLASS.sapphire.light},${GLASS.sapphire.deep})`,
                          }}
                        />
                        <span className="min-w-0 flex-1 truncate text-soft">{it.title}</span>
                        <span className="shrink-0 font-mono text-[12px] text-faint">{it.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务：玻璃窗被光填满 ---------------- */

function TasksPage() {
  return (
    <>
      <Head
        t="任务"
        sub="队列 1 个运行中，1 个失败"
        tones={BANDS.deep}
        acts={<Btn>重试失败</Btn>}
      />

      <div className="mb-4 grid grid-cols-3 gap-3">
        {TASK_STATS.map(s => (
          <div key={s.label} className="stone-card overflow-hidden">
            <GlassBand tones={s.tones} className="h-[5px] w-full" />
            <div className="px-4 py-3">
              <div className="text-[12px] text-mute">{s.label}</div>
              <div className={cn('mt-1 font-serif text-[26px] font-semibold leading-none tabular-nums', s.cls)}>{s.value}</div>
              <div className="mt-1.5 text-[12px] text-faint">{s.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="stone-card overflow-hidden">
        <GlassBand tones={BANDS.warm} className="h-[6px] w-full" />
        <div className="px-4">
          {TASKS.map((t, n) => {
            const st = TASK_STATE[t.s]
            const StateIcon = st.Icon
            return (
              <div
                key={n}
                className="flex items-center gap-3 border-b border-vault-700/60 py-3 transition-colors last:border-0 hover:bg-white/5"
              >
                <Arch tone={st.tone} className="h-[30px] w-[25px] shrink-0">
                  <StateIcon size={12} className="text-[#f7efdc]" />
                </Arch>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-ivory">{t.n}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-[12px] text-mute">
                    <span>{st.label}</span>
                    <span className="text-vault-600">·</span>
                    <span className="font-mono">{t.m}</span>
                  </div>
                </div>
                <div className="task-track relative hidden h-[12px] w-[150px] shrink-0 overflow-hidden sm:block">
                  {t.p > 0 && (
                    <div
                      className="task-fill relative h-full"
                      style={{ width: `${t.p}%`, '--fill': st.fill }}
                    >
                      {t.s === 'run' && (
                        <span className="anim-breathe absolute right-0 top-0 h-full w-[2px] bg-[#fff3cf]" />
                      )}
                    </div>
                  )}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0, transparent 13px, #0a0b0e 13px, #0a0b0e 15px)' }}
                  />
                </div>
                <span className={cn('w-[76px] shrink-0 text-right font-mono text-[12px]', st.text)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </div>

      <p className="mt-3 text-[12px] leading-[1.75] text-faint">
        任务由本地网关排队执行；失败的条目可在补齐音轨后单独重试，完成后自动写入卡片。
      </p>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <aside className="wall sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5 shadow-[inset_-1px_0_0_#0a0b0e]">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <Arch tone="amber" className="h-[34px] w-[28px] shrink-0">
            <Sparkles size={13} className="text-[#f7efdc]" />
          </Arch>
          <div className="min-w-0">
            <div className="truncate font-serif text-[15px] font-semibold leading-[1.4] text-ivory">收藏夹知识库</div>
            <div className="mt-0.5 font-mono text-[12px] tracking-[0.12em] text-faint">STAINED GLASS</div>
          </div>
        </div>

        <nav className="space-y-1" aria-label="主导航">
          {NAV.map(({ key, label, Icon, tone }) => {
            const active = page === key || (key === 'items' && page === 'item')
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex w-full items-center gap-2.5 px-2 py-[7px] text-left text-[13px] transition-all',
                  active
                    ? 'niche-active font-medium text-ivory'
                    : 'rounded-[4px] text-mute hover:bg-white/5 hover:text-ivory'
                )}
              >
                <Arch tone={tone} className={cn('h-[26px] w-[22px] shrink-0', active ? '' : 'opacity-70 saturate-50')}>
                  <Icon size={12} className={active ? 'text-[#fbf3df]' : 'text-[#cfc7b8]'} />
                </Arch>
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="h-[10px] w-[3px] rounded-[1px]"
                    style={{ backgroundImage: `linear-gradient(180deg,${GLASS.amber.light},${GLASS.amber.deep})` }}
                  />
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-2 px-2 text-[12px] leading-[1.7] text-mute">
          <div className="flex items-center justify-between">
            <span>4 条 · 2 收藏夹</span>
            <span className="font-mono text-faint">X2</span>
          </div>
          <div className="flex items-center gap-2">
            网关
            <span
              aria-hidden="true"
              className="h-[8px] w-[8px] rounded-[1px]"
              style={{ backgroundImage: `linear-gradient(180deg,${GLASS.emerald.light},${GLASS.emerald.deep})` }}
            />
            <span className="text-emerald-lit">在线</span>
          </div>
          <GlassBand tones={BANDS.five} className="h-[4px] w-full rounded-[1px]" />
          <div className="font-mono tracking-[0.12em] text-faint">LEAD · GLASS · STONE</div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="anim-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
