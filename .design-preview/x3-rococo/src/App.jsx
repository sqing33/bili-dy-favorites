import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, ArrowLeft, Send, RotateCcw, BookOpen,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Paper, Btn, Head, Sec, OvalSeal, ShellMark, Rocaille,
  Flourish, Acanthus, CameoArt, StageArt, DoubleLine,
} from './components/rococo.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', dot: 'bg-powder' },
  dy: { label: '抖音', dot: 'bg-blush-deep' },
}

const ROMAN = ['I', 'II', 'III']
const pad = n => String(n).padStart(2, '0')

/* 小椭圆标签 / 平台名 */
const Tag = ({ children }) => (
  <span className="ro-tag inline-flex items-center px-2.5 py-[2px] text-[12px] leading-[1.7]">
    {children}
  </span>
)

const Plat = ({ p, className = '' }) => (
  <span className={cn('ro-tag inline-flex items-center gap-1.5 px-2.5 py-[2px] text-[12px] leading-[1.7]', className)}>
    <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', PLAT[p].dot)} />
    {PLAT[p].label}
  </span>
)

const Highlight = ({ text, q }) => {
  if (!q) return <>{text}</>
  const at = text.indexOf(q)
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark>{q}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

/* ---------------- 条目卡：纸面 + 双金线 + 一角贝壳 ---------------- */
const ItemCard = ({ i, onClick }) => (
  <Paper shell className="ro-card-hover group h-full">
    <button
      type="button"
      onClick={onClick}
      className="ro-soft-focus relative z-10 flex h-full w-full flex-col p-5 text-left"
    >
      <div className="flex items-center gap-2">
        <Plat p={i.platform} />
        <span className="text-[12px] tracking-[0.08em] text-ink-mute">{i.duration}</span>
        <span className="ml-auto flex h-6 w-6 items-center justify-center text-gold/20 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-gold">
          <ArrowRight size={14} />
        </span>
      </div>

      <h3 className="mt-3 font-serif text-[15.5px] font-medium leading-[1.55] tracking-[0.01em] text-ink">
        {i.title}
      </h3>
      <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>

      <div className="mt-auto flex items-center gap-2 border-t border-gold/15 pt-3.5 text-[12px] leading-[1.7] text-ink-mute">
        <span>{i.author}</span>
        <span className="text-gold/40">·</span>
        <span>{i.added}</span>
      </div>
    </button>
  </Paper>
)

/* ============================================================
   总览 · bento
   ============================================================ */
function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  const generated = ITEMS.filter(i => i.points.length > 0).length
  const waiting = ITEMS.filter(i => i.points.length === 0).length

  const stats = [
    { k: '条目', v: ITEMS.length, Icon: Hash },
    { k: '已生成卡片', v: generated, Icon: Check },
    { k: '待处理', v: waiting, Icon: Clock },
  ]

  return (
    <>
      {/* hero：左侧大衬线标题 + 右侧椭圆 cameo */}
      <section className="ro-hero relative mb-9 overflow-hidden">
        <span aria-hidden className="ro-innerline-lg pointer-events-none absolute inset-[9px]" />
        <span aria-hidden className="ro-innerline-lg-soft pointer-events-none absolute inset-[13px]" />
        <Rocaille className="pointer-events-none absolute -right-2 top-4 h-16 w-16 rotate-6 text-gold/20" />

        <div className="relative grid items-center gap-7 px-7 py-8 md:grid-cols-[minmax(0,1fr)_230px] sm:px-9 sm:py-10 lg:grid-cols-[minmax(0,1fr)_274px] lg:gap-10 lg:px-11 lg:py-12">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <ShellMark className="h-[12px] w-[19px] shrink-0 text-gold/80" width={19} height={12} />
              <span className="text-[12px] uppercase tracking-[0.23em] text-gold-dim">Cabinet de curiosités</span>
              <span className="h-px w-7 bg-gold/40" />
              <span className="text-[12px] tracking-[0.1em] text-ink-mute">收藏夹知识库</span>
            </div>

            <h1 className="font-serif text-[35px] font-medium leading-[1.25] tracking-[0.01em] text-ink sm:text-[38px] lg:text-[45px]">
              <span className="block">四段收藏，</span>
              <span className="block">一页读完</span>
            </h1>

            <p className="mt-4 max-w-[500px] text-[13px] leading-[1.9] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} />直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 text-[12px] leading-[1.7] text-ink-mute">最近同步 2 小时前</span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[12px] leading-[1.7] text-ink-mute">
              <span className="flex items-center gap-1.5">
                <span className="h-[3px] w-[3px] rounded-full bg-gold/60" />4 条藏品
              </span>
              <span className="h-px w-5 bg-gold/25" />
              <span className="flex items-center gap-1.5">
                <span className="h-[3px] w-[3px] rounded-full bg-gold/60" />2 个来源
              </span>
              <span className="h-px w-5 bg-gold/25" />
              <span className="flex items-center gap-1.5">
                <span className="h-[3px] w-[3px] rounded-full bg-gold/60" />1 个问题待续
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-[220px] sm:w-[236px] lg:w-[268px]">
            <CameoArt className="relative z-10 w-full" />
            <div className="mt-1 flex items-center justify-center gap-2 text-[12px] leading-[1.7] tracking-[0.1em] text-ink-mute">
              <span className="h-px w-5 bg-gold/45" />
              <span className="font-serif text-gold-dim">N° 04</span>
              <span>藏品 · 两处来源</span>
              <span className="h-px w-5 bg-gold/45" />
            </div>
          </div>
        </div>
      </section>

      {/* bento：左侧大卡 + 右侧 320px 竖排两块 */}
      <div className="mb-9 flex flex-col gap-4 lg:flex-row">
        <Paper
          className="lg:flex-[2]"
          frameClass="ro-innerline-lg"
          frameSoftClass="ro-innerline-lg-soft"
          shell
        >
          <div className="relative z-10 flex h-full flex-col p-5 lg:p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="flex items-center gap-2.5 text-[12.5px] font-medium tracking-[0.15em] text-ink-soft">
                <ShellMark className="h-[11px] w-[17px] text-gold/75" width={17} height={11} />
                最近入库
              </span>
              <span className="font-serif text-[13px] tracking-[0.16em] text-gold-dim">01 / 04</span>
            </div>

            <button
              type="button"
              onClick={() => go('item', first.id)}
              className="ro-soft-focus group flex flex-1 flex-col text-left"
            >
              <div className="ro-stage relative h-[188px] overflow-hidden lg:h-[216px]">
                <StageArt className="absolute inset-0 h-full w-full" />
                <span aria-hidden className="pointer-events-none absolute inset-[7px] rounded-[150px_16px_110px_16px] shadow-[inset_0_0_0_1px_rgba(176,141,79,0.24)]" />
                <span className="absolute left-3 top-3 z-10">
                  <Plat p={first.platform} className="bg-cream/70" />
                </span>
                <span className="absolute right-3 top-3 z-10 text-[12px] uppercase tracking-[0.2em] text-ink-mute">Planche I</span>

                <span className="absolute inset-0 z-10 flex items-center justify-center">
                  <span className="flex h-[50px] w-[64px] items-center justify-center rounded-[50%] bg-cream/85 text-gold-dim shadow-[inset_0_0_0_1px_rgba(176,141,79,0.5),inset_0_0_0_4px_rgba(255,250,243,0.5)] transition-transform duration-300 group-hover:scale-105">
                    <Play size={16} className="ml-0.5" fill="currentColor" />
                  </span>
                </span>

                <span className="absolute bottom-3 left-3 z-10 text-[12px] text-ink-mute">收于 {first.added}</span>
                <span className="absolute bottom-3 right-3 z-10 font-serif text-[12px] text-ink-soft">{first.duration}</span>
              </div>

              <h2 className="mt-4 font-serif text-[18px] font-medium leading-[1.55] tracking-[0.01em] text-ink transition-colors duration-200 group-hover:text-gold-dim">
                {first.title}
              </h2>
              <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>

              <div className="mt-auto flex items-center gap-2 pt-4 text-[12px] leading-[1.7] text-ink-mute">
                <span>{first.author}</span>
                <span className="text-gold/40">·</span>
                <span className="tracking-[0.06em]">从收藏夹展开</span>
                <span className="ml-auto flex items-center gap-1 text-gold-dim">
                  阅读 <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          </div>
        </Paper>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          <Paper frameClass="ro-innerline-lg" frameSoftClass="ro-innerline-lg-soft">
            <div className="relative z-10 p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-[12px] uppercase tracking-[0.18em] text-gold-dim">Le cabinet</span>
                <span className="font-serif text-[12px] tracking-[0.12em] text-ink-mute">N° 03</span>
              </div>
              <DoubleLine className="mt-3" />
              <div className="mt-2">
                {stats.map(({ k, v, Icon }, n) => (
                  <div
                    key={k}
                    className={cn(
                      'flex items-baseline justify-between gap-3 py-2.5',
                      n < stats.length - 1 && 'border-b border-gold/15'
                    )}
                  >
                    <span className="flex items-center gap-2 text-[12px] leading-[1.7] text-ink-mute">
                      <Icon size={12} className="text-gold/75" />{k}
                    </span>
                    <span className="font-serif text-[26px] font-normal leading-none tracking-[0.03em] text-gold-dim tabular-nums">
                      {pad(v)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[12px] leading-[1.7] text-ink-mute">
                <span>档案完整</span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" />已同步
                </span>
              </div>
            </div>
          </Paper>

          <Paper className="flex-1" frameClass="ro-innerline-lg" frameSoftClass="ro-innerline-lg-soft" shell>
            <button
              type="button"
              onClick={() => go('overview')}
              className="ro-soft-focus group relative z-10 flex h-full w-full flex-col p-5 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-medium tracking-[0.15em] text-ink-soft">归纳</span>
                <ChevronRight size={14} className="text-gold/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-gold" />
              </div>
              <p className="mt-2.5 text-[13px] leading-[1.8] text-ink-soft">
                已分成 <span className="font-serif text-[21px] leading-none text-gold-dim">3</span> 组，
                {GROUPS[0].why}。
              </p>

              <div className="mt-auto pt-5">
                <div className="flex items-center gap-2">
                  {GROUPS.map((g, n) => (
                    <React.Fragment key={g.name}>
                      {n > 0 && <span className="h-px flex-1 bg-gold/20" />}
                      <OvalSeal className="h-[34px] w-[48px] shrink-0 font-serif text-[12px] tracking-[0.08em] text-gold-dim">
                        {ROMAN[n]}
                      </OvalSeal>
                    </React.Fragment>
                  ))}
                </div>
                <DoubleLine className="mt-4" />
                <span className="mt-3 flex items-center justify-between text-[12px] leading-[1.7] text-ink-mute">
                  <span>{GROUPS.length} 组 · {ITEMS.length} 条藏品</span>
                  <span className="text-gold-dim">前往归纳</span>
                </span>
              </div>
            </button>
          </Paper>
        </div>
      </div>

      <Sec t="其余条目" aside="点按进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>

      <footer className="mt-12 flex items-center gap-2.5">
        <span className="h-px flex-1 bg-gold/15" />
        <span className="font-serif text-[12px] tracking-[0.18em] text-ink-mute">FIN DU CABINET · IV</span>
        <span className="h-px flex-1 bg-gold/15" />
      </footer>
    </>
  )
}

/* ============================================================
   条目
   ============================================================ */
function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? ITEMS : ITEMS.filter(i => i.platform === filter)
  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'bili', label: 'B站' },
    { key: 'dy', label: '抖音' },
  ]

  return (
    <>
      <Head
        t="条目"
        kicker="Cabinet · Pièces"
        sub={`共 ${ITEMS.length} 条藏品，按收藏时间倒序。每张卡片是一页整理好的纸，点开可读要点、步骤与原文金句。`}
        acts={
          <div className="flex items-center gap-2" role="group" aria-label="按平台筛选">
            {tabs.map(t => (
              <Btn
                key={t.key}
                small
                primary={filter === t.key}
                onClick={() => setFilter(t.key)}
              >
                {t.label}
              </Btn>
            ))}
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-[12.5px] leading-[1.8] text-ink-mute">
          两处来源，四种主题；卡片之间以细金线分开。
        </p>
        <span className="flex items-center gap-2 font-serif text-[12.5px] tracking-[0.12em] text-gold-dim">
          <span className="h-px w-7 bg-gold/35" />
          {pad(list.length)} / {pad(ITEMS.length)} 件
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>

      <div className="mt-10 flex items-center gap-3">
        <span className="h-px flex-1 bg-gold/15" />
        <Rocaille className="h-8 w-11 text-gold/30" width={44} height={32} />
        <span className="h-px flex-1 bg-gold/15" />
      </div>
    </>
  )
}

/* ============================================================
   详情
   ============================================================ */
function Item({ item, back }) {
  return (
    <>
      <Head
        t={item.title}
        kicker={`Pièce ${pad(Number(item.id))} · ${PLAT[item.platform].label} · ${item.duration}`}
        sub={item.summary}
        acts={<Btn onClick={back}><ArrowLeft size={13} />返回条目</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          {/* 要点：金色小茛苕叶 */}
          <section className="mb-9">
            <Sec t="核心要点" aside={`${pad(item.points.length)} 条`} />
            <ol className="divide-y divide-gold/15">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <span className="mt-[4px] shrink-0 text-gold">
                    <Acanthus size={17} />
                  </span>
                  <span className="text-[13px] leading-[1.85] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* 步骤：一条卷草线 */}
          <section className="mb-9">
            <Sec t="可执行步骤" aside={`${pad(item.steps.length)} 步`} />
            <div className="relative">
              <svg
                viewBox="0 0 14 240"
                preserveAspectRatio="none"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute left-[4px] top-[12px] h-[calc(100%-28px)] w-[14px] text-gold/35"
              >
                <path d="M7 0C1 40 13 80 7 120s-6 60 0 120" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path d="M7 52c5-1 8-4 9-9M7 118c-5-1-8-4-9-9M7 184c5-1 8-4 9-9" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity=".7" />
              </svg>

              <ol className="relative">
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-4 pb-4 last:pb-0">
                    <OvalSeal className="relative z-10 mt-[1px] h-[25px] w-[22px] shrink-0 font-serif text-[12px] text-gold-dim">
                      {n + 1}
                    </OvalSeal>
                    <span className="pt-[1px] text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* 坑 */}
          <section className="mb-9">
            <Sec t="容易踩的坑" aside="读完再试" />
            <div className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <div
                  key={n}
                  className="flex gap-3 rounded-[22px_7px_22px_22px] bg-blush/25 px-4 py-3 shadow-[inset_0_0_0_1px_rgba(176,141,79,0.20)]"
                >
                  <AlertTriangle size={14} className="mt-[4px] shrink-0 text-gold" />
                  <p className="text-[12.5px] leading-[1.8] text-ink-soft">{pt}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 金句 */}
          <section>
            <Sec t="原文金句" aside="RETENU" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative py-2 pl-5">
                <span aria-hidden className="absolute bottom-2 left-0 top-2 w-px bg-gold/35" />
                <span aria-hidden className="absolute -left-[3px] top-1 h-[6px] w-[6px] rounded-full bg-blush shadow-[0_0_0_1px_rgba(176,141,79,0.3)]" />
                <Quote size={18} className="mb-2 text-gold/50" />
                <blockquote className="font-serif text-[15px] italic leading-[1.9] text-ink-soft">
                  “{q.text}”
                </blockquote>
                <figcaption className="mt-2 text-[12px] leading-[1.7] tracking-[0.08em] text-ink-mute">
                  — {q.t}
                </figcaption>
              </figure>
            )) : (
              <p className="text-[12.5px] leading-[1.8] text-ink-mute">这条没有提取到金句，先看要点与步骤。</p>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="ro-stage relative overflow-hidden">
            <StageArt className="absolute inset-0 h-full w-full" />
            <div className="relative flex aspect-[4/3] items-center justify-center">
              <span className="flex h-[48px] w-[62px] items-center justify-center rounded-[50%] bg-cream/85 text-gold-dim shadow-[inset_0_0_0_1px_rgba(176,141,79,0.5),inset_0_0_0_4px_rgba(255,250,243,0.5)]">
                <Play size={15} className="ml-0.5" fill="currentColor" />
              </span>
              <span className="absolute left-3 top-3"><Plat p={item.platform} className="bg-cream/70" /></span>
              <span className="absolute bottom-3 right-3 font-serif text-[12px] text-ink-soft">{item.duration}</span>
            </div>
          </div>

          <Paper>
            <div className="relative z-10 px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[12px] uppercase tracking-[0.18em] text-gold-dim">Fiche</span>
                <Rocaille className="h-6 w-7 text-gold/40" width={28} height={21} />
              </div>
              <DoubleLine className="mb-1" />
              {[
                ['平台', PLAT[item.platform].label],
                ['作者', item.author],
                ['时长', item.duration],
                ['收藏于', item.added],
              ].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex justify-between gap-3 py-2 text-[12px] leading-[1.8]',
                    n < arr.length - 1 && 'border-b border-gold/15'
                  )}
                >
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Paper>

          <Paper>
            <div className="relative z-10 px-5 py-4">
              <div className="mb-2.5 flex items-center gap-2">
                <ShellMark className="h-[10px] w-[15px] text-gold/70" width={15} height={10} />
                <span className="text-[12px] uppercase tracking-[0.18em] text-gold-dim">Tags</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </Paper>

          <a
            href="#"
            onClick={e => e.preventDefault()}
            className="ro-btn-ghost ro-soft-focus flex items-center justify-center gap-1.5 py-2.5 text-[13px] font-medium"
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ============================================================
   检索 · 请柬
   ============================================================ */
function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const key = q.trim()
  const hits = ITEMS.filter(i => !key || i.title.includes(key) || i.summary.includes(key) || i.points.some(p => p.includes(key)))
  const suggestions = [...new Set(ITEMS.flatMap(i => i.tags))].slice(0, 4)

  return (
    <>
      <Head
        t="检索"
        kicker="Invitation · Recherche"
        sub="在标题、摘要与要点中做中文子串匹配。结果像一叠请柬，命中处用腮红标出，点按即可进入条目。"
      />

      <form
        onSubmit={e => e.preventDefault()}
        className="mb-7 flex items-center gap-2.5"
      >
        <div className="relative min-w-0 flex-1">
          <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold/70" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            aria-label="检索关键词"
            className="ro-field w-full py-3 pl-11 pr-5 text-[13px] leading-[1.7]"
          />
        </div>
        <Btn primary type="submit" className="px-5 py-[9px]">检索</Btn>
      </form>

      <div className="mb-6 flex flex-wrap items-center gap-2.5">
        <span className="text-[12px] tracking-[0.14em] text-ink-mute">试试</span>
        {suggestions.map(s => (
          <button
            key={s}
            type="button"
            onClick={() => setQ(s)}
            className="ro-tag ro-soft-focus inline-flex items-center px-2.5 py-0.5 text-[12px] leading-[1.7] text-ink-soft transition-colors hover:text-gold-dim"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <ShellMark className="h-[10px] w-[15px] text-gold/70" width={15} height={10} />
        <span className="text-[12.5px] tracking-[0.14em] text-ink-soft">
          检索结果 · {pad(hits.length)} 封
        </span>
        <span className="h-px min-w-[24px] flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
        <span className="text-[12px] leading-[1.7] text-ink-mute">关键词「{key || '全部'}」</span>
      </div>

      <div className="space-y-4">
        {hits.length ? hits.map((i, n) => {
          const snippet = (key && i.points.find(p => p.includes(key))) || i.summary
          return (
            <Paper key={i.id} className="group overflow-hidden">
              <button
                type="button"
                onClick={() => go('item', i.id)}
                className="ro-soft-focus relative z-10 flex w-full flex-col px-6 py-5 text-left sm:px-7"
              >
                <div className="mb-4 flex items-center justify-center">
                  <Flourish className="h-4 w-[172px] text-gold/40" />
                </div>

                <div className="flex items-start gap-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] leading-[1.7] text-ink-mute">
                      <Plat p={i.platform} />
                      <span>N° {pad(n + 1)}</span>
                      <span className="h-px w-5 bg-gold/30" />
                      <span className="tracking-[0.12em]">请柬 · Invitation</span>
                    </div>

                    <h2 className="mt-2.5 font-serif text-[17px] font-medium leading-[1.55] text-ink transition-colors duration-200 group-hover:text-gold-dim">
                      {i.title}
                    </h2>
                    <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-soft">
                      …<Highlight text={snippet} q={key} />…
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-gold/15 pt-3 text-[12px] leading-[1.7] text-ink-mute">
                      <span>{i.author}</span>
                      <span className="text-gold/40">·</span>
                      <span>{i.added}</span>
                      <span className="ml-auto flex items-center gap-1 text-gold-dim">
                        展开请柬 <ChevronRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>

                  <div className="hidden w-[96px] shrink-0 flex-col items-center gap-2 pt-1 sm:flex">
                    <OvalSeal className="h-[74px] w-[66px] flex-col gap-1 font-serif text-[15px] leading-none text-gold-dim">
                      <span>{pad(Number(i.id))}</span>
                      <span className="text-[12px] leading-[1.5] tracking-[0.12em]">PIÈCE</span>
                    </OvalSeal>
                    <span className="text-[12px] leading-[1.7] text-ink-mute">共 {i.tags.length} 枚小签</span>
                  </div>
                </div>
              </button>
              <Rocaille className="pointer-events-none absolute -right-1 -top-1 h-12 w-12 rotate-3 text-gold/25" />
            </Paper>
          )
        }) : (
          <Paper>
            <div className="relative z-10 flex flex-col items-center px-6 py-14 text-center">
              <Rocaille className="h-12 w-12 text-gold/35" width={48} height={36} />
              <p className="mt-4 font-serif text-[17px] text-ink">没有找到与「{key}」相合的请柬</p>
              <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-mute">
                换一个更短的关键词，或点上面的小签试试。
              </p>
            </div>
          </Paper>
        )}
      </div>
    </>
  )
}

/* ============================================================
   问答 · 椭圆气泡
   ============================================================ */
function AskPage() {
  return (
    <>
      <Head
        t="问答"
        kicker="Correspondance · Dialogue"
        sub="答案只依据你的收藏，每条都带出处。你问得像一封短信，回答会像一封回信。"
      />

      <div className="mx-auto max-w-[820px]">
        <div className="mb-7 flex items-center gap-3">
          <span className="h-px flex-1 bg-gold/25" />
          <span className="text-[12px] uppercase tracking-[0.22em] text-gold-dim">Vos archives, en confidence</span>
          <span className="h-px flex-1 bg-gold/25" />
        </div>

        <div className="space-y-7">
          {ASK.map((m, n) => (
            m.role === 'user' ? (
              <div key={n} className="flex flex-row-reverse items-start gap-3">
                <OvalSeal className="h-[36px] w-[34px] shrink-0 font-serif text-[12px] text-ink-soft">
                  我
                </OvalSeal>
                <div className="max-w-[560px] min-w-0">
                  <div className="mb-1.5 flex items-center justify-end gap-2 text-[12px] leading-[1.7] text-ink-mute">
                    <span>你</span>
                    <span className="h-px w-4 bg-gold/25" />
                    <span className="tracking-[0.14em]">VOUS</span>
                  </div>
                  <div className="ro-bubble-user px-5 py-3.5 text-[13px] leading-[1.85] text-ink">
                    {m.text}
                  </div>
                </div>
              </div>
            ) : (
              <div key={n} className="flex items-start gap-3.5">
                <OvalSeal className="mt-0.5 h-[38px] w-[36px] shrink-0 text-gold-dim">
                  <ShellMark className="h-3 w-[18px]" width={18} height={12} />
                </OvalSeal>
                <div className="min-w-0 max-w-[700px] flex-1">
                  <div className="mb-1.5 flex items-center gap-2 text-[12px] leading-[1.7] text-ink-mute">
                    <span>知识库</span>
                    <span className="h-px w-4 bg-gold/25" />
                    <span className="tracking-[0.14em]">LA MAISON</span>
                  </div>
                  <div className="ro-bubble-ai px-5 py-4">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                    ))}

                    {m.cites.length ? (
                      <div className="mt-4">
                        <div className="mb-2 flex items-center gap-2.5">
                          <span className="text-[12px] uppercase tracking-[0.18em] text-gold-dim">Sources</span>
                          <span className="h-px flex-1 bg-gold/20" />
                        </div>
                        <div className="relative pl-3.5">
                          <span aria-hidden className="absolute bottom-1 left-0 top-1 w-px bg-gradient-to-b from-gold/45 via-gold/25 to-transparent" />
                          {m.cites.map(c => (
                            <div key={c.n} className="group flex items-center gap-2.5 py-2 text-[12px] leading-[1.7]">
                              <span className="flex h-[22px] w-[20px] shrink-0 items-center justify-center rounded-[50%] font-serif text-[12px] text-gold-dim shadow-[inset_0_0_0_1px_rgba(176,141,79,0.3)]">
                                {c.n}
                              </span>
                              <span className="truncate text-ink-soft">{c.title}</span>
                              <span className="ml-auto shrink-0 text-ink-mute">{c.t}</span>
                              <ChevronRight size={12} className="shrink-0 text-gold/40 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] leading-[1.7] text-ink-mute shadow-[inset_0_0_0_1px_rgba(176,141,79,0.22)]">
                        <span className="h-1 w-1 rounded-full bg-gold/50" />无出处 · 资料里没有
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          ))}
        </div>

        <form onSubmit={e => e.preventDefault()} className="mt-10">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-px flex-1 bg-gold/20" />
            <ShellMark className="h-3 w-[18px] text-gold/55" width={18} height={12} />
            <span className="h-px flex-1 bg-gold/20" />
          </div>
          <div className="flex gap-2.5">
            <input
              placeholder="继续追问…"
              aria-label="继续追问"
              className="ro-field min-w-0 flex-1 px-5 py-3 text-[13px] leading-[1.7]"
            />
            <Btn primary type="submit" className="px-5 py-[9px]">
              发送 <Send size={13} className="-mr-0.5" />
            </Btn>
          </div>
          <p className="mt-2.5 text-center text-[12px] leading-[1.7] text-ink-mute">
            回答只取自已归档的卡片；没有依据时会直接说明。
          </p>
        </form>
      </div>
    </>
  )
}

/* ============================================================
   归纳 · 三只椭圆浮雕框
   ============================================================ */
function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        kicker="Synthèse · Trois groupes"
        sub={`读完 ${ITEMS.length} 条卡片后自动分组 · 2026-11-20 14:02`}
        acts={
          <>
            <Btn><RotateCcw size={13} />重新生成</Btn>
            <Btn><BookOpen size={13} />导出 Markdown</Btn>
          </>
        }
      />

      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <p className="max-w-[550px] text-[12.5px] leading-[1.85] text-ink-mute">
          三组主题各用一只椭圆相框收拢。相框里放的是索引与建议，具体内容仍回到条目里读。
        </p>
        <span className="flex items-center gap-2 font-serif text-[12.5px] tracking-[0.12em] text-gold-dim">
          <span className="h-px w-7 bg-gold/35" />
          III GROUPE · {pad(ITEMS.length)} PIÈCES
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3 xl:items-stretch">
        {GROUPS.map((g, n) => {
          const groupItems = g.ids.map(id => ITEMS.find(item => item.id === id)).filter(Boolean)
          return (
            <article
              key={g.name}
              className={cn(
                'ro-oval-card relative h-full overflow-hidden',
                n === 1 && 'xl:mt-7',
                n === 2 && 'xl:mt-3'
              )}
            >
              <span aria-hidden className="ro-oval-line pointer-events-none absolute inset-[10px] rounded-[50%]" />
              <span aria-hidden className="ro-oval-line-soft pointer-events-none absolute inset-[15px] rounded-[50%]" />
              <Rocaille className="pointer-events-none absolute bottom-3 left-1/2 h-9 w-9 -translate-x-1/2 text-gold/30" />

              <div className="relative z-10 flex h-full flex-col px-8 py-10 sm:px-14 xl:px-9 xl:py-11">
                <div className="flex flex-col items-center text-center">
                  <OvalSeal className="h-[82px] w-[78px] flex-col gap-1 font-serif text-gold-dim">
                    <span className="text-[20px] leading-none tracking-[0.1em]">{ROMAN[n]}</span>
                    <span className="text-[12px] leading-[1.5] tracking-[0.08em]">{g.ids.length} 条</span>
                  </OvalSeal>

                  <h2 className="mt-4 max-w-[270px] font-serif text-[18px] font-medium leading-[1.5] text-ink">
                    {g.name}
                  </h2>
                  <div className="mt-3 flex w-full max-w-[160px] items-center gap-2">
                    <span className="h-px flex-1 bg-gold/25" />
                    <span className="h-[4px] w-[4px] rotate-45 bg-gold/50" />
                    <span className="h-px flex-1 bg-gold/25" />
                  </div>
                </div>

                <p className="mt-4 text-center text-[12.5px] leading-[1.8] text-ink-soft">{g.one_line}</p>

                <div className="mx-auto mt-4 w-full max-w-[260px] py-2 pl-3 text-[12.5px] leading-[1.8] text-ink-soft shadow-[inset_1px_0_0_rgba(176,141,79,0.38)]">
                  <span className="font-medium text-gold-dim">建议 </span>{g.why}
                </div>

                <div className="mt-4 flex-1">
                  {groupItems.map((i, k) => (
                    <div
                      key={i.id}
                      className={cn(
                        'flex items-center gap-2 py-2.5 text-[12px] leading-[1.7]',
                        k < groupItems.length - 1 && 'border-b border-gold/15'
                      )}
                    >
                      <span className="w-3 shrink-0 font-serif text-[12px] text-gold-dim">{k + 1}</span>
                      <Plat p={i.platform} />
                      <span className="min-w-0 flex-1 truncate text-ink-soft">{i.title}</span>
                      <span className="shrink-0 text-ink-mute">{i.duration}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 text-[12px] leading-[1.7] tracking-[0.08em] text-ink-mute">
                  <span className="h-px w-5 bg-gold/25" />
                  {g.ids.length} 条 · 同题
                  <span className="h-px w-5 bg-gold/25" />
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-gold/15 pt-5">
        <p className="text-[12px] leading-[1.8] text-ink-mute">
          分组由标题与要点相似度生成；「建议」只是阅读顺序，不替代原文。
        </p>
        <span className="flex items-center gap-2 font-serif text-[12px] tracking-[0.12em] text-gold-dim">
          <ShellMark className="h-[10px] w-4" width={16} height={11} />
          Cabinet · fin
        </span>
      </div>
    </>
  )
}

/* ============================================================
   任务 · 金色缎带
   ============================================================ */
const RIBBON = {
  ok: 'bg-sage',
  run: 'bg-gold animate-breathe',
  fail: 'bg-blush-deep',
}

const Ribbon = ({ p, state }) => {
  const filled = Math.max(0, Math.min(100, p))
  return (
    <div className="relative h-[12px] min-w-0 flex-1">
      <div className="ro-ribbon-track absolute inset-x-0 top-[2px] h-[8px]" />
      {filled > 0 && (
        <div
          className={cn(
            'ro-ribbon-fill absolute left-0 top-[2px] h-[8px]',
            state === 'run' && 'ro-ribbon-run'
          )}
          style={{ width: `${filled}%` }}
        >
          <span className="absolute -right-[5px] top-1/2 -translate-y-1/2 text-gold">
            <ShellMark className="h-[9px] w-[13px]" width={13} height={9} />
          </span>
        </div>
      )}
      {filled === 0 && (
        <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[12px] leading-none text-ink-mute">—</span>
      )}
    </div>
  )
}

function TasksPage() {
  const running = TASKS.filter(t => t.s === 'run').length
  const failed = TASKS.filter(t => t.s === 'fail').length
  const done = TASKS.filter(t => t.s === 'ok').length

  return (
    <>
      <Head
        t="任务"
        kicker="Atelier · Journal"
        sub={`队列 ${running} 个运行中，${failed} 个失败。进度以一条极细的金色缎带标出，末端收成扇贝。`}
        acts={<Btn><RotateCcw size={13} />重试失败</Btn>}
      />

      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        {[
          { k: '已完成', v: done, dot: 'bg-sage' },
          { k: '运行中', v: running, dot: 'bg-gold' },
          { k: '失败', v: failed, dot: 'bg-blush-deep' },
        ].map(({ k, v, dot }) => (
          <span key={k} className="flex items-center gap-2 text-[12.5px] leading-[1.7] text-ink-soft">
            <span className={cn('h-1.5 w-1.5 rounded-full', dot)} />
            {k}
            <span className="font-serif text-[15px] leading-none text-gold-dim">{pad(v)}</span>
          </span>
        ))}
        <span className="ml-auto text-[12px] tracking-[0.12em] text-ink-mute">4 条队列 · 2 个收藏夹</span>
      </div>

      <Paper>
        <div className="relative z-10 px-5 pb-5 pt-6 sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2.5 text-[12.5px] font-medium tracking-[0.15em] text-ink-soft">
              <ShellMark className="h-[11px] w-[17px] text-gold/75" width={17} height={11} />
              处理队列
            </span>
            <span className="text-[12px] leading-[1.7] text-ink-mute">文件 / 进度 / 状态</span>
          </div>
          <DoubleLine className="mb-1 mt-3.5" />

          <div className="divide-y divide-gold/15">
            {TASKS.map((t, n) => (
              <div key={n} className="flex items-start gap-4 py-4">
                <span className={cn('mt-[7px] h-[7px] w-[7px] shrink-0 rounded-full', RIBBON[t.s])} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-[13px] leading-[1.75] text-ink">{t.n}</span>
                    <span
                      className={cn(
                        'shrink-0 text-[12px] leading-[1.7]',
                        t.s === 'fail' ? 'text-ink-mute' : 'text-gold-dim'
                      )}
                    >
                      {t.m}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-3">
                    <Ribbon p={t.p} state={t.s} />
                    <span className="w-[40px] shrink-0 text-right font-serif text-[12px] leading-[1.7] text-ink-mute">
                      {t.p}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <DoubleLine className="mt-1" />
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] leading-[1.7] text-ink-mute">
            <span className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-sage" />{done} 项已归档
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-gold" />{running} 项在处理
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-blush-deep" />{failed} 项待重试
            </span>
            <span className="ml-auto flex items-center gap-2 font-serif tracking-[0.12em] text-gold-dim">
              <span className="h-px w-6 bg-gold/35" />Atelier · {pad(TASKS.length)}
            </span>
          </div>
        </div>
      </Paper>

      <div className="mt-10 flex items-center gap-3">
        <span className="h-px flex-1 bg-gold/15" />
        <Rocaille className="h-8 w-11 text-gold/30" width={44} height={32} />
        <span className="h-px flex-1 bg-gold/15" />
      </div>
    </>
  )
}

/* ============================================================
   外壳：216px 奶油侧栏 + max-w-[1120px] 主区
   ============================================================ */
export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  const go = (next, id) => {
    if (id) setItemId(id)
    setPage(next)
  }

  return (
    <div className="flex min-h-screen">
      <aside className="ro-side sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-4 py-5">
        <div className="relative flex items-center gap-3 px-1.5">
          <OvalSeal className="h-[40px] w-[36px] shrink-0 text-gold-dim">
            <ShellMark className="h-[14px] w-[21px]" width={21} height={14} />
          </OvalSeal>
          <div className="min-w-0">
            <div className="truncate font-serif text-[14px] font-medium tracking-[0.02em] text-ink">收藏夹知识库</div>
            <div className="mt-0.5 text-[12px] uppercase leading-[1.4] tracking-[0.08em] text-ink-mute">PETIT SALON</div>
          </div>
        </div>

        <DoubleLine className="mb-5 mt-5" />

        <nav className="space-y-1.5" aria-label="主导航">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key || (key === 'items' && page === 'item')
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'ro-soft-focus group flex w-full items-center gap-2.5 rounded-[22px_22px_22px_7px] px-3 py-2 text-left text-[13px] leading-[1.7] transition-all duration-200',
                  active ? 'ro-nav-on font-medium' : 'ro-nav-off'
                )}
              >
                <Icon size={14} className={active ? 'text-gold-dim' : 'text-gold/50 transition-colors group-hover:text-gold'} />
                <span>{label}</span>
                {active ? (
                  <ShellMark className="ml-auto h-[10px] w-[15px] shrink-0 text-gold/65" width={15} height={10} />
                ) : (
                  <span className="ml-auto h-1 w-1 shrink-0 rounded-full bg-gold/20 transition-colors duration-200 group-hover:bg-gold/50" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto">
          <Rocaille className="mb-4 h-10 w-12 text-gold/25" width={48} height={36} />
          <DoubleLine />
          <div className="mt-3 space-y-1.5 text-[12px] leading-[1.8] text-ink-mute">
            <div className="flex items-center justify-between gap-2">
              <span>{ITEMS.length} 条 · 2 收藏夹</span>
              <span className="font-serif tracking-[0.12em] text-gold-dim">X3</span>
            </div>
            <div className="flex items-center gap-1.5">
              网关 <span className="h-1.5 w-1.5 rounded-full bg-sage shadow-[0_0_0_2px_rgba(205,216,200,0.4)]" />
              <span className="text-ink-mute">在线</span>
            </div>
            <div className="flex items-center gap-1.5 pt-1 tracking-[0.06em] text-ink-faint">
              <span className="h-px w-4 bg-gold/25" />ROCOCO / CABINET
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-24 pt-8">
        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
