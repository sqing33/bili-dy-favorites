import React, { useState } from 'react'
import { Search as SearchIcon, ArrowRight, Sparkles } from 'lucide-react'
import { ITEMS } from '../data.js'
import { Card, Cap, Head, Btn, Tag, Plat, Bar, Empty, pad } from '../components/album.jsx'

function Hl({ text, q }) {
  if (!q) return text
  const parts = text.split(q)
  return parts.map((p, i) => (
    <React.Fragment key={i}>
      {p}
      {i < parts.length - 1 ? <mark className="mark">{q}</mark> : null}
    </React.Fragment>
  ))
}

export default function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const [sel, setSel] = useState(0)
  const query = q.trim()
  const hits = query
    ? ITEMS.filter((i) =>
        i.title.includes(query) ||
        i.summary.includes(query) ||
        i.tags.some((t) => t.includes(query)) ||
        i.points.some((p) => p.includes(query))
      )
    : ITEMS
  const snippet = (i) => {
    const p = i.points.find((x) => x.includes(query))
    if (p) return p
    if (i.summary.includes(query) || !query) return i.summary
    return i.summary
  }
  const submit = (e) => { e.preventDefault(); setSel(0) }
  const scope = [
    ['标题', ITEMS.length],
    ['摘要', ITEMS.length],
    ['要点', ITEMS.reduce((a, i) => a + i.points.length, 0)],
    ['标签', new Set(ITEMS.flatMap((i) => i.tags)).size],
  ]
  return (
    <div className="animate-fadeup">
      <Head
        code="LEAF 03 · SEARCH"
        t="检索"
        sub="中文子串匹配，结果为原文片段；范围覆盖标题、摘要、要点与标签。"
        acts={<Btn small onClick={() => setQ('')}>清空关键词</Btn>}
      />

      <Card className="mb-5" bodyClass="p-5">
        <Cap right="按 ⏎ 检索">查找 / LOOKUP</Cap>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="relative min-w-0 flex-1">
            <SearchIcon size={14} className="pointer-events-none absolute bottom-[11px] left-0 text-ink/60" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="输入关键词，例如：显存"
              className="field field-icon"
            />
          </div>
          <Btn primary type="submit" className="sm:mb-[2px]">
            检索
            <ArrowRight size={13} />
          </Btn>
        </form>
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9.5px] tracking-[0.14em] text-mute">常搜</span>
          {['显存', '塔防', '碰撞', 'Three.js', '量化'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => { setQ(k); setSel(0) }}
              className="border border-ink/20 px-2 py-1 font-mono text-[10px] text-soft transition-colors hover:border-ink/50 hover:bg-paper2 hover:text-ink"
            >
              {k}
            </button>
          ))}
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="font-mono text-[10.5px] tracking-[0.1em] text-mute">命中 {pad(hits.length)} 条</span>
        <Bar v={(hits.length / ITEMS.length) * 100} seg={24} className="w-[140px]" />
        <span className="font-mono text-[10px] text-mute">共 {pad(ITEMS.length)} 条票面</span>
        <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[9.5px] text-mute">
          <Sparkles size={11} />
          答案与片段均来自本册，不做外部推断
        </span>
      </div>

      <div className="space-y-3.5">
        {hits.length ? (
          hits.map((i, n) => (
            <Card
              key={i.id}
              on
              as="button"
              onClick={() => setSel(n)}
              className="group w-full text-left"
              bodyClass="flex gap-4 p-4"
            >
              {sel === n ? <span aria-hidden="true" className="absolute left-0 top-0 z-[2] h-full w-[3px] bg-verm" /> : null}
              <span className="w-7 shrink-0 pt-[2px] font-mono text-[10px] text-mute">0{n + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Plat p={i.platform} />
                  <span className="font-mono text-[10px] text-mute">{i.duration}</span>
                  <span className="h-px w-3 bg-ink/25" />
                  <span className="font-mono text-[9.5px] tracking-[0.08em] text-mute">
                    {i.points.some((p) => p.includes(query)) ? '要点命中' : '摘要命中'}
                  </span>
                  <span className="ml-auto font-mono text-[9.5px] tracking-[0.1em] text-mute">IT-{pad(i.id)}</span>
                </div>
                <div className="mt-2 font-serif text-[14.5px] font-semibold leading-[1.55] text-ink">
                  <Hl text={i.title} q={query} />
                </div>
                <p className="mt-1.5 text-[12.5px] leading-[1.85] text-soft">
                  …<Hl text={snippet(i)} q={query} />…
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                  <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-ink">
                    打开详情
                    <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Empty label="无匹配 / NO MATCH" />
        )}
      </div>

      {hits.length ? (
        <div className="mt-4 flex justify-end">
          <Btn small onClick={() => go('item', hits[Math.min(sel, hits.length - 1)].id)}>
            打开选中条目
            <ArrowRight size={12} />
          </Btn>
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7" bodyClass="p-5">
          <Cap right="4 项字段">检索范围 / SCOPE</Cap>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {scope.map(([k, v]) => (
              <div key={k} className="border-t border-ink/15 pt-2">
                <div className="font-mono text-[9px] tracking-[0.12em] text-mute">{k}</div>
                <div className="mt-1 font-mono text-[19px] leading-none text-ink">{pad(v)}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] leading-[1.8] text-soft">
            匹配按原文做中文子串，不改写、不联想；片段取自要点或摘要，命中词以朱线标出。
          </p>
        </Card>
        <Card className="lg:col-span-5" bodyClass="flex h-full flex-col p-5">
          <Cap>未命中时 / NEXT</Cap>
          <p className="text-[12px] leading-[1.8] text-soft">
            没有命中时，换一个更短的关键词，或者直接去问答页提问；答案没有依据会明说。
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['塔防', '量化', 'NPC', '雾效'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setQ(k); setSel(0) }}
                className="border border-ink/20 px-2 py-1 font-mono text-[10px] text-soft transition-colors hover:border-ink/50 hover:bg-paper2 hover:text-ink"
              >
                {k}
              </button>
            ))}
          </div>
          <Btn small className="mt-auto w-full" onClick={() => go('ask')}>去问答里直接问</Btn>
        </Card>
      </div>
    </div>
  )
}
