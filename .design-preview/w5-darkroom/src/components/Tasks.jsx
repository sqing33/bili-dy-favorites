import React from 'react'
import { Check, FlaskConical, RefreshCw, X } from 'lucide-react'
import { TASKS } from '../data.js'
import { Btn, PageHead, Paper, RoomCard } from './film.jsx'

const ST = {
  ok: {
    label: '已冲印',
    dot: 'bg-safelight',
    bar: 'bg-safelight',
    txt: 'text-ink-mute',
    chip: 'border-ink/20 text-ink-mute',
  },
  run: {
    label: '显影中',
    dot: 'bg-safelight-bright animate-pulse',
    bar: 'bg-safelight-bright',
    txt: 'text-safelight',
    chip: 'border-safelight/50 text-safelight',
  },
  fail: {
    label: '失败',
    dot: 'bg-safelight-deep',
    bar: 'bg-safelight-deep',
    txt: 'text-safelight-deep',
    chip: 'border-safelight-deep/50 text-safelight-deep',
  },
}

export default function TasksPage() {
  return (
    <div className="page-in">
      <PageHead
        roll="SHEET 006 · 任务 / PROCESS LOG"
        t="任务"
        sub="队列 1 个运行中，1 个失败"
        acts={<Btn dark small><RefreshCw size={11} />重试失败</Btn>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Paper className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink/15 px-5 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-mute">
            <span>PROCESS LOG · ROLL 001</span>
            <span>TANK / D-76 1:1</span>
          </div>
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className="flex items-center gap-3 border-b border-ink/10 px-5 py-3.5 last:border-0">
                <span className="w-5 shrink-0 font-mono text-[9px] text-ink-faint">0{n + 1}</span>
                <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} />
                <span className="min-w-0 flex-1 truncate text-[13px] leading-[1.7] text-ink">{t.n}</span>
                <div className="hidden h-[5px] w-[124px] shrink-0 overflow-hidden bg-ink/10 sm:block">
                  <div className={`h-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                </div>
                <span className={`w-[54px] shrink-0 text-right font-mono text-[10px] ${s.txt}`}>{t.m}</span>
                <span className={`shrink-0 rounded-[2px] border px-1.5 py-[2px] font-mono text-[8.5px] uppercase tracking-[0.1em] ${s.chip}`}>
                  {s.label}
                </span>
              </div>
            )
          })}
          <div className="flex items-center justify-between border-t border-ink/15 px-5 py-2.5 font-mono text-[8px] uppercase tracking-[0.18em] text-ink-faint">
            <span>4 JOBS · 1 FAILED</span>
            <span className="text-safelight/70">ASR FAILED → RETRY</span>
          </div>
        </Paper>

        <aside className="space-y-3">
          <RoomCard className="p-4">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em]">
              <span className="text-ash">BATH STATUS / 药液</span>
              <FlaskConical size={12} className="text-safelight-bright" />
            </div>
            {[
              ['完成', '2', 'text-cream'],
              ['运行', '1', 'text-safelight-bright'],
              ['失败', '1', 'text-bone'],
            ].map(([k, v, c], n, arr) => (
              <div key={k} className={`flex items-baseline justify-between gap-3 py-2 ${n < arr.length - 1 ? 'border-b border-white/10' : ''}`}>
                <span className="text-[11.5px] text-bone">{k}</span>
                <span className={`font-mono text-[22px] font-semibold leading-none tabular-nums ${c}`}>{v}</span>
              </div>
            ))}
            <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2.5 font-mono text-[9px] uppercase tracking-[0.1em]">
              <div className="flex justify-between"><span className="text-ash">显影液</span><span className="text-bone">D-76 · 20°C</span></div>
              <div className="flex justify-between"><span className="text-ash">定影液</span><span className="text-bone">24°C</span></div>
            </div>
          </RoomCard>

          <Paper className="relative overflow-hidden p-4">
            <div className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-faint">FAILED FRAME / 备注</div>
            <div className="mt-2 flex items-start gap-2">
              <X size={14} className="mt-[3px] shrink-0 text-safelight" />
              <p className="font-hand text-[14px] leading-[1.7] text-ink-soft">「转写 某条无音轨内容」没有音轨，重试也拿不到字幕，先跳过。</p>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 border-t border-ink/10 pt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-faint">
              <Check size={10} className="text-safelight" />其余 3 条都已入册
            </div>
          </Paper>

          <div className="px-1 font-mono text-[8px] uppercase tracking-[0.18em] text-ash/50">
            <div>RETRY IS IDEMPOTENT</div>
            <div>FAILED JOBS STAY IN THE LOG</div>
          </div>
        </aside>
      </div>
    </div>
  )
}
