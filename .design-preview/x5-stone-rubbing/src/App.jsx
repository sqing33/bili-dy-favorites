import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, Check, Clock, Sparkles, Play, Hash, Quote,
  ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Seal, RubCard, PaperCard } from './components/stone.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'bili', label: 'B站' },
  { key: 'dy', label: '抖音' },
]

const PLAT_LABEL = { bili: 'B站', dy: '抖音' }
const CN = ['', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']

const BTN = {
  primary: 'border-cinnabar bg-cinnabar text-paper hover:border-cinnabar-deep hover:bg-cinnabar-deep',
  ghost: 'border-ink/25 text-ink hover:border-ink/50 hover:bg-ink/5',
  ghostDark: 'border-paper/30 text-paper hover:border-paper/60 hover:bg-paper/10',
}

const Btn = ({ children, variant = 'ghost', small, className = '', ...rest }) => (
  <button
    {...rest}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border text-[13px] font-medium transition-colors duration-150',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      BTN[variant],
      className
    )}
  >
    {children}
  </button>
)

const Sec = ({ t, aside, dark }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className={cn('shrink-0 font-serif text-[12px] tracking-[.2em]', dark ? 'text-paper/70' : 'text-ash')}>{t}</span>
    <span className={cn('h-px flex-1', dark ? 'bg-paper/20' : 'bg-ink/20')} />
    {aside && (
      <span className={cn('shrink-0 font-mono text-[10.5px] tracking-[.06em]', dark ? 'text-paper/40' : 'text-stone')}>
        {aside}
      </span>
    )}
  </div>
)

const Head = ({ mark = '碑', eyebrow, t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-2.5 flex items-center gap-2">
        <Seal size={16}>{mark}</Seal>
        <span className="font-mono text-[10.5px] tracking-[.22em] text-stone">{eyebrow}</span>
      </div>
      <h1 className="font-serif text-[27px] font-semibold leading-[1.32] tracking-[.01em] text-ink">{t}</h1>
      <p className="mt-1.5 max-w-[760px] text-[13px] leading-[1.75] text-ash">{sub}</p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 pt-6">{acts}</div>
  </div>
)

/* ---------------- 条目卡：拓片 / 宣纸两种质感 ---------------- */

const TONE = {
  rub: {
    card: 'rub',
    cap: 'bg-paper text-ink',
    chip: 'border-paper/25 text-paper/80',
    title: 'text-paper group-hover:text-white',
    body: 'text-paper/70',
    tag: 'border-paper/20 text-paper/65',
    meta: 'text-paper/50',
    line: 'border-paper/15',
    arrow: 'text-paper/40 group-hover:text-paper',
  },
  slip: {
    card: 'slip',
    cap: 'bg-ink text-paper',
    chip: 'border-ink/25 text-ink/80',
    title: 'text-ink group-hover:text-cinnabar',
    body: 'text-ash',
    tag: 'border-ink/20 text-ash',
    meta: 'text-stone',
    line: 'border-ink/15',
    arrow: 'text-stone group-hover:text-cinnabar',
  },
}

const ItemCard = ({ i, n, tone = 'slip', large, onClick }) => {
  const t = TONE[tone]
  return (
    <div className={cn('group h-full', t.card)}>
      <button onClick={onClick} className="flex h-full w-full flex-col text-left">
        <div className={cn('flex items-center gap-2 px-4 py-[7px]', t.cap)}>
          <Seal size={14}>拓</Seal>
          <span className="font-serif text-[11.5px] tracking-[.14em]">碑额 · {CN[n + 1]}</span>
          <span className="ml-auto font-mono text-[10.5px] opacity-60">{i.duration}</span>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 p-4">
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex items-center border px-1.5 py-[1px] font-mono text-[10.5px]', t.chip)}>
              {PLAT_LABEL[i.platform]}
            </span>
            <span className={cn('font-serif text-[11px] tracking-[.08em]', t.meta)}>拓本</span>
            <ArrowRight
              size={13}
              className={cn('ml-auto -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100', t.arrow)}
            />
          </div>
          <div className={cn('font-serif font-semibold leading-[1.55] transition-colors duration-150', large ? 'text-[16.5px]' : 'text-[15px]', t.title)}>
            {i.title}
          </div>
          <p className={cn('text-[12.5px] leading-[1.75]', t.body)}>{i.summary}</p>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {i.tags.map(tag => (
              <span key={tag} className={cn('border px-1.5 py-[1px] text-[10.5px]', t.tag)}>{tag}</span>
            ))}
          </div>
          <div className={cn('mt-auto flex items-center gap-2 border-t pt-2.5 text-[11px]', t.line, t.meta)}>
            <span>{i.author}</span>
            <span className="opacity-50">·</span>
            <span>{i.added}</span>
            <span className="ml-auto font-mono tracking-[.14em] opacity-60">拓</span>
          </div>
        </div>
      </button>
    </div>
  )
}

/* ---------------- 总览：碑额 + bento ---------------- */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  return (
    <>
      <section data-bento="hero" className="rub edge-slab relative mb-8 overflow-hidden">
        <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-16 select-none font-serif text-[240px] leading-none text-paper/5">拓</span>
        <span aria-hidden="true" className="pointer-events-none absolute inset-[5px] border border-paper/15" />
        <div className="relative z-10 flex items-start justify-between gap-8 px-8 py-9">
          <div className="min-w-0 max-w-[600px]">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-px w-6 bg-paper/30" />
              <span className="font-mono text-[10.5px] tracking-[.26em] text-paper/55">碑额 · 收藏夹知识库</span>
            </div>
            <h1 className="font-serif text-[32px] font-semibold leading-[1.25] tracking-[.01em] text-paper sm:text-[40px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[520px] text-[13.5px] leading-[1.85] text-paper/70">
              每条收藏都已刻成结构化拓本：要点、步骤、易踩的坑。需要时再问它，答案会标出碑侧出处。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn variant="primary" onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn variant="ghostDark" onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-2 font-mono text-[10.5px] tracking-[.1em] text-paper/40">最近同步 · 2 小时前</span>
            </div>
          </div>
          <div className="hidden shrink-0 flex-col items-center gap-3 sm:flex">
            <Seal size={66} className="animate-press">藏</Seal>
            <span className="font-serif text-[11px] tracking-[.3em] text-paper/45" style={{ writingMode: 'vertical-rl' }}>
              碑刻拓片 · 卷五
            </span>
          </div>
        </div>
      </section>

      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <RubCard data-bento="lead" className="lg:flex-[2]">
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-2 bg-paper px-5 py-2 text-ink">
              <Seal size={14}>近</Seal>
              <span className="font-serif text-[11.5px] tracking-[.14em]">最近入库 · 碑额</span>
              <span className="ml-auto font-mono text-[10.5px] text-stone">01 / 04</span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
                <div className="slip relative mb-4 flex h-[196px] items-center justify-center overflow-hidden">
                  <span aria-hidden="true" className="absolute select-none font-serif text-[104px] leading-none text-ink/10">拓</span>
                  <span className="relative z-10 flex h-12 w-12 items-center justify-center border border-ink/30 bg-paper/80 text-ink transition-transform duration-300 group-hover:scale-105">
                    <Play size={16} className="ml-0.5" fill="currentColor" />
                  </span>
                  <span className="absolute left-2 top-2 inline-flex items-center border border-ink/25 bg-paper/80 px-1.5 py-[1px] font-mono text-[10.5px] text-ink">
                    {PLAT_LABEL[first.platform]}
                  </span>
                  <span className="absolute bottom-2 right-2 bg-ink px-1.5 py-0.5 font-mono text-[10.5px] text-paper/85">{first.duration}</span>
                  <span className="absolute bottom-2 left-2 font-mono text-[10.5px] tracking-[.14em] text-stone">代表帧 · 拓片</span>
                </div>
                <div className="font-serif text-[16.5px] font-semibold leading-[1.55] text-paper transition-colors duration-150 group-hover:text-white">
                  {first.title}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.75] text-paper/70">{first.summary}</p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                  {first.tags.map(tag => (
                    <span key={tag} className="border border-paper/20 px-1.5 py-[1px] text-[10.5px] text-paper/65">{tag}</span>
                  ))}
                  <span className="ml-auto font-mono text-[10.5px] tracking-[.1em] text-paper/40">阅读拓本 →</span>
                </div>
              </button>
            </div>
          </div>
        </RubCard>

        <div data-bento="rail" className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <RubCard>
            <div className="flex flex-col justify-between p-4">
              <div className="mb-1 flex items-center gap-2">
                <Seal size={14}>目</Seal>
                <span className="font-serif text-[11.5px] tracking-[.14em] text-paper/70">藏册 · 指标</span>
              </div>
              {[
                { k: '条目', v: ITEMS.length, Icon: Hash },
                { k: '已生成卡片', v: ITEMS.length, Icon: Check },
                { k: '待处理', v: 0, Icon: Clock },
              ].map(({ k, v, Icon }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-paper/15')}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-paper/60"><Icon size={11} />{k}</span>
                  <span className="font-serif text-[26px] font-semibold leading-none tabular-nums text-paper">{v}</span>
                </div>
              ))}
            </div>
          </RubCard>

          <PaperCard className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-serif text-[11.5px] tracking-[.14em] text-ash">
                    <Seal size={14}>纳</Seal>归纳
                  </span>
                  <ChevronRight size={14} className="text-stone transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-cinnabar" />
                </div>
                <p className="text-[13px] leading-[1.75] text-ink">
                  已分成 <span className="font-serif text-[15px] font-semibold text-cinnabar">3 组</span>，重复度最高的一组建议先看第 2 条。
                </p>
              </div>
              <div className="mt-4 space-y-1.5">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2">
                    <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center bg-ink font-serif text-[10px] text-paper">{CN[n + 1]}</span>
                    <span className="truncate text-[11.5px] text-ash">{g.name}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10.5px] text-stone">{g.ids.length}</span>
                  </div>
                ))}
              </div>
            </button>
          </PaperCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div data-bento="bottom" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => {
          const gi = ITEMS.findIndex(x => x.id === i.id)
          return (
            <ItemCard key={i.id} i={i} n={gi} tone={gi === 2 ? 'rub' : 'slip'} onClick={() => go('item', i.id)} />
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const shown = ITEMS.filter(i => filter === 'all' || i.platform === filter)
  return (
    <>
      <Head mark="目" eyebrow="条目 · CATALOGUE" t="条目" sub="共 4 条 · 拓片与宣纸两种装帧，点击任意一册进入详情" />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'inline-flex items-center gap-1.5 border px-2.5 py-1 text-[12.5px] transition-colors',
              filter === f.key
                ? 'border-ink bg-ink text-paper'
                : 'border-ink/20 text-ash hover:border-ink/40 hover:bg-ink/5 hover:text-ink'
            )}
          >
            {filter === f.key && <span className="h-[5px] w-[5px] bg-cinnabar" />}
            {f.label}
          </button>
        ))}
        <span className="ml-auto font-mono text-[10.5px] tracking-[.12em] text-stone">{String(shown.length).padStart(2, '0')} / 04</span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {shown.map(i => {
          const gi = ITEMS.findIndex(x => x.id === i.id)
          return (
            <ItemCard key={i.id} i={i} n={gi} tone={gi % 2 === 0 ? 'slip' : 'rub'} large onClick={() => go('item', i.id)} />
          )
        })}
      </div>
      <p className="mt-6 max-w-[720px] border-l-2 border-ink/20 pl-3 text-[12.5px] leading-[1.8] text-ash">
        条目按收藏时间排列，每册包含“核心要点 / 可执行步骤 / 易踩的坑 / 原文金句”四栏。拓片为墨底，宣纸为纸底，只是装帧不同，内容一致。
      </p>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemPage({ item, back }) {
  return (
    <>
      <Head
        mark="录"
        eyebrow={`详情 · ${PLAT_LABEL[item.platform]} · ${item.duration}`}
        t={item.title}
        sub={item.summary}
        acts={<Btn variant="ghost" onClick={back}>返回条目</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside="刻痕 · 逐条对照" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/15 py-3 last:border-0">
                  <span className="carve mt-[2px] flex h-[24px] w-[24px] shrink-0 items-center justify-center font-serif text-[12.5px] font-semibold text-ink">
                    {CN[n + 1]}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink/85">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="碑侧铭文" />
            <div className="grid grid-cols-[34px_minmax(0,1fr)] items-stretch">
              <div className="rub flex flex-col items-center justify-between py-3 text-paper">
                <span className="font-serif text-[12px] tracking-[.28em] text-paper/75" style={{ writingMode: 'vertical-rl' }}>
                  碑侧铭文
                </span>
                <span className="mt-3 block h-[30px] w-px bg-paper/25" />
              </div>
              <ol className="relative ml-4">
                {item.steps.length > 1 && (
                  <span aria-hidden="true" className="absolute left-[11px] top-3 h-[calc(100%-24px)] w-px bg-ink/25" />
                )}
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-3.5 pb-3.5 last:pb-0">
                    <span className="relative z-10 flex h-[24px] w-[24px] shrink-0 items-center justify-center border border-ink/25 bg-paper font-serif text-[11.5px] text-ash">
                      {n + 1}
                    </span>
                    <span className="pt-[1px] text-[13.5px] leading-[1.8] text-ink/85">{pt}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="朱印为记" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="slip flex gap-3 px-3.5 py-2.5 text-[13px] leading-[1.78] text-ink/85">
                  <span className="seal-chip mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center bg-cinnabar font-serif text-[10px] leading-none text-paper">
                    忌
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="原片字幕" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="rub edge-board relative overflow-hidden px-5 py-5">
                <Quote size={30} className="absolute right-4 top-3 text-paper/15" fill="currentColor" />
                <blockquote className="relative max-w-[92%] font-serif text-[14.5px] leading-[1.9] text-paper">
                  “{q.text}”
                </blockquote>
                <figcaption className="mt-3 flex items-center gap-2 font-mono text-[10.5px] tracking-[.08em] text-paper/50">
                  <span className="h-px w-5 bg-paper/30" />{q.t} · 原片字幕
                </figcaption>
              </figure>
            )) : (
              <p className="text-[13px] leading-[1.75] text-stone">这条没有提取到金句，可直接看要点与步骤。</p>
            )}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="rub edge-frag relative flex aspect-video items-center justify-center overflow-hidden">
            <span aria-hidden="true" className="absolute select-none font-serif text-[72px] leading-none text-paper/10">拓</span>
            <span className="relative z-10 font-mono text-[10.5px] tracking-[.14em] text-paper/45">封面 / 代表帧</span>
            <span className="absolute left-2 top-2 inline-flex items-center border border-paper/25 bg-ink/60 px-1.5 py-[1px] font-mono text-[10.5px] text-paper/80">
              {PLAT_LABEL[item.platform]}
            </span>
            <span className="absolute bottom-2 right-2 bg-paper px-1.5 py-0.5 font-mono text-[10.5px] text-ink">{item.duration}</span>
          </div>

          <PaperCard>
            <div className="px-4 py-2">
              <div className="mb-1 flex items-center gap-2 pt-1">
                <Seal size={13}>录</Seal>
                <span className="font-serif text-[11.5px] tracking-[.14em] text-ash">碑侧 · 信息</span>
              </div>
              {[
                ['平台', PLAT_LABEL[item.platform]],
                ['作者', item.author],
                ['时长', item.duration],
                ['收藏于', item.added],
              ].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-ink/15')}>
                  <span className="text-stone">{k}</span>
                  <span className="text-right text-ink/80">{v}</span>
                </div>
              ))}
            </div>
          </PaperCard>

          <PaperCard>
            <div className="px-4 py-3.5">
              <div className="mb-2 flex items-center gap-2">
                <span className="h-[6px] w-[6px] bg-ink" />
                <span className="font-serif text-[11.5px] tracking-[.14em] text-ash">标签</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(tag => (
                  <span key={tag} className="border border-ink/20 px-1.5 py-[1px] text-[11px] text-ash">{tag}</span>
                ))}
              </div>
            </div>
          </PaperCard>

          <a href="#" className="flex items-center justify-center gap-1.5 bg-ink px-3 py-2.5 text-[13px] font-medium text-paper transition-colors hover:bg-coal">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head mark="寻" eyebrow="检索 · RUBBING FRAGMENTS" t="检索" sub="中文子串匹配 · 结果为拓片局部，朱框标出命中字" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="slip w-full py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-stone focus:shadow-[inset_0_0_0_1px_#a83228]"
          />
        </div>
        <Btn variant="primary">搜索</Btn>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <span className="font-serif text-[12px] tracking-[.16em] text-ash">拓片局部</span>
        <span className="font-mono text-[10.5px] tracking-[.08em] text-stone">{hits.length} 处命中 · 共 {ITEMS.length} 条索引</span>
      </div>

      <div className="space-y-3">
        {hits.length ? hits.map((i, n) => (
          <RubCard
            as="button"
            key={i.id}
            onClick={() => go('item', i.id)}
            className="edge-frag block w-full px-5 py-4 text-left transition-colors hover:bg-coal"
          >
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10.5px] tracking-[.1em] text-paper/55">
              <span className="h-[6px] w-[6px] bg-cinnabar" />
              <span>拓片局部 · {String(n + 1).padStart(2, '0')}</span>
              <span className="text-paper/25">/</span>
              <span>{PLAT_LABEL[i.platform]}</span>
              <span>{i.duration}</span>
              <span className="ml-auto text-paper/40">字幕</span>
            </div>
            <div className="mb-1.5 font-serif text-[14.5px] font-semibold leading-[1.55] text-paper">{i.title}</div>
            <p className="text-[12.5px] leading-[1.75] text-paper/70">
              …这一段讲<mark className="mark-seal px-[3px]">{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型，最后才考虑量化。
            </p>
          </RubCard>
        )) : (
          <div className="slip px-5 py-12 text-center text-[13px] text-ash">
            石上无字。换一个关键词，或去条目页翻翻。
          </div>
        )}
      </div>

      <div className="slip mt-6 px-4 py-3.5 text-[12.5px] leading-[1.8] text-ash">
        <span className="font-serif font-semibold text-ink">检索说明 </span>
        在标题、摘要、要点与步骤中做中文子串匹配，不做分词；结果只给字幕片段定位，不改变原文。当前索引 4 条，来自 2 个收藏夹。
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head mark="问" eyebrow="问答 · 碑侧题记" t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[780px] space-y-6">
        {ASK.map((m, n) => (
          m.role === 'user' ? (
            <div key={n} className="flex items-start justify-end gap-3">
              <PaperCard className="edge-slip max-w-[560px] px-4 py-3">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="h-[6px] w-[6px] bg-cinnabar" />
                  <span className="font-serif text-[11px] tracking-[.18em] text-ash">宣纸签 · 问</span>
                </div>
                <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              </PaperCard>
              <span className="mt-1 flex h-[28px] w-[28px] shrink-0 items-center justify-center border border-ink/25 font-serif text-[12px] text-ash">我</span>
            </div>
          ) : (
            <div key={n} className="flex items-start gap-3">
              <Seal size={28} className="mt-1">答</Seal>
              <div className="min-w-0 flex-1">
                <RubCard className="edge-board px-5 py-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-[6px] w-[6px] bg-cinnabar" />
                    <span className="font-serif text-[11px] tracking-[.18em] text-paper/60">拓片板 · 答</span>
                  </div>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-paper/80 last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 border-t border-paper/15 pt-3">
                      <div className="mb-2 font-serif text-[11px] tracking-[.2em] text-paper/45">碑侧小字 · 出处</div>
                      <div className="space-y-1">
                        {m.cites.map(c => (
                          <div key={c.n} className="group flex items-center gap-2.5 border-l border-paper/20 py-1.5 pl-3 transition-colors hover:border-cinnabar">
                            <span className="font-serif text-[11px] text-paper/55">{c.n}</span>
                            <span className="truncate text-[12px] text-paper/70">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10.5px] text-paper/40">{c.t}</span>
                            <ChevronRight size={11} className="shrink-0 text-paper/30 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 border border-dashed border-paper/25 px-2.5 py-1 text-[12px] text-paper/55">
                      <span className="h-[5px] w-[5px] bg-paper/50" />无出处 · 资料里没有
                    </div>
                  )}
                </RubCard>
              </div>
            </div>
          )
        ))}

        <div>
          <div className="flex gap-2">
            <input
              placeholder="继续追问…"
              className="slip flex-1 px-3 py-2.5 text-[13px] text-ink outline-none placeholder:text-stone focus:shadow-[inset_0_0_0_1px_#a83228]"
            />
            <Btn variant="primary">发送</Btn>
          </div>
          <p className="mt-2 pl-1 text-[12px] leading-[1.75] text-stone">答案只引用已有收藏；找不到依据时会明确说没有出处，不会补编。</p>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage({ go }) {
  return (
    <>
      <Head
        mark="纳"
        eyebrow="归纳 · 三碑"
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn variant="ghost">重新生成</Btn><Btn variant="primary">导出 Markdown</Btn></>}
      />
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 lg:grid-cols-2 xl:grid-cols-3">
        {GROUPS.map((g, n) => (
          <article key={g.name} className="flex flex-col">
            <div className="slip flex flex-1 flex-col">
              <div className="bg-ink px-4 pb-4 pt-4 text-paper">
                <div className="mb-2.5 flex items-center justify-between gap-3">
                  <span className="font-mono text-[10.5px] tracking-[.2em] text-paper/45">碑额 · {CN[n + 1]}</span>
                  <Seal size={20}>{CN[n + 1]}</Seal>
                </div>
                <h3 className="font-serif text-[16px] font-semibold leading-[1.5] text-paper">{g.name}</h3>
              </div>
              <div className="flex flex-1 flex-col px-4 py-4">
                <p className="text-[13px] leading-[1.8] text-ash">{g.one_line}</p>
                <p className="mt-3 border-l-2 border-ink/25 pl-3 text-[12.5px] leading-[1.75] text-ink/80">
                  <span className="font-serif font-semibold text-ink">题记 · </span>{g.why}
                </p>
                <div className="mt-4 border-t border-ink/15">
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <button
                        key={id}
                        onClick={() => go('item', id)}
                        className="flex w-full items-center gap-2 border-b border-ink/10 py-2 text-left text-[12px] transition-colors last:border-b-0 hover:bg-ink/5"
                      >
                        <span className="w-3 shrink-0 font-mono text-[10.5px] text-stone">{k + 1}</span>
                        <span className="shrink-0 border border-ink/20 px-1 py-[1px] font-mono text-[10px] text-ash">{PLAT_LABEL[i.platform]}</span>
                        <span className="truncate text-ink/85">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[10.5px] text-stone">{i.duration}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="mx-2 h-[6px] bg-ink/20" />
            <div className="mx-5 h-[4px] bg-ink/10" />
          </article>
        ))}
      </div>
      <p className="mt-6 max-w-[760px] text-[12.5px] leading-[1.8] text-ash">
        三块碑由同一次归纳生成，按重复度与可操作性排序。组名刻在碑额，组内条目按收藏时间排列；改天再生成时，分组可能变化。
      </p>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const TASK_ST = {
  ok: { char: '成', seal: 'bg-ink text-paper', fill: 'bg-ink', label: '完成' },
  run: { char: '凿', seal: 'bg-cinnabar text-paper animate-chisel', fill: 'notch-fill bg-cinnabar animate-rub', label: '进行中' },
  fail: { char: '缺', seal: 'bg-paper text-cinnabar shadow-[inset_0_0_0_1px_#a83228]', fill: '', label: '失败' },
}

function TasksPage() {
  const done = TASKS.filter(t => t.s === 'ok').length
  const running = TASKS.filter(t => t.s === 'run').length
  const failed = TASKS.filter(t => t.s === 'fail').length
  return (
    <>
      <Head
        mark="役"
        eyebrow="任务 · 凿刻进度"
        t="任务"
        sub="队列 1 个运行中，1 个失败；失败可从断点重试"
        acts={<Btn variant="primary">重试失败</Btn>}
      />

      <div className="rub mb-6 flex flex-wrap items-stretch">
        {[
          { k: '完成', v: done },
          { k: '进行中', v: running },
          { k: '失败', v: failed },
        ].map(({ k, v }, n, arr) => (
          <div
            key={k}
            className={cn('flex min-w-[140px] flex-1 items-baseline justify-between gap-4 px-5 py-3.5', n < arr.length - 1 && 'border-r border-paper/15')}
          >
            <span className="text-[11.5px] tracking-[.08em] text-paper/55">{k}</span>
            <span className="font-serif text-[28px] font-semibold leading-none tabular-nums text-paper">{v}</span>
          </div>
        ))}
      </div>

      <PaperCard>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = TASK_ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3 py-3.5', n < TASKS.length - 1 && 'border-b border-ink/15')}>
                <span className={cn('seal-chip flex h-[22px] w-[22px] shrink-0 items-center justify-center font-serif text-[11px] leading-none', s.seal)}>
                  {s.char}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-ink">{t.n}</div>
                  <div className="mt-1 font-mono text-[10.5px] tracking-[.06em] text-stone">
                    {t.m === '完成' ? `${s.label} · 已入库` : `${s.label} · ${t.m}`}
                  </div>
                </div>
                <div className="notch hidden h-[10px] w-[132px] shrink-0 bg-ink/10 sm:block">
                  <div className={cn('h-full', s.fill)} style={{ width: `${t.p}%` }} />
                </div>
                <span className="w-[48px] shrink-0 text-right font-mono text-[11px] tabular-nums text-ash">{t.p}%</span>
              </div>
            )
          })}
        </div>
      </PaperCard>

      <div className="slip mt-5 px-4 py-3.5">
        <div className="mb-1.5 flex items-center gap-2">
          <span className="h-[6px] w-[6px] bg-cinnabar" />
          <span className="font-serif text-[12px] tracking-[.14em] text-ink">拓墨工序</span>
        </div>
        <p className="text-[12.5px] leading-[1.8] text-ash">
          同步 → 转写 → 抽帧 OCR → 入库。进度条上的每一道刻痕代表一段字幕；失败的任务保留已完成部分，重试会从断点继续，不会重头再来。
        </p>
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
  const active = page === 'item' ? 'items' : page

  return (
    <div className="flex min-h-screen">
      <aside className="rub sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-hidden px-3 py-5 text-paper">
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <Seal size={30}>拓</Seal>
          <div className="min-w-0">
            <div className="truncate font-serif text-[14px] font-semibold tracking-[.02em] text-paper">收藏夹知识库</div>
            <div className="mt-1 font-mono text-[9px] tracking-[.22em] text-paper/40">STONE RUBBING</div>
          </div>
        </div>

        <nav className="space-y-[3px]">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              aria-current={active === key ? 'page' : undefined}
              className={cn(
                'group flex w-full items-center gap-2.5 px-2.5 py-[8px] text-[13px] transition-colors',
                active === key
                  ? 'bg-paper/10 font-medium text-paper shadow-[inset_0_0_0_1px_rgba(236,231,220,0.25)]'
                  : 'text-paper/60 hover:bg-paper/5 hover:text-paper'
              )}
            >
              <Icon size={14} className={active === key ? 'text-paper' : 'text-paper/40 transition-colors group-hover:text-paper/70'} />
              {label}
              {active === key && (
                <span className="seal-chip ml-auto flex h-[14px] w-[14px] shrink-0 items-center justify-center bg-cinnabar">
                  <span className="h-[4px] w-[4px] bg-paper/80" />
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-2.5 px-2 text-[11px] leading-[1.7] text-paper/50">
          <div className="flex items-center justify-between">
            <span>4 条 · 2 收藏夹</span>
            <span className="font-mono text-[9px] tracking-[.16em] text-paper/35">卷五</span>
          </div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 bg-paper/60" /><span className="text-paper/70">在线</span>
          </div>
          <div className="h-px bg-paper/15" />
          <div className="font-mono text-[9px] tracking-[.18em] text-paper/35">INK · PAPER · CINNABAR</div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-9">
        <div key={page} data-page={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
