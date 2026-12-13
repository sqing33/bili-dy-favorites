import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  ChevronRight, Quote, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  MiniLeaf, SectionHead, SpecimenLabel, MiniNoLabel, PressedFern,
  PressedLeaf, PressedSprig, Seal, Tape, TapeCorners,
} from './components/botanical.jsx'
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
  bili: { label: 'B站', dot: 'bg-ochre', cls: 'border-ink/20 bg-label/60 text-ink-soft' },
  dy: { label: '抖音', dot: 'bg-leaf-700', cls: 'border-ink/20 bg-label/60 text-ink-soft' },
}

const FIELD = {
  '1': { latin: 'Scena vaporis', place: '黄昏街角 · 采集点 03', code: 'X6-001' },
  '2': { latin: 'Herba ludens', place: '桌面试验田 · 围栏 02', code: 'X6-002' },
  '3': { latin: 'Radix memoriae', place: '机房边缘 · 北架 01', code: 'X6-003' },
  '4': { latin: 'Semen dialogi', place: '测试苗圃 · 四号床', code: 'X6-004' },
}

const TONE_OF = { '1': 'green', '2': 'sage', '3': 'deep', '4': 'dry' }
const ROMAN = ['I', 'II', 'III']

const Pill = ({ tone }) => {
  const p = PLAT[tone] || PLAT.bili
  return (
    <span className={cn('inline-flex items-center gap-1 border px-1.5 py-[1px] text-[12px] leading-[1.5]', p.cls)}>
      <span className={cn('h-[4px] w-[4px] rounded-full', p.dot)} />
      {p.label}
    </span>
  )
}

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border text-[13px] font-medium transition-all duration-200',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'border-leaf-900 bg-leaf-700 text-label shadow-[inset_0_1px_0_rgba(255,255,255,.16),0_2px_4px_-2px_rgba(47,42,34,.5)] hover:bg-leaf-900'
        : 'border-ink/25 bg-label/55 text-ink-soft hover:border-ink/40 hover:bg-label hover:text-ink',
      className,
    )}
  >
    {children}
  </button>
)

const Head = ({ t, sub, acts, folio }) => (
  <div className="mb-7 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center gap-2 font-mono text-[12px] tracking-[0.16em] text-ink-soft">
        <MiniLeaf className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{folio}</span>
      </div>
      <h1 className="font-serif text-[27px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink">{t}</h1>
      <p className="mt-1.5 max-w-[660px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    {acts ? <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 pt-6">{acts}</div> : null}
  </div>
)

const Highlight = ({ text, q }) => {
  if (!q || !text.includes(q)) return <>{text}</>
  const chunks = text.split(q)
  return (
    <>
      {chunks.map((chunk, i) => (
        <React.Fragment key={i}>
          {chunk}
          {i < chunks.length - 1 ? <mark className="bg-leaf-300/50 px-[2px] text-ink">{q}</mark> : null}
        </React.Fragment>
      ))}
    </>
  )
}

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => {
  const meta = FIELD[i.id] || FIELD['1']
  return (
    <div className="sheet group relative h-full overflow-hidden transition-transform duration-300 hover:-translate-y-[2px]">
      <TapeCorners small />
      <PressedLeaf
        tone={TONE_OF[i.id] || 'green'}
        className="pointer-events-none absolute -right-7 -top-11 h-[104px] w-[70px] rotate-[24deg] opacity-55 transition-transform duration-500 group-hover:rotate-[20deg]"
      />
      <button type="button" onClick={onClick} className="relative z-10 flex h-full w-full flex-col gap-2.5 p-4 pb-11 text-left">
        <div className="flex items-center gap-2 pr-12">
          <Pill tone={i.platform} />
          <span className="font-mono text-[12px] text-ink-faint">{i.duration}</span>
          <ArrowRight
            size={13}
            className="ml-auto -translate-x-1 text-ink/30 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-leaf-700 group-hover:opacity-100"
          />
        </div>
        <div className="pr-11 font-serif text-[15px] font-semibold leading-[1.55] text-ink">{i.title}</div>
        <p className="text-[12.5px] leading-[1.75] text-ink-soft">{i.summary}</p>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {i.tags.map(t => (
            <span key={t} className="border border-ink/15 bg-label/50 px-1.5 py-[1px] text-[12px] leading-[1.5] text-ink-mute">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-1.5 text-[12px] text-ink-faint">
          <span>{i.author}</span>
          <span className="text-ink/25">·</span>
          <span>{i.added}</span>
        </div>
      </button>
      <MiniNoLabel code={meta.code} className="absolute bottom-2.5 right-2.5 z-20 rotate-[-2deg]" />
    </div>
  )
}

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const firstMeta = FIELD[first.id] || FIELD['1']
  const stats = [
    { k: '条目', v: ITEMS.length, Icon: Hash, tone: 'text-ochre-deep' },
    { k: '已生成卡片', v: ITEMS.length, Icon: Check, tone: 'text-leaf-900' },
    { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
  ]

  return (
    <>
      <section className="sheet relative mb-7 overflow-hidden">
        <TapeCorners />
        <div className="relative z-10 grid items-center gap-6 px-6 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_330px] lg:py-9">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 font-mono text-[12px] tracking-[0.18em] text-ink-mute">
              <MiniLeaf className="h-3.5 w-3.5 shrink-0" />
              HERBARIUM · 收藏标本册 · FOLIO X6
            </div>
            <h1 className="font-serif text-[32px] font-semibold leading-[1.24] tracking-[-0.012em] text-ink sm:text-[38px]">
              四段收藏，<br className="hidden sm:block" />一页读完
            </h1>
            <p className="mt-3 max-w-[520px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已压制、编号、上台纸：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary type="button" onClick={() => go('ask')}>
                <Sparkles size={13} />直接提问
              </Btn>
              <Btn type="button" onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[12px] tracking-[0.1em] text-ink-faint">COLLECTED · 4 SPECIMENS</span>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] text-ink-faint">
              <span>采集季 2026 秋</span>
              <span className="text-ink/20">/</span>
              <span>压制 {ITEMS.length} · 归档 {ITEMS.length}</span>
              <span className="text-ink/20">/</span>
              <span>柜位 A-06</span>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="relative mx-auto h-[326px] w-full max-w-[336px]">
              <span className="absolute left-4 top-3 font-mono text-[12px] tracking-[0.18em] text-ink-faint">PLATE I</span>
              <span className="absolute right-3 top-5 h-px w-14 bg-ink/20" aria-hidden="true" />
              <PressedFern className="absolute left-1/2 top-2 h-[300px] w-[226px] -translate-x-1/2" />
              <SpecimenLabel
                className="absolute -bottom-1 right-0 w-[240px] rotate-[-1.8deg]"
                latin="Herbarium memoriae"
                place="私人收藏 · 2026 采集季"
                date="2026-11-26"
                code="X6-000"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mb-7 flex flex-col gap-3 lg:flex-row">
        <div className="sheet relative overflow-hidden lg:flex-[2]">
          <TapeCorners small />
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[12px] tracking-[0.16em] text-ink-mute">最近入库 · RECENS</span>
              <span className="font-mono text-[12px] text-ink-faint">01 / 04</span>
            </div>
            <button type="button" onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 flex h-[200px] items-center justify-center overflow-hidden bg-kraft/45 shadow-[inset_0_0_0_1px_rgba(47,42,34,.18)]">
                <span className="absolute left-3 top-2.5 font-mono text-[12px] tracking-[0.14em] text-ink-faint">PLATE 01</span>
                <PressedSprig className="h-[180px] w-[150px] transition-transform duration-500 group-hover:scale-[1.04]" />
                <span className="absolute bottom-2.5 left-3"><Pill tone={first.platform} /></span>
                <span className="absolute bottom-2.5 right-3 font-mono text-[12px] text-ink-mute">{first.duration}</span>
              </div>
              <div className="font-serif text-[16.5px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-leaf-900">
                {first.title}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="border border-ink/15 bg-label/55 px-1.5 py-[1px] text-[12px] leading-[1.5] text-ink-mute">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-2 font-mono text-[12px] text-ink-faint">
                <MiniLeaf className="h-3 w-3 shrink-0" />
                <span className="latin">{firstMeta.latin}</span>
                <span className="text-ink/20">·</span>
                <span>{first.added}</span>
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <div className="sheet relative overflow-hidden">
            <TapeCorners small />
            <div className="flex h-full flex-col justify-between px-4 py-2.5">
              {stats.map(({ k, v, Icon, tone }, n, arr) => (
                <div
                  key={k}
                  className={cn('flex items-center justify-between gap-3 py-2', n < arr.length - 1 && 'border-b border-dashed border-ink/15')}
                >
                  <span className="flex items-center gap-1.5 text-[12.5px] text-ink-mute">
                    <Icon size={12} />{k}
                  </span>
                  <span className={cn('font-serif text-[25px] font-semibold leading-none tabular-nums', tone)}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="sheet relative flex-1 overflow-hidden">
            <TapeCorners small />
            <button
              type="button"
              onClick={() => go('overview')}
              className="group flex h-full w-full flex-col justify-between px-4 py-3.5 text-left"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-mono text-[12px] tracking-[0.16em] text-ink-mute">
                    <MiniLeaf className="h-3 w-3" /> 归纳 · 三属
                  </span>
                  <ChevronRight size={13} className="text-ink/30 transition-all group-hover:translate-x-0.5 group-hover:text-leaf-700" />
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-serif text-[15px] font-semibold text-ink">3 个属</span>，重复度最高的一组建议先看第 2 条。
                </p>
              </div>
              <div className="mt-3 space-y-1.5">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2 text-[12px] text-ink-mute">
                    <span className="w-5 shrink-0 font-serif text-ink-faint">{ROMAN[n]}</span>
                    <span
                      className="h-[2px] flex-none rounded-full bg-leaf-700/60"
                      style={{ width: `${28 + g.ids.length * 22}px` }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{g.ids.length} 枚</span>
                  </div>
                ))}
              </div>
            </button>
          </div>
        </div>
      </div>

      <SectionHead label="其余标本" aside="点击查看采集记录" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  const [pf, setPf] = useState('all')
  const shown = pf === 'all' ? ITEMS : ITEMS.filter(i => i.platform === pf)
  const filters = [
    { key: 'all', label: '全部' },
    { key: 'bili', label: 'B站' },
    { key: 'dy', label: '抖音' },
  ]
  return (
    <>
      <Head
        folio="FOLIO 02 · 条目"
        t="条目"
        sub={`共 ${shown.length} 枚标本 · 按采集时间排列`}
        acts={filters.map(f => (
          <Btn key={f.key} type="button" small primary={pf === f.key} onClick={() => setPf(f.key)}>
            {f.label}
          </Btn>
        ))}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const idx = ITEMS.findIndex(x => x.id === item.id)
  const meta = FIELD[item.id] || FIELD['1']
  const tone = TONE_OF[item.id] || 'green'
  return (
    <>
      <Head
        folio={`FOLIO 02 · 采集记录 · No. ${meta.code}`}
        t={item.title}
        sub={item.summary}
        acts={<Btn type="button" onClick={back}>返回条目</Btn>}
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="sheet relative overflow-hidden px-5 py-5 sm:px-6">
            <TapeCorners />
            <PressedLeaf
              tone={tone}
              className="pointer-events-none absolute -right-8 -top-10 h-[160px] w-[108px] rotate-[24deg] opacity-[.16]"
            />
            <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-2.5 font-mono text-[12px] text-ink-mute">
              <span className="flex items-center gap-1.5"><MiniLeaf className="h-3 w-3" /> 采集记录 {meta.code}</span>
              <span className="latin text-ink-soft">{meta.latin}</span>
            </div>
            <div className="relative">
              <section className="mb-6">
                <SectionHead label="核心要点" aside="按采集编号" />
                <ol>
                  {item.points.map((pt, n) => (
                    <li key={n} className="flex gap-3 border-b border-dashed border-ink/15 py-2.5 last:border-0">
                      <span className="w-[86px] shrink-0 font-mono text-[12px] leading-[1.8] text-ochre-deep">
                        {meta.code}-{String(n + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="mb-6">
                <SectionHead label="标本处理流程" aside="采集 → 压制 → 装订" />
                <ol className="relative">
                  {item.steps.map((pt, n) => (
                    <li key={n} className="relative flex gap-3 pb-3.5 last:pb-0">
                      {n < item.steps.length - 1 && (
                        <span
                          className="absolute left-[11px] top-[24px] h-[calc(100%-16px)] w-px border-l border-dashed border-ink/25"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative flex h-[23px] w-[23px] shrink-0 items-center justify-center border border-leaf-700/45 bg-leaf-soft/60 font-mono text-[12px] leading-none text-leaf-900">
                        {n + 1}
                      </span>
                      <div className="min-w-0 pt-[1px]">
                        <span className="mb-0.5 block font-mono text-[12px] leading-[1.5] tracking-[0.12em] text-ink-faint">
                          工序 {String(n + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="mb-6">
                <SectionHead label="容易踩的坑" aside="压制时留意" />
                <ul className="space-y-2">
                  {item.pitfalls.map((pt, n) => (
                    <li
                      key={n}
                      className="flex gap-2.5 border-l-2 border-ochre bg-ochre-soft/35 px-3 py-2 text-[12.5px] leading-[1.75] text-ink-soft"
                    >
                      <AlertTriangle size={13} className="mt-[4px] shrink-0 text-ochre-deep" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <SectionHead label="原文金句" aside="压制时留下的一行" />
                {item.quotes.length ? item.quotes.map(q => (
                  <figure key={q.text} className="label-paper relative mt-3 px-4 py-3.5">
                    <Quote size={26} className="absolute right-3 top-2 text-ink/10" fill="currentColor" />
                    <blockquote className="relative pr-6 font-serif text-[14px] leading-[1.88] text-ink-soft">
                      {q.text}
                    </blockquote>
                    <figcaption className="relative mt-2 flex items-center justify-between gap-2 font-mono text-[12px] text-ink-faint">
                      <span>— {q.t}</span>
                      <Seal char="藏" />
                    </figcaption>
                  </figure>
                )) : (
                  <p className="text-[13px] leading-[1.75] text-ink-faint">这枚标本没有留下金句。</p>
                )}
              </section>
            </div>
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative">
            <div className="sheet relative aspect-[4/5] overflow-hidden">
              <TapeCorners small />
              <div className="absolute left-3 top-3 z-10"><Pill tone={item.platform} /></div>
              <span className="absolute bottom-3 right-3 z-10 font-mono text-[12px] text-ink-mute">{item.duration}</span>
              <div className="flex h-full items-center justify-center p-7">
                <PressedLeaf tone={tone} className="h-[84%] w-auto rotate-[-8deg]" />
              </div>
              <span className="absolute bottom-3 left-3 z-10 font-mono text-[12px] tracking-[0.16em] text-ink-faint">
                PLATE {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
            <SpecimenLabel
              latin={meta.latin}
              place={meta.place}
              date={item.added}
              code={meta.code}
              className="relative z-20 mx-3 -mt-6 rotate-[-1.6deg]"
            />
          </div>

          <div className="sheet relative overflow-hidden">
            <TapeCorners small />
            <div className="px-4 py-2">
              {[['平台', PLAT[item.platform].label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn('flex justify-between gap-3 py-1.5 text-[12px]', n < arr.length - 1 && 'border-b border-ink/10')}
                >
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
              <div className="border-t border-ink/15 pb-1 pt-2.5">
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[12px] tracking-[0.12em] text-ink-mute">
                  <MiniLeaf className="h-3 w-3" /> 标签
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map(t => (
                    <span key={t} className="border border-ink/15 bg-label/55 px-1.5 py-[1px] text-[12px] text-ink-soft">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <a
            href="#"
            className="label-paper flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink"
          >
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
  const query = q.trim()
  const matches = item =>
    !query || [item.title, item.summary, ...item.tags, ...item.points].some(s => s.includes(query))
  const hitCount = ITEMS.filter(matches).length
  const suggestions = ['显存', 'AI', '塔防', 'Three.js']

  return (
    <>
      <Head
        folio="FOLIO 03 · 检索"
        t="检索"
        sub="中文子串匹配。每只抽屉是一枚标本，命中的词以淡绿标出。"
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="label-paper flex min-w-[240px] flex-1 items-center gap-2 px-3 py-2">
          <Search size={14} className="shrink-0 text-ink-faint" />
          <input
            aria-label="检索关键词"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词，例：显存 / AI / 塔防"
            className="w-full bg-transparent text-[13px] leading-[1.6] text-ink outline-none placeholder:text-ink-faint"
          />
          {q ? (
            <button
              type="button"
              onClick={() => setQ('')}
              className="shrink-0 font-mono text-[12px] text-ink-faint transition-colors hover:text-ink"
            >
              清除
            </button>
          ) : null}
        </div>
        <Btn primary type="button">搜索</Btn>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[12px] text-ink-soft">常查</span>
        {suggestions.map(s => (
          <button
            key={s}
            type="button"
            onClick={() => setQ(s)}
            className="border border-ink/20 bg-label/45 px-2 py-[1px] text-[12px] text-ink-mute transition-colors hover:bg-label hover:text-ink"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 font-mono text-[12px] text-ink-soft">
        <span>全柜 {ITEMS.length} 屉 · {query ? `命中 ${hitCount} 屉` : '全部在柜'}</span>
        <span className="hidden sm:inline">逐屉比对 · 未检出的抽屉仍留在柜中</span>
      </div>

      <div className="space-y-2.5">
        {ITEMS.map((i, n) => {
          const hit = matches(i)
          return (
            <article key={i.id} className="drawer relative overflow-hidden px-4 py-3.5">
              <div className="flex items-start gap-3">
                <div className="label-paper flex h-[56px] w-[58px] shrink-0 flex-col items-center justify-center">
                  <span className="font-mono text-[12px] leading-[1.2] tracking-[0.08em] text-ink-faint">TRAY</span>
                  <span className="font-serif text-[18px] leading-[1.15] text-ink">{String(n + 1).padStart(2, '0')}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Pill tone={i.platform} />
                    <span className="font-mono text-[12px] text-ink-faint">{i.duration}</span>
                    <span className={cn(
                      'ml-auto shrink-0 border px-1.5 py-[1px] font-mono text-[12px] leading-[1.5]',
                      hit ? 'border-leaf-700/40 bg-leaf-soft/60 text-leaf-900' : 'border-ink/15 text-ink-faint',
                    )}>
                      {query ? (hit ? '检出' : '未检出') : '在柜'}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-[14.5px] font-semibold leading-[1.5] text-ink">
                    <Highlight text={i.title} q={query} />
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">
                    <Highlight text={i.summary} q={query} />
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-ink-faint">
                    <MiniLeaf className="h-3 w-3 shrink-0" />
                    <span className="latin">{FIELD[i.id].latin}</span>
                    <span className="text-ink/20">·</span>
                    <span>{i.tags.join(' / ')}</span>
                  </div>
                </div>
                <span
                  className="mt-1 hidden h-9 w-[5px] shrink-0 rounded-full bg-ink/15 shadow-[inset_0_1px_0_rgba(255,255,255,.45)] sm:block"
                  aria-hidden="true"
                />
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

const CiteLabel = ({ c }) => (
  <button
    type="button"
    className="label-paper group flex w-full items-center gap-2.5 px-3 py-2 text-left transition-transform duration-200 hover:-translate-y-[1px]"
  >
    <span className="inline-flex h-[20px] w-[20px] shrink-0 items-center justify-center bg-seal font-mono text-[12px] leading-none text-label">
      {c.n}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[12.5px] leading-[1.5] text-ink-soft">{c.title}</span>
      <span className="mt-0.5 block font-mono text-[12px] text-ink-faint">采集记录 · {c.t}</span>
    </span>
    <ChevronRight size={12} className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
  </button>
)

function AskPage() {
  return (
    <>
      <Head folio="FOLIO 04 · 问答" t="问答" sub="答案只依据你的收藏，每条都带采集出处" />
      <div className="max-w-[764px] space-y-7">
        {ASK.map((m, n) => (
          m.role === 'user' ? (
            <div key={`q-${n}`} className="flex justify-end">
              <div className="label-paper relative w-full max-w-[540px] px-4 py-3">
                <Tape className="absolute -top-2 left-8 h-[11px] w-[46px] -rotate-3" />
                <div className="mb-1.5 flex items-center gap-2 font-mono text-[12px] tracking-[0.14em] text-ink-mute">
                  <Seal char="问" className="shrink-0" /> QUAESTIO · 提问
                </div>
                <p className="hand text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              </div>
            </div>
          ) : (
            <div key={`a-${n}`} className="flex items-start gap-3">
              <Seal char="答" className="mt-1 shrink-0" />
              <div className="label-paper relative min-w-0 flex-1 overflow-hidden px-5 py-4">
                <TapeCorners small />
                <PressedLeaf
                  tone="sage"
                  className="pointer-events-none absolute -right-5 -top-7 h-[102px] w-[70px] rotate-[24deg] opacity-50"
                />
                <div className="mb-2 flex items-center gap-2 font-mono text-[12px] tracking-[0.16em] text-ink-mute">
                  <MiniLeaf className="h-3.5 w-3.5 shrink-0" /> RESPONSIO · 依标本记录
                </div>
                <div className="space-y-2.5 pr-8">
                  {m.paras.map((p, k) => (
                    <p key={k} className="text-[13px] leading-[1.9] text-ink-soft">{p}</p>
                  ))}
                </div>
                {m.cites.length ? (
                  <div className="mt-3.5 grid gap-1.5 sm:grid-cols-2">
                    {m.cites.map(c => <CiteLabel key={c.n} c={c} />)}
                  </div>
                ) : (
                  <div className="mt-3 inline-flex items-center gap-1.5 border border-dashed border-ink/25 px-2.5 py-1 text-[12px] text-ink-mute">
                    <MiniLeaf className="h-3 w-3 shrink-0" /> 无出处 · 资料里没有，建议补一条采集
                  </div>
                )}
              </div>
            </div>
          )
        ))}
        <div className="flex items-end gap-2 pt-1">
          <div className="label-paper flex flex-1 items-center gap-2 px-3 py-2.5">
            <MiniLeaf className="h-3.5 w-3.5 shrink-0" />
            <input
              aria-label="继续提问"
              placeholder="继续追问，或写一条新的采集问题…"
              className="w-full bg-transparent text-[13px] leading-[1.6] text-ink outline-none placeholder:text-ink-faint"
            />
          </div>
          <Btn primary type="button">发送</Btn>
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
        folio="FOLIO 05 · 归纳"
        t="归纳"
        sub="读完 4 枚标本后自动归入三个属 · 2026-11-20 14:02"
        acts={<><Btn type="button">重新生成</Btn><Btn type="button">导出 Markdown</Btn></>}
      />
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-3">
        {GROUPS.map((g, n) => (
          <div key={g.name} className="sheet relative flex min-h-[320px] flex-col overflow-hidden">
            <TapeCorners small />
            <div className="flex items-center justify-between gap-2 border-b border-ink/15 px-4 py-2.5">
              <span className="label-paper flex items-center gap-1.5 px-2 py-[1px]">
                <span className="font-serif text-[13px] leading-[1.5] text-ink">属 {ROMAN[n]}</span>
                <span className="font-mono text-[12px] tracking-[0.12em] text-ink-faint">GENUS</span>
              </span>
              <span className="font-mono text-[12px] text-ink-faint">{g.ids.length} 枚</span>
            </div>
            <div className="relative flex flex-1 flex-col px-4 pb-4 pt-3">
              <PressedLeaf
                tone={TONE_OF[g.ids[0]] || 'green'}
                className="pointer-events-none absolute -right-5 top-5 h-[142px] w-[96px] rotate-[14deg] opacity-25"
              />
              <h3 className="relative max-w-[88%] font-serif text-[15.5px] font-semibold leading-[1.55] text-ink">{g.name}</h3>
              <p className="relative mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{g.one_line}</p>
              <div className="relative mt-3 border-l-2 border-ochre/70 bg-ochre-soft/35 px-2.5 py-2 text-[12px] leading-[1.7] text-ink-soft">
                <span className="font-medium text-ochre-deep">采集建议 </span>{g.why}
              </div>
              <div className="relative mt-auto pt-3">
                {g.ids.map((id, k) => {
                  const it = ITEMS.find(x => x.id === id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => go('item', id)}
                      className="flex w-full items-center gap-2 border-t border-dotted border-ink/20 py-1.5 text-left transition-colors first:border-t-0 hover:text-leaf-900"
                    >
                      <span className="w-4 shrink-0 font-mono text-[12px] text-ink-faint">{String(k + 1).padStart(2, '0')}</span>
                      <span className="min-w-0 flex-1 truncate text-[12.5px] leading-[1.5] text-ink">{it.title}</span>
                      <span className="shrink-0 font-mono text-[12px] text-ink-faint">{it.duration}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  const running = TASKS.filter(t => t.s === 'run').length
  const failed = TASKS.filter(t => t.s === 'fail').length
  const archived = TASKS.filter(t => t.s === 'ok').length
  const stageOf = t =>
    t.s === 'ok' ? '已归档 · 干燥完成' : t.s === 'run' ? '干燥中 · 压制完成' : '压制中断 · 待重试'

  return (
    <>
      <Head
        folio="FOLIO 06 · 任务"
        t="任务"
        sub={`队列 ${running} 个运行中，${failed} 个失败 · 按压制工序推进`}
        acts={<Btn type="button">重试失败</Btn>}
      />
      <div className="sheet relative overflow-hidden">
        <TapeCorners />
        <div className="flex items-center justify-between gap-3 border-b border-ink/15 px-5 py-3">
          <span className="flex items-center gap-2 font-mono text-[12px] tracking-[0.16em] text-ink-mute">
            <MiniLeaf className="h-3.5 w-3.5 shrink-0" /> PRESS QUEUE · 标本处理队列
          </span>
          <span className="font-mono text-[12px] text-ink-faint">01 / 04</span>
        </div>
        <div className="px-5">
          {TASKS.map((t, n) => (
            <div
              key={n}
              className="grid grid-cols-1 items-center gap-2.5 border-b border-ink/10 py-4 last:border-0 sm:grid-cols-[minmax(0,1fr)_240px_86px]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] text-ochre-deep">{String(n + 1).padStart(2, '0')}</span>
                  <span className="truncate text-[13px] leading-[1.6] text-ink">{t.n}</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[12px] text-ink-mute">
                  <MiniLeaf className="h-3 w-3 shrink-0" /> {stageOf(t)}
                </div>
              </div>
              <div>
                <div className="press-bar relative h-[7px]">
                  <div
                    className={cn('press-fill h-full', t.s === 'run' && 'press-fill-run', t.s === 'fail' && 'press-fill-fail')}
                    style={{ width: `${t.p}%` }}
                  />
                  {[25, 50, 75].map(x => (
                    <span
                      key={x}
                      className="absolute top-0 h-full w-px bg-ink/20"
                      style={{ left: `${x}%` }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-4 font-mono text-[12px] leading-[1.4] text-ink-faint">
                  <span>采集</span>
                  <span className="text-center">压制</span>
                  <span className="text-center">干燥</span>
                  <span className="text-right">归档</span>
                </div>
              </div>
              <div className={cn('font-mono text-[12px] sm:text-right', t.s === 'fail' ? 'text-seal' : 'text-ink-mute')}>
                {t.m}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 px-5 py-3 font-mono text-[12px] text-ink-mute">
          <span className="flex items-center gap-1.5"><MiniLeaf className="h-3 w-3 shrink-0" /> 压制板 22°C · 湿度 46%</span>
          <span>本季已归档 {archived} / {TASKS.length}</span>
        </div>
      </div>
    </>
  )
}

/* ---------------- 外壳 ---------------- */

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
      <aside className="kraft sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-ink/20 px-3 py-5">
        <div className="label-paper relative mx-1 mb-6 rotate-[-0.8deg] px-3 py-2.5">
          <Tape className="absolute -top-2 left-1/2 h-[11px] w-[44px] -translate-x-1/2 rotate-[-3deg]" />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono text-[12px] leading-[1.5] tracking-[0.16em] text-ink-mute">HERBARIUM</div>
              <div className="mt-0.5 font-serif text-[14px] font-semibold leading-[1.3] text-ink">收藏夹知识库</div>
            </div>
            <Seal char="藏" className="shrink-0" />
          </div>
          <div className="mt-1.5 flex items-center justify-between border-t border-ink/15 pt-1 font-mono text-[12px] leading-[1.5] text-ink-faint">
            <span>私人标本册</span>
            <span>X6</span>
          </div>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key || (key === 'items' && page === 'item')
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={cn(
                  'group flex w-full items-center gap-2.5 px-2.5 py-[7px] text-[13px] transition-colors',
                  active
                    ? 'bg-label/70 font-medium text-leaf-900 shadow-[inset_0_0_0_1px_rgba(95,111,74,.35)]'
                    : 'text-ink-soft hover:bg-label/40 hover:text-ink',
                )}
              >
                <Icon size={14} className={active ? 'text-leaf-700' : 'text-ink-faint transition-colors group-hover:text-ink-mute'} />
                {label}
                {active ? <MiniLeaf className="ml-auto h-[13px] w-[13px] shrink-0" /> : null}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-2 px-2.5 text-[12px] leading-[1.7] text-ink-soft">
          <div className="flex items-center justify-between">
            <span>4 枚标本 · 3 属</span>
            <span className="font-mono tracking-[0.12em] text-ink-faint">A-06</span>
          </div>
          <div className="flex items-center gap-1.5">
            编目 <span className="h-1.5 w-1.5 rounded-full bg-leaf-700" /><span className="text-leaf-900">完成</span>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-ink/20 to-transparent" />
          <div className="hand text-ink-mute">2026 · 秋采集季</div>
          <div className="font-mono tracking-[0.14em] text-ink-faint">X6 · HERBARIUM</div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={`${page}-${page === 'item' ? itemId : ''}`} className="page-in">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
