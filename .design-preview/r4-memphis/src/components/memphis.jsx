import React from 'react'
import { cn } from '../lib/utils.js'

export const PALETTE = { pink: '#FF3D7F', blue: '#2C5FD4', yellow: '#FFC93C', mint: '#6FD8B0', ink: '#141414' }

/* ---------- Signature 2：越界裁切的几何角标 ---------- */

export function Motif({ kind = 'dots', tone = 'pink', className }) {
  const c = PALETTE[tone] || PALETTE.pink
  const base = 'pointer-events-none absolute'

  if (kind === 'dots') {
    return (
      <span
        aria-hidden
        className={cn(base, 'h-[58px] w-[58px]', className)}
        style={{ backgroundImage: `radial-gradient(${c} 2.2px, transparent 2.4px)`, backgroundSize: '10px 10px' }}
      />
    )
  }
  if (kind === 'checker') {
    return (
      <span
        aria-hidden
        className={cn(base, 'h-[48px] w-[48px] border-[3px] border-ink', className)}
        style={{ backgroundImage: `conic-gradient(${c} 25%, #FFFBF1 0 50%, ${c} 0 75%, #FFFBF1 0)`, backgroundSize: '12px 12px' }}
      />
    )
  }
  if (kind === 'wave') {
    return (
      <svg aria-hidden viewBox="0 0 90 54" className={cn(base, 'h-[40px] w-[66px]', className)} fill="none">
        {[0, 1, 2, 3].map(n => (
          <path
            key={n}
            d={`M0 ${8 + n * 12} Q 7.5 ${1 + n * 12} 15 ${8 + n * 12} T 30 ${8 + n * 12} T 45 ${8 + n * 12} T 60 ${8 + n * 12} T 75 ${8 + n * 12} T 90 ${8 + n * 12}`}
            stroke={c}
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}
      </svg>
    )
  }
  if (kind === 'tri') {
    return (
      <svg aria-hidden viewBox="0 0 100 92" className={cn(base, 'h-[56px] w-[60px]', className)}>
        <polygon points="52,8 96,84 8,84" fill={c} stroke="#141414" strokeWidth="5" strokeLinejoin="round" />
      </svg>
    )
  }
  if (kind === 'ring') {
    return (
      <svg aria-hidden viewBox="0 0 90 90" className={cn(base, 'h-[56px] w-[56px]', className)} fill="none">
        <circle cx="45" cy="45" r="35" stroke={c} strokeWidth="9" />
        <circle cx="45" cy="45" r="16" fill={c} stroke="#141414" strokeWidth="4" />
      </svg>
    )
  }
  return (
    <svg aria-hidden viewBox="0 0 90 90" className={cn(base, 'h-[84px] w-[84px]', className)} stroke={c} strokeWidth="5" strokeLinecap="round">
      {[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
        const r = (a * Math.PI) / 180
        return <line key={a} x1={45 + 15 * Math.cos(r)} y1={45 + 15 * Math.sin(r)} x2={45 + 40 * Math.cos(r)} y2={45 + 40 * Math.sin(r)} />
      })}
      <circle cx="45" cy="45" r="4.5" fill={c} stroke="none" />
    </svg>
  )
}

/* ---------- Signature 1：3px 描边 + 右下硬投影厚板；所有卡片共用 ---------- */

export function Card({
  as: El = 'div',
  className,
  bodyClass,
  children,
  motif,
  motifTone = 'pink',
  motifClass,
  overlay,
  ...rest
}) {
  return (
    <El className={cn('card', className)} {...rest}>
      <span aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[17px]">
        {motif ? <Motif kind={motif} tone={motifTone} className={motifClass || '-right-7 -top-7 rotate-[16deg]'} /> : null}
        {overlay}
      </span>
      <div className={cn('relative z-10', bodyClass)}>{children}</div>
    </El>
  )
}

/* ---------- Signature 3：斜贴条标题 ---------- */

const TAPE = {
  yellow: 'bg-yellow text-ink',
  pink: 'bg-pink text-white',
  blue: 'bg-blue text-white',
  mint: 'bg-mint text-ink',
  paper: 'bg-paper text-ink',
  ink: 'bg-ink text-paper',
}

export function Tape({ children, tone = 'yellow', className }) {
  return (
    <span
      className={cn(
        'inline-flex -rotate-1 items-center gap-1.5 border-[3px] border-ink px-2.5 py-[3px] text-[12.5px] font-extrabold leading-[1.5] shadow-slab-sm',
        TAPE[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------- 按钮 / 标签 ---------- */

const BTN = { pink: 'btn-pink', paper: 'btn-paper', blue: 'btn-blue', ink: 'btn-ink', mint: 'btn-mint' }

export function Btn({ tone = 'paper', small, className, children, ...rest }) {
  return (
    <button type="button" className={cn('btn', BTN[tone], small && 'btn-sm', className)} {...rest}>
      {children}
    </button>
  )
}

const TAG = { paper: 'bg-paper', pink: 'bg-pink-soft', blue: 'bg-blue-soft', yellow: 'bg-yellow-soft', mint: 'bg-mint-soft' }

export function Tag({ children, tone = 'paper' }) {
  return <span className={cn('tag', TAG[tone])}>{children}</span>
}

export function Plat({ p }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full border-2 border-ink px-2 py-[1px] text-[11px] font-extrabold leading-[1.5] text-ink',
        p === 'bili' ? 'bg-blue-soft' : 'bg-pink-soft',
      )}
    >
      {p === 'bili' ? 'B站' : '抖音'}
    </span>
  )
}

/* ---------- Signature 4：波浪线 ---------- */

export function Wave({ className, stroke = '#141414', thickness = 3 }) {
  return (
    <svg className={className} viewBox="0 0 120 14" fill="none" preserveAspectRatio="none" aria-hidden>
      <path
        d="M0 9 Q 7.5 1 15 9 T 30 9 T 45 9 T 60 9 T 75 9 T 90 9 T 105 9 T 120 9"
        stroke={stroke}
        strokeWidth={thickness}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/* ---------- 页头 / 区块头 / 进度条 ---------- */

export function PageHead({ kicker, title, sub, actions, className }) {
  return (
    <header className={cn('mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rotate-45 border-2 border-ink bg-pink" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-ink-mute">{kicker}</span>
        </div>
        <h1 className="text-[28px] font-black leading-[1.2] tracking-tight text-ink sm:text-[31px]">{title}</h1>
        <Wave className="mt-2 h-[9px] w-[136px]" stroke="#FF3D7F" />
        {sub ? <p className="mt-2.5 max-w-[680px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </header>
  )
}

export function Sec({ no, title, aside }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="flex h-[26px] w-[26px] shrink-0 -rotate-3 items-center justify-center border-[2.5px] border-ink bg-blue text-[11.5px] font-black text-white shadow-slab-sm">
        {no}
      </span>
      <h2 className="shrink-0 text-[16.5px] font-black tracking-tight text-ink">{title}</h2>
      <span aria-hidden className="h-[2px] flex-1 bg-ink/15" />
      {aside ? <span className="shrink-0 text-[11px] font-bold text-ink-mute">{aside}</span> : null}
    </div>
  )
}

export function Bar({ v = 0, tone = 'ok', className }) {
  const fill = tone === 'ok' ? 'bg-mint' : tone === 'run' ? 'bg-yellow' : 'bg-pink'
  return (
    <div className={cn('h-[14px] w-full overflow-hidden rounded-full border-[2.5px] border-ink bg-cream-deep', className)}>
      <div className={cn('h-full', fill)} style={{ width: `${Math.max(0, Math.min(100, v))}%` }} />
    </div>
  )
}

export function PlayStack({ className }) {
  return (
    <svg viewBox="0 0 78 74" width="72" height="68" className={className} aria-hidden>
      <rect x="20" y="8" width="48" height="34" rx="7" fill="#2C5FD4" stroke="#141414" strokeWidth="3" />
      <rect x="8" y="24" width="52" height="40" rx="8" fill="#FF3D7F" stroke="#141414" strokeWidth="3" />
      <path d="M29 35.5 L41 43 L29 50.5 Z" fill="#FFFBF1" stroke="#141414" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M54 6 l9 -3" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 14 l9 0" stroke="#141414" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}