import React, { useState } from 'react'
import {
  Search, ArrowUpRight, Send, RefreshCw, Download, Check, Clock, AlertTriangle,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Chart, Btn, Plat, Tag, Sec, Head, Rule, Field, CompassRose, Coord,
} from './chart.jsx'

/* ============================================================
   V4 · 古航海图 —— 检索 / 问答 / 归纳 / 任务
   ============================================================ */

const ROMAN = ['I', 'II', 'III', 'IV']

/* ---------------- 检索 ---------------- */
const highlight = (text, q) => {
  if (!q) return text
  const lower = text.toLowerCase()
  const needle = q.toLowerCase()
  const out = []
  let from = 0
  let n = 0
  while (from <= text.length) {
    const at = lower.indexOf(needle, from)
    if (at < 0) {
      out.push(text.slice(from))
      break
    }
    if (at > from) out.push(text.slice(from, at))
    out.push(<mark key={`m${n}`}>{text.slice(at, at + q.length)}</mark>)
    from = at + q.length
    n += 1
    if (n > 30) break
  }
  return out
}

const excerptFor = (item, q) => {
  if (!q) return item.summary
  const needle = q.toLowerCase()
  const pools = [item.summary, ...item.points, ...item.tags, item.title]
  const hit = pools.find((v) => v.toLowerCase().includes(needle))
  return hit || item.summary
}

const HOT = ['显存', '碰撞', 'Three.js', '塔防']

export const SearchPage = ({ onOpen }) => {
  const [q, setQ] = useState('显存')
  const query = q.trim()
  const results = query
    ? ITEMS.filter((item) =>
        [item.title, item.summary, ...item.tags, ...item.points]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : ITEMS

  return (
    <div>
      <Head
        kicker="FOLIO 03 / 检索"
        t="检索"
        sub="按图索骥：在标题、摘要、要点与图注中查找字面命中。命中处用朱笔标出，可直接跳进对应图幅。"
        acts={<Coord>2 PLATFORMS · 4 PLATES</Coord>}
      />

      <Chart sea flat className="mb-4 p-3" frame="b">
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => e.preventDefault()}
          role="search"
        >
          <Field
            icon={<Search size={13} strokeWidth={1.7} />}
            placeholder="输入关键词，例如：显存 / 碰撞 / 雾效"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="检索收藏"
          />
          <Btn primary type="submit" className="shrink-0 py-[9px]">
            查阅
            <ArrowUpRight size={13} />
          </Btn>
        </form>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5">
          <span className="text-[10px] text-ink-faint">试查</span>
          {HOT.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setQ(h)}
              className="coord text-[10px] text-ink-mute underline decoration-line decoration-dotted underline-offset-4 transition-colors hover:text-rust-deep"
            >
              {h}
            </button>
          ))}
        </div>
      </Chart>

      <div className="mb-2.5 flex items-center gap-3">
        <span className="serif shrink-0 text-[13px] font-semibold text-ink">检索结果</span>
        <Rule className="flex-1" />
        <span className="coord shrink-0 text-[9px] text-ink-faint">{query ? `${results.length} HITS` : `${ITEMS.length} PLATES`}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_258px]">
        <div className="min-w-0 space-y-3">
          {results.map((item, index) => (
            <Chart
              key={item.id}
              frame={index % 2 ? 'c' : 'b'}
              className="group transition-transform duration-200 hover:-translate-y-[1px]"
            >
              <button
                type="button"
                onClick={() => onOpen(item.id)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="coord shrink-0 text-[9px] text-ink-faint">HIT {String(index + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true" className="h-px w-5 bg-line/80" />
                    <span className="smallcaps truncate text-[9px] text-ink-faint">
                      {item.platform === 'bili' ? 'Bilibili' : 'Douyin'}
                    </span>
                  </span>
                  <Plat p={item.platform} />
                </div>

                <h2 className="serif mt-2 text-[15.5px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-rust-deep">
                  {highlight(item.title, query)}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-[1.85] text-ink-mute">
                  {highlight(excerptFor(item, query), query)}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-2.5">
                  <span className="flex flex-wrap gap-x-2.5 gap-y-1">
                    {item.tags.slice(0, 3).map((t) => <Tag key={t}>{t}</Tag>)}
                  </span>
                  <span className="coord flex items-center gap-1.5 text-[9.5px] text-ink-faint">
                    原片 {item.duration}
                    <ArrowUpRight size={11} className="text-rust/60" />
                  </span>
                </div>
              </button>
            </Chart>
          ))}

          {results.length === 0 && (
            <Chart className="p-7" frame="c">
              <div className="mx-auto max-w-[360px] text-center">
                <CompassRose size={74} className="mx-auto opacity-45" />
                <p className="serif mt-3 text-[15px] font-medium text-ink">未寻见此水域</p>
                <p className="mt-1.5 text-[12px] leading-[1.8] text-ink-mute">
                  「{query}」没有字面命中。换一个更短的词，或回到全部图幅。
                </p>
                <Btn small className="mt-3.5" onClick={() => setQ('')}>展开全部图幅</Btn>
              </div>
            </Chart>
          )}
        </div>

        <aside className="min-w-0 space-y-3">
          <Chart className="p-4" frame="c">
            <Sec t="检索凡例" aside="LEGEND" />
            <ol className="space-y-2.5">
              {[
                ['字面匹配', '只比对原文文字，不做语义联想。'],
                ['覆盖范围', '标题、摘要、要点与图注。'],
                ['朱笔标记', '命中片段以朱色底纹标出。'],
              ].map(([k, v], i) => (
                <li key={k} className="flex gap-2.5">
                  <span className="coord mt-[1px] shrink-0 text-[9px] text-rust-deep">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-medium leading-[1.6] text-ink-soft">{k}</p>
                    <p className="mt-0.5 text-[11px] leading-[1.75] text-ink-mute">{v}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Chart>

          <Chart className="p-4" frame="b">
            <Sec t="常用图注" aside="MARKS" />
            <div className="flex flex-wrap gap-x-2.5 gap-y-1.5">
              {[...new Set(ITEMS.flatMap((i) => i.tags))].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setQ(t)}
                  className="tag-chart transition-colors hover:text-rust-deep"
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line/50 pt-2.5">
              <span className="smallcaps text-[8.5px] text-ink-faint">Search the water</span>
              <span className="coord text-[9px] text-ink-faint">N 23°07′</span>
            </div>
          </Chart>
        </aside>
      </div>
    </div>
  )
}

/* ---------------- 问答 ---------------- */
const Citations = ({ cites, onOpen }) => {
  if (!cites?.length) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/60 pt-2.5">
        <span className="inline-flex items-center gap-1 border border-ink/30 bg-paper-light/40 px-1.5 py-[1px] text-[10px] text-ink-mute">
          <span aria-hidden="true">×</span> 无据可引
        </span>
        <span className="text-[10.5px] text-ink-faint">此问题超出已收藏图幅的范围。</span>
      </div>
    )
  }

  return (
    <div className="mt-3 border-t border-line/60 pt-2.5">
      <div className="mb-2 flex items-center gap-2">
        <span className="smallcaps text-[8.5px] text-ink-faint">Sources</span>
        <Rule className="flex-1 opacity-60" />
      </div>
      <div className="flex flex-col gap-1.5">
        {cites.map((c) => {
          const target = ITEMS.find((i) => i.title === c.title)
          return (
            <button
              key={c.n}
              type="button"
              disabled={!target}
              onClick={() => target && onOpen(target.id)}
              className={cn(
                'group flex w-full items-center gap-2 text-left',
                target ? 'hover:text-rust-deep' : 'cursor-default',
              )}
            >
              <span className="coord shrink-0 border border-rust/40 bg-rust/5 px-1 py-[1px] text-[9px] text-rust-deep">
                [{c.n}]
              </span>
              <span className="min-w-0 flex-1 truncate text-[10.5px] leading-[1.7] text-ink-mute group-hover:text-rust-deep">
                {c.title}
              </span>
              <span className="coord shrink-0 text-[9px] text-ink-faint">{c.t}</span>
              {target && <ArrowUpRight size={10} className="shrink-0 text-rust/60" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const citeText = (text) => {
  const bits = text.split(/(\[\d+\])/g)
  return bits.map((bit, i) =>
    /^\[\d+\]$/.test(bit)
      ? <span key={i} className="coord ml-[1px] align-[1px] text-[9px] text-rust-deep">{bit}</span>
      : <React.Fragment key={i}>{bit}</React.Fragment>,
  )
}

export const AskPage = ({ onOpen }) => (
  <div>
    <Head
      kicker="FOLIO 04 / 问答"
      t="问答"
      sub="把问题投进海图，只依据已收藏的水域作答。有依据时标出出处，无依据时直接说明。"
      acts={<Coord>2 ROUNDS · 2 ANSWERED</Coord>}
    />

    <div className="max-w-[806px] space-y-5">
      {ASK.map((m, i) =>
        m.role === 'user' ? (
          <div key={i} className="flex gap-3">
            <span className="serif mt-[1px] flex h-7 w-7 shrink-0 items-center justify-center border border-rust/45 bg-rust/10 text-[12px] text-rust-deep">
              问
            </span>
            <div className="min-w-0 flex-1 border-b border-line/60 pb-4">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="smallcaps text-[8.5px] text-ink-faint">Query · {String(i + 1).padStart(2, '0')}</span>
                <Rule className="max-w-[88px] flex-1 opacity-70" />
              </div>
              <p className="serif text-[15px] font-medium leading-[1.8] text-ink">{m.text}</p>
            </div>
          </div>
        ) : (
          <div key={i} className="flex gap-3">
            <span className="serif mt-[1px] flex h-7 w-7 shrink-0 items-center justify-center border border-verd/45 bg-verd/10 text-[12px] text-verd-deep">
              答
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="smallcaps text-[8.5px] text-ink-faint">Answer · 据藏</span>
                <Rule className="flex-1 opacity-60" />
                <span className="coord text-[8.5px] text-ink-faint">{m.cites?.length ? `${m.cites.length} SOURCES` : 'UNCHARTED'}</span>
              </div>

              <Chart flat className="p-4" frame="c">
                <div className="space-y-2.5">
                  {m.paras.map((p, j) => (
                    <p key={j} className="text-[13px] leading-[1.95] text-ink-soft">{citeText(p)}</p>
                  ))}
                </div>
                <Citations cites={m.cites} onOpen={onOpen} />
              </Chart>
            </div>
          </div>
        ),
      )}

      <Chart sea flat className="mt-1 p-3" frame="b">
        <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => e.preventDefault()}>
          <Field
            placeholder="继续追问，例如「塔防的波次数值怎么配？」"
            aria-label="继续提问"
          />
          <Btn primary type="submit" className="shrink-0 py-[9px]">
            <Send size={12} />
            发送
          </Btn>
        </form>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-0.5">
          <span className="text-[10px] text-ink-faint">仅依据收藏内容作答 · 无据时会明说</span>
          <span className="coord text-[9px] text-ink-faint">CHART ROOM 04</span>
        </div>
      </Chart>
    </div>
  </div>
)

/* ---------------- 归纳 ---------------- */
const HUES = [
  { line: '#a4553f', soft: 'rgba(164,85,63,.07)', label: 'RUST' },
  { line: '#5f7f78', soft: 'rgba(95,127,120,.08)', label: 'VERDIGRIS' },
  { line: '#a98a4f', soft: 'rgba(169,138,79,.09)', label: 'GOLD' },
]

export const OverviewPage = ({ onOpen }) => (
  <div>
    <Head
      kicker="FOLIO 05 / 归纳"
      t="归纳"
      sub="把四条收藏并置，按重复主题归成三幅图。每组给出共性、来源与一条翻图建议。"
      acts={
        <>
          <Btn small onClick={() => {}}>
            <RefreshCw size={12} /> 重新生成
          </Btn>
          <Btn small onClick={() => {}}>
            <Download size={12} /> 导出 Markdown
          </Btn>
        </>
      }
    />

    <Chart className="mb-3.5 p-3.5" frame="b">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="smallcaps text-[8.5px] text-ink-faint">Collation</span>
          <span className="h-px w-6 bg-line/80" />
          <span className="serif text-[12.5px] font-medium text-ink-soft">三幅归纳图</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {GROUPS.map((g, i) => (
            <span key={g.name} className="inline-flex items-center gap-1.5 text-[10px] text-ink-mute">
              <span aria-hidden="true" className="h-[6px] w-[6px] rotate-45" style={{ background: HUES[i].line }} />
              {g.ids.length} 条
            </span>
          ))}
        </div>
        <span className="coord text-[9px] text-ink-faint">LAST COLLATED 2026-11-15</span>
      </div>
    </Chart>

    <div className="space-y-3">
      {GROUPS.map((g, i) => {
        const hue = HUES[i]
        return (
          <Chart key={g.name} className="overflow-hidden" frame={i % 2 ? 'c' : 'b'}>
            <div className="grid grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[114px_minmax(0,1fr)]">
              <div
                className="relative flex flex-col justify-between border-r border-line/60 px-3 py-4 sm:px-4"
                style={{ background: `linear-gradient(160deg, ${hue.soft}, transparent 72%)` }}
              >
                <div>
                  <span className="smallcaps text-[8.5px] text-ink-faint">Folio</span>
                  <div className="serif mt-1 text-[28px] leading-none" style={{ color: hue.line, opacity: 0.8 }}>
                    {ROMAN[i]}
                  </div>
                  <div className="mt-3 h-[3px] w-8" style={{ background: hue.line, opacity: 0.75 }} />
                </div>
                <div className="mt-6">
                  <span className="coord text-[8.5px] text-ink-faint">{String(g.ids.length).padStart(2, '0')} SOURCES</span>
                  <div className="mt-1.5 flex items-center gap-1">
                    {Array.from({ length: 4 }, (_, n) => (
                      <span
                        key={n}
                        className="h-[3px] w-[9px]"
                        style={{ background: n < g.ids.length ? hue.line : 'rgba(74,56,38,.14)' }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="min-w-0 px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                  <h2 className="serif text-[16px] font-semibold leading-[1.55] text-ink">{g.name}</h2>
                  <span className="smallcaps mt-[2px] text-[8.5px]" style={{ color: hue.line }}>
                    {hue.label}
                  </span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-mute">{g.one_line}</p>

                <div className="mt-3 border-l-2 pl-3" style={{ borderColor: hue.line }}>
                  <span className="smallcaps text-[8.5px] text-ink-faint">Marginalia · 建议</span>
                  <p className="serif mt-0.5 text-[12.5px] leading-[1.8] text-ink-soft">{g.why}</p>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                  {g.ids.map((id) => {
                    const item = ITEMS.find((x) => x.id === id)
                    if (!item) return null
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpen(id)}
                        className="group inline-flex min-w-0 max-w-full items-center gap-1.5 text-[11.5px] text-ink-mute transition-colors hover:text-rust-deep"
                      >
                        <span aria-hidden="true" className="h-[5px] w-[5px] shrink-0 rotate-45 border border-current" />
                        <span className="truncate">{item.title}</span>
                        <ArrowUpRight size={10} className="shrink-0 text-rust/60 transition-transform group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Chart>
        )
      })}
    </div>

    <div className="mt-4 flex items-center gap-3">
      <span className="coord text-[9px] text-ink-faint">3 GROUPS / 4 PLATES</span>
      <Rule className="flex-1 opacity-70" />
      <span className="smallcaps text-[8.5px] text-ink-faint">Collated from the collected waters</span>
    </div>
  </div>
)

/* ---------------- 任务 ---------------- */
const STATUS = {
  ok: {
    label: '完成', Icon: Check, dot: 'bg-verd',
    cls: 'border-verd/50 bg-verd/10 text-verd-deep',
    bar: 'verd',
  },
  run: {
    label: '进行中', Icon: Clock, dot: 'bg-gold',
    cls: 'border-gold/55 bg-gold/10 text-ink-soft',
    bar: 'gold',
  },
  fail: {
    label: '失败', Icon: AlertTriangle, dot: 'bg-rust',
    cls: 'border-rust/55 bg-rust/10 text-rust-deep',
    bar: 'faint',
  },
}

export const TasksPage = () => {
  const counts = TASKS.reduce((acc, t) => {
    acc[t.s] = (acc[t.s] || 0) + 1
    return acc
  }, {})
  const stats = [
    { label: '全部', n: TASKS.length, dot: 'bg-ink/45' },
    { label: '完成', n: counts.ok || 0, dot: 'bg-verd' },
    { label: '进行中', n: counts.run || 0, dot: 'bg-gold' },
    { label: '失败', n: counts.fail || 0, dot: 'bg-rust' },
  ]

  return (
    <div>
      <Head
        kicker="FOLIO 06 / 任务"
        t="任务"
        sub="同步、转写与抽帧的作业队列。失败的航次不会自动重来，需要在此手动重试。"
        acts={
          <Btn small primary onClick={() => {}}>
            <RefreshCw size={12} /> 重试失败
          </Btn>
        }
      />

      <Chart flat className="mb-3.5 px-4 py-3" frame="b">
        <div className="grid grid-cols-2 divide-x divide-line/60 sm:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className={cn('min-w-0 px-4 first:pl-0', i === 1 && 'sm:pl-4')}>
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true" className={cn('h-[5px] w-[5px] rotate-45', s.dot)} />
                <span className="smallcaps text-[8.5px] text-ink-faint">{s.label}</span>
              </div>
              <div className="serif mt-1 text-[23px] leading-none text-ink">
                {String(s.n).padStart(2, '0')}
              </div>
            </div>
          ))}
        </div>
      </Chart>

      <Chart className="overflow-hidden" frame="c">
        <div className="hidden grid-cols-[minmax(0,1fr)_170px_96px] gap-4 border-b border-line/60 bg-paper-deep/25 px-4 py-2 sm:grid">
          <span className="smallcaps text-[8.5px] text-ink-faint">Task</span>
          <span className="smallcaps text-[8.5px] text-ink-faint">Progress</span>
          <span className="smallcaps text-right text-[8.5px] text-ink-faint">Status</span>
        </div>

        {TASKS.map((t, i) => {
          const s = STATUS[t.s] ?? STATUS.run
          const Icon = s.Icon
          return (
            <div
              key={i}
              className={cn(
                'grid grid-cols-[minmax(0,1fr)_96px] items-center gap-3 border-b border-line/40 px-4 py-3.5 last:border-0 sm:grid-cols-[minmax(0,1fr)_170px_96px] sm:gap-4',
                t.s === 'fail' ? 'bg-rust/5 hover:bg-rust/10' : 'hover:bg-paper-light/40',
                'transition-colors',
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden="true" className={cn('h-[6px] w-[6px] shrink-0 rotate-45', s.dot)} />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] leading-[1.7] text-ink-soft">{t.n}</p>
                  <p className={cn('coord mt-0.5 truncate text-[9px]', t.s === 'fail' ? 'text-rust-deep' : 'text-ink-faint')}>
                    TASK {String(i + 1).padStart(2, '0')} · {t.m}
                  </p>
                </div>
              </div>

              <div className="hidden sm:block">
                <div className="mb-1 flex items-center justify-between">
                  <span className="coord text-[9px] text-ink-faint">{t.p}%</span>
                  <span className="smallcaps text-[7.5px] text-ink-faint">Tide</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="bar-track relative h-[7px] w-full overflow-hidden">
                    <span
                      className={cn('bar-fill block h-full', s.bar === 'verd' && 'is-verd', s.bar === 'gold' && 'is-gold', s.bar === 'faint' && 'is-faint')}
                      style={{ width: `${t.p}%` }}
                    />
                    <span aria-hidden="true" className="bar-ticks absolute inset-0 opacity-40" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <span className={cn('inline-flex items-center gap-1 border px-1.5 py-[1px] text-[10px] leading-[1.6]', s.cls)}>
                  <Icon size={10} strokeWidth={1.8} />
                  {s.label}
                </span>
              </div>
            </div>
          )
        })}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-4 py-2.5">
          <span className="coord text-[9px] text-ink-faint">
            {TASKS.length} TASKS · {counts.ok || 0} DONE · {counts.run || 0} RUNNING · {counts.fail || 0} FAILED
          </span>
          <span className="smallcaps text-[8px] text-ink-faint">Last sync 09:42</span>
        </div>
      </Chart>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1.4fr_1fr]">
        <Chart className="p-4" frame="b">
          <Sec t="作业凡例" aside="LEGEND" />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {Object.entries(STATUS).map(([k, s]) => (
              <div key={k} className="flex items-start gap-2">
                <span className={cn('mt-[3px] inline-flex items-center gap-1 border px-1 py-[1px] text-[9.5px]', s.cls)}>
                  <s.Icon size={9} />
                  {s.label}
                </span>
                <p className="text-[10.5px] leading-[1.7] text-ink-mute">
                  {k === 'ok' ? '已入图册' : k === 'run' ? '正在抽帧 / 转写' : '需手动重试'}
                </p>
              </div>
            ))}
          </div>
        </Chart>

        <Chart className="p-4" frame="c">
          <div className="flex items-start justify-between gap-3">
            <p className="serif text-[12px] leading-[1.8] text-ink-soft">
              转写失败多因原片无音轨；抽帧任务可安全重试，不会重复入库。
            </p>
            <CompassRose size={38} className="shrink-0 opacity-55" />
          </div>
        </Chart>
      </div>
    </div>
  )
}
