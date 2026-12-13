import React, { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { ITEMS } from '../data.js'
import { Btn, Grease, MiniFrame, PageHead, Paper, PlatChip, RoomCard, frameNo } from './film.jsx'

function Hi({ text, q }) {
  if (!q) return text
  const parts = text.split(q)
  return parts.map((p, n) => (
    <React.Fragment key={n}>
      {p}{n < parts.length - 1 && <mark>{q}</mark>}
    </React.Fragment>
  ))
}

const allTags = [...new Set(ITEMS.flatMap((i) => i.tags))]

export default function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter((i) =>
    !q || i.title.includes(q) || i.summary.includes(q) || i.points.some((p) => p.includes(q)) || i.tags.some((t) => t.includes(q)))
  const miss = ITEMS.filter((i) => !hits.includes(i))

  return (
    <div className="page-in">
      <PageHead
        roll="SHEET 004 · 检索 / LOUPE"
        t="检索"
        sub="中文子串匹配，结果为原文片段 · 放大镜下的每一格都来自字幕"
        acts={<span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">INDEX / {ITEMS.length} FRAMES</span>}
      />

      <div className="mb-5 flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-safelight" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词，如 显存 / 碰撞 / 雾"
            className="w-full rounded-[2px] border border-white/15 bg-room-panel py-3 pl-10 pr-3 text-[13px] text-cream outline-none placeholder:text-ash/70 focus:border-safelight/60 focus:ring-2 focus:ring-safelight/15"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_264px]">
        <div className="min-w-0">
          <Paper className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-mute">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[4px] w-[4px] rounded-full bg-safelight" />RESULTS · {hits.length} HITS
              </span>
              <span>QUERY / {q || 'ALL'}</span>
            </div>

            {hits.map((i) => {
              const idx = ITEMS.indexOf(i)
              const snippet = (q && (i.points.find((p) => p.includes(q)) || [i.title, i.summary].find((t) => t.includes(q)))) || i.summary
              const tagHit = q ? i.tags.filter((t) => t.includes(q)) : []
              const count = [i.title, i.summary, ...i.points, ...i.tags].filter((t) => q && t.includes(q)).length
              return (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => go('item', i.id)}
                  className="group flex w-full items-start gap-3.5 border-b border-ink/10 px-5 py-3.5 text-left transition-colors last:border-0 hover:bg-paper-white/50 active:bg-paper-white/70"
                >
                  <span className="relative mt-0.5 block h-[54px] w-[80px] shrink-0">
                    <MiniFrame idx={idx} className="h-full w-full shadow-innerhair" />
                    <Grease type="check" size={26} className="right-0 top-0 opacity-80" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">
                      <PlatChip tone={i.platform} />
                      <span>FRAME {frameNo(idx)}</span>
                      <span className="text-ink/20">/</span>
                      <span>卡片 · {count || 1} 处命中</span>
                    </div>
                    <div className="text-[13.5px] font-medium leading-[1.55] text-ink transition-colors group-hover:text-safelight-deep">{i.title}</div>
                    <div className="mt-0.5 text-[12.5px] leading-[1.75] text-ink-soft">
                      …<Hi text={snippet} q={q} />…
                    </div>
                    {tagHit.length > 0 && (
                      <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-faint">
                        命中标签 · {tagHit.map((t) => <mark key={t} className="ml-1">{t}</mark>)}
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {i.tags.slice(0, 3).map((t) => (
                        <span key={t} className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-ink-faint">#{t}</span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight size={14} className="mt-1 shrink-0 -translate-x-1 text-ink-faint opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-safelight group-hover:opacity-100" />
                </button>
              )
            })}

            {!hits.length && (
              <div className="px-5 py-12 text-center">
                <div className="font-hand text-[16px] text-ink-mute">这一格没有曝光</div>
                <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-faint">NO MATCH ON THIS ROLL</div>
              </div>
            )}

            {miss.length > 0 && (
              <div className="border-t border-ink/15 bg-paper-white/25">
                <div className="flex items-center justify-between px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-faint">
                  <span>UNMATCHED FRAMES · {miss.length}</span>
                  <span>OUT OF FOCUS</span>
                </div>
                {miss.map((i) => {
                  const idx = ITEMS.indexOf(i)
                  return (
                    <button
                      key={i.id}
                      type="button"
                      onClick={() => go('item', i.id)}
                      className="group flex w-full items-center gap-3 border-t border-ink/10 px-5 py-2 text-left transition-colors hover:bg-paper-white/40"
                    >
                      <MiniFrame idx={idx} className="h-[26px] w-[38px] opacity-60 shadow-innerhair" />
                      <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-mute">{i.title}</span>
                      <span className="shrink-0 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-faint">未命中</span>
                      <ArrowRight size={11} className="shrink-0 text-ink-faint opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-safelight group-hover:opacity-100" />
                    </button>
                  )
                })}
              </div>
            )}
          </Paper>

          <div className="mt-4 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.18em] text-ash/60">
            <span>TIP · 试试「碰撞」或「雾」</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-[6px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
              <span className="h-[6px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
              <span className="h-[6px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
              <span className="h-[6px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
            </span>
          </div>
        </div>

        <aside className="space-y-3">
          <Paper className="p-4">
            <div className="mb-2.5 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.18em]">
              <span className="text-ink-faint">KEYWORD INDEX / 关键词</span>
              <span className="text-safelight">{String(allTags.length).padStart(2, '0')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((t) => {
                const on = q === t
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQ(t)}
                    className={`rounded-[2px] border px-1.5 py-[2px] font-mono text-[9px] transition-all active:translate-y-px
                      ${on
                        ? 'border-safelight bg-safelight/10 text-safelight-deep'
                        : 'border-ink/15 bg-paper-white/50 text-ink-mute hover:border-safelight/50 hover:text-ink'}`}
                  >
                    {t}
                  </button>
                )
              })}
            </div>
            <div className="mt-2.5 border-t border-ink/10 pt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-faint">
              点击标签重新检索
            </div>
          </Paper>

          <RoomCard className="p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em]">
              <span className="text-ash">LOUPE READOUT</span>
              <Search size={11} className="text-safelight-bright" />
            </div>
            {[
              ['查询', q || '—'],
              ['命中', String(hits.length)],
              ['未命中', String(miss.length)],
              ['扫描范围', '标题 / 摘要 / 要点 / 标签'],
            ].map(([k, v], n, arr) => (
              <div key={k} className={`flex items-baseline justify-between gap-3 py-1.5 text-[11.5px] ${n < arr.length - 1 ? 'border-b border-white/10' : ''}`}>
                <span className="shrink-0 text-ash">{k}</span>
                <span className="truncate text-right font-mono text-[10.5px] text-bone">{v}</span>
              </div>
            ))}
            <div className="mt-2 flex items-center gap-1.5">
              {ITEMS.map((i, n) => (
                <span key={i.id} className={`h-[3px] flex-1 ${hits.includes(i) ? 'bg-safelight' : 'bg-white/15'}`} />
              ))}
            </div>
            <div className="mt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-ash/60">ROLL 001 · 35MM · CAPTIONS</div>
          </RoomCard>
        </aside>
      </div>
    </div>
  )
}
