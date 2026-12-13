import React from 'react'
import { Check, RefreshCw, AlertTriangle } from 'lucide-react'
import { TASKS } from '../data.js'
import { IsoKit } from './iso.jsx'
import { PageHead, Panel, Btn, Num, Qty } from './flat.jsx'

const ST = {
  ok: { label: '完成', Icon: Check, bar: 'bg-brand', chip: 'border-brand text-brand', spin: false, warn: false },
  run: { label: '进行中', Icon: RefreshCw, bar: 'bg-ink', chip: 'border-ink text-ink', spin: true, warn: false },
  fail: { label: '失败', Icon: AlertTriangle, bar: 'bg-sun', chip: 'border-ink text-ink', spin: false, warn: true },
}

const CHECKS = [
  { k: '卡扣对齐', v: '已检查', ok: true },
  { k: '扭矩 2.0 N·m', v: '已检查', ok: true },
  { k: '缺件检查', v: '1 项', ok: false },
]

export default function TasksPage() {
  const total = Math.round(TASKS.reduce((sum, t) => sum + t.p, 0) / TASKS.length)

  return (
    <>
      <PageHead
        num="07"
        title="任务"
        sub="队列 1 个运行中，1 个失败 · 按步骤顺序执行"
        fig="07"
        acts={<Btn><RefreshCw size={12} />重试失败</Btn>}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <Panel>
          <div className="flex items-center justify-between border-b-2 border-ink px-3.5 py-2">
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
              <span className="bg-ink px-1.5 py-[1px] text-white">07</span>
              组装步骤 / ASSEMBLY STEPS
            </span>
            <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
              队列 <Qty n={TASKS.length} />
            </span>
          </div>

          <ol className="p-4">
            {TASKS.map((t, n) => {
              const s = ST[t.s] || ST.run
              return (
                <li key={n} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <Num n={String(n + 1).padStart(2, '0')} size="md" />
                    {n < TASKS.length - 1 && <span className="my-1 w-[2px] flex-1 bg-ink" />}
                  </div>
                  <div className={`min-w-0 flex-1 ${n < TASKS.length - 1 ? 'pb-5' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">STEP {String(n + 1).padStart(2, '0')}</span>
                      <span className={`inline-flex items-center gap-1 border-2 px-1.5 py-[1px] font-mono text-[9px] uppercase leading-[1.5] tracking-[0.06em] ${s.chip}`}>
                        <s.Icon size={10} className={s.spin ? 'animate-spin' : ''} fill={s.warn ? '#ffdb00' : 'none'} />
                        {s.label}
                      </span>
                      <span className="ml-auto font-mono text-[10px] tabular-nums text-ink-mute">{t.m}</span>
                    </div>
                    <div className="mt-1 text-[13px] font-medium leading-[1.6] text-ink">{t.n}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-[10px] min-w-0 flex-1 border-2 border-ink bg-white p-[1px]">
                        <div className={`h-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                      </div>
                      <span className="w-9 shrink-0 text-right font-mono text-[9.5px] tabular-nums text-ink-mute">{t.p}%</span>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="border-t-2 border-ink px-4 py-3">
            <div className="flex items-end justify-between">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">总装进度 / TOTAL</span>
              <span className="font-mono text-[26px] font-bold leading-none tabular-nums text-brand">{total}%</span>
            </div>
            <div className="mt-2 h-[12px] border-2 border-ink bg-white p-[2px]">
              <div className="h-full bg-brand transition-all" style={{ width: `${total}%` }} />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.06em] text-ink-mute">
              <span>3 / 4 步骤有结果</span>
              <span>1 失败待重试</span>
            </div>
          </div>
        </Panel>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Panel>
            <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              <span>工具箱 / TOOLKIT</span>
              <Qty n={4} />
            </div>
            <div className="fp-grid flex items-center justify-center p-2">
              <IsoKit className="h-auto w-full max-w-[226px]" />
            </div>
            <div className="px-3 py-1">
              {CHECKS.map(({ k, v, ok }, n) => (
                <div key={k} className={`flex items-center gap-2 py-[7px] text-[11.5px] ${n < CHECKS.length - 1 ? 'border-b border-dashed border-ink-faint' : ''}`}>
                  {ok
                    ? <Check size={13} strokeWidth={2.5} className="shrink-0 text-brand" />
                    : <AlertTriangle size={13} strokeWidth={2} className="shrink-0 text-ink" fill="#ffdb00" />}
                  <span className="text-ink-soft">{k}</span>
                  <span className={`ml-auto font-mono text-[9.5px] ${ok ? 'text-ink-mute' : 'text-ink'}`}>{v}</span>
                </div>
              ))}
            </div>
            <div className="border-t-2 border-ink px-3 py-2 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-mute">
              工位 A · 批次 2026.11
            </div>
          </Panel>

          <Panel>
            <div className="border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              注意 / CAUTION
            </div>
            <div className="flex items-start gap-2.5 p-3">
              <span className="mt-[3px] h-3 w-3 shrink-0 border-2 border-ink bg-sun" />
              <p className="text-[12.5px] leading-[1.75] text-ink-soft">
                失败步骤不会自动重试。先确认原视频有音轨，再点「重试失败」，否则会在同一装配位置再次卡住。
              </p>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
