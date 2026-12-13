import React from 'react'
import { Clapperboard, ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ---------------- 基础纸页 ---------------- */

export function Sheet({ className = '', children, ...rest }) {
  return (
    <div className={cn('sheet', className)} {...rest}>
      {children}
    </div>
  )
}

/* ---------------- 场记按钮 ---------------- */

export function Btn({ children, primary = false, small = false, className = '', ...p }) {
  return (
    <button
      {...p}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 border font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-all duration-150 active:translate-y-[1px]',
        small ? 'px-2 py-[4px]' : 'px-3 py-[6px]',
        primary
          ? 'border-ink bg-ink text-paper hover:border-marker-red hover:bg-marker-red'
          : 'border-ink bg-paper-card text-ink hover:bg-ink hover:text-paper',
        className
      )}
    >
      {children}
    </button>
  )
}

/* ---------------- 平台标签 ---------------- */

const PLAT_META = {
  bili: { label: 'B站', cls: 'border-marker-blue/50 text-marker-blue' },
  dy: { label: '抖音', cls: 'border-marker-red/50 text-marker-red' },
}

export function Plat({ platform }) {
  const m = PLAT_META[platform] || PLAT_META.bili
  return (
    <span className={cn('inline-flex items-center gap-1 border bg-paper px-1.5 py-[1px] font-mono text-[9px] font-semibold tracking-[0.06em]', m.cls)}>
      <span className="h-[3px] w-[3px] rounded-full bg-current" />
      {m.label}
    </span>
  )
}

export function Tag({ children }) {
  return (
    <span className="border border-rule bg-paper px-1.5 py-[1px] text-[10px] leading-[1.6] text-ink-mute">
      {children}
    </span>
  )
}

/* ---------------- 页头：场记板抬头 ---------------- */

export function PageHead({ kicker = 'STORYBOARD', title, sub, acts, code = 'BOARD 01 / 07', size = 'md' }) {
  return (
    <header className="mb-6">
      <div className="mb-3 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-mute">
        <span className="flex min-w-0 items-center gap-2">
          <span className="h-[5px] w-[5px] shrink-0 bg-marker-red" />
          <span className="truncate">{kicker}</span>
        </span>
        <span className="shrink-0 text-ink-faint">{code} · REV 03</span>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b-2 border-ink pb-3">
        <div className="min-w-0">
          <h1
            className={cn(
              'font-bold leading-[1.32] tracking-[-0.015em] text-ink',
              size === 'lg' ? 'text-[29px]' : size === 'sm' ? 'text-[23px]' : 'text-[26px]'
            )}
          >
            {title}
          </h1>
          {sub && <p className="mt-1.5 max-w-[720px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>}
        </div>
        {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pb-0.5">{acts}</div>}
      </div>
    </header>
  )
}

/* ---------------- 小节头：SHOT NOTES / 01 ---------------- */

export function SecHead({ n, t, aside }) {
  return (
    <div className="mb-3 flex items-baseline gap-2.5 border-b border-rule pb-1.5">
      <span className="font-mono text-[9.5px] font-semibold tracking-[0.16em] text-marker-red">{n}</span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">{t}</span>
      {aside && (
        <span className="ml-auto shrink-0 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-faint">{aside}</span>
      )}
    </div>
  )
}

/* ---------------- 红色场记印章 ---------------- */

export function Stamp({ children, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex -rotate-2 items-center gap-1 border border-marker-red/70 px-2 py-[2px] font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-marker-red',
        className
      )}
    >
      {children}
    </span>
  )
}

/* ---------------- 正文里的 [1] 引用标 ---------------- */

export function Cited({ text }) {
  const parts = text.split(/(\[\d+\])/g)
  return (
    <>
      {parts.map((p, k) =>
        /^\[\d+\]$/.test(p) ? (
          <sup key={k} className="ml-0.5 font-mono text-[8.5px] font-semibold text-marker-red">
            {p}
          </sup>
        ) : (
          <React.Fragment key={k}>{p}</React.Fragment>
        )
      )}
    </>
  )
}

/* ---------------- 场记页脚：全站都有 ---------------- */

export function Continuity({ page = 'SHEET 01' }) {
  return (
    <footer className="mt-12">
      <div className="rule-double pt-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
          <span className="flex items-center gap-1.5">
            <Clapperboard size={10} className="text-ink" />
            W7 · STORYBOARD / 场记表
          </span>
          <span className="hidden sm:block">SHOOT DAY 01 · 2026-11-20</span>
          <span className="flex items-center gap-2">
            <span className="hidden items-center gap-[2px] opacity-70 sm:flex" aria-hidden="true">
              {[2, 1, 3, 1, 2, 1, 3].map((w, i) => (
                <span key={i} className="h-[7px] bg-ink" style={{ width: w }} />
              ))}
            </span>
            <span>{page} · REV 03</span>
            <ArrowRight size={9} className="text-ink-faint" />
          </span>
        </div>
      </div>
    </footer>
  )
}
