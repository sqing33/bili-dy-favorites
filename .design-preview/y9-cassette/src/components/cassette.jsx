import React from 'react'
import { cn } from '../lib/utils.js'
import { CassetteWindow, VuMeter, Case, Lamp } from './deck.jsx'

const PLAT = {
  bili: { label: 'B站', cls: 'border-plat-bili/30 bg-plat-bili/10 text-plat-bili' },
  dy: { label: '抖音', cls: 'border-plat-dy/30 bg-plat-dy/10 text-plat-dy' },
}

export const PlatTag = ({ tone }) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center rounded-sm border px-1.5 py-[1px] font-mono text-[10px] font-medium leading-[1.6]',
      PLAT[tone]?.cls || 'border-label-rule bg-label text-ink-mute',
    )}
  >
    {PLAT[tone]?.label || tone}
  </span>
)

export const platLabel = (tone) => PLAT[tone]?.label || tone

/* 曲目编号：A/B 面 + 序号 */
export const sideOf = (idx) => (idx % 2 === 0 ? 'A' : 'B')
export const trackNo = (idx) => String(idx + 1).padStart(2, '0')

/* ================= 条目卡 ================= */

export const ItemCard = ({ i, idx = 0, onClick, large = false, className }) => {
  const progress = ((idx * 37) % 60 + 20) / 100
  const lit = 4 + ((idx * 5) % 11)
  return (
    <Case className={cn('shell-int group flex h-full flex-col overflow-hidden', className)}>
      {/* 顶部磁带窗：两个计数轮 + 中间磁带窗（双卷盘） */}
      <CassetteWindow progress={progress} big={large} />

      <button onClick={onClick} className="flex flex-1 flex-col p-4 text-left">
        <div className="mb-2 flex items-center gap-2">
          <span className="cap shrink-0 text-ink-mute">{sideOf(idx)}-{trackNo(idx)}</span>
          <PlatTag tone={i.platform} />
          <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-ink-mute">{i.duration}</span>
        </div>
        <div className={cn('font-medium leading-[1.55] text-ink', large ? 'text-[15.5px]' : 'text-[14px]')}>
          {i.title}
        </div>
        <div className={cn('mt-1.5 leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>
          {i.summary}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {i.tags.map(t => (
            <span
              key={t}
              className="rounded-sm border border-label-rule bg-label px-1.5 py-[1px] text-[10.5px] leading-[1.7] text-ink-mute"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-ink-mute">
          <span className="truncate">{i.author}</span>
          <span className="text-ink-mute">·</span>
          <span className="shrink-0 font-mono tabular-nums">{i.added}</span>
        </div>
      </button>

      {/* 底部电平表：按序号决定点亮数量，绿→黄→红 */}
      <div className="flex items-center gap-2 border-t border-ink/10 bg-label-band px-4 py-2">
        <Lamp className="h-[5px] w-[5px]" />
        <VuMeter lit={lit} total={14} height={15} className="min-w-0 flex-1" />
        <span className="cap shrink-0 text-ink-mute">lv {String(lit).padStart(2, '0')}</span>
      </div>
    </Case>
  )
}

/* ================= 分区标题 ================= */

export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="cap shrink-0 text-ink-mute">{t}</span>
    <span className="h-[3px] min-w-0 flex-1 rounded-sm tape-slot" />
    {aside && <span className="shrink-0 text-[11px] leading-[1.7] text-ink-mute">{aside}</span>}
  </div>
)

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-sm border text-[13px] font-medium transition-all active:translate-y-[1px]',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'border-amber-btn bg-amber-btn text-white hover:bg-[#8f3d0f] shadow-[0_1px_2px_rgba(176,76,20,.3)]'
        : 'border-ink/20 bg-shell-hi text-ink-soft hover:border-ink/35 hover:bg-white hover:text-ink',
      className,
    )}
  >
    {children}
  </button>
)

export const Head = ({ t, sub, acts }) => (
  <div className="mb-7 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="text-[24px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">{t}</h1>
      <p className="mt-1.5 text-[13px] leading-[1.75] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)
