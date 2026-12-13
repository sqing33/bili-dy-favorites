import React from 'react'
import { RefreshCw, Clock, RotateCcw, Check } from 'lucide-react'
import { TASKS } from '../data.js'
import { Card, Cap, Sec, Head, Btn, Bar, Seal, pad } from '../components/album.jsx'

export default function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length
  return (
    <div className="animate-fadeup">
      <Head
        code="LEAF 06 · TASKS"
        t="任务"
        sub="队列 1 个运行中，1 个失败。失败任务可单独重试，不影响已完成项。"
        acts={<Btn primary><RefreshCw size={12} />重试失败</Btn>}
      />

      <Card className="mb-5" bodyClass="flex flex-wrap items-center gap-x-10 gap-y-4 p-5">
        <div className="flex items-center gap-8">
          {[
            ['完成', ok, 'text-ink'],
            ['运行中', run, 'text-post'],
            ['失败', fail, 'text-verm'],
          ].map(([k, v, color]) => (
            <div key={k}>
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">{k}</div>
              <div className={'mt-1 font-mono text-[26px] leading-none tabular-nums ' + color}>{pad(v)}</div>
            </div>
          ))}
        </div>
        <div className="min-w-[200px] flex-1">
          <div className="mb-2 flex items-center justify-between font-mono text-[9.5px] tracking-[0.08em] text-mute">
            <span>总进度</span>
            <span>62%</span>
          </div>
          <Bar v={62} seg={40} />
        </div>
        <span className="font-mono text-[9px] tracking-[0.12em] text-mute">QUEUE 04 / 04</span>
      </Card>

      <Sec t="任务队列" no="Q-01" aside="按入队顺序" />
      <Card bodyClass="p-5">
        <div className="mb-1 hidden items-center gap-4 border-b border-ink/15 pb-2 font-mono text-[9px] uppercase tracking-[0.14em] text-mute sm:flex">
          <span className="w-[40px] shrink-0">状态</span>
          <span className="min-w-0 flex-1">任务</span>
          <span className="w-[150px] shrink-0">进度</span>
          <span className="w-[88px] shrink-0 text-right">结果</span>
          <span className="w-[64px] shrink-0 text-right">操作</span>
        </div>
        {TASKS.map((t, n) => (
          <div
            key={n}
            className="flex flex-wrap items-center gap-4 border-b border-ink/15 py-3.5 transition-colors last:border-0 hover:bg-paper2/50"
          >
            <Seal s={t.s} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] leading-[1.6] text-ink">{t.n}</div>
              <div className="mt-1 font-mono text-[9px] tracking-[0.1em] text-mute">
                T-{pad(n + 1)} · 2026-11-20 14:0{n}
              </div>
            </div>
            <div className="hidden w-[150px] shrink-0 sm:block">
              <Bar v={t.p} seg={24} />
            </div>
            <div className="w-[88px] shrink-0 text-right">
              <span className={'font-mono text-[10.5px] ' + (t.s === 'fail' ? 'text-verm' : 'text-soft')}>{t.m}</span>
            </div>
            <div className="flex w-[64px] shrink-0 items-center justify-end">
              {t.s === 'fail' ? (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 border border-ink/25 px-1.5 py-1 font-mono text-[9.5px] text-soft transition-colors hover:border-ink/55 hover:bg-paper2 hover:text-ink"
                >
                  <RotateCcw size={10} />
                  重试
                </button>
              ) : (
                <span className="font-mono text-[9px] tracking-[0.06em] text-mute">
                  {t.s === 'ok' ? 'ARCHIVED' : 'IN QUEUE'}
                </span>
              )}
            </div>
          </div>
        ))}
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        <Card bodyClass="flex items-start gap-3 p-4">
          <Clock size={14} className="mt-[3px] shrink-0 text-ink" />
          <div>
            <div className="text-[12.5px] leading-[1.75] text-soft">任务以票据为序，失败可单独重试；已完成的票面不会因为重试而作废。</div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-[9px] text-mute"><Check size={10} />自动重试已关闭</span>
              <span className="font-mono text-[9px] text-mute">下次扫描 15 分钟后</span>
            </div>
          </div>
        </Card>
        <Card bodyClass="flex flex-col justify-between gap-3 p-4">
          <Cap>队列维护</Cap>
          <Btn small className="w-full"><RefreshCw size={11} />重新扫描收藏夹</Btn>
          <p className="font-mono text-[9px] leading-[1.7] tracking-[0.06em] text-mute">扫描只读取收藏夹元数据，不下载视频。</p>
        </Card>
      </div>
    </div>
  )
}
