import React from 'react'
import { Check, X, Loader2, Clock, RotateCcw } from 'lucide-react'
import { TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import { PageHead, Pebble, Panel, Btn, Bar, Eyebrow, Divider } from '../components/pebble.jsx'

const pad = (n) => String(n).padStart(2, '0')

const STAT = {
  ok: { Icon: Check, tone: 'ok', label: '完成', cls: 'bg-moss/55 text-forest-deep' },
  run: { Icon: Loader2, tone: 'run', label: '运行中', cls: 'bg-sand-deep/35 text-forest-deep' },
  fail: { Icon: X, tone: 'fail', label: '失败', cls: 'bg-clay/45 text-clay-deep' },
}

export default function TasksPage() {
  const done = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <>
      <PageHead
        code="PAGE 06 / TASKS"
        t="任务"
        sub="同步、转写、抽帧 OCR 都在这里排队。队列 1 个运行中，1 个失败可单独重试。"
        acts={<Btn variant="primary" small><RotateCcw size={12} /> 重试失败</Btn>}
      />

      <div className="grid grid-cols-12 gap-5">
        <Panel
          title="队列概览"
          eyebrow="QUEUE"
          tone="clay"
          shape={1}
          className="col-span-12 lg:col-span-5"
          bodyClass="px-5 pb-5 pt-1"
        >
          <div className="grid grid-cols-3 gap-1">
            {[['完成', done, 'ok'], ['运行中', run, 'run'], ['失败', fail, 'fail']].map(([k, v], n) => (
              <div key={k} className={cn('px-1 py-2.5 text-center', n < 2 && 'border-r border-clay-deep/20')}>
                <div className="text-[28px] font-black leading-none tabular-nums tracking-[-0.03em] text-forest-deep">{pad(v)}</div>
                <div className="mt-1.5 text-[11px] text-ink-soft">{k}</div>
              </div>
            ))}
          </div>
          <Divider className="mt-3" />
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-soft">
              <span>总进度</span>
              <span className="tabular-nums text-forest-deep">62%</span>
            </div>
            <Bar v={62} tone="run" />
          </div>
          <Divider className="mt-3" />
          <div className="mt-1 space-y-0.5">
            {[['平均耗时', '00:42'], ['失败率', '01 / 04'], ['下次同步', '约 12 分钟后']].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-1.5">
                <span className="text-[11px] text-ink-soft">{k}</span>
                <span className="text-[11px] tabular-nums text-forest-deep">{v}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="任务队列 — 04"
          eyebrow="JOBS"
          tone="cream"
          shape={2}
          className="col-span-12 lg:col-span-7"
          right={<span className="text-[10.5px] tabular-nums text-ink-mute">QUEUE 04 / 04</span>}
          bodyClass="px-4 pb-4 pt-1"
        >
          {TASKS.map((t, n) => {
            const s = STAT[t.s]
            return (
              <div
                key={n}
                className={cn('relative flex flex-wrap items-center gap-3 px-1 py-3.5', n === TASKS.length - 1 && 'pb-1')}
              >
                {n < TASKS.length - 1 && <Divider className="absolute inset-x-1 bottom-0" />}
                <span className={cn('dot h-7 w-7 shrink-0', s.cls)}>
                  <s.Icon size={13} strokeWidth={2.6} className={t.s === 'run' ? 'spin-slow' : undefined} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] text-ink">{t.n}</span>
                  <span className="mt-0.5 block text-[10px] font-semibold tracking-[0.14em] text-ink-mute">T-{pad(n + 1)}</span>
                </span>
                <span className="hidden w-[112px] shrink-0 sm:block">
                  <Bar v={t.p} tone={s.tone} />
                </span>
                <span className="w-[78px] shrink-0 text-right text-[10.5px] tabular-nums text-ink-soft">{t.m}</span>
              </div>
            )
          })}
        </Panel>
      </div>

      <Pebble tone="moss" shape={4} className="mt-5" bodyClass="flex flex-wrap items-center gap-3 px-5 py-4">
        <Clock size={13} className="shrink-0 text-forest-mid" />
        <span className="text-[12px] leading-[1.8] text-forest-mid">
          失败任务可单独重试，不影响已完成项；重试会复用已下载的音频，不重新走同步。
        </span>
        <span className="ml-auto text-[10px] font-semibold tracking-[0.16em] text-forest-mid/70">GATEWAY · ONLINE</span>
      </Pebble>
    </>
  )
}