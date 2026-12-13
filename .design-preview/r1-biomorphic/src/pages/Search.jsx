import React, { useState } from 'react'
import { Search, ChevronRight, ArrowRight, CornerDownRight } from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { PageHead, Pebble, Panel, Btn, Chip, Plat, Eyebrow } from '../components/pebble.jsx'

const pad = (n) => String(n).padStart(2, '0')

const FIELDS = (i) => [
  ['标题', i.title],
  ['摘要', i.summary],
  ...i.tags.map((t) => ['标签', t]),
  ...i.points.map((p) => ['要点', p]),
  ...i.pitfalls.map((p) => ['坑', p]),
  ...i.quotes.map((q) => ['金句', q.text]),
]

function findSnippet(i, q) {
  if (!q) return { label: '摘要', text: i.summary }
  const hit = FIELDS(i).find(([, t]) => t.includes(q))
  return hit ? { label: hit[0], text: hit[1] } : { label: '摘要', text: i.summary }
}

function Hi({ text, q }) {
  if (!q || !text.includes(q)) return <>{text}</>
  const parts = text.split(q)
  return (
    <>
      {parts.map((p, k) => (
        <React.Fragment key={k}>
          {p}
          {k < parts.length - 1 && <mark className="hlp">{q}</mark>}
        </React.Fragment>
      ))}
    </>
  )
}

const SUGGEST = ['显存', '碰撞', '雾', '状态机']

export default function SearchPage({ go }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)

  const hits = ITEMS.filter((i) => {
    const kw = q.trim()
    if (!kw) return true
    return FIELDS(i).some(([, t]) => t.includes(kw))
  })

  return (
    <>
      <PageHead
        code="PAGE 03 / SEARCH"
        t="检索"
        sub="中文子串匹配，范围覆盖标题、摘要、标签、要点、坑与金句，结果是原文片段。下方先列出全部 4 条，输入关键词即可收窄。"
        acts={<Btn variant="ghost" small onClick={() => { setQ(''); setSel(0) }}>清空关键词</Btn>}
      />

      <Panel tone="cream" shape={2} className="mb-4" bodyClass="px-5 pb-5 pt-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-forest/45">
              <Search size={14} />
            </span>
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setSel(0) }}
              placeholder="输入关键词，例如：显存 / 碰撞 / 状态机"
              className="fieldp fieldp-lead"
            />
          </div>
          <Btn variant="primary" onClick={() => setSel(0)}>搜索 <ArrowRight size={13} /></Btn>
        </div>
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink-mute">常用</span>
          {SUGGEST.map((s) => (
            <Chip key={s} on={q === s} onClick={() => { setQ(s); setSel(0) }}>{s}</Chip>
          ))}
          <span className="ml-auto text-[11px] tabular-nums text-ink-mute">命中 {pad(hits.length)} 条</span>
        </div>
      </Panel>

      <Pebble tone="moss" shape={1} className="mb-5" bodyClass="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
        <Eyebrow>RESULT</Eyebrow>
        <span className="text-[11.5px] text-forest-mid">关键词「{q.trim() || '全部条目'}」</span>
        <span className="hidden h-4 w-px bg-forest/20 sm:block" />
        <span className="hidden text-[11px] text-forest-mid/80 sm:block">点一行可直接进入详情</span>
        <span className="ml-auto text-[10px] font-semibold tracking-[0.16em] text-forest-mid/70">BM25 · 本地索引</span>
      </Pebble>

      {hits.length ? (
        <Panel
          tone="cream"
          shape={3}
          title={`检索结果 — ${pad(hits.length)} 条`}
          eyebrow="RESULTS"
          right={<span className="text-[10.5px] text-ink-mute">按命中位置排序</span>}
          bodyClass="px-3 pb-4 pt-1"
        >
          <div className="space-y-0.5">
          {hits.map((i, n) => {
            const sn = findSnippet(i, q.trim())
            return (
              <button
                key={i.id}
                type="button"
                onClick={() => { setSel(n); go('item', i.id) }}
                className={cn('rowp rowp-top group', sel === n && 'rowp-sel')}
              >
                <span className="dot mt-[3px] h-7 w-7 shrink-0 bg-moss/40 text-[10.5px] font-bold tabular-nums text-forest-deep">
                  {pad(n + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <Plat p={i.platform} />
                    <span className="text-[11px] text-ink-mute">{sn.label}</span>
                    <span className="text-[10px] tracking-[0.16em] text-ink-mute/80">IT-{pad(i.id)}</span>
                    <span className="ml-auto text-[10.5px] tabular-nums text-ink-mute">{i.duration}</span>
                  </span>
                  <span className="mt-1.5 block text-[13.5px] font-bold leading-[1.55] text-ink">{i.title}</span>
                  <span className="mt-1 block text-[12.5px] leading-[1.85] text-ink-soft">
                    <Hi text={sn.text} q={q.trim()} />
                  </span>
                </span>
                <ChevronRight size={14} className="mt-1 shrink-0 text-ink-mute/60 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )
          })}
          </div>
        </Panel>
      ) : (
        <Pebble tone="pale" shape={4} bodyClass="flex flex-col items-center gap-2 px-6 py-14 text-center">
          <span className="dot h-9 w-9 bg-moss/40"><CornerDownRight size={15} className="text-forest-mid" /></span>
          <span className="mt-1 text-[13px] font-bold text-ink">没有命中任何条目</span>
          <span className="text-[12px] leading-[1.8] text-ink-soft">换一个更短的关键词，或者去问答页直接提问</span>
          <button type="button" onClick={() => go('ask')} className="linkp mt-1">去问答页 <ArrowRight size={11} /></button>
        </Pebble>
      )}
    </>
  )
}