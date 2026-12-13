import React from 'react'
import { ArrowRight, Check, Download, RefreshCw } from 'lucide-react'
import { GROUPS, ITEMS } from '../data.js'
import { Btn, Grease, MiniFrame, PageHead, Paper, PlatChip, Stamp, Tape, frameNo } from './film.jsx'

export default function OverviewPage({ go }) {
  return (
    <div className="page-in">
      <PageHead
        roll="SHEET 003 · 归纳 / GROUPED CONTACTS"
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn dark small><RefreshCw size={11} />重新生成</Btn><Btn dark small><Download size={11} />导出 Markdown</Btn></>}
      />

      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <Paper key={g.name} className="relative p-5">
            <Tape className="-top-2 right-12 h-4 w-14 rotate-[4deg]" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-ink/20 font-mono text-[12px] text-ink">
                  0{n + 1}
                  <Grease type={n === 0 ? 'circle' : 'check'} size={48} className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-70" />
                </span>
                <div>
                  <div className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-faint">
                    SHEET {String(n + 1).padStart(2, '0')} · {g.ids.length} FRAMES
                  </div>
                  <h2 className="mt-1 text-[15px] font-semibold leading-snug text-ink">{g.name}</h2>
                </div>
              </div>
              <Stamp className="-rotate-2">GROUP {n + 1}</Stamp>
            </div>

            <p className="mt-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
            <div className="mt-3 flex items-baseline gap-2 border-l-2 border-safelight/70 bg-safelight/5 px-3 py-2">
              <span className="shrink-0 font-hand text-[14px] leading-[1.5] text-safelight">建议</span>
              <span className="text-[12.5px] leading-[1.7] text-ink-soft">{g.why}</span>
            </div>

            <div className="mt-3.5 border-t border-ink/10">
              {g.ids.map((id, k) => {
                const i = ITEMS.find((x) => x.id === id)
                const idx = ITEMS.indexOf(i)
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => go('item', id)}
                    className="group flex w-full items-center gap-3 border-b border-ink/10 py-2.5 text-left transition-colors last:border-0 hover:bg-paper-white/40"
                  >
                    <span className="w-4 shrink-0 font-mono text-[9px] text-ink-faint">0{k + 1}</span>
                    <MiniFrame idx={idx} className="h-[30px] w-[44px] shadow-innerhair" />
                    <PlatChip tone={i.platform} />
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink transition-colors group-hover:text-safelight-deep">{i.title}</span>
                    <span className="shrink-0 font-mono text-[9.5px] text-ink-faint">{i.duration}</span>
                    <span className="hidden shrink-0 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-faint sm:inline">#{frameNo(idx)}</span>
                    <ArrowRight size={12} className="shrink-0 text-ink-faint opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-safelight group-hover:opacity-100" />
                  </button>
                )
              })}
            </div>
          </Paper>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ash/70">
        <span className="inline-flex items-center gap-1.5"><Check size={11} className="text-safelight" />3 GROUPS · 4 FRAMES · GENERATED FROM CAPTIONS</span>
        <span>SEQUENCE / 01 → 02 → 03</span>
      </div>
    </div>
  )
}
