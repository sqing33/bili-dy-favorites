import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Quote, ChevronRight, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Pin, Tape, Paper, IndexCard, KraftCard, Btn, PlatTag, Sec, PageHead, PhotoScene,
} from './components/cork.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const TILTS = ['rotate-[-1.2deg]', 'rotate-[1.1deg]', 'rotate-[-.7deg]', 'rotate-[1.4deg]']
const PIN_ORDER = ['red', 'blue', 'green', 'brass']

/* ---------------- 拍立得条目卡 ---------------- */

const ItemCard = ({ i, onClick, tilt, pin }) => (
  <article className="group relative h-full">
    <Pin color={pin} />
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'paper flex h-full w-full flex-col rounded-[3px] p-2.5 pb-3.5 text-left shadow-polaroid transition-all duration-300',
        'group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:shadow-lift',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b23a2b]/50',
        tilt
      )}
    >
      <PhotoScene id={i.id} className="aspect-[4/3]">
        <span className="absolute left-2 top-2"><PlatTag tone={i.platform} /></span>
        <span className="absolute bottom-2 right-2 rounded-[2px] bg-[#fbf7ec]/90 px-1.5 py-0.5 font-mono text-[10px] text-ink-soft shadow-[0_1px_2px_rgba(40,24,8,.25)]">
          {i.duration}
        </span>
      </PhotoScene>
      <div className="flex flex-1 flex-col px-1 pt-2.5">
        <div className="line-clamp-2 text-[13.5px] font-medium leading-[1.55] text-ink transition-colors group-hover:text-[#9c3727]">
          {i.title}
        </div>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.7] text-ink-mute">{i.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-[#d8c7a6] pt-1.5 text-[10.5px] text-ink-faint">
          <span className="truncate">{i.author}</span>
          <span className="shrink-0 font-mono">{i.added}</span>
        </div>
      </div>
    </button>
  </article>
)

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  const metrics = [
    { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
    { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-[#3e7a4e]' },
    { k: '待处理', v: 0, Icon: Clock, tone: 'text-[#8a6a2f]' },
  ]

  return (
    <>
      {/* 一块带木框的软木板：标题卡 + 胶带金句 + 拍立得 */}
      <div className="wood-frame relative mb-8 rounded-[4px] p-[9px] shadow-[0_22px_44px_-30px_rgba(50,30,8,.8)]">
        <div className="cork-hero relative overflow-hidden rounded-[2px] px-5 py-6 shadow-[inset_0_2px_14px_rgba(50,30,8,.45)] sm:px-7 sm:py-7">
          <div className="absolute right-2 top-2 z-30 hidden rotate-[3deg] bg-[#e8d3ab] px-2 py-1 text-[10px] tracking-[0.12em] text-[#6b4e28] shadow-paper md:block">
            <Tape className="-top-1.5 left-2 rotate-[-3deg]" />
            NO.04 / 2026
          </div>

          <div className="flex flex-col gap-7 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <div className="relative">
                <Paper className="rotate-[-.5deg] px-5 py-5 shadow-paper sm:px-7 sm:py-6">
                  <Pin color="red" />
                  <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8b6a37]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#b23a2b]" />
                    收藏夹知识库 · 拍立得墙
                  </div>
                  <h1 className="font-serif text-[29px] font-semibold leading-[1.3] text-ink sm:text-[33px]">
                    四段收藏，<br className="hidden sm:block" />一页读完
                  </h1>
                  <p className="mt-3 max-w-[540px] text-[13.5px] leading-[1.85] text-ink-soft">
                    每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
                    <Btn onClick={() => go('overview')}>看归纳</Btn>
                    <span className="ml-1 text-[11px] text-ink-mute">最近同步 2 小时前</span>
                  </div>
                </Paper>
              </div>

              <div className="relative ml-4 mt-5 w-fit max-w-[440px] rotate-[.8deg] bg-[#f2e8d2] px-4 py-2.5 shadow-paper sm:ml-8">
                <Tape className="-top-2 left-8 rotate-[-2deg]" />
                <p className="font-serif text-[12.5px] italic leading-[1.8] text-ink-soft">
                  “不要先想模型，先想画面里要有哪几层光。”
                </p>
                <span className="mt-1 block text-right font-mono text-[10px] text-ink-faint">— 原文金句 · 03:12</span>
              </div>
            </div>

            <div className="mx-auto w-[218px] shrink-0 sm:w-[238px] lg:mx-0 lg:mt-1">
              <article className="group relative">
                <Pin color="brass" size="sm" />
                <button
                  type="button"
                  onClick={() => go('item', first.id)}
                  className="paper relative block w-full rotate-[1.4deg] p-2.5 pb-3 text-left shadow-polaroid transition-all duration-300 group-hover:-translate-y-1 group-hover:rotate-[.4deg] group-hover:shadow-lift"
                >
                  <PhotoScene id={first.id} className="aspect-[4/5]" />
                  <div className="px-1 pt-2.5">
                    <div className="font-serif text-[12.5px] leading-[1.6] text-ink-soft">薄雾 · 黄昏 · 街角</div>
                    <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-ink-faint">
                      <span>2026.11.03</span><span>{first.duration}</span>
                    </div>
                  </div>
                </button>
              </article>
            </div>
          </div>
        </div>
      </div>

      {/* bento：左侧大拍立得 + 右侧两张窄卡 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <div className="min-w-0 lg:flex-[2]">
          <article className="group relative h-full">
            <Pin color="blue" />
            <button
              type="button"
              onClick={() => go('item', first.id)}
              className="paper flex h-full w-full rotate-[-.5deg] flex-col p-2.5 pb-4 text-left shadow-polaroid transition-all duration-300 group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:shadow-lift"
            >
              <PhotoScene id={first.id} className="aspect-[2/1]">
                <span className="absolute left-2.5 top-2.5"><PlatTag tone={first.platform} /></span>
                <span className="absolute bottom-2.5 right-2.5 rounded-[2px] bg-[#fbf7ec]/90 px-1.5 py-0.5 font-mono text-[10px] text-ink-soft shadow-[0_1px_2px_rgba(40,24,8,.25)]">
                  {first.duration}
                </span>
              </PhotoScene>
              <div className="flex flex-1 flex-col px-1.5 pt-3">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                  <span>最近入库</span>
                  <span className="h-px flex-1 bg-[#cbb894]/70" />
                  <span className="font-mono">01 / 04</span>
                </div>
                <div className="mt-2 flex items-start gap-2">
                  <div className="text-[16px] font-medium leading-[1.55] text-ink transition-colors group-hover:text-[#9c3727]">
                    {first.title}
                  </div>
                  <ArrowRight size={14} className="mt-1 shrink-0 -translate-x-1 text-ink-faint opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</p>
                <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
                  {first.tags.map(t => (
                    <span key={t} className="border-b border-dashed border-[#b49362]/80 pb-[1px] text-[10.5px] text-ink-mute">{t}</span>
                  ))}
                </div>
              </div>
            </button>
          </article>
        </div>

        <div className="flex w-full flex-col gap-4 lg:w-[318px] lg:shrink-0 lg:justify-between">
          <Paper className="rotate-[.3deg] px-4 py-3.5 shadow-paper">
            <Pin color="red" size="sm" />
            <div className="mb-1 text-[10px] uppercase tracking-[0.16em] text-ink-faint">收藏速览 · SNAPSHOT</div>
            <div className="flex flex-col">
              {metrics.map(({ k, v, Icon, tone }, n) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < metrics.length - 1 && 'border-b border-dashed border-[#d5c3a0]')}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={cn('text-[24px] font-semibold leading-none tabular-nums', tone)}>{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-dashed border-[#d5c3a0] pt-2 text-[10.5px] text-ink-mute">
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#3e7a4e]" />网关在线</span>
              <span className="font-mono">2 小时前</span>
            </div>
          </Paper>

          <div className="relative rotate-[.7deg] bg-[#e7cfa5] px-3 py-2.5 shadow-paper">
            <Tape className="-top-1.5 left-1/2 -translate-x-1/2 rotate-[2deg]" />
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#6e5327]">本周新增 · NEW</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-serif text-[20px] font-semibold leading-none text-[#4a3418]">2</span>
              <span className="text-[10.5px] text-[#6e5327]">条 · 均已生成卡片</span>
            </div>
          </div>

          <IndexCard pin="green" className="rotate-[-.6deg] shadow-index">
            <button
              type="button"
              onClick={() => go('overview')}
              className="group flex w-full flex-col px-4 pb-4 pt-3 text-left"
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-mute">归纳 · 索引卡</span>
                  <ChevronRight size={13} className="text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-[#9c3727]" />
                </div>
                <div className="text-[12.5px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {GROUPS.map((g, gi) => (
                    <div key={g.name} className="flex items-center gap-2 border-b border-dashed border-[#c9b48d]/50 pb-1.5 text-[11.5px] last:border-0 last:pb-0">
                      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', ['bg-[#b23a2b]', 'bg-[#2f6389]', 'bg-[#3e7a4e]'][gi])} />
                      <span className="truncate text-ink-soft">{g.name}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-faint">{g.ids.length} 条</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex gap-1.5">
                {['#b23a2b', '#2f6389', '#3e7a4e'].map(c => (
                  <span key={c} className="h-[3px] flex-1 rounded-full" style={{ background: c, opacity: 0.75 }} />
                ))}
              </div>
            </button>
          </IndexCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击照片进入详情" />
      <div className="grid grid-cols-1 gap-5 pb-2 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard
            key={i.id}
            i={i}
            tilt={TILTS[(n + 1) % 4]}
            pin={PIN_ORDER[(n + 1) % 4]}
            onClick={() => go('item', i.id)}
          />
        ))}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <>
      <PageHead
        t="条目"
        sub="共 4 条 · 钉在板上的拍立得，点开看背面的结构化卡片"
        acts={
          <div className="flex flex-wrap items-center gap-2">
            {[['all', '全部'], ['bili', 'B站'], ['dy', '抖音']].map(([k, label]) => (
              <Btn key={k} small primary={f === k} onClick={() => setF(k)}>{label}</Btn>
            ))}
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-5 pb-2 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard
            key={i.id}
            i={i}
            tilt={TILTS[n % 4]}
            pin={PIN_ORDER[n % 4]}
            onClick={() => go('item', i.id)}
          />
        ))}
      </div>
      {list.length === 0 && (
        <Paper className="px-5 py-10 text-center text-[13px] text-ink-mute shadow-paper">
          <Pin color="brass" size="sm" />这块板上还没有这个平台的条目
        </Paper>
      )}
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <PageHead
        t={item.title}
        sub={item.summary}
        pin="blue"
        acts={<Btn onClick={back}>返回条目</Btn>}
        meta={
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <PlatTag tone={item.platform} />
            <span className="font-mono text-[10.5px] text-ink-mute">{item.duration}</span>
            <span className="text-[10px] text-ink-faint">·</span>
            <span className="text-[11.5px] text-ink-mute">{item.author}</span>
            <span className="text-[10px] text-ink-faint">·</span>
            <span className="text-[11.5px] text-ink-mute">收藏于 {item.added}</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_270px]">
        <div className="min-w-0 space-y-7">
          <section>
            <Sec t="核心要点" aside="按原文顺序" />
            <IndexCard pin="red" className="shadow-index">
              <ol className="px-5 py-3">
                {item.points.map((pt, n) => (
                  <li key={n} className="flex gap-3 border-b border-dashed border-[#c9b48d]/60 py-2.5 last:border-0">
                    <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#f4e7cf] font-mono text-[10px] font-bold text-[#9c3727] shadow-[inset_0_0_0_1px_rgba(155,55,39,.25)]">
                      {n + 1}
                    </span>
                    <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </IndexCard>
          </section>

          <section>
            <Sec t="可执行步骤" aside="按顺序做" />
            <Paper className="shadow-paper">
              <Pin color="blue" />
              <ol className="relative px-5 py-4">
                <span aria-hidden="true" className="absolute bottom-6 left-[31px] top-6 w-px bg-[#cdb992]" />
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-3.5 pb-3 last:pb-0">
                    <span className="relative z-10 mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-[#c3ab80] bg-paper font-mono text-[10px] text-ink-mute">
                      {n + 1}
                    </span>
                    <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Paper>
          </section>

          <section>
            <Sec t="容易踩的坑" aside="拍立得背面的铅笔字" />
            <KraftCard pin="brass" className="rotate-[.3deg] px-4 py-3.5 shadow-paper">
              <ul className="space-y-2">
                {item.pitfalls.map((pt, n) => (
                  <li key={n} className="flex gap-2.5 border-b border-dashed border-[#b08a55]/60 pb-2 text-[13px] leading-[1.75] text-[#4a3418] last:border-0 last:pb-0">
                    <AlertTriangle size={13} className="mt-[4px] shrink-0 text-[#8e2f21]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </KraftCard>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 w-fit max-w-full rotate-[-.4deg] bg-[#f6efdd] px-5 py-4 shadow-paper">
                <Tape className="-top-2 right-10 rotate-[2deg]" />
                <Quote size={22} className="absolute right-3 top-2 text-[#d8c49c]" fill="currentColor" />
                <blockquote className="relative font-serif text-[14px] italic leading-[1.9] text-ink-soft">
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[10.5px] text-ink-faint">— {q.t}</figcaption>
              </figure>
            )) : (
              <Paper className="px-4 py-3 text-[12.5px] text-ink-mute shadow-paper">
                <Pin color="brass" size="sm" />这条没有提取到金句
              </Paper>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <article className="group relative">
            <Pin color="blue" />
            <div className="paper rotate-[1.2deg] p-2.5 pb-3 shadow-polaroid transition-all duration-300 group-hover:-translate-y-1 group-hover:rotate-[.4deg] group-hover:shadow-lift">
              <PhotoScene id={item.id} className="aspect-[4/3]">
                <span className="absolute left-2 top-2"><PlatTag tone={item.platform} /></span>
                <span className="absolute bottom-2 right-2 rounded-[2px] bg-[#fbf7ec]/90 px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">{item.duration}</span>
              </PhotoScene>
              <div className="flex items-center justify-between px-1 pt-2 text-[10px] text-ink-faint">
                <span>代表帧 · 拍立得</span>
                <span className="font-mono">{item.added}</span>
              </div>
            </div>
          </article>

          <IndexCard pin="red" className="shadow-index">
            <div className="px-4 pb-1 pt-3">
              {[['平台', item.platform === 'bili' ? 'B站' : '抖音'], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12.5px]', n < arr.length - 1 && 'border-b border-dashed border-[#c9b48d]/60')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </IndexCard>

          <Paper className="shadow-paper">
            <Pin color="green" size="sm" />
            <div className="px-4 py-3">
              <div className="mb-2 text-[10px] uppercase tracking-[0.18em] text-ink-faint">标签 · TAGS</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="border border-[#d6c3a0] bg-[#f7efdc] px-1.5 py-[1px] text-[10.5px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </Paper>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 rounded-[3px] border border-[#7c2c1e] bg-[#a63b2c] px-3 py-2 text-[13px] font-medium text-[#fdf3e2] shadow-[0_2px_0_#7c2c1e] transition-all hover:-translate-y-0.5 hover:bg-[#b44534] active:translate-y-px active:shadow-none"
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

const HitText = ({ text, term }) => {
  if (!term) return <>{text}</>
  const i = text.indexOf(term)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-[#f1d889] px-0.5 text-ink">{term}</mark>
      {text.slice(i + term.length)}
    </>
  )
}

const snippetFor = (i, term) => {
  const texts = [i.summary, ...i.points]
  const found = term ? texts.find(t => t.includes(term)) : null
  return '…' + (found || i.summary) + '…'
}

function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const term = q.trim()
  const hits = ITEMS.filter(i => !term || i.title.includes(term) || i.summary.includes(term) || i.points.some(p => p.includes(term)))
  return (
    <>
      <PageHead t="检索" sub="中文子串匹配，结果为原文片段" pin="brass" />
      <div className="mb-6 flex items-center gap-2.5">
        <div className="relative flex-1">
          <Tape className="-top-2 left-6 rotate-[-2.5deg]" />
          <Paper className="flex items-center gap-2 px-3 py-2.5 shadow-paper focus-within:shadow-lift">
            <Search size={14} className="shrink-0 text-ink-faint" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="输入关键词"
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-faint"
            />
          </Paper>
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <IndexCard pin="blue" className="shadow-index">
        <div className="flex items-center gap-2 px-5 pb-1 pt-3 text-[10px] uppercase tracking-[0.16em] text-ink-faint">
          <span>匹配结果</span>
          <span className="h-px flex-1 bg-[#c9b48d]/70" />
          <span className="font-mono">{hits.length} 条</span>
        </div>
        <div className="px-5 pb-2">
          {hits.length ? hits.map(i => (
            <button
              key={i.id}
              type="button"
              onClick={() => go('item', i.id)}
              className="group flex w-full items-start gap-3 border-b border-dashed border-[#c9b48d]/60 py-3 text-left last:border-0"
            >
              <PhotoScene id={i.id} className="mt-0.5 h-[48px] w-[66px] shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2 text-[10.5px] text-ink-mute">
                  <PlatTag tone={i.platform} />
                  <span className="font-mono">{i.duration}</span>
                  <span className="text-ink-faint">·</span>
                  <span>字幕</span>
                </div>
                <div className="truncate text-[13.5px] font-medium text-ink transition-colors group-hover:text-[#9c3727]">{i.title}</div>
                <div className="mt-0.5 text-[12.5px] leading-[1.75] text-ink-soft">
                  <HitText text={snippetFor(i, term)} term={term} />
                </div>
              </div>
              <ChevronRight size={13} className="mt-1 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-[#9c3727]" />
            </button>
          )) : (
            <div className="py-14 text-center text-[13px] text-ink-mute">没有匹配的内容</div>
          )}
        </div>
      </IndexCard>

      <div className="relative mt-5 inline-flex max-w-full rotate-[-.4deg] flex-wrap items-center gap-2 bg-[#efe2c8] px-3 py-2 shadow-paper">
        <Tape className="-top-1.5 left-6 rotate-[2deg]" />
        <span className="text-[10.5px] tracking-[.12em] text-[#6e5327]">换一组关键词</span>
        {['显存', '碰撞', '渲染', '塔防'].map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setQ(t)}
            className="border border-dashed border-[#b59a6b] bg-[#f7efdc] px-2 py-0.5 text-[11.5px] text-ink-soft shadow-[0_1px_0_rgba(90,60,25,.15)] transition-all hover:-translate-y-0.5 hover:border-[#b23a2b]/50 hover:bg-paper hover:text-ink"
          >
            {t}
          </button>
        ))}
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <PageHead t="问答" sub="答案只依据你的收藏，每条都带出处" pin="green" />
      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => m.role === 'user' ? (
          <div key={n} className="flex justify-end">
            <div className="relative max-w-[86%] rotate-[-.4deg] bg-[#e8d0a6] px-4 py-2.5 shadow-paper">
              <Tape className="-top-1.5 left-1/2 -translate-x-1/2 rotate-[1.5deg]" tone="cool" />
              <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#7a5a2c]">
                <span className="h-1 w-1 rounded-full bg-[#b23a2b]" />我的提问
              </div>
              <p className="text-[13px] leading-[1.8] text-[#3f2d16]">{m.text}</p>
            </div>
          </div>
        ) : (
          <div key={n} className="flex items-start gap-3">
            <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2f6389] text-[10px] font-semibold text-[#eef4f8] shadow-[0_2px_0_#1e4663]">AI</div>
            <Paper className="min-w-0 flex-1 rotate-[.2deg] px-5 py-4 shadow-paper">
              <Pin color="blue" size="sm" />
              <div className="mb-2 text-[10px] uppercase tracking-[0.16em] text-ink-faint">回答 · 只依据收藏</div>
              {m.paras.map((p, k) => (
                <p key={k} className="mb-2.5 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
              ))}
              {m.cites.length ? (
                <div className="mt-3 space-y-1.5">
                  {m.cites.map(c => (
                    <div key={c.n} className="group flex items-center gap-2.5 border border-dashed border-[#cdb88f] bg-[#f6eedb] px-2.5 py-1.5 text-[11.5px] transition-colors hover:border-[#b23a2b]/50 hover:bg-[#fbf4e3]">
                      <span className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full bg-[#f2e2c2] font-mono text-[10px] font-bold text-[#9c3727] shadow-[inset_0_0_0_1px_rgba(156,55,39,.25)]">{c.n}</span>
                      <span className="truncate text-ink-soft">{c.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-faint">{c.t}</span>
                      <ChevronRight size={11} className="-mr-0.5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 inline-flex items-center gap-1.5 border border-dashed border-[#c3ab80] px-2.5 py-1 text-[11px] text-ink-mute">
                  <span className="h-1 w-1 rounded-full bg-[#a08a68]" />无出处 · 资料里没有
                </div>
              )}
            </Paper>
          </div>
        ))}

        <div className="flex items-center gap-2.5 pt-1">
          <div className="relative flex-1">
            <Tape className="-top-2 left-6 rotate-[-2.5deg]" />
            <Paper className="flex items-center gap-2 px-3 py-2.5 shadow-paper focus-within:shadow-lift">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b23a2b]" />
              <input placeholder="继续追问…" className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-faint" />
            </Paper>
          </div>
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
      <PageHead
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-5">
        {GROUPS.map((g, n) => {
          const pin = ['red', 'blue', 'green'][n % 3]
          const tilt = ['rotate-[-.3deg]', 'rotate-[.25deg]', 'rotate-[-.2deg]'][n % 3]
          return (
            <IndexCard key={g.name} pin={pin} className={cn('shadow-index', tilt)}>
              <div className="px-5 pb-4 pt-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f3e6cd] font-mono text-[11px] font-bold text-[#9c3727] shadow-[inset_0_0_0_1px_rgba(156,55,39,.28)]">
                    {n + 1}
                  </span>
                  <h3 className="font-serif text-[16px] font-semibold text-ink">{g.name}</h3>
                  <span className="ml-auto border border-[#d6c3a0] bg-[#f7efdc] px-1.5 py-[1px] text-[10.5px] text-ink-mute">{g.ids.length} 条</span>
                </div>
                <p className="mt-2 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <div className="relative mt-3 w-fit max-w-full rotate-[-.3deg] bg-[#e7cfa5] px-3 py-2 shadow-[0_1px_0_rgba(100,70,30,.25)]">
                  <Tape className="-top-1.5 right-6 rotate-[2deg]" />
                  <p className="text-[12.5px] leading-[1.75] text-[#4a3418]"><span className="font-semibold">建议 </span>{g.why}</p>
                </div>
                <div className="mt-3 border-t border-dashed border-[#c9b48d]/60 pt-1">
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => go('item', id)}
                        className="group flex w-full items-center gap-2.5 border-b border-dashed border-[#c9b48d]/50 py-2 text-left last:border-0"
                      >
                        <span className="w-3.5 shrink-0 font-mono text-[10.5px] text-ink-faint">{k + 1}</span>
                        <PhotoScene id={i.id} className="h-[30px] w-[42px] shrink-0" />
                        <PlatTag tone={i.platform} />
                        <span className="truncate text-[12.5px] text-ink transition-colors group-hover:text-[#9c3727]">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-faint">{i.duration}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </IndexCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { label: '完成', bar: 'bg-[#4f8657]', chip: 'border-[#9dbfa2] bg-[#e9f1e7] text-[#315c39]', Icon: Check },
  run: { label: '进行中', bar: 'bg-[#a9853f]', chip: 'border-[#d3bd8d] bg-[#f4ead2] text-[#7a5c22]', Icon: Clock },
  fail: { label: '失败', bar: 'bg-[#b23a2b]', chip: 'border-[#d9a79d] bg-[#f6e3de] text-[#8e2f21]', Icon: AlertTriangle },
}

function TasksPage() {
  return (
    <>
      <PageHead
        t="任务"
        sub="队列 1 个运行中，1 个失败 · 后台转写与抽帧"
        pin="green"
        acts={<Btn>重试失败</Btn>}
      />
      <div className="flex flex-col gap-5 lg:flex-row">
        <IndexCard pin="red" className="min-w-0 flex-1 shadow-index">
          <div className="px-5 pb-3 pt-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.16em] text-ink-faint">待办卡 · QUEUE</span>
                <span className="h-px w-8 bg-[#c9b48d]/70" />
              </div>
              <span className="font-mono text-[10px] text-ink-faint">2026.11.26</span>
            </div>
            <div className="mt-1.5 font-serif text-[15px] text-ink">今天的 4 个后台任务</div>
            <div className="mt-2 border-t border-dashed border-[#c9b48d]/60">
              {TASKS.map((t, n) => {
                const s = ST[t.s]
                const Icon = s.Icon
                return (
                  <div key={n} className="flex items-center gap-3 border-b border-dashed border-[#c9b48d]/50 py-3 last:border-0">
                    <span className={cn('flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[2px] border shadow-[inset_0_1px_0_rgba(255,255,255,.5)]', s.chip)}>
                      <Icon size={12} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] leading-[1.7] text-ink">{t.n}</div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[#e0d0b0] shadow-[inset_0_1px_1px_rgba(90,60,25,.18)]">
                          <div className={cn('h-full rounded-full', s.bar)} style={{ width: t.p + '%' }} />
                        </div>
                        <span className="w-[64px] shrink-0 text-right font-mono text-[10px] text-ink-faint">{t.m}</span>
                      </div>
                    </div>
                    {t.s !== 'ok' && (
                      <span className={cn('hidden shrink-0 border px-1.5 py-[1px] text-[10px] sm:inline', s.chip)}>{s.label}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </IndexCard>

        <div className="flex w-full flex-col gap-4 lg:w-[300px] lg:shrink-0">
          <Paper className="rotate-[.5deg] px-4 py-3.5 shadow-paper">
            <Pin color="blue" size="sm" />
            <div className="text-[10px] uppercase tracking-[0.16em] text-ink-faint">同步速览</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[['完成', '2', 'text-[#3e7a4e]'], ['运行', '1', 'text-[#8a6a2f]'], ['失败', '1', 'text-[#b23a2b]']].map(([k, v, c]) => (
                <div key={k} className="border border-[#e0d0b2] bg-[#f7efdc] px-2 py-2 text-center">
                  <div className={cn('text-[22px] font-semibold leading-none tabular-nums', c)}>{v}</div>
                  <div className="mt-1 text-[10px] text-ink-mute">{k}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] leading-[1.75] text-ink-mute">失败任务会自动回到队列，下次同步时先重试。</p>
          </Paper>

          <KraftCard pin="brass" className="rotate-[-.5deg] px-4 py-3.5 shadow-paper">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#6e5327]">小提示</div>
            <p className="mt-1.5 text-[12.5px] leading-[1.8] text-[#4a3418]">转写失败的条目可以先用「抽帧 OCR」补一条字幕，再重新生成卡片。</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-[#6e5327]">
              <span className="h-1 w-1 rounded-full bg-[#8a6a2f]" />队列按加入时间排序
            </div>
          </KraftCard>
        </div>
      </div>

      <div className="mt-6">
        <Sec t="最近记录" aside="近 24 小时" />
        <IndexCard pin="brass" className="shadow-index">
          <div className="px-5 py-1">
            {[
              { t: '14:02', n: 'B站收藏夹「AI 相关」同步完成', s: 'ok' },
              { t: '14:01', n: '抽帧 OCR · AI 做塔防游戏', s: 'run' },
              { t: '13:58', n: '转写失败 · 无音轨内容', s: 'fail' },
            ].map((l, n, arr) => (
              <div key={n} className={cn('flex items-center gap-2.5 py-2 text-[12.5px] leading-[1.7]', n < arr.length - 1 && 'border-b border-dashed border-[#c9b48d]/50')}>
                <span className="w-9 shrink-0 font-mono text-[10.5px] text-ink-faint">{l.t}</span>
                <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', l.s === 'ok' ? 'bg-[#4f8657]' : l.s === 'run' ? 'bg-[#a9853f]' : 'bg-[#b23a2b]')} />
                <span className="min-w-0 flex-1 truncate text-ink-soft">{l.n}</span>
                <span className="shrink-0 text-[10px] text-ink-faint">{l.s === 'ok' ? '完成' : l.s === 'run' ? '进行中' : '失败'}</span>
              </div>
            ))}
          </div>
        </IndexCard>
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
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="cork flex min-h-screen">
      <aside className="wood sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5 shadow-[inset_-1px_0_0_rgba(0,0,0,.3)]">
        <div className="relative mb-6 rotate-[-.8deg] bg-[#f6edd9] px-3 py-2.5 shadow-paper">
          <Pin color="red" size="sm" />
          <div className="flex items-center gap-2">
            <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#a63b2c] shadow-[inset_0_1px_1px_rgba(255,255,255,.35),0_1px_2px_rgba(40,20,6,.4)]">
              <span className="h-[3px] w-[3px] rounded-full bg-[#f6e4c4]" />
            </span>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold leading-tight text-ink">收藏夹知识库</div>
              <div className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-ink-faint">CORKBOARD · 04</div>
            </div>
          </div>
        </div>

        <nav className="space-y-2">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key || (page === 'item' && key === 'items')
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-[7px] text-left text-[13px] transition-all duration-200 active:translate-y-px',
                  active
                    ? 'rotate-[-.5deg] bg-[#faf4e6] font-medium text-ink shadow-paper hover:-translate-y-0.5 hover:rotate-0 hover:shadow-lift'
                    : 'bg-[#e2cba3] text-[#4a3620] shadow-[0_1px_0_rgba(45,28,10,.35)] hover:-translate-y-0.5 hover:bg-[#eddcbc] hover:shadow-paper'
                )}
              >
                <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', active ? 'bg-[#b23a2b]' : 'bg-[#9b7a45]')} />
                <Icon size={14} className={active ? 'text-[#9c3727]' : 'text-[#6f552f]'} />
                <span>{label}</span>
                {active && <span className="ml-auto h-px w-3 bg-[#b23a2b]/60" />}
              </button>
            )
          })}
        </nav>

        <div className="relative mt-auto rotate-[.7deg] bg-[#e7d2a9] px-2.5 py-2 text-[10.5px] leading-[1.7] text-[#4d3820] shadow-paper">
          <Tape className="-top-1.5 right-2.5 rotate-[3deg]" />
          <div>4 条 · 2 收藏夹</div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3e7a4e]" />网关在线 · 已同步
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-24 pt-8">
        <div key={page} className="animate-pagein">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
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
