import React, { useState } from 'react'
import { Search, ArrowRight, ChevronRight, MessageSquare } from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { Card, Btn, PageHead, Plat, Empty, pad } from '../components/draft.jsx'

const SUGGEST = ['碰撞检测怎么写更省事？', '塔防波次数值怎么配？', '显存不够先降什么？']
const TRY = ['显存', '塔防', 'Three.js', '雾', 'NPC']

function Hit({ text, q }) {
  if (!q) return <>{text}</>
  const i = text.indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-line/15 px-[1px] text-ink underline decoration-line/70 decoration-dotted underline-offset-[3px]">
        {q}
      </mark>
      {text.slice(i + q.length)}
    </>
  )
}

export default function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const [sel, setSel] = useState(0)
  const key = q.trim()
  const hits = key
    ? ITEMS.filter(
        (i) => i.title.includes(key) || i.summary.includes(key) || i.points.some((p) => p.includes(key)),
      )
    : ITEMS

  const snippetOf = (i) => {
    const pool = [i.summary, ...i.points]
    return pool.find((s) => s.includes(key)) || i.summary
  }
  const countOf = (i) =>
    key ? (i.title + '|' + i.summary + '|' + i.points.join('|')).split(key).length - 1 : 0
  const maxC = Math.max(1, ...ITEMS.map(countOf))
  const snippets = hits
    .flatMap((i) =>
      [i.summary, ...i.points, ...i.pitfalls]
        .filter((s) => key && s.includes(key))
        .map((text) => ({ id: i.id, text })),
    )
    .slice(0, 5)

  return (
    <div className="animate-rise">
      <PageHead
        kicker="SHEET 03 / SEARCH"
        title="检索"
        sub="中文子串匹配，结果为原文片段，命中词直接标在句子里。"
      />

      <Card tab="DWG-30" sub="关键词 / QUERY" className="mb-4" bodyClass="px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={15}
              strokeWidth={1.6}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-line/70"
            />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setSel(0)
              }}
              placeholder="输入关键词，如：显存 / 塔防 / Three.js"
              className="dinput py-2 pl-9 pr-3"
            />
          </div>
          <Btn kind="mark">
            搜索
            <ArrowRight size={13} />
          </Btn>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] tracking-[0.14em] text-ink-mute">试试</span>
          {TRY.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setQ(w)
                setSel(0)
              }}
              className="border border-line/40 bg-white/45 px-1.5 py-[1px] font-mono text-[10.5px] text-line-hi transition-colors hover:border-line-hi hover:bg-white active:bg-line/10"
            >
              {w}
            </button>
          ))}
        </div>
      </Card>

      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="border border-line-hi/55 px-1.5 py-[1px] font-mono text-[10px] tracking-[0.12em] text-line-hi">
          {pad(hits.length)} HITS
        </span>
        <span className="text-[11px] text-ink-mute">范围：标题 + 摘要 + 要点</span>
        <span aria-hidden className="h-px flex-1 bg-line/25" />
        <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">按相关度排序</span>
      </div>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 lg:col-span-8">
          <Card tab="DWG-31" sub="检索结果 / RESULTS" bodyClass="space-y-2.5 p-3">
            {hits.length ? (
              hits.map((i, n) => (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => setSel(n)}
                  className={cn(
                    'drow-btn relative block w-full border px-3 py-2.5',
                    sel === n ? 'border-line-hi bg-white/80' : 'border-line/30 bg-white/35',
                  )}
                >
                  <span aria-hidden className={cn('absolute inset-y-0 left-0 w-[6px]', sel === n ? 'hatch' : 'hatch-fine')} />
                  <div className="flex items-center gap-2 pl-1.5">
                    <Plat p={i.platform} />
                    <span className="font-mono text-[10px] text-ink-mute">{i.duration}</span>
                    <span aria-hidden className="h-px w-3 bg-line/40" />
                    <span className="font-mono text-[10px] text-ink-mute">字幕</span>
                    <span className="ml-auto font-mono text-[10px] tracking-[0.08em] text-ink-mute">
                      IT-{pad(i.id)}
                    </span>
                  </div>
                  <div className="mt-1.5 pl-1.5 text-[13.5px] font-semibold leading-[1.55] text-ink">
                    <Hit text={i.title} q={key} />
                  </div>
                  <div className="mt-1 pl-1.5 text-[12px] leading-[1.8] text-ink-soft">
                    …<Hit text={snippetOf(i)} q={key} />…
                  </div>
                </button>
              ))
            ) : (
              <Empty>无匹配 / NO MATCH</Empty>
            )}
          </Card>

          {snippets.length ? (
            <Card
              tab="DWG-32"
              sub={'命中片段 / SNIPPETS — ' + pad(snippets.length)}
              className="mt-4"
              bodyClass="p-0"
            >
              {snippets.map((s, n) => (
                <div
                  key={n}
                  className={cn(
                    'drow flex items-start gap-2.5 px-3.5 py-2.5',
                    n < snippets.length - 1 && 'border-b border-line/20',
                  )}
                >
                  <span className="mt-[2px] shrink-0 border border-line/45 bg-white/55 px-1 font-mono text-[10px] text-line-hi">
                    {pad(n + 1)}
                  </span>
                  <span className="min-w-0 flex-1 text-[12px] leading-[1.85] text-ink-soft">
                    <Hit text={s.text} q={key} />
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-ink-mute">IT-{pad(s.id)}</span>
                </div>
              ))}
            </Card>
          ) : null}
        </div>

        <aside className="col-span-12 space-y-4 lg:col-span-4">
          <Card tab="DWG-33" sub="命中分布 / HIT MAP" bodyClass="p-0">
            {ITEMS.map((i, n) => {
              const c = countOf(i)
              return (
                <div
                  key={i.id}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5',
                    n < ITEMS.length - 1 && 'border-b border-line/20',
                  )}
                >
                  <Plat p={i.platform} />
                  <span className="min-w-0 flex-1 truncate font-mono text-[10.5px] text-ink-soft">
                    IT-{pad(i.id)}
                  </span>
                  <span className="h-[10px] w-[54px] shrink-0 border border-line/45 bg-white/40">
                    <span className="hatch block h-full" style={{ width: (c / maxC) * 100 + '%' }} />
                  </span>
                  <span className={cn('w-[16px] shrink-0 text-right font-mono text-[10.5px]', c ? 'text-line-hi' : 'text-ink-mute/60')}>
                    {c}
                  </span>
                </div>
              )
            })}
          </Card>

          <Card tab="DWG-34" sub="换个问法 / SUGGEST" bodyClass="space-y-1.5 p-3">
            {SUGGEST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => go('ask')}
                className="drow-btn group flex w-full items-center gap-2 border border-line/35 bg-white/40 px-2.5 py-1.5"
              >
                <MessageSquare size={12} strokeWidth={1.6} className="shrink-0 text-line/70" />
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink">{s}</span>
                <ChevronRight
                  size={12}
                  className="shrink-0 text-line/60 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </Card>
        </aside>
      </div>
    </div>
  )
}
