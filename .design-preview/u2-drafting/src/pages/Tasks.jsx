import React from 'react'
import { RefreshCw, Check, Clock, X } from 'lucide-react'
import { TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import { Card, Btn, PageHead, Bar, BigNum, DimRow, pad } from '../components/draft.jsx'

const ST = {
  ok: { Icon: Check, label: '完成' },
  run: { Icon: RefreshCw, label: '运行中' },
  fail: { Icon: X, label: '失败' },
}

export default function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <div className="animate-rise">
      <PageHead
        kicker="SHEET 06 / TASKS"
        title="任务"
        sub="队列里 1 个运行中、1 个失败；失败任务可单独重试，不影响已完成项。"
        acts={
          <Btn kind="mark">
            <RefreshCw size={12} strokeWidth={1.8} />
            重试失败
          </Btn>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        <Card
          tab="DWG-50"
          sub="队列概览 / SUMMARY"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">62%</span>}
          className="col-span-12 lg:col-span-7"
          bodyClass="p-3.5"
        >
          <div className="grid grid-cols-3">
            {[
              [pad(ok), '完成', false],
              [pad(run), '运行中', true],
              [pad(fail), '失败', false],
            ].map(([n, l, hot], k) => (
              <div key={l} className={cn('px-2 py-1', k < 2 && 'border-r border-line/25')}>
                <BigNum hot={hot} className="text-[30px]">
                  {n}
                </BigNum>
                <div className="mt-1.5 text-[11px] text-ink-mute">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-ink-mute">
              <span>总进度</span>
              <span className="text-line-hi">62%</span>
            </div>
            <Bar v={62} />
          </div>
        </Card>

        <Card tab="DWG-51" sub="流水线 / PIPELINE" className="col-span-12 lg:col-span-5" bodyClass="p-3.5">
          <div className="flex flex-1 flex-col justify-between gap-2.5">
            {[
              ['同步收藏夹', '完成', true, 100],
              ['转写音频', '完成', true, 100],
              ['抽帧 OCR', '运行中', false, 62],
              ['生成卡片', '排队', false, 0],
            ].map(([k, v, done, pct]) => (
              <div key={k} className="flex items-center gap-2">
                <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center border border-line/50 bg-white/50">
                  {done ? (
                    <Check size={10} strokeWidth={2} className="text-line-hi" />
                  ) : (
                    <Clock size={10} strokeWidth={1.6} className="text-ink-mute" />
                  )}
                </span>
                <span className="text-[11.5px] text-ink-soft">{k}</span>
                <span className="ml-auto w-[72px] shrink-0">
                  <Bar v={pct} className="h-[8px]" />
                </span>
                <span className="w-[40px] shrink-0 text-right font-mono text-[10px] text-ink-mute">{v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <DimRow parts={[{ label: '640', span: 7 }, { label: '460', span: 5 }]} className="my-3.5" />

      <Card tab="DWG-52" sub={'任务队列 / QUEUE — ' + pad(TASKS.length)} bodyClass="p-0">
        {TASKS.map((t, n) => {
          const S = ST[t.s]
          return (
            <div
              key={n}
              className={cn(
                'drow flex flex-wrap items-center gap-3 px-3.5 py-3',
                n < TASKS.length - 1 && 'border-b border-line/20',
              )}
            >
              <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center border border-line/55 bg-white/55">
                <S.Icon size={12} strokeWidth={1.8} className="text-line-hi" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{t.n}</span>
              <span className="hidden shrink-0 font-mono text-[10px] text-ink-mute sm:block">T-{pad(n + 1)}</span>
              <span className="w-[120px] shrink-0">
                <Bar v={t.p} />
              </span>
              <span className="w-[64px] shrink-0 text-right font-mono text-[10.5px] text-ink-soft">{t.m}</span>
            </div>
          )
        })}
      </Card>

      <Card tab="DWG-53" sub="备注 / NOTE" className="mt-4" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Clock size={13} strokeWidth={1.6} className="shrink-0 text-line-hi" />
          <span className="text-[11.5px] leading-[1.75] text-ink-soft">
            失败任务可单独重试，不影响已完成项；重试会复用已转写的字幕，不重复消耗额度。
          </span>
          <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-mute">QUEUE 04 / 04</span>
        </div>
      </Card>
    </div>
  )
}
