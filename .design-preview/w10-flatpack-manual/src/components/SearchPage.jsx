import React, { useState } from 'react'
import { Search, ArrowRight } from 'lucide-react'
import { ITEMS } from '../data.js'
import { IsoKit } from './iso.jsx'
import { PageHead, Panel, Btn, Qty, PartTag, PlatTag, Num } from './flat.jsx'

const QUICK = ['显存', '碰撞', '雾']

function Highlight({ text, q }) {
  if (!q) return <>{text}</>
  const at = text.indexOf(q)
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-sun px-[2px] text-ink">{q}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

export default function SearchPage({ go }) {
  const [q, setQ] = useState('')
  const query = q.trim()
  const hits = ITEMS.filter(i => !query
    || i.title.includes(query)
    || i.summary.includes(query)
    || i.tags.some(t => t.includes(query))
    || i.points.some(pt => pt.includes(query)))

  return (
    <>
      <PageHead
        num="04"
        title="检索"
        sub="中文子串匹配 · 结果为零件清单行，点行进入爆炸图"
        fig="04"
        acts={<span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">索引 04 件</span>}
      />

      <Panel className="mb-4 p-3">
        <form onSubmit={e => e.preventDefault()} className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="输入关键词，例如：显存 / 碰撞 / 雾"
              className="w-full border-2 border-ink bg-white py-2.5 pl-9 pr-3 text-[13px] leading-[1.6] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-brand"
            />
          </div>
          <Btn primary type="submit">搜索</Btn>
        </form>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
          <span className="mr-1">最近查询</span>
          {QUICK.map(term => (
            <button
              key={term}
              onClick={() => setQ(term)}
              className="border border-ink-faint bg-white px-1.5 py-[1px] text-[10px] text-ink-soft transition-colors hover:border-brand hover:text-brand"
            >{term}</button>
          ))}
          {q && (
            <button onClick={() => setQ('')} className="ml-auto text-[10px] text-ink-mute underline decoration-dashed underline-offset-2 hover:text-brand">清空</button>
          )}
        </div>
      </Panel>

      <Panel>
        <div className="grid grid-cols-[44px_minmax(0,1fr)_84px_56px] items-center gap-2 border-b-2 border-ink px-3 py-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
          <span>件号</span>
          <span>名称 / 匹配片段</span>
          <span>来源</span>
          <span className="text-right">数量</span>
        </div>

        {hits.length ? hits.map((i, n) => {
          const source = (query && i.points.find(pt => pt.includes(query))) || i.summary
          return (
            <button
              key={i.id}
              onClick={() => go('item', i.id)}
              className="group grid w-full grid-cols-[44px_minmax(0,1fr)_84px_56px] items-start gap-2 border-b border-ink/15 px-3 py-3 text-left transition-colors last:border-0 hover:bg-brand-soft active:bg-brand-soft"
            >
              <span className="flex flex-col items-start gap-1 pt-0.5">
                <Num n={String(n + 1).padStart(2, '0')} size="xs" />
                <PartTag code={String.fromCharCode(64 + Number(i.id))} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium leading-[1.55] text-ink transition-colors group-hover:text-brand">{i.title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-[1.7] text-ink-soft">
                  …<Highlight text={source} q={query} />…
                </span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {i.tags.map(t => (
                    <span key={t} className="border border-ink-faint px-1 py-[1px] font-mono text-[9.5px] leading-[1.4] text-ink-mute">{t}</span>
                  ))}
                </span>
              </span>
              <span className="pt-0.5 font-mono text-[10px] leading-[1.7] text-ink-mute">
                <span className="block"><PlatTag p={i.platform} /></span>
                <span className="mt-1 block">{i.duration}</span>
              </span>
              <span className="flex items-center justify-end gap-1.5 pt-0.5">
                <Qty n={1} />
                <ArrowRight size={12} className="text-ink-faint transition-all group-hover:translate-x-[2px] group-hover:text-brand" />
              </span>
            </button>
          )
        }) : (
          <div className="flex flex-col items-center px-4 py-10">
            <IsoKit className="h-auto w-[220px] opacity-70" />
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">零件清单无匹配项</div>
            <p className="mt-1 text-[12.5px] leading-[1.7] text-ink-soft">换个更短的关键词，或清空后浏览全部 4 件。</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
          <span>共 {hits.length} 件 · 中文子串匹配</span>
          <span>字幕索引 4 条 · 点行看爆炸图</span>
        </div>
      </Panel>
    </>
  )
}
