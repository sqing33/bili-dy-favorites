import React, { useState } from 'react'
import { Search, MessageSquare, ChevronRight, Target, Lightbulb } from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, Plat, Hand, KeyNum, Squiggle, CornerObj, pad,
} from '../components/graphite.jsx'

const SUGGEST = ['塔防的波次数值怎么配', '显存不够先降什么', 'NPC 人设怎么写不跑偏', '雾效浓度怎么定']

/* 命中词：石墨加重的一道底纹 */
function Hit({ text, q }) {
  if (!q) return <>{text}</>
  const i = text.indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark>{q}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

function snippetOf(i) {
  return i.points[0] || i.summary
}

function countOf(i, q) {
  if (!q) return 0
  const hay = [i.title, i.summary, ...i.points, ...i.steps, ...i.tags].join('\u0001')
  let c = 0
  let k = hay.indexOf(q)
  while (k >= 0) {
    c += 1
    k = hay.indexOf(q, k + q.length)
  }
  return c
}

export default function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const [sel, setSel] = useState(0)
  const key = q.trim()
  const hits = key
    ? ITEMS.filter((i) => [i.title, i.summary, ...i.points, ...i.steps, ...i.tags].join('\u0001').includes(key))
    : ITEMS
  const maxC = Math.max(1, ...ITEMS.map((i) => countOf(i, key)))

  const snippets = key
    ? ITEMS.flatMap((i) =>
        [i.summary, ...i.points]
          .filter((t) => t.includes(key))
          .map((text) => ({ id: i.id, text })),
      ).slice(0, 5)
    : []

  return (
    <div className="animate-draw-in">
      <PageHead
        kicker="Sheet 04 / Search"
        title="检索"
        sub="在标题、摘要、要点与步骤里全文查找。命中处用石墨底纹标出，点结果看上下文。"
        acts={
          <Btn onClick={() => setQ('')}>
            <Search size={12} strokeWidth={1.9} />
            清空
          </Btn>
        }
      />

      {/* 搜索框 */}
      <Card
        seed={31}
        shade="soft"
        tab="检索框"
        icon={<Search size={14} strokeWidth={1.8} />}
        no="01"
        className="mb-4"
        bodyClass="p-3"
      >
        <div className="relative flex items-center gap-2.5">
          <Search
            size={16}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-graph-400"
          />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setSel(0)
            }}
            placeholder="输入关键词，例如：显存、碰撞、雾效"
            className="gph-input py-2.5 pl-9 pr-3 text-[12.5px]"
          />
          <span aria-hidden className="gph-line gph-line-faint" />
          <span aria-hidden className="gph-line2" />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9.5px] tracking-[0.12em] text-graph-400">试一下</span>
          {['显存', '碰撞', '雾效', 'AI编程'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQ(s)
                setSel(0)
              }}
              className="gph-chip hover:cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      <div className="mb-3 flex items-center gap-2.5">
        <Hand className="shrink-0 text-[15px] leading-none text-graph-400">02</Hand>
        <span className="shrink-0 text-[12px] text-graph-600">范围：标题 + 摘要 + 要点 + 步骤 + 标签</span>
        <Squiggle className="min-w-[30px] flex-1" />
        <span className="shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-graph-400">按相关度排序</span>
      </div>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 lg:col-span-8">
          <Card
            seed={32}
            tab="检索结果"
            icon={<Target size={14} strokeWidth={1.8} />}
            no="03"
            right={
              <span className="font-mono text-[10px] tracking-[0.08em] text-graph-500">
                <KeyNum className="text-[15px] leading-none">{pad(hits.length)}</KeyNum> 命中
              </span>
            }
            bodyClass="space-y-2.5 p-3"
          >
            {hits.length ? (
              hits.map((i, n) => (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => setSel(n)}
                  className={cn(
                    'gph-pick relative block w-full rounded-[4px] px-3 py-2.5 text-left',
                    sel === n && 'bg-graph-100/50',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn('gph-line', sel === n ? 'gph-line' : 'gph-line-faint')}
                  />
                  <span aria-hidden className="gph-line2" />
                  <span className="relative flex items-center gap-2">
                    <Plat p={i.platform} />
                    <Hand className="text-[13px] leading-none text-graph-600">{i.duration}</Hand>
                    <span aria-hidden className="h-px w-3 bg-graph-300" />
                    <span className="font-mono text-[9.5px] tracking-[0.08em] text-graph-500">字幕</span>
                    <span className="ml-auto flex items-center gap-1.5 font-mono text-[9.5px] text-graph-500">
                      {sel === n ? <span className="h-[6px] w-[6px] rounded-full bg-graph-600" /> : null}
                      IT-{pad(i.id)}
                    </span>
                  </span>
                  <span className="relative mt-1.5 block text-[13.5px] font-semibold leading-[1.55] text-graph-900">
                    <Hit text={i.title} q={key} />
                  </span>
                  <span className="relative mt-1 block text-[12px] leading-[1.8] text-graph-600">
                    …<Hit text={snippetOf(i)} q={key} />…
                  </span>
                </button>
              ))
            ) : (
              <div className="relative flex items-center justify-center rounded-[4px] px-4 py-12">
                <span aria-hidden className="absolute inset-0 rounded-[4px] hatch-a opacity-30" />
                <span aria-hidden className="gph-line gph-line-faint gph-line-dash" />
                <span className="relative bg-paper px-2.5 py-1 font-mono text-[10.5px] tracking-[0.14em] text-graph-500">
                  无匹配 / NO MATCH
                </span>
              </div>
            )}
          </Card>

          {snippets.length ? (
            <Card
              seed={33}
              shade="l"
              tab="命中片段"
              icon={<Target size={14} strokeWidth={1.8} />}
              no="04"
              sub={pad(snippets.length) + ' 段'}
              className="mt-4"
              bodyClass="p-0"
            >
              {snippets.map((s, n) => (
                <div
                  key={n}
                  className={cn(
                    'flex items-start gap-2.5 px-3.5 py-2.5',
                    n < snippets.length - 1 && 'border-b border-graph-200',
                  )}
                >
                  <span className="relative mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center">
                    <Hand className="relative z-10 text-[12px] leading-none text-graph-700">
                      {pad(n + 1)}
                    </Hand>
                    <span aria-hidden className="gph-line gph-line-faint" />
                  </span>
                  <span className="min-w-0 flex-1 text-[12px] leading-[1.85] text-graph-600">
                    <Hit text={s.text} q={key} />
                  </span>
                  <span className="shrink-0 font-mono text-[9.5px] text-graph-400">IT-{pad(s.id)}</span>
                </div>
              ))}
            </Card>
          ) : null}
        </div>

        <aside className="col-span-12 space-y-4 lg:col-span-4">
          <Card
            seed={34}
            tab="命中分布"
            icon={<Target size={14} strokeWidth={1.8} />}
            no="05"
            bodyClass="p-0"
          >
            {ITEMS.map((i, n) => {
              const c = countOf(i, key)
              return (
                <div
                  key={i.id}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5',
                    n < ITEMS.length - 1 && 'border-b border-graph-200',
                  )}
                >
                  <Plat p={i.platform} />
                  <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-graph-500">
                    IT-{pad(i.id)}
                  </span>
                  <span className="relative h-[10px] w-[54px] shrink-0 overflow-hidden rounded-[2px]">
                    <span aria-hidden className="absolute inset-0 bg-graph-100/70" />
                    <span
                      className="hatch-dense absolute inset-y-0 left-0 block transition-all duration-300"
                      style={{ width: (c / maxC) * 100 + '%' }}
                    />
                    <span aria-hidden className="gph-line gph-line-faint" />
                  </span>
                  <span
                    className={cn(
                      'w-[16px] shrink-0 text-right font-mono text-[10px]',
                      c ? 'text-graph-800' : 'text-graph-300',
                    )}
                  >
                    {c}
                  </span>
                </div>
              )
            })}
          </Card>

          <Card
            seed={35}
            shade="soft"
            tab="换个问法"
            icon={<Lightbulb size={14} strokeWidth={1.8} />}
            no="06"
            bodyClass="space-y-1.5 p-3"
          >
            {SUGGEST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => go('ask')}
                className="gph-pick group relative flex w-full items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-left"
              >
                <span aria-hidden className="gph-line gph-line-faint" />
                <MessageSquare size={11} strokeWidth={1.9} className="relative shrink-0 text-graph-500" />
                <span className="relative min-w-0 flex-1 truncate text-[11.5px] text-graph-700">{s}</span>
                <ChevronRight
                  size={11}
                  strokeWidth={1.9}
                  className="relative shrink-0 text-graph-400 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </Card>
        </aside>
      </div>

      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="eraser" className="right-0 top-0 h-[40px] w-[64px] opacity-90" />
        <span className="absolute left-0 top-[14px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          QUERY · {key || 'EMPTY'}
        </span>
      </div>
    </div>
  )
}
