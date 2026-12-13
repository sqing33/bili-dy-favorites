import React from 'react'
import { RefreshCw, Check, X, Clock, GitBranch, Info } from 'lucide-react'
import { TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, Bar, Hand, KeyNum, CornerObj, Rule, pad,
} from '../components/graphite.jsx'

/* 状态只用石墨灰 + 图形区分：勾 / 旋转 / 叉 */
const ST = {
  ok: { Icon: Check, cls: 'text-graph-700', label: '完成' },
  run: { Icon: RefreshCw, cls: 'text-graph-700', label: '运行中' },
  fail: { Icon: X, cls: 'text-graph-500', label: '失败' },
}

export default function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <div className="animate-draw-in">
      <PageHead
        kicker="Sheet 07 / Tasks"
        title="任务"
        sub="队列里 1 个运行中、1 个失败；失败任务可单独重试，不影响已完成项。"
        acts={
          <Btn kind="red">
            <RefreshCw size={12} strokeWidth={1.9} />
            重试失败
          </Btn>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        {/* ---------- 队列概览 ---------- */}
        <Card
          seed={61}
          tab="队列概览"
          icon={<GitBranch size={14} strokeWidth={1.8} />}
          no="01"
          className="col-span-12 lg:col-span-7"
          bodyClass="p-3.5"
        >
          <div className="relative grid grid-cols-3">
            <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, bottom: 0 }} />
            {[
              [pad(ok), '完成', true],
              [pad(run), '运行中', true],
              [pad(fail), '失败', false],
            ].map(([n, l, hot], k) => (
              <div
                key={l}
                className={cn('px-2 py-1 text-center', k < 2 && 'border-r border-graph-200')}
              >
                <KeyNum className={cn('block text-[32px] leading-none', !hot && 'opacity-30')}>
                  {n}
                </KeyNum>
                <div className="mt-2 text-[11px] leading-[1.6] text-graph-500">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] text-graph-400">
              <span>总进度</span>
              <KeyNum className="text-[16px] leading-none">62%</KeyNum>
            </div>
            <Bar v={62} />
          </div>
          <Rule className="mt-4" soft />
          <p className="mt-3 text-[11.5px] leading-[1.8] text-graph-500">
            4 个任务里 2 个已完成、1 个在跑、1 个失败。失败项不阻塞后续队列。
          </p>
        </Card>

        {/* ---------- 流水线 ---------- */}
        <Card
          seed={62}
          shade="l"
          tab="流水线"
          icon={<GitBranch size={14} strokeWidth={1.8} />}
          no="02"
          className="col-span-12 lg:col-span-5"
          bodyClass="p-3.5"
        >
          <div className="flex flex-1 flex-col justify-between gap-3">
            {[
              ['同步收藏夹', '完成', true, 100],
              ['转写音频', '完成', true, 100],
              ['抽帧 OCR', '运行中', false, 62],
              ['生成卡片', '排队', false, 0],
            ].map(([k, v, done, pct]) => (
              <div key={k} className="flex items-center gap-2">
                <span
                  className={cn(
                    'relative flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px]',
                    done ? 'text-graph-800' : 'text-graph-400',
                  )}
                >
                  {done ? <Check size={10} strokeWidth={2.4} /> : <Clock size={10} strokeWidth={2} />}
                  <span aria-hidden className="gph-line gph-line-faint" />
                </span>
                <span className="text-[11.5px] text-graph-700">{k}</span>
                <span className="ml-auto w-[74px] shrink-0">
                  <Bar v={pct} className="h-[9px]" />
                </span>
                <span className="w-[40px] shrink-0 text-right font-mono text-[9.5px] text-graph-500">
                  {v}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ---------- 任务队列 ---------- */}
      <Card
        seed={63}
        tab="任务队列"
        icon={<RefreshCw size={14} strokeWidth={1.8} />}
        no="03"
        sub={pad(TASKS.length) + ' 项'}
        className="mt-4"
        bodyClass="p-0"
      >
        {TASKS.map((t, n) => {
          const S = ST[t.s]
          return (
            <div
              key={n}
              className={cn(
                'gph-row flex flex-wrap items-center gap-3 px-3.5 py-3',
                n < TASKS.length - 1 && 'border-b border-graph-200',
              )}
            >
              <span
                className={cn(
                  'relative flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[4px]',
                  S.cls,
                )}
              >
                <S.Icon size={12} strokeWidth={2.2} />
                <span aria-hidden className="gph-line gph-line-faint" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-graph-800">{t.n}</span>
              <span className="hidden shrink-0 font-mono text-[9.5px] tracking-[0.08em] text-graph-400 sm:block">
                T-{pad(n + 1)}
              </span>
              <span className="w-[124px] shrink-0">
                <Bar v={t.p} />
              </span>
              <span
                className={cn(
                  'w-[64px] shrink-0 text-right font-mono text-[10px]',
                  t.s === 'fail' ? 'text-graph-500' : 'text-graph-700',
                )}
              >
                {t.m}
              </span>
            </div>
          )
        })}
      </Card>

      {/* ---------- 备注 ---------- */}
      <Card
        seed={64}
        shade="soft"
        tab="备注"
        icon={<Info size={14} strokeWidth={1.8} />}
        no="04"
        className="mt-4"
        bodyClass="px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Clock size={13} strokeWidth={1.9} className="shrink-0 text-graph-600" />
          <span className="text-[11.5px] leading-[1.8] text-graph-600">
            失败任务可单独重试，不影响已完成项；重试会复用已转写的字幕，不重复消耗额度。
          </span>
          <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-graph-400">
            QUEUE {pad(TASKS.length)} / {pad(TASKS.length)}
          </span>
        </div>
      </Card>

      {/* ---------- 状态图例 ---------- */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
        <span className="font-mono text-[9.5px] tracking-[0.16em] text-graph-400">状态</span>
        {Object.keys(ST).map((k) => {
          const S = ST[k]
          return (
            <span key={k} className="flex items-center gap-1.5">
              <span className={cn('relative flex h-[16px] w-[16px] items-center justify-center rounded-[3px]', S.cls)}>
                <S.Icon size={9} strokeWidth={2.4} />
                <span aria-hidden className="gph-line gph-line-faint" />
              </span>
              <span className="text-[11px] text-graph-600">{S.label}</span>
            </span>
          )
        })}
        <Hand className="ml-auto text-[13px] text-graph-400">全部状态只用石墨灰表示</Hand>
      </div>

      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="eraser" className="left-0 top-0 h-[40px] w-[64px] opacity-90" />
        <span className="absolute left-[76px] top-[14px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          QUEUE · 62% · 1 FAILED
        </span>
      </div>
    </div>
  )
}
