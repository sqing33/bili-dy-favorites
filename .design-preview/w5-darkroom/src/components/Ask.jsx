import React from 'react'
import { ArrowRight, Send } from 'lucide-react'
import { ASK } from '../data.js'
import { Btn, PageHead, Paper, Tape } from './film.jsx'

export default function AskPage() {
  return (
    <div className="page-in">
      <PageHead
        roll="SHEET 005 · 问答 / DARKROOM Q&A"
        t="问答"
        sub="答案只依据你的收藏，每条都带出处"
        acts={<span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">SOURCE-BOUND · NO WEB</span>}
      />

      <div className="max-w-[780px] space-y-5">
        {ASK.map((m, n) => (
          m.role === 'user' ? (
            <div key={n} className="flex justify-end gap-3">
              <div className="max-w-[560px] rounded-[2px] border border-white/10 bg-room-soft px-4 py-2.5 text-[13px] leading-[1.8] text-cream">
                {m.text}
              </div>
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-white/15 font-mono text-[10px] text-bone">我</span>
            </div>
          ) : (
            <div key={n} className="flex gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] bg-safelight font-mono text-[10px] font-semibold text-paper">AI</span>
              <Paper className="relative min-w-0 flex-1 p-4 pt-3.5">
                <Tape className="-top-2 left-7 h-4 w-12 rotate-[-5deg]" />
                <Tape className="-top-2 right-8 h-4 w-10 rotate-[4deg]" />
                <div className="mb-2.5 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.18em]">
                  <span className="text-ink-mute">DEVELOPED ANSWER · {String(n).padStart(2, '0')}</span>
                  <span className="text-safelight">SOURCE-BOUND</span>
                </div>
                {m.paras.map((p, k) => (
                  <p key={k} className="mb-2.5 text-[13px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                ))}
                {m.cites.length > 0 ? (
                  <div className="mt-3 space-y-1.5 border-t border-ink/10 pt-3">
                    <div className="mb-1 font-mono text-[8px] uppercase tracking-[0.18em] text-ink-faint">CITATIONS / 出处</div>
                    {m.cites.map((c) => (
                      <div key={c.n} className="group flex items-center gap-2.5 rounded-[2px] border border-ink/10 bg-paper-white/60 px-2.5 py-1.5 text-[12.5px] transition-colors hover:border-safelight/40">
                        <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-safelight/50 font-mono text-[9px] text-safelight">{c.n}</span>
                        <span className="truncate text-ink-soft">{c.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[9.5px] text-ink-faint">{c.t}</span>
                        <ArrowRight size={11} className="-mr-0.5 shrink-0 text-ink-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-safelight" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-[2px] border border-dashed border-ink/30 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
                    <span className="h-1 w-1 rounded-full bg-safelight" />无出处 · 资料里没有
                  </div>
                )}
              </Paper>
            </div>
          )
        ))}

        <div className="flex gap-2 pt-1">
          <input
            placeholder="继续追问…"
            className="flex-1 rounded-[2px] border border-white/15 bg-room-panel px-3.5 py-2.5 text-[13px] text-cream outline-none placeholder:text-ash/70 focus:border-safelight/60 focus:ring-2 focus:ring-safelight/15"
          />
          <Btn primary><Send size={13} />发送</Btn>
        </div>

        <div className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ash/60">
          <span className="h-[6px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
          <span>ANSWERS ARE DEVELOPED FROM YOUR OWN CAPTIONS ONLY</span>
        </div>
      </div>
    </div>
  )
}
