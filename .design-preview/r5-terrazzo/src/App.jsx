import React, { useMemo, useState } from 'react'
import {
  LayoutGrid, ListVideo, Search, MessagesSquare, Layers, ListChecks,
  ArrowRight, ArrowUpRight, Sparkles, Quote, AlertTriangle, ChevronRight,
  Check, Clock, RefreshCw, Download, MessageCircle, X, CircleDot,
  CornerDownRight, ScanSearch, SlidersHorizontal, Play,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Panel, Chip, Btn, Bar, Plat, Thumb, SectionHead, PageHead, Stat, Dot, Blob,
} from './components/terrazzo.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutGrid, no: '01' },
  { key: 'items', label: '条目', Icon: ListVideo, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessagesSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: ListChecks, no: '06' },
]

const PLAT = { bili: 'B站', dy: '抖音' }
const THUMB = { '1': 'a', '2': 'b', '3': 'c', '4': 'd' }
const pad = (n) => String(n).padStart(2, '0')
const ALL_TAGS = Array.from(new Set(ITEMS.flatMap((i) => i.tags)))

const SORTED = [...ITEMS].sort((a, b) => b.added.localeCompare(a.added))
const LATEST = SORTED[0]
const REST = ITEMS.filter((i) => i.id !== LATEST.id)

const QNO = (() => { let c = 0; return ASK.map((m) => (m.role === 'user' ? ++c : c)) })()

/* ---------------- 共用小件 ---------------- */

function TagRow({ tags, className = '' }) {
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {tags.map((t) => <Chip key={t}>{t}</Chip>)}
    </div>
  )
}

function ItemCard({ i, onClick }) {
  return (
    <Panel
      as="button"
      onClick={onClick}
      className="lift group flex h-full w-full flex-col p-3.5 text-left"
    >
      <div className="relative w-full">
        <Thumb variant={THUMB[i.id]} h={112} />
        <span className="absolute left-2 top-2"><Plat p={i.platform} /></span>
        <span className="absolute bottom-2 right-2 rounded-[8px] border border-line bg-cream/90 px-1.5 py-0.5 font-mono text-[11px] leading-none text-ink">
          {i.duration}
        </span>
      </div>
      <div className="mt-3 flex items-start gap-2">
        <h3 className="min-w-0 flex-1 text-[13.5px] font-semibold leading-[1.6] text-ink transition-colors duration-200 group-hover:text-coral-deep">
          {i.title}
        </h3>
        <ArrowUpRight size={13} className="mt-1 shrink-0 text-mute opacity-0 transition-all duration-200 group-hover:opacity-100" />
      </div>
      <p className="mt-1.5 text-[12.5px] leading-[1.8] text-body">{i.summary}</p>
      <TagRow tags={i.tags} className="mt-3" />
      <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-mute">
        <span>{i.author}</span>
        <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-line" />
        <span className="font-mono">{i.added}</span>
        <span className="ml-auto font-mono">{i.points.length} 要点</span>
      </div>
    </Panel>
  )
}

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  return (
    <>
      {/* HERO */}
      <Panel tone="sand" grain="bold" className="relative overflow-hidden p-6 sm:p-7">
        <div className="flex items-start gap-8">
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span aria-hidden="true" className="flex items-center gap-1">
                <Blob tone="coral" size={9} />
                <Blob tone="sage" size={7} />
                <Blob tone="ochre" size={6} />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
                收藏夹知识库 / TERRAZZO 04
              </span>
              <Chip tone="cream" flip className="font-mono text-[11px]">
                同步于 2 小时前
              </Chip>
            </div>

            <h1 className="font-serif text-[32px] leading-[1.26] tracking-tight text-ink sm:text-[35px]">
              四段收藏，
              <br className="hidden sm:block" />
              <span className="relative inline-block">
                一页读完
                <svg
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 w-full"
                  height="7"
                  viewBox="0 0 120 7"
                  preserveAspectRatio="none"
                >
                  <path d="M1 5.1C23 2.2 47 1.6 71 3.1c15 .9 29 1.5 48 1" stroke="#e08a72" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                </svg>
              </span>
            </h1>

            <p className="mt-4 max-w-[540px] text-[13px] leading-[1.9] text-body">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>

            <div className="mt-6 flex flex-wrap items-end gap-5">
              <Stat v="04" unit="条" label="已收藏视频" />
              <span aria-hidden="true" className="mb-1.5 h-8 w-px bg-line" />
              <Stat v="04" unit="条" label="已整理知识" />
              <span aria-hidden="true" className="mb-1.5 h-8 w-px bg-line" />
              <Stat v="00" unit="个" label="待回答问题" />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn variant="primary" size="lg" onClick={() => go('ask')}>
                <Sparkles size={14} strokeWidth={1.9} />
                直接提问
              </Btn>
              <Btn size="lg" onClick={() => go('overview')}>
                <Layers size={14} strokeWidth={1.9} />
                看归纳
              </Btn>
              <span className="font-mono text-[11px] text-mute">最近同步 2 小时前</span>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <span className="shrink-0 font-mono text-[11px] tracking-[0.16em] text-mute">索引</span>
              <Bar v={100} tone="sage" className="max-w-[220px] flex-1" />
              <span className="shrink-0 text-[11px] text-body">4 / 4 条已结构化</span>
            </div>
          </div>

          {/* 几何近似：叠起来的三张卡片 */}
          <div className="relative hidden h-[250px] w-[292px] shrink-0 lg:block" aria-hidden="true">
            <div className="absolute left-8 top-9 h-[168px] w-[236px] rotate-[-9deg] rounded-[20px] border border-line bg-cream/70 shadow-pip" />
            <div className="absolute left-5 top-4 h-[176px] w-[244px] rotate-[-4deg] rounded-[20px] border border-line bg-cream shadow-pip" />
            <div className="absolute left-0 top-0 w-[264px] rounded-[20px] border border-line bg-cream p-2 shadow-slab">
              <Thumb variant="a" h={168} play />
              <div className="flex items-center gap-1.5 px-1 pb-0.5 pt-2">
                <Dot tone="sage" />
                <span className="text-[11px] text-body">已转写 · 4 条字幕</span>
                <span className="ml-auto font-mono text-[11px] text-mute">04 / 04</span>
              </div>
            </div>
            <div className="absolute -left-3 top-[126px] animate-floaty">
              <Blob tone="ochre" size={20} className="rotate-12" />
            </div>
            <div className="absolute right-1 top-[208px]">
              <Blob tone="coral" size={14} className="-rotate-12" />
            </div>
            <div className="absolute left-[168px] top-[226px]">
              <Blob tone="navy" size={9} className="rotate-6 opacity-70" />
            </div>
          </div>
        </div>
      </Panel>

      {/* BENTO：大卡 + 窄列 */}
      <div className="mt-5 flex flex-col gap-5 lg:flex-row">
        <Panel className="min-w-0 flex-1 p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">最近入库 / LATEST</span>
            <Chip tone="plain" className="font-mono text-[11px]">01 / 04</Chip>
          </div>
          <button type="button" onClick={() => go('item', LATEST.id)} className="group block w-full text-left">
            <div className="relative">
              <Thumb variant={THUMB[LATEST.id]} h={196} play className="transition-transform duration-300 group-hover:scale-[1.006]" />
              <span className="absolute left-2.5 top-2.5"><Plat p={LATEST.platform} /></span>
              <span className="absolute bottom-2.5 right-2.5 rounded-[8px] border border-line bg-cream/90 px-2 py-0.5 font-mono text-[11px] leading-[1.6] text-ink">
                {LATEST.duration}
              </span>
            </div>
            <h2 className="mt-4 font-serif text-[19px] leading-[1.5] text-ink transition-colors duration-200 group-hover:text-coral-deep">
              {LATEST.title}
            </h2>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-body">{LATEST.summary}</p>
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {LATEST.tags.map((t) => <Chip key={t}>{t}</Chip>)}
              <span className="ml-auto font-mono text-[11px] text-mute">{LATEST.author} · {LATEST.added}</span>
            </div>
          </button>
        </Panel>

        <div className="flex flex-col gap-5 lg:w-[320px] lg:shrink-0">
          <Panel className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">指标 / METRICS</span>
              <CircleDot size={13} className="text-sage-deep" />
            </div>
            {[
              { k: '条目', v: '04' },
              { k: '已生成卡片', v: '04' },
              { k: '待处理', v: '00' },
            ].map(({ k, v }, n, arr) => (
              <div key={k} className={cn('flex items-center justify-between gap-3 py-2', n < arr.length - 1 && 'border-b border-line/70')}>
                <span className="text-[11.5px] text-body">{k}</span>
                <span className="font-serif text-[23px] leading-none tabular-nums text-coral-deep">{v}</span>
              </div>
            ))}
            <div className="mt-3.5 flex items-center gap-2.5">
              <span className="font-mono text-[11px] text-mute">队列</span>
              <Bar v={62} tone="coral" className="flex-1" breathe />
              <span className="font-mono text-[11px] text-mute">62%</span>
            </div>
          </Panel>

          <Panel as="button" onClick={() => go('overview')} className="lift group flex flex-1 flex-col justify-between p-5 text-left">
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">分组 / GROUPS</span>
                <ChevronRight size={14} className="text-mute transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
              <p className="text-[12.5px] leading-[1.85] text-body">
                已分成 <span className="font-serif text-[19px] leading-none text-coral-deep">3</span> 组，重复度最高的一组建议先看第 2 条。
              </p>
            </div>
            <div className="mt-4 space-y-1.5">
              {GROUPS.map((g, n) => (
                <div key={g.name} className="flex items-center gap-2">
                  <Dot tone={['coral', 'sage', 'ochre'][n]} />
                  <span className="truncate text-[11px] text-body">{g.name}</span>
                  <span className="ml-auto shrink-0 font-mono text-[11px] text-mute">{g.ids.length}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* 图例 */}
      <Panel grain="soft" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-mute">图例</span>
        <span className="flex items-center gap-2 text-[11px] text-body"><span className="h-2.5 w-2.5 rounded-[4px] bg-sage" />已入库</span>
        <span className="flex items-center gap-2 text-[11px] text-body"><span className="h-2.5 w-2.5 rounded-[4px] bg-coral" />运行中</span>
        <span className="flex items-center gap-2 text-[11px] text-body"><span className="h-2.5 w-2.5 rounded-[4px] bg-ochre" />失败 / 待重试</span>
        <span className="flex items-center gap-2 text-[11px] text-body"><span className="h-2.5 w-2.5 rounded-[4px] border border-line bg-cream" />未结构化</span>
        <span className="ml-auto font-mono text-[11px] text-mute">4 条 · 2 收藏夹 · 网关在线</span>
      </Panel>

      <SectionHead no="A-02" title="其余条目" aside="点击进入详情" className="mt-7" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REST.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const opts = [
    { k: 'all', l: '全部' },
    { k: 'bili', l: 'B站' },
    { k: 'dy', l: '抖音' },
  ]
  return (
    <>
      <PageHead
        kicker="02 / ITEMS"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都是可检索的结构化卡片。'}
        acts={<Btn onClick={() => setF('all')}><SlidersHorizontal size={13} strokeWidth={1.9} />重置筛选</Btn>}
      />

      <Panel grain="soft" className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-mute">来源</span>
        {opts.map(({ k, l }) => (
          <button
            key={k}
            type="button"
            onClick={() => setF(k)}
            className={cn(
              'transition-all duration-200',
              f === k ? 'scale-[1.02]' : 'opacity-90 hover:opacity-100 hover:-translate-y-px',
            )}
          >
            <Chip tone={f === k ? 'coral' : 'plain'} className={cn('cursor-pointer', f === k && 'font-semibold')}>
              {f === k ? <Check size={11} strokeWidth={3} /> : null}
              {l}
            </Chip>
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] tabular-nums text-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
      </Panel>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemPage({ item, back, go }) {
  return (
    <>
      <button
        type="button"
        onClick={back}
        className="mb-4 inline-flex items-center gap-1.5 text-[11.5px] text-mute transition-colors duration-200 hover:text-coral-deep"
      >
        <ChevronRight size={12} className="rotate-180" />
        返回条目
      </button>

      <PageHead
        kicker={'03 / DETAIL · IT-' + pad(item.id)}
        title={item.title}
        sub={item.summary}
        acts={
          <>
            <Plat p={item.platform} />
            <Chip tone="plain" className="font-mono">{item.duration}</Chip>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <section className="mb-6">
            <SectionHead no="01" title="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Panel className="px-5 py-1">
              <ol>
                {item.points.map((pt, n) => (
                  <li key={n} className={cn('flex gap-3.5 py-3.5', n < item.points.length - 1 && 'border-b border-line/70')}>
                    <span className="w-6 shrink-0 pt-0.5 font-serif text-[14px] leading-none tabular-nums text-coral-deep">{pad(n + 1)}</span>
                    <span className="text-[13px] leading-[1.85] text-body">{pt}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          </section>

          <section className="mb-6">
            <SectionHead no="02" title="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Panel tone="sage" grain="soft" className="px-5 py-4">
              <ol>
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-3.5 pb-3.5 last:pb-0">
                    {n < item.steps.length - 1 && (
                      <span aria-hidden="true" className="absolute left-[9px] top-[24px] h-[calc(100%-20px)] w-px bg-sage/70" />
                    )}
                    <span className="relative mt-0.5 grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full border border-sage bg-cream">
                      <span className="h-[5px] w-[5px] rounded-full bg-sage-deep" />
                    </span>
                    <span className="pt-0.5 text-[13px] leading-[1.8] text-body">{pt}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          </section>

          <section className="mb-6">
            <SectionHead no="03" title="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex items-start gap-2.5 rounded-[16px] border border-coral/30 bg-coral-soft/60 px-3.5 py-3">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0 text-coral-deep" strokeWidth={1.9} />
                  <span className="text-[12.5px] leading-[1.8] text-body">{pt}</span>
                  <span className="ml-auto shrink-0 font-mono text-[11px] tracking-[0.1em] text-mute">PIT-{pad(n + 1)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionHead no="04" title="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? item.quotes.map((q) => (
              <Panel key={q.text} tone="coral" grain="soft" className="relative mb-3 px-5 py-4 last:mb-0">
                <Quote size={22} className="absolute right-4 top-3 text-coral/50" fill="currentColor" strokeWidth={0} />
                <blockquote className="relative font-serif text-[15px] leading-[1.9] text-ink">{q.text}</blockquote>
                <figcaption className="relative mt-2.5 flex items-center gap-2 font-mono text-[11px] text-mute">
                  <span aria-hidden="true" className="h-px w-5 bg-coral" />
                  {q.t}
                </figcaption>
              </Panel>
            )) : (
              <Panel grain="soft" className="grid place-items-center px-5 py-10">
                <span className="text-[12px] text-mute">这条内容没有可引用的金句 / NO QUOTE</span>
              </Panel>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Panel className="p-2.5">
            <Thumb variant={THUMB[item.id]} h={124} play />
            <div className="flex items-center justify-between px-1.5 pb-0.5 pt-2.5">
              <span className="text-[11px] text-body">{PLAT[item.platform]} · {item.duration}</span>
              <Chip tone="plain" className="font-mono text-[11px]">IT-{pad(item.id)}</Chip>
            </div>
          </Panel>

          <Panel className="px-4 py-1.5">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[11.5px]', n < arr.length - 1 && 'border-b border-line/70')}>
                <span className="text-mute">{k}</span>
                <span className="text-right font-mono text-body">{v}</span>
              </div>
            ))}
          </Panel>

          <Panel grain="soft" className="px-4 py-3.5">
            <div className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">标签 / TAGS</div>
            <TagRow tags={item.tags} />
          </Panel>

          <Btn variant="primary" className="w-full">
            在原站打开
            <ArrowUpRight size={13} strokeWidth={2} />
          </Btn>
          <button
            type="button"
            onClick={() => go('ask')}
            className="w-full text-center text-[11px] text-mute transition-colors duration-200 hover:text-coral-deep"
          >
            就这条内容提问 →
          </button>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function highlight(text, q) {
  if (!q) return text
  const idx = text.indexOf(q)
  if (idx < 0) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="hit">{q}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const [sel, setSel] = useState(0)
  const [scope, setScope] = useState('all')

  const hits = useMemo(() => {
    if (!q) return ITEMS
    return ITEMS.filter((i) => {
      if (scope === 'title') return i.title.includes(q)
      if (scope === 'summary') return i.summary.includes(q)
      if (scope === 'points') return i.points.some((p) => p.includes(q))
      return i.title.includes(q) || i.summary.includes(q) || i.points.some((p) => p.includes(q)) || i.tags.some((t) => t.includes(q))
    })
  }, [q, scope])

  const counts = {
    title: ITEMS.filter((i) => i.title.includes(q)).length,
    summary: ITEMS.filter((i) => i.summary.includes(q)).length,
    points: ITEMS.filter((i) => i.points.some((p) => p.includes(q))).length,
  }

  const snippet = (i) => {
    const pool = [i.summary, ...i.points]
    const found = q ? pool.find((t) => t.includes(q)) : null
    return found || i.summary
  }

  const scopes = [
    { k: 'all', l: '全部' },
    { k: 'title', l: '标题' },
    { k: 'summary', l: '摘要' },
    { k: 'points', l: '要点' },
  ]

  return (
    <>
      <PageHead
        kicker="03 / SEARCH"
        title="检索"
        sub="中文子串匹配，结果为原文片段。范围可限定在标题 / 摘要 / 要点。"
        acts={<Chip tone="plain" className="font-mono">索引 04 条 · 本地</Chip>}
      />

      <Panel tone="sand" grain="soft" className="mb-5 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setSel(0) }}
              placeholder="输入关键词，例如：显存 / 碰撞 / 塔防"
              className="field w-full py-2.5 pl-9 pr-9 text-[12.5px]"
            />
            {q ? (
              <button
                type="button"
                onClick={() => setQ('')}
                aria-label="清空"
                className="absolute right-2.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-mute transition-colors duration-200 hover:bg-line/60 hover:text-ink"
              >
                <X size={12} />
              </button>
            ) : null}
          </div>
          <Btn variant="primary">搜索</Btn>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">范围</span>
          {scopes.map((s) => (
            <button
              key={s.k}
              type="button"
              onClick={() => setScope(s.k)}
              className="transition-transform duration-200 hover:-translate-y-px active:translate-y-0"
            >
              <Chip tone={scope === s.k ? 'coral' : 'plain'}>{s.l}</Chip>
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-line" />
          <span className="font-mono text-[11px] text-mute">试试</span>
          {['显存', '塔防', '碰撞'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setQ(t); setSel(0) }}
              className="font-mono text-[11px] text-body underline decoration-line decoration-2 underline-offset-4 transition-colors duration-200 hover:text-coral-deep"
            >
              {t}
            </button>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel className="flex flex-col p-3">
          <div className="flex items-center gap-2.5 px-2 pb-2.5 pt-1">
            <ScanSearch size={14} className="text-coral-deep" strokeWidth={1.9} />
            <span className="text-[12px] font-semibold text-ink">检索结果</span>
            <Chip tone="plain" className="font-mono text-[11px]">命中 {pad(hits.length)} 条</Chip>
            <span className="ml-auto font-mono text-[11px] text-mute">标题 + 摘要 + 要点</span>
          </div>
          <div className="flex flex-1 flex-col gap-2">
            {hits.length ? hits.map((i, n) => (
              <button
                key={i.id}
                type="button"
                onClick={() => { setSel(n); go('item', i.id) }}
                className={cn(
                  'block w-full rounded-[16px] border px-3.5 py-3 text-left transition-all duration-200',
                  sel === n
                    ? 'border-coral/40 bg-coral-soft/50 shadow-[inset_0_1px_3px_rgba(101,80,52,.05)]'
                    : 'border-line/80 bg-cream/70 hover:-translate-y-px hover:border-line hover:bg-cream',
                )}
              >
                <div className="flex items-center gap-2">
                  <Plat p={i.platform} />
                  <span className="font-mono text-[11px] text-mute">IT-{pad(i.id)}</span>
                  <span aria-hidden="true" className="h-px w-3 bg-line" />
                  <span className="text-[11px] text-mute">字幕片段</span>
                  <ChevronRight size={12} className={cn('ml-auto transition-transform duration-200', sel === n ? 'text-coral-deep' : 'text-mute')} />
                </div>
                <div className="mt-1.5 text-[13px] font-semibold leading-[1.6] text-ink">{highlight(i.title, q)}</div>
                <div className="mt-1 text-[12px] leading-[1.85] text-body">
                  {highlight(snippet(i), q)}
                </div>
              </button>
            )) : (
              <div className="well grid place-items-center px-5 py-12">
                <span className="text-[12px] text-mute">没有匹配「{q || '空'}」的内容 / NO MATCH</span>
              </div>
            )}

            <div className="mx-1 mt-3 rounded-[16px] border border-line/70 bg-sand/60 px-3 py-2.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">命中矩阵 / 04 条</span>
                <span className="font-mono text-[11px] text-mute">{pad(hits.length)} 命中</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {ITEMS.map((i) => {
                  const on = hits.includes(i)
                  return (
                    <button
                      key={i.id}
                      type="button"
                      onClick={() => go('item', i.id)}
                      className={cn(
                        'rounded-[11px] border px-2 py-1.5 text-left transition-all duration-200 hover:-translate-y-px active:translate-y-0',
                        on ? 'border-coral/40 bg-coral-soft/60' : 'border-line/70 bg-cream/60 hover:border-line',
                      )}
                    >
                      <span className={cn('font-mono text-[11px]', on ? 'text-coral-deep' : 'text-mute')}>IT-{pad(i.id)}</span>
                      <span className={cn('mt-1.5 block h-[3px] rounded-full', on ? 'bg-coral' : 'bg-line')} />
                      <span className="mt-1 block text-[11px] text-mute">{on ? '命中' : '未命中'}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {hits.length < ITEMS.length ? (
              <div className="mt-auto border-t border-line/70 px-1 pt-2.5">
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">也可能相关</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-line/70" />
                  <span className="font-mono text-[11px] text-mute">{pad(ITEMS.length - hits.length)} 条</span>
                </div>
                {ITEMS.filter((i) => !hits.includes(i)).map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => go('item', i.id)}
                    className="group flex w-full items-center gap-2 py-1.5 text-left text-[11.5px] text-body transition-colors duration-200 hover:text-coral-deep"
                  >
                    <Dot tone="line" />
                    <span className="truncate">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-mute">{i.duration}</span>
                    <ChevronRight size={12} className="shrink-0 text-mute transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </Panel>

        <aside className="space-y-4">
          <Panel grain="soft" className="p-4">
            <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">命中分布</div>
            {[
              { k: '标题', n: counts.title },
              { k: '摘要', n: counts.summary },
              { k: '要点', n: counts.points },
            ].map(({ k, n }) => (
              <div key={k} className="mb-2.5 last:mb-0">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="text-body">{k}</span>
                  <span className="font-mono text-mute">{n}</span>
                </div>
                <Bar v={(n / ITEMS.length) * 100} tone="sage" />
              </div>
            ))}
          </Panel>

          <Panel className="p-4">
            <div className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">相关标签</div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_TAGS.slice(0, 9).map((t, n) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setQ(t); setSel(0) }}
                  className="transition-transform duration-200 hover:-translate-y-px"
                >
                  <Chip tone={n % 3 === 0 ? 'plain' : 'cream'} className="cursor-pointer hover:border-coral/50">{t}</Chip>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-[1.8] text-mute">
              标签命中只在「全部」范围内参与匹配。
            </p>
          </Panel>

          <Panel tone="sage" grain="soft" className="p-4">
            <div className="mb-2 flex items-center gap-1.5">
              <CornerDownRight size={13} className="text-sage-deep" />
              <span className="text-[11.5px] font-semibold text-ink">检索提示</span>
            </div>
            <p className="text-[11.5px] leading-[1.85] text-body">
              关键词越短命中越多；先搜「显存」再进详情看步骤，比直接问更快。
            </p>
          </Panel>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function RichText({ text }) {
  return (
    <>
      {text.split(/(\[\d+\])/g).map((p, n) => (
        /^\[\d+\]$/.test(p)
          ? <sup key={n} className="ml-0.5 font-mono text-[11px] text-coral-deep">{p}</sup>
          : <React.Fragment key={n}>{p}</React.Fragment>
      ))}
    </>
  )
}

function AskPage({ go }) {
  const [draft, setDraft] = useState('')
  return (
    <>
      <PageHead
        kicker="04 / ASK"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处。找不到就明说找不到。"
        acts={<Chip tone="sage" className="gap-1.5"><span className="h-[5px] w-[5px] rounded-full bg-sage-deep" />仅本地 4 条</Chip>}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-4">
          {ASK.map((m, n) => (
            <div key={n} className={cn('flex gap-3', m.role === 'user' && 'pl-6 sm:pl-10')}>
              <span
                className={cn(
                  'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[11px] font-semibold',
                  m.role === 'ai'
                    ? 'border-sage bg-sage-soft text-sage-deep'
                    : 'border-coral/40 bg-coral-soft text-coral-deep',
                )}
              >
                {m.role === 'user' ? '我' : 'AI'}
              </span>

              <div className="min-w-0 flex-1">
                {m.role === 'user' ? (
                  <Panel tone="coral" grain="soft" className="px-4 py-3.5">
                    <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">提问 Q-{pad(QNO[n])}</div>
                    <p className="text-[13px] leading-[1.85] text-ink">{m.text}</p>
                  </Panel>
                ) : (
                  <Panel className="px-4 py-4">
                    <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
                      <MessageCircle size={12} className="text-coral-deep" />
                      回答 · 引用 {pad(m.cites.length)} 条
                    </div>
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13px] leading-[1.95] text-body last:mb-0">
                        <RichText text={p} />
                      </p>
                    ))}

                    {m.cites.length ? (
                      <div className="mt-4">
                        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-mute">出处 / REFERENCES</div>
                        <div className="space-y-1.5">
                          {m.cites.map((c) => (
                            <button
                              key={c.n}
                              type="button"
                              onClick={() => go('item', String(c.n))}
                              className="well well-plain group flex w-full items-center gap-2.5 px-3 py-2 text-left transition-all duration-200 hover:-translate-y-px hover:border-coral/40"
                            >
                              <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[6px] bg-coral-soft font-mono text-[11px] font-semibold text-coral-deep">
                                {c.n}
                              </span>
                              <span className="truncate text-[11.5px] text-body">{c.title}</span>
                              <span className="ml-auto shrink-0 font-mono text-[11px] text-mute">{c.t}</span>
                              <ChevronRight size={12} className="shrink-0 text-mute transition-transform duration-200 group-hover:translate-x-0.5" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 flex items-center gap-2 rounded-[13px] border border-dashed border-line bg-sand/60 px-3 py-2">
                        <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-ochre" />
                        <span className="text-[11px] text-mute">无出处 · 资料里没有讲到这部分</span>
                      </div>
                    )}
                  </Panel>
                )}
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2.5 pt-1">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="继续追问…"
              className="field min-w-0 flex-1 px-3.5 py-2.5 text-[12.5px]"
            />
            <Btn variant="primary" className="shrink-0"><Play size={12} />发送</Btn>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Panel grain="soft" className="p-4">
            <div className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">本次引用</div>
            <div className="space-y-2">
              {[ITEMS[1], ITEMS[3]].map((i) => (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => go('item', i.id)}
                  className="group block w-full text-left"
                >
                  <div className="flex items-start gap-2">
                    <Dot tone="coral" className="mt-1.5" />
                    <span className="text-[11.5px] leading-[1.7] text-body transition-colors duration-200 group-hover:text-coral-deep">
                      {i.title}
                    </span>
                  </div>
                  <div className="mt-1 pl-4 font-mono text-[11px] text-mute">IT-{pad(i.id)} · {i.duration}</div>
                </button>
              ))}
            </div>
          </Panel>

          <Panel tone="sage" grain="soft" className="p-4">
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles size={13} className="text-sage-deep" />
              <span className="text-[11.5px] font-semibold text-ink">可继续问</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['塔防的波次数值怎么配', '显存不够先降什么', 'NPC 人设怎么写'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDraft(t)}
                  className="transition-transform duration-200 hover:-translate-y-px"
                >
                  <Chip className="cursor-pointer hover:border-sage/70 hover:bg-cream">{t}</Chip>
                </button>
              ))}
            </div>
          </Panel>

          <Panel className="p-4">
            <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">规则</div>
            <p className="text-[11.5px] leading-[1.85] text-body">
              只从 4 条收藏里找依据；找不到时明确标注「无出处」，不编造。
            </p>
          </Panel>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const TIERS = [
  { lv: '高', tone: 'coral', label: '高重复', note: '多条讲同一件事，先看建议的那条', color: '#e08a72', dot: 'bg-coral' },
  { lv: '中', tone: 'sage', label: '中重复', note: '有交叉但各有独立方法', color: '#93b3a1', dot: 'bg-sage' },
  { lv: '低', tone: 'ochre', label: '低重复', note: '单条可复用，直接照做', color: '#e3b23c', dot: 'bg-ochre' },
]

function OverviewPage({ go }) {
  const total = GROUPS.reduce((s, g) => s + g.ids.length, 0)
  const segs = GROUPS.map((g, n) => {
    const from = GROUPS.slice(0, n).reduce((s, x) => s + x.ids.length, 0) / total * 100
    const to = from + (g.ids.length / total) * 100
    return { ...g, color: TIERS[n % 3].color, from, to }
  })

  return (
    <>
      <PageHead
        kicker="05 / OVERVIEW"
        title="归纳"
        sub={'读完 4 条卡片后自动分组 · 2026-11-20 14:02'}
        acts={
          <>
            <Btn><RefreshCw size={13} strokeWidth={1.9} />重新生成</Btn>
            <Btn variant="primary"><Download size={13} strokeWidth={1.9} />导出 Markdown</Btn>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Panel tone="sand" grain="soft" className="p-5">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-mute">分组分布 / 4 条</div>
          <div className="flex justify-center">
            <div
              className="relative grid h-[132px] w-[132px] place-items-center rounded-full"
              style={{ background: 'conic-gradient(#e08a72 0 50%, #93b3a1 50% 75%, #e3b23c 75% 100%)' }}
            >
              <div className="grid h-[92px] w-[92px] place-items-center rounded-full bg-cream shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_1px_3px_rgba(101,80,52,.08)]">
                <div className="text-center">
                  <div className="font-serif text-[23px] leading-none text-ink">
                    04<span className="font-sans text-[12px] text-mute">/04</span>
                  </div>
                  <div className="mt-1 text-[11px] text-mute">已分组</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-2 border-t border-line/70 pt-3.5">
            {segs.map((s) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="truncate text-[11px] text-body">{s.name}</span>
                <span className="ml-auto shrink-0 font-mono text-[11px] text-mute">{s.ids.length} 条</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1.5 border-t border-line/70 pt-3">
            {TIERS.map((t) => (
              <div key={t.lv} className="flex items-center gap-2">
                <span className={cn('h-[6px] w-[6px] rounded-full', t.dot)} />
                <span className="shrink-0 text-[11px] text-body">{t.label}</span>
                <span className="ml-auto truncate text-right text-[11px] text-mute">{t.note}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mute">读法 / HOW TO READ</span>
            <Chip tone="plain" className="font-mono text-[11px]">3 组</Chip>
          </div>
          <h2 className="font-serif text-[19px] leading-[1.5] text-ink">同一件事被讲了几遍，先看讲得最全的那条</h2>
          <p className="mt-2 max-w-[560px] text-[12.5px] leading-[1.85] text-body">
            分组按主题重叠度生成，不按平台或时间。「建议」那一行是这组最值得先看的内容，其余条目当作补充。
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { k: '组数', v: '03', d: '按主题重叠' },
              { k: '覆盖条目', v: '04', d: '全部已归组' },
              { k: '未归组', v: '00', d: '无遗漏' },
            ].map(({ k, v, d }) => (
              <div key={k} className="well well-plain px-3.5 py-3">
                <div className="font-serif text-[22px] leading-none tabular-nums text-coral-deep">{v}</div>
                <div className="mt-1.5 text-[11px] text-ink">{k}</div>
                <div className="mt-0.5 text-[11px] text-mute">{d}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1.5 border-t border-line/70 pt-3.5">
            {[
              ['01', '先看每组「建议」那一条'],
              ['02', '再扫同组其余条目的差异点'],
              ['03', '需要细节时回到详情页'],
            ].map(([n, t]) => (
              <div key={n} className="flex items-center gap-2.5">
                <span className="font-serif text-[11px] leading-none tabular-nums text-coral-deep">{n}</span>
                <span className="text-[11px] leading-[1.7] text-body">{t}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <SectionHead no="B-01" title="分组明细" aside="点击条目进入详情" className="mt-7" />

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <Panel key={g.name} className="relative overflow-hidden pl-6 pr-5 py-5">
              <span aria-hidden="true" className={cn('absolute bottom-6 left-0 top-6 w-[4px] rounded-r-full', t.dot)} />
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-serif text-[18px] leading-none tabular-nums text-coral-deep">{pad(n + 1)}</span>
                <h2 className="min-w-0 flex-1 font-serif text-[17px] leading-[1.5] text-ink">{g.name}</h2>
                <Chip tone={t.tone} className="text-[11px]">重复度 {t.lv}</Chip>
                <span className="font-mono text-[11px] text-mute">{pad(g.ids.length)} 条</span>
              </div>

              <p className="mt-2 text-[12.5px] leading-[1.85] text-body">{g.one_line}</p>

              <div className="well well-plain mt-3 flex items-start gap-2.5 px-3 py-2.5">
                <Chip tone={t.tone} className="mt-0.5 shrink-0 text-[11px]">建议</Chip>
                <span className="text-[11.5px] leading-[1.75] text-body">{g.why}</span>
              </div>

              <div className="mt-3">
                {g.ids.map((id, k) => {
                  const i = ITEMS.find((x) => x.id === id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => go('item', id)}
                      className={cn(
                        'group flex w-full items-center gap-2.5 py-2.5 text-left text-[12px] transition-colors duration-200 hover:text-coral-deep',
                        k < g.ids.length - 1 && 'border-b border-line/70',
                      )}
                    >
                      <span className="w-5 shrink-0 font-mono text-[11px] text-mute">{pad(k + 1)}</span>
                      <Plat p={i.platform} />
                      <span className="truncate text-body group-hover:text-coral-deep">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-mute">{i.duration}</span>
                      <ChevronRight size={12} className="shrink-0 text-mute transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  )
                })}
              </div>
            </Panel>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const STATUS = {
  ok: { label: '完成', tone: 'sage', dot: 'bg-sage', bar: 'sage' },
  run: { label: '运行中', tone: 'coral', dot: 'bg-coral', bar: 'coral' },
  fail: { label: '失败', tone: 'ochre', dot: 'bg-ochre', bar: 'ochre' },
}

function TasksPage() {
  const done = TASKS.filter((t) => t.s === 'ok').length
  const running = TASKS.filter((t) => t.s === 'run').length
  const failed = TASKS.filter((t) => t.s === 'fail').length

  return (
    <>
      <PageHead
        kicker="06 / TASKS"
        title="任务"
        sub="队列 1 个运行中，1 个失败。转写、抽帧、OCR 都在这条流水线上。"
        acts={<Btn variant="primary"><RefreshCw size={13} strokeWidth={1.9} />重试失败</Btn>}
      />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { k: '完成', v: pad(done), tone: 'sage', note: '全部成功' },
          { k: '运行中', v: pad(running), tone: 'coral', note: '抽帧 OCR' },
          { k: '失败', v: pad(failed), tone: 'ochre', note: '可单独重试' },
        ].map(({ k, v, tone, note }) => (
          <Panel key={k} className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center gap-1.5">
              <Dot tone={tone} />
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">{k}</span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <span className="font-serif text-[28px] leading-none tabular-nums text-coral-deep">{v}</span>
              <span className="pb-0.5 text-right text-[11px] leading-[1.6] text-mute">{note}</span>
            </div>
            <Bar v={k === '完成' ? 100 : k === '运行中' ? 62 : 0} tone={tone} className="mt-3" />
          </Panel>
        ))}
        <Panel tone="sand" grain="soft" className="p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">总进度</span>
            <Chip tone="coral" className="text-[11px]">运行中</Chip>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-serif text-[26px] leading-none tabular-nums text-ink">62</span>
            <span className="text-[11px] text-mute">%</span>
          </div>
          <Bar v={62} tone="coral" breathe className="mt-2.5" />
        </Panel>
      </div>

      <Panel className="p-4">
        <div className="flex items-center gap-2 px-1 pb-3">
          <Clock size={13} className="text-coral-deep" strokeWidth={1.9} />
          <span className="text-[12px] font-semibold text-ink">任务队列</span>
          <Chip tone="plain" className="font-mono text-[11px]">04</Chip>
          <span className="ml-auto font-mono text-[11px] text-mute">QUEUE 04 / 04</span>
        </div>
        <div>
          {TASKS.map((t, n) => {
            const st = STATUS[t.s]
            return (
              <div
                key={n}
                className={cn(
                  'group flex flex-wrap items-center gap-x-3 gap-y-2 px-1 py-3 transition-colors duration-200 hover:bg-sand/50 sm:flex-nowrap',
                  n < TASKS.length - 1 && 'border-b border-line/70',
                )}
              >
                <span className={cn('h-[7px] w-[7px] shrink-0 rounded-full', st.dot, t.s === 'run' && 'animate-breathe')} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{t.n}</span>
                <span className="hidden shrink-0 font-mono text-[11px] text-mute sm:block">T-{pad(n + 1)}</span>
                <div className="hidden w-[120px] shrink-0 sm:block">
                  <Bar v={t.p} tone={st.bar} />
                </div>
                <Chip tone={st.tone} className="shrink-0 text-[11px]">
                  {t.s === 'ok' ? <Check size={10} strokeWidth={3} /> : null}
                  {t.m}
                </Chip>
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel tone="sage" grain="soft" className="mt-4 flex flex-wrap items-center gap-3 px-4 py-3">
        <Clock size={13} className="shrink-0 text-sage-deep" strokeWidth={1.9} />
        <span className="text-[11.5px] leading-[1.7] text-body">失败任务可单独重试，不影响已完成项。</span>
        <span className="ml-auto font-mono text-[11px] tracking-[0.1em] text-mute">WORKER · LOCAL</span>
      </Panel>
    </>
  )
}

/* ---------------- 外壳 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const isOn = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="min-h-screen">
      {/* 侧栏 */}
      <aside className="fixed inset-y-0 left-0 z-30 w-[216px] p-3">
        <Panel grain="soft" className="flex h-full flex-col p-3">
          <div className="flex items-center gap-2.5 px-1 pb-4 pt-1">
            <span className="tz tz-bold tz-coral grid h-9 w-9 place-items-center rounded-[13px] border border-line shadow-pip">
              <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true">
                <path d="M3.4 2h8.2v11.4L7.5 10.7 3.4 13.4Z" fill="#b95f45" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-[12.5px] font-semibold leading-tight text-ink">收藏夹知识库</span>
              <span className="mt-0.5 block font-mono text-[11px] tracking-[0.12em] text-mute">TERRAZZO · R5</span>
            </span>
          </div>

          <nav className="space-y-1">
            {NAV.map(({ key, label, Icon, no }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={cn(
                  'navitem flex w-full items-center gap-2.5 rounded-[13px] px-2.5 py-2 text-[12.5px]',
                  isOn(key) ? 'navitem-on font-semibold' : 'text-body',
                )}
              >
                <span className={cn('h-[6px] w-[6px] rounded-full transition-colors duration-200', isOn(key) ? 'bg-coral-deep' : 'bg-line')} />
                <Icon size={14} strokeWidth={1.9} />
                <span>{label}</span>
                <span className={cn('ml-auto font-mono text-[11px] tracking-[0.1em]', isOn(key) ? 'text-coral-deep/70' : 'text-mute')}>{no}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-3 pt-4">
            <div className="well well-plain px-2.5 py-2.5">
              <div className="flex items-center justify-between text-[11px] text-body">
                <span>队列</span>
                <span className="font-mono text-[11px] text-ink">62%</span>
              </div>
              <Bar v={62} tone="coral" className="mt-2" />
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-mute">
                <span>4 条 · 2 收藏夹</span>
                <span className="flex items-center gap-1.5 text-body"><span className="h-[5px] w-[5px] rounded-full bg-sage-deep" />在线</span>
              </div>
            </div>
            <div className="flex items-center gap-2 px-1 font-mono text-[11px] tracking-[0.1em] text-mute">
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
              8136 · LOCAL
            </div>
          </div>
        </Panel>
      </aside>

      {/* 主区 */}
      <main className="ml-[216px] min-h-screen">
        <div className="mx-auto w-full max-w-[1120px] px-8 pb-20 pt-7">
          <div key={page} className="animate-rise">
            {page === 'index' && <Index go={go} />}
            {page === 'items' && <ItemsPage go={go} />}
            {page === 'item' && <ItemPage item={item} back={() => setPage('items')} go={go} />}
            {page === 'search' && <SearchPage go={go} />}
            {page === 'ask' && <AskPage go={go} />}
            {page === 'overview' && <OverviewPage go={go} />}
            {page === 'tasks' && <TasksPage />}
          </div>
        </div>
      </main>
    </div>
  )
}
