import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, BookOpen,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Folio, Initial, VineStrip, Flourish, Rosette } from './components/manuscript.jsx'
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
  bili: { label: 'B站', text: 'text-lapis', tone: 'lapis' },
  dy: { label: '抖音', text: 'text-vermilion', tone: 'gold' },
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const CHAPTER = ['壹', '贰', '叁']
const CHAPTER_TONE = ['gold', 'lapis', 'gold']

const Pill = ({ tone, children }) => (
  <span className={cn('ms-chip inline-flex items-center px-1.5 py-[1px] text-[12px] font-medium', PLAT[tone]?.text || 'text-ink-mute')}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 text-[13px] font-medium transition-colors',
      small ? 'px-2.5 py-1' : 'px-4 py-[7px]',
      primary ? 'ms-btn-gold' : 'ms-btn-ghost',
      className
    )}
  >
    {children}
  </button>
)

/* 朱砂小标题 */
const Rubric = ({ children, className }) => (
  <span className={cn('inline-flex items-center gap-1.5 text-[12px] tracking-[0.18em] text-vermilion', className)}>
    <span aria-hidden="true" className="ms-foil h-[5px] w-[5px] shrink-0" />
    {children}
  </span>
)

const Head = ({ t, sub, acts, initial }) => (
  <header className="mb-7 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
    <div className="flex min-w-0 items-start gap-4">
      {initial && <Initial ch={initial} size="md" className="mt-1" />}
      <div className="min-w-0">
        <Rubric>收藏夹知识库 · CODEX</Rubric>
        <h1 className="mt-2 break-words font-serif text-[26px] font-semibold leading-[1.35] tracking-[0.01em] text-ink">{t}</h1>
        <p className="mt-1.5 max-w-[720px] text-[13px] leading-[1.8] text-ink-mute">{sub}</p>
        <Flourish className="mt-3 text-gold/80" />
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </header>
)

/* 朱砂小节标题 + 金线 */
const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span aria-hidden="true" className="ms-foil h-[7px] w-[7px] shrink-0 rotate-45" />
    <h2 className="shrink-0 font-serif text-[15px] font-semibold tracking-[0.06em] text-vermilion">{t}</h2>
    <span aria-hidden="true" className="ms-rule h-px flex-1" />
    {aside ? <span className="shrink-0 font-serif text-[12px] italic text-ink-faint">{aside}</span> : null}
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <Folio className="group h-full transition-transform duration-300 hover:-translate-y-[2px]">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Initial ch={i.title[0]} size="xs" tone={PLAT[i.platform].tone} />
        <span className={cn('text-[12px] font-medium tracking-[0.08em]', PLAT[i.platform].text)}>{PLAT[i.platform].label}</span>
        <span className="text-[12px] text-ink-faint">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-gold-deep opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
      </div>
      <div className="font-serif text-[14.5px] font-semibold leading-[1.55] text-ink decoration-gold/60 underline-offset-4 group-hover:underline">
        {i.title}
      </div>
      <div className="text-[12.5px] leading-[1.75] text-ink-soft">{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map((t) => (
          <span key={t} className="ms-chip px-1.5 py-[1px] text-[12px] text-ink-mute">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-1.5 text-[12px] text-ink-faint">
        <span>{i.author}</span>
        <span className="text-gold/70">·</span>
        <span>{i.added}</span>
      </div>
    </button>
  </Folio>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const metrics = [
    { k: '条目', v: ITEMS.length, Icon: Hash },
    { k: '已生成卡片', v: ITEMS.length, Icon: Check },
    { k: '待处理', v: 0, Icon: Clock },
  ]
  return (
    <>
      {/* 手抄本页首：左侧泥金大首字母，右侧金框细密画 */}
      <Folio className="mb-7 overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute left-7 right-7 top-[9px] text-gold/70">
          <VineStrip className="block h-[10px] w-full" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[9px] left-7 right-7 text-gold/70">
          <VineStrip className="block h-[10px] w-full" />
        </div>
        <div className="relative z-[1] grid grid-cols-1 gap-8 px-8 pb-10 pt-10 lg:grid-cols-[minmax(0,1fr)_232px]">
          <div className="min-w-0">
            <div className="flex items-start gap-5">
              <Initial ch="藏" size="xl" />
              <div className="min-w-0 pt-0.5">
                <Rubric>收藏夹知识库 · LIBER COLLECTANEUS</Rubric>
                <h1 className="mt-2.5 font-serif text-[30px] font-semibold leading-[1.32] tracking-[0.01em] text-ink sm:text-[36px]">
                  四段收藏，一页读完
                </h1>
              </div>
            </div>
            <p className="mt-4 max-w-[560px] text-[13.5px] leading-[1.85] text-ink-soft">
              每条收藏都已誊写成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 text-[12px] text-ink-faint">最近同步 2 小时前</span>
            </div>
          </div>
          <div className="hidden lg:block lg:border-l lg:border-gold/25 lg:pl-6">
            <div className="ms-foil rounded-[3px] p-[5px] shadow-[0_18px_36px_-24px_rgba(58,42,20,0.65)]">
              <div className="ms-lapis relative overflow-hidden rounded-[1px] px-4 pb-3 pt-3">
                <div className="flex items-center justify-between font-serif text-[12px] tracking-[0.16em] text-gold-pale/90">
                  <span>FOL. I</span>
                  <span>CODEX X</span>
                </div>
                <Rosette letter="藏" className="mx-auto my-2.5 h-[126px] w-[126px]" />
                <div className="text-center font-serif text-[12px] tracking-[0.18em] text-gold-pale">COLLECTANEA</div>
                <div className="mt-1 text-center text-[12px] tracking-[0.22em] text-vellum/70">MMXXVI</div>
              </div>
            </div>
            <div className="mt-2 text-center font-serif text-[12px] italic text-ink-faint">卷首细密画 · 收藏四则</div>
          </div>
        </div>
      </Folio>

      {/* bento：左侧大卡 + 右侧 320px 竖排两块 */}
      <div className="mb-7 flex flex-col gap-3 lg:flex-row">
        <Folio className="lg:min-w-0 lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <Rubric>最近入库</Rubric>
              <span className="flex items-center gap-1.5 font-serif text-[12px] text-ink-faint">
                <span>FOL. 01 / 04</span>
                <ArrowRight size={12} className="text-gold-deep" />
              </span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="ms-foil relative mb-4 rounded-[2px] p-[4px]">
                <div className="ms-lapis relative flex h-[198px] items-center justify-center overflow-hidden rounded-[1px]">
                  <div className="absolute inset-x-4 top-2.5 flex items-center justify-between text-[12px] tracking-[0.14em] text-gold-pale/80">
                    <span>{PLAT[first.platform].label} · 代表帧</span>
                    <span>FOL. I</span>
                  </div>
                  <Rosette letter={first.title[0]} className="h-[130px] w-[130px] transition-transform duration-300 group-hover:scale-[1.03]" />
                  <span className="ms-foil absolute bottom-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(255,248,224,0.5)]">
                    <Play size={12} className="ml-0.5 text-ink" fill="currentColor" />
                  </span>
                  <span className="ms-chip absolute bottom-2.5 right-2.5 px-1.5 py-[1px] font-serif text-[12px] text-ink">{first.duration}</span>
                </div>
              </div>
              <div className="font-serif text-[15.5px] font-semibold leading-[1.55] text-ink decoration-gold/60 underline-offset-4 transition-colors group-hover:underline">
                {first.title}
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map((t) => (
                  <span key={t} className="ms-chip px-1.5 py-[1px] text-[12px] text-ink-mute">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </Folio>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <Folio>
            <div className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">统计</span>
                <span aria-hidden="true" className="ms-rule h-px flex-1" />
              </div>
              <div>
                {metrics.map(({ k, v, Icon }, n) => (
                  <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < metrics.length - 1 && 'border-b border-gold/20')}>
                    <span className="flex items-center gap-1.5 text-[12px] text-ink-mute">
                      <Icon size={12} className="text-gold-deep" />
                      {k}
                    </span>
                    <span className="ms-foil-text font-serif text-[26px] font-semibold leading-none">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </Folio>

          <Folio className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <Rubric>归纳</Rubric>
                  <ChevronRight size={13} className="text-gold-deep transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-serif text-[16px] font-semibold text-vermilion">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 space-y-1.5 border-t border-gold/20 pt-2.5">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2">
                    <Initial ch={CHAPTER[n]} size="xs" tone={CHAPTER_TONE[n]} />
                    <span className="truncate text-[12px] text-ink-mute">{g.name}</span>
                  </div>
                ))}
              </div>
            </button>
          </Folio>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} initial={item.title[0]} acts={<Btn onClick={back}>返回目录</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside="Capitula" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-gold/20 py-3 last:border-0">
                  <span aria-hidden="true" className="relative mt-[3px] h-[21px] w-[21px] shrink-0 rotate-45 ms-foil shadow-[inset_0_0_0_1px_rgba(255,248,224,0.5)]">
                    <span className="absolute inset-0 flex -rotate-45 items-center justify-center font-serif text-[12px] font-semibold text-ink">{n + 1}</span>
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="Ordo" />
            <ol className="relative ml-2 border-l border-vermilion/30 pl-7">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative border-b border-gold/20 py-[9px] text-[13.5px] leading-[1.75] text-ink-soft last:border-b-0">
                  <span className="absolute -left-7 top-[9px] w-6 text-right font-serif text-[12px] text-vermilion">{ROMAN[n]}</span>
                  {pt}
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="Admonitio" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 border-l-2 border-vermilion/60 bg-vermilion/5 px-3 py-2 text-[13px] leading-[1.75] text-ink-soft">
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-vermilion" />
                  <span>
                    <span className="mr-1 font-serif text-vermilion">注意</span>
                    {pt}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="Dicta" />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <figure key={q.text} className="ms-well relative my-3 overflow-hidden px-5 py-4">
                  <span aria-hidden="true" className="absolute left-3 top-0 font-serif text-[40px] leading-none text-gold/40">“</span>
                  <blockquote className="relative font-serif text-[14px] italic leading-[1.9] text-ink-soft">{q.text}</blockquote>
                  <figcaption className="relative mt-2 text-[12px] text-ink-faint">— {q.t} · 原声</figcaption>
                </figure>
              ))
            ) : (
              <p className="text-[13px] leading-[1.75] text-ink-faint">此卷没有摘出金句，可直接看要点与步骤。</p>
            )}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="ms-foil rounded-[2px] p-[4px]">
            <div className="ms-lapis relative flex aspect-video items-center justify-center overflow-hidden rounded-[1px]">
              <div className="absolute inset-x-3 top-2 flex items-center justify-between text-[12px] tracking-[0.14em] text-gold-pale/80">
                <span>代表帧</span>
                <span>FOL. {item.id}</span>
              </div>
              <Rosette letter={item.title[0]} className="my-3 h-[104px] w-[104px]" />
              <span className="ms-chip absolute bottom-2 right-2 px-1.5 py-[1px] font-serif text-[12px] text-ink">{item.duration}</span>
              <span className="absolute bottom-2 left-3"><Pill tone={item.platform}>{p.label}</Pill></span>
            </div>
          </div>

          <Folio>
            <div className="px-4 pb-2 pt-3">
              <div className="mb-1 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">题记</span>
                <span aria-hidden="true" className="ms-rule h-px flex-1" />
              </div>
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-gold/20')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Folio>

          <Folio>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">标签</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t) => (
                  <span key={t} className="ms-chip px-1.5 py-[1px] text-[12px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </Folio>

          <a href="#" className="ms-btn-gold flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

const Highlight = ({ text, q }) => {
  if (!q) return <>{text}</>
  const parts = text.split(q)
  return (
    <>
      {parts.map((part, k) => (
        <React.Fragment key={k}>
          {part}
          {k < parts.length - 1 && <mark className="ms-mark">{q}</mark>}
        </React.Fragment>
      ))}
    </>
  )
}

const SEARCH_HINTS = ['Three.js', '塔防', '显存', '状态机']

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(
    (i) => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some((p) => p.includes(q))
  )
  return (
    <>
      <Head
        t="检索"
        sub="中文子串匹配 · 范围：标题、摘要、要点 · 结果为原文片段，命中处覆金粉"
        initial="检"
      />
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold-deep" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词"
            className="ms-field w-full py-2.5 pl-9 pr-3 text-[13px]"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-faint">
        <span>
          关键词 <span className="font-serif text-vermilion">「{q || '全部'}」</span> · 命中 {hits.length} 条
        </span>
        <span>按收藏时间倒序 · 共 {ITEMS.length} 条可检索</span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_248px]">
        <Folio>
          <div className="px-5 py-2">
            <div className="flex items-center gap-2 border-b border-gold/30 py-2.5">
              <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
              <span className="text-[12px] tracking-[0.18em] text-vermilion">检索结果</span>
              <span className="ml-auto font-serif text-[12px] text-ink-faint">HITS · {String(hits.length).padStart(2, '0')}</span>
            </div>
            {hits.length ? (
              hits.map((i, n) => {
                const snippet =
                  [i.summary, ...i.points].find((t) => q && t.includes(q)) || i.summary
                return (
                  <button
                    key={i.id}
                    onClick={() => go('item', i.id)}
                    className={cn(
                      'group flex w-full gap-3 py-3.5 text-left transition-colors hover:bg-gold/5',
                      n < hits.length - 1 && 'border-b border-gold/20'
                    )}
                  >
                    <span className="w-5 shrink-0 pt-[2px] text-right font-serif text-[12px] text-gold-deep">{ROMAN[n]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="mb-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-faint">
                        <span className={cn('font-medium', PLAT[i.platform].text)}>{PLAT[i.platform].label}</span>
                        <span>{i.duration}</span>
                        <span className="text-gold/70">·</span>
                        <span>字幕片段</span>
                      </span>
                      <span className="block font-serif text-[14px] font-semibold leading-[1.6] text-ink group-hover:text-vermilion">
                        <Highlight text={i.title} q={q} />
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-[1.8] text-ink-soft">
                        <Highlight text={snippet} q={q} />
                      </span>
                    </span>
                    <ChevronRight size={13} className="mt-1 shrink-0 text-gold-deep opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </button>
                )
              })
            ) : (
              <div className="py-14 text-center">
                <div className="font-serif text-[15px] text-vermilion">无匹配</div>
                <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">换个关键词，或试试右侧的检索示例。</p>
              </div>
            )}
          </div>
        </Folio>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Folio>
            <div className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">检索范围</span>
                <span aria-hidden="true" className="ms-rule h-px flex-1" />
              </div>
              <div className="space-y-1.5 text-[12px] leading-[1.7] text-ink-soft">
                <div className="flex justify-between gap-3"><span>标题</span><span className="text-ink-faint">全部条目</span></div>
                <div className="flex justify-between gap-3"><span>摘要</span><span className="text-ink-faint">全部条目</span></div>
                <div className="flex justify-between gap-3"><span>要点</span><span className="text-ink-faint">全部条目</span></div>
              </div>
              <p className="mt-2.5 border-t border-gold/20 pt-2 text-[12px] leading-[1.7] text-ink-faint">
                子串匹配，不做分词；大小写敏感。
              </p>
            </div>
          </Folio>
          <Folio>
            <div className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">可试关键词</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SEARCH_HINTS.map((h) => (
                  <button
                    key={h}
                    onClick={() => setQ(h)}
                    className={cn(
                      'px-2 py-[2px] text-[12px] transition-colors',
                      q === h ? 'ms-btn-gold font-medium' : 'ms-chip text-ink-mute hover:text-ink'
                    )}
                  >
                    {h}
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-[12px] leading-[1.7] text-ink-faint">
                点一个词，直接替换上方关键词。
              </p>
            </div>
          </Folio>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处；无依据时直接说明。" initial="问" />
      <div className="max-w-[820px]">
        <div className="mb-5 flex items-center gap-3 text-[12px] text-ink-faint">
          <BookOpen size={13} className="shrink-0 text-gold-deep" />
          <span>依据 4 条卡片作答 · 方括号编号对应页边注</span>
          <span aria-hidden="true" className="ms-rule h-px flex-1" />
        </div>
        <div className="space-y-7">
          {ASK.map((m, n) =>
            m.role === 'user' ? (
              <div key={n} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[2px] border border-vermilion/40 font-serif text-[14px] font-semibold text-vermilion">问</span>
                <div className="min-w-0 border-l-2 border-vermilion/40 pl-3">
                  <p className="font-serif text-[14px] leading-[1.8] text-vermilion">{m.text}</p>
                </div>
              </div>
            ) : (
              <div key={n} className="flex items-start gap-3.5">
                <Initial ch="答" size="md" tone="gold" className="mt-0.5" />
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-[minmax(0,1fr)_176px]">
                  <div className="min-w-0">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                    ))}
                  </div>
                  <div className="border-t border-gold/30 pt-2 sm:border-l sm:border-t-0 sm:pl-3.5 sm:pt-0">
                    <div className="mb-2 flex items-center gap-1.5 text-[12px] tracking-[0.14em] text-vermilion">
                      <span aria-hidden="true" className="ms-foil h-[4px] w-[4px]" />
                      页边注
                    </div>
                    {m.cites.length ? (
                      m.cites.map((c) => (
                        <div key={c.n} className="mb-2.5 last:mb-0">
                          <div className="flex items-baseline gap-1.5">
                            <span className="shrink-0 font-serif text-[12px] text-gold-deep">[{c.n}]</span>
                            <span className="text-[12px] leading-[1.7] text-ink-soft">{c.title}</span>
                          </div>
                          <div className="mt-0.5 pl-[24px] text-[12px] text-ink-faint">{c.t}</div>
                        </div>
                      ))
                    ) : (
                      <div className="text-[12px] leading-[1.7] text-ink-mute">
                        <span className="font-serif text-vermilion">无出处</span> · 资料里没有相关片段
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
        <div className="mt-8 flex gap-2">
          <input placeholder="继续追问…" className="ms-field flex-1 px-3 py-2.5 text-[13px]" />
          <Btn primary>发送</Btn>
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
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02 · 每章以一个泥金首字母开篇"
        initial="纳"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <Folio key={g.name} className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-[100px_minmax(0,1fr)]">
              <div className="flex items-center justify-center gap-3 border-b border-gold/25 px-4 py-4 lg:flex-col lg:border-b-0 lg:border-r lg:py-0">
                <Initial ch={CHAPTER[n]} size="lg" tone={CHAPTER_TONE[n]} />
                <span className="font-serif text-[12px] tracking-[0.2em] text-vermilion">第{n + 1}章</span>
              </div>
              <div className="min-w-0 px-5 py-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-serif text-[17px] font-semibold leading-[1.5] text-ink">{g.name}</h3>
                  <span className="font-serif text-[12px] text-ink-faint">CAPITULUM · {g.ids.length} 条</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <div className="mb-3 mt-2.5 flex gap-2 border-l-2 border-vermilion/50 bg-vermilion/5 px-3 py-2">
                  <span className="shrink-0 font-serif text-[12px] text-vermilion">批注</span>
                  <span className="text-[12.5px] leading-[1.75] text-ink-soft">{g.why}</span>
                </div>
                <div>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find((x) => x.id === id)
                    return (
                      <button
                        key={id}
                        onClick={() => go('item', id)}
                        className={cn(
                          'group flex w-full items-center gap-2.5 py-2 text-left text-[12.5px] leading-[1.7] transition-colors hover:bg-gold/5',
                          k < g.ids.length - 1 && 'border-b border-gold/15'
                        )}
                      >
                        <span className="w-4 shrink-0 font-serif text-[12px] text-gold-deep">{ROMAN[k]}</span>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="ml-auto shrink-0 text-[12px] text-ink-faint">{i.duration}</span>
                        <ChevronRight size={12} className="shrink-0 text-gold-deep opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Folio>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const TASK_STATE = {
  ok: { label: '完成', text: 'text-vermilion/70' },
  run: { label: '抄写中', text: 'text-vermilion font-semibold' },
  fail: { label: '失败', text: 'text-vermilion font-semibold' },
}

const BAR = { ok: 'ms-foil', run: 'ms-foil-live', fail: 'bg-vermilion/30' }

function TasksPage() {
  const running = TASKS.filter((t) => t.s === 'run').length
  const failed = TASKS.filter((t) => t.s === 'fail').length
  return (
    <>
      <Head
        t="任务"
        sub="抄经队列：同步、转写与抽帧按优先级依次处理，进度以金箔填充。"
        initial="务"
        acts={<Btn>重试失败</Btn>}
      />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <Sec t="抄写队列" aside="Scriptorium" />
          <Folio>
            <div className="px-5">
              <div className="hidden items-center gap-3 border-b border-gold/30 py-2.5 text-[12px] tracking-[0.16em] text-vermilion sm:flex">
                <span className="w-[7px] shrink-0" />
                <span className="flex-1">任务</span>
                <span className="w-[112px] shrink-0 text-center">进度</span>
                <span className="w-[96px] shrink-0 text-right">状态</span>
              </div>
              {TASKS.map((t, n) => {
                const s = TASK_STATE[t.s]
                return (
                  <div
                    key={n}
                    className={cn(
                      'flex items-center gap-3 py-3 text-[13px]',
                      n < TASKS.length - 1 && 'border-b border-gold/15'
                    )}
                  >
                    <span aria-hidden="true" className="ms-foil h-[7px] w-[7px] shrink-0 rotate-45" />
                    <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                    <div className="ms-well hidden h-[6px] w-[112px] shrink-0 overflow-hidden rounded-full sm:block">
                      <div className={cn('h-full rounded-full', BAR[t.s])} style={{ width: `${t.p}%` }} />
                    </div>
                    <span className={cn('w-[96px] shrink-0 text-right font-serif text-[12px]', s.text)}>
                      {t.s === 'run' ? `${s.label} · ${t.m}` : t.m}
                    </span>
                  </div>
                )
              })}
            </div>
          </Folio>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-ink-faint">
            <span>队列每 15 分钟轮询一次 · 失败任务保留 7 天</span>
            <span>共 {TASKS.length} 项 · 运行中 {running} · 失败 {failed}</span>
          </div>
        </div>

        <aside className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:sticky xl:top-6 xl:grid-cols-1 xl:self-start">
          <Folio>
            <div className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">抄写规则</span>
                <span aria-hidden="true" className="ms-rule h-px flex-1" />
              </div>
              <ul className="space-y-2 text-[12px] leading-[1.7] text-ink-soft">
                <li className="flex gap-2"><span className="ms-foil mt-[5px] h-[5px] w-[5px] shrink-0" />金箔满格，表示已抄完。</li>
                <li className="flex gap-2"><span className="ms-foil-live mt-[5px] h-[5px] w-[5px] shrink-0" />金箔流动，表示正在抄写。</li>
                <li className="flex gap-2"><span className="mt-[5px] h-[5px] w-[5px] shrink-0 bg-vermilion/50" />朱批红字，表示失败待重试。</li>
              </ul>
            </div>
          </Folio>
          <Folio>
            <div className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
                <span className="text-[12px] tracking-[0.18em] text-vermilion">队列摘要</span>
              </div>
              <div className="space-y-1.5 text-[12px]">
                <div className="flex justify-between"><span className="text-ink-mute">运行中</span><span className="ms-foil-text font-serif text-[18px] font-semibold leading-none">{running}</span></div>
                <div className="flex justify-between"><span className="text-ink-mute">失败</span><span className="font-serif text-[18px] font-semibold leading-none text-vermilion">{failed}</span></div>
                <div className="flex justify-between"><span className="text-ink-mute">已完成</span><span className="font-serif text-[18px] font-semibold leading-none text-ink">{TASKS.filter((t) => t.s === 'ok').length}</span></div>
              </div>
              <p className="mt-2.5 border-t border-gold/20 pt-2 text-[12px] leading-[1.7] text-ink-faint">
                任务按收藏时间倒序排队，失败不会自动重试。
              </p>
            </div>
          </Folio>
        </aside>
      </div>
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
    window.scrollTo(0, 0)
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <aside className="ms-side sticky top-0 z-20 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-1 flex items-center gap-2.5 px-1.5">
          <Initial ch="藏" size="sm" tone="gold" />
          <div className="min-w-0">
            <div className="truncate font-serif text-[14px] font-semibold tracking-wide text-ink">收藏夹知识库</div>
            <div className="mt-0.5 text-[12px] tracking-[0.18em] text-vermilion/90">CODEX · X</div>
          </div>
        </div>
        <div aria-hidden="true" className="mb-5 mt-3 px-1 text-gold/60">
          <VineStrip className="block h-[10px] w-full" />
        </div>

        <div className="mb-2 flex items-center gap-2 px-2">
          <span aria-hidden="true" className="ms-foil h-[5px] w-[5px]" />
          <span className="text-[12px] tracking-[0.22em] text-vermilion">目录</span>
          <span aria-hidden="true" className="ms-rule h-px flex-1" />
        </div>
        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn(
                'group flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-[7px] text-[13px] transition-colors',
                page === key ? 'ms-nav-on font-medium text-ink' : 'text-ink-soft hover:bg-gold/10 hover:text-ink'
              )}
            >
              <Icon size={14} className={page === key ? 'text-vermilion' : 'text-ink-mute transition-colors group-hover:text-lapis'} />
              {label}
              {page === key && <span aria-hidden="true" className="ms-foil ml-auto h-[7px] w-[7px] shadow-[inset_0_0_0_1px_rgba(255,248,224,0.5)]" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto px-1.5">
          <div aria-hidden="true" className="mb-3 h-px w-full bg-gradient-to-r from-gold/60 via-vermilion/20 to-transparent" />
          <div className="space-y-1.5 text-[12px] leading-[1.7] text-ink-mute">
            <div className="flex items-center justify-between"><span>条目</span><span className="font-serif text-[14px] text-ink">{ITEMS.length}</span></div>
            <div className="flex items-center justify-between"><span>收藏夹</span><span className="font-serif text-[14px] text-ink">2</span></div>
            <div className="flex items-center justify-between">
              <span>网关</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-verdigris" /><span className="text-verdigris">在线</span></span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[12px] text-ink-faint">
            <span className="font-serif italic">FOL. X</span>
            <span className="tracking-[0.14em]">MMXXVI</span>
          </div>
        </div>
      </aside>

      <main className="relative z-10 mx-auto min-w-0 w-full max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page + itemId} className="animate-ms-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <Head
                t="条目"
                sub="共 4 条 · 两条 B站、两条抖音，均已生成结构化卡片。"
                initial="目"
                acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ITEMS.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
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
