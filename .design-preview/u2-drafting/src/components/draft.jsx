import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   U2 · 白底蓝图 White-line Drafting —— 基础件
   全站贯彻的 signature：
   ① 双线框 + 四角 L 角标（.dcard / .cmark）—— 每一张卡片都有
   ② 尺寸标注线（DimH / DimV / DimRow）—— 箭头 + 中断处放数字
   ③ 45° 剖面线（.hatch*）—— 装饰带 / 进度 / 空态 / 导航当前项
   ④ 标注橙 #e07a1f —— 只给「当前导航 / 主按钮 / 关键数字」
   ⑤ 纯线稿 SVG，零填充色块
   ============================================================ */

export function pad(n) {
  return String(n).padStart(2, '0')
}

/* ---------------- 四角 L 形角标 ---------------- */
export function Corners() {
  return (
    <>
      <i aria-hidden className="cmark cmark-tl" />
      <i aria-hidden className="cmark cmark-tr" />
      <i aria-hidden className="cmark cmark-bl" />
      <i aria-hidden className="cmark cmark-br" />
    </>
  )
}

/* ---------------- 尺寸标注线 ---------------- */
function Arrow({ dir }) {
  return (
    <svg width="6" height="7" viewBox="0 0 6 7" aria-hidden className="shrink-0">
      <path d={dir === 'l' ? 'M0 3.5 L6 0 L6 7 Z' : 'M6 3.5 L0 0 L0 7 Z'} fill="currentColor" />
    </svg>
  )
}

export function DimH({ label, className, style }) {
  return (
    <div aria-hidden className={cn('flex items-center text-line/70', className)} style={style}>
      <span className="h-[8px] w-px shrink-0 bg-current" />
      <Arrow dir="l" />
      <span className="h-px min-w-[6px] flex-1 bg-current" />
      <span className="shrink-0 px-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] text-line-hi">
        {label}
      </span>
      <span className="h-px min-w-[6px] flex-1 bg-current" />
      <Arrow dir="r" />
      <span className="h-[8px] w-px shrink-0 bg-current" />
    </div>
  )
}

export function DimV({ label, className }) {
  return (
    <div aria-hidden className={cn('flex flex-col items-center text-line/70', className)}>
      <span className="w-[8px] h-px shrink-0 bg-current" />
      <svg width="7" height="6" viewBox="0 0 7 6" aria-hidden className="shrink-0">
        <path d="M3.5 0 L7 6 L0 6 Z" fill="currentColor" />
      </svg>
      <span className="w-px min-h-[6px] flex-1 bg-current" />
      <span className="shrink-0 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-line-hi [writing-mode:vertical-rl]">
        {label}
      </span>
      <span className="w-px min-h-[6px] flex-1 bg-current" />
      <svg width="7" height="6" viewBox="0 0 7 6" aria-hidden className="shrink-0">
        <path d="M3.5 6 L0 0 L7 0 Z" fill="currentColor" />
      </svg>
      <span className="w-[8px] h-px shrink-0 bg-current" />
    </div>
  )
}

/* 与 12 栏网格对齐的分段尺寸线 */
export function DimRow({ parts, className }) {
  return (
    <div aria-hidden className={cn('flex items-center gap-4', className)}>
      {parts.map((p, i) => (
        <DimH key={p.label + '-' + i} label={p.label} style={{ flex: p.span }} className="min-w-0" />
      ))}
    </div>
  )
}

/* ---------------- 卡片外壳 ---------------- */
export function Card({
  tab, sub, right, children, className, bodyClass = 'p-4',
  as: As = 'div', lift, flat, hatch, ...rest
}) {
  return (
    <As className={cn('dcard flex flex-col', flat && 'dcard-flat', lift && 'dlift', className)} {...rest}>
      <Corners />
      {hatch ? (
        <span aria-hidden className={cn('pointer-events-none absolute h-[24px] w-[46px] hatch-fine', hatch)} />
      ) : null}
      {tab ? (
        <div className="flex items-center gap-2 border-b border-line/25 px-3 py-[7px]">
          <span className="shrink-0 border border-line-hi/55 px-1.5 py-[1px] font-mono text-[10px] font-semibold leading-[1.5] tracking-[0.1em] text-line-hi">
            {tab}
          </span>
          {sub ? <span className="truncate text-[11.5px] font-medium text-ink-soft">{sub}</span> : null}
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {right}
            <span aria-hidden className="hatch-fine h-[9px] w-[16px] shrink-0 border border-line/35" />
          </span>
        </div>
      ) : null}
      <div className={cn('flex min-h-0 flex-1 flex-col', bodyClass)}>{children}</div>
    </As>
  )
}

/* ---------------- 按钮 ---------------- */
export function Btn({ kind = 'line', children, className, ...rest }) {
  return (
    <button type="button" className={cn('dbtn', kind === 'mark' && 'dbtn-mark', className)} {...rest}>
      {children}
    </button>
  )
}

export function Chip({ on, children, className, ...rest }) {
  return (
    <button type="button" className={cn('dchip', on && 'dchip-on', className)} {...rest}>
      {children}
    </button>
  )
}

/* ---------------- 标签 / 平台 ---------------- */
export function Tag({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center border border-line/40 bg-white/40 px-1.5 py-[1px] text-[11px] leading-[1.6] text-ink-soft transition-colors hover:border-line-hi/60 hover:bg-white',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Plat({ p, className }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 border border-line/45 bg-white/40 px-1.5 py-[1px] font-mono text-[10px] leading-[1.6] tracking-[0.06em] text-line-hi',
        className,
      )}
    >
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0">
        {p === 'bili' ? (
          <>
            <rect x="0.6" y="1.8" width="8.8" height="6.4" rx="1.3" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <path d="M4 3.4 L6.6 5 L4 6.6 Z" fill="currentColor" />
          </>
        ) : (
          <>
            <path d="M3.9 7.1 V2.4 L7.4 1.6 V6.2" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round" />
            <circle cx="2.9" cy="7.2" r="1.1" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="6.4" cy="6.3" r="1.1" fill="none" stroke="currentColor" strokeWidth="0.9" />
          </>
        )}
      </svg>
      {p === 'bili' ? 'B站' : '抖音'}
    </span>
  )
}

/* ---------------- 进度：细框 + 剖面线填充 ---------------- */
export function Bar({ v, className, mark }) {
  const pct = Math.max(0, Math.min(100, v))
  return (
    <span className={cn('relative block h-[9px] w-full border border-line/45 bg-white/40', className)}>
      <span
        className={cn('absolute inset-y-0 left-0', mark ? 'hatch-mark' : 'hatch')}
        style={{ width: pct + '%' }}
      />
      {pct > 0 && pct < 100 ? (
        <span className="absolute inset-y-0 w-px bg-line-hi" style={{ left: pct + '%' }} />
      ) : null}
    </span>
  )
}

/* ---------------- 页头 ---------------- */
export function PageHead({ kicker, title, sub, acts, small }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-line/80">
          <span aria-hidden className="h-px w-7 bg-line/50" />
          {kicker}
        </div>
        <h1
          className={cn(
            'mt-2.5 font-semibold tracking-[-0.01em] text-ink',
            small ? 'text-[21px] leading-[1.4]' : 'text-[27px] leading-[1.28]',
          )}
        >
          {title}
        </h1>
        {sub ? <p className="mt-2 max-w-[640px] text-[12.5px] leading-[1.8] text-ink-soft">{sub}</p> : null}
      </div>
      {acts ? <div className="flex flex-wrap items-center gap-2">{acts}</div> : null}
    </header>
  )
}

export function SecHead({ no, t, aside }) {
  return (
    <div className="mb-2.5 flex items-center gap-2.5">
      <span className="font-mono text-[10px] tracking-[0.14em] text-line/75">{no}</span>
      <h2 className="text-[14px] font-semibold text-ink">{t}</h2>
      <span aria-hidden className="h-px flex-1 bg-line/25" />
      {aside ? <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">{aside}</span> : null}
    </div>
  )
}

/* ---------------- 大数字 ---------------- */
export function BigNum({ children, hot, className }) {
  return (
    <span
      className={cn(
        'font-mono text-[28px] font-semibold leading-none tracking-[-0.02em]',
        hot ? 'text-mark' : 'text-ink/35',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------------- 空态 ---------------- */
export function Empty({ children }) {
  return (
    <div className="flex items-center justify-center border border-dashed border-line/45 px-4 py-10">
      <span className="hatch-wide border border-line/40 bg-white/50 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.14em] text-ink-mute">
        {children}
      </span>
    </div>
  )
}

/* ---------------- 键值行 ---------------- */
export function KV({ k, v, last }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 py-2.5', !last && 'border-b border-line/20')}>
      <span className="shrink-0 text-[11.5px] text-ink-mute">{k}</span>
      <span className="truncate text-right font-mono text-[11.5px] text-ink">{v}</span>
    </div>
  )
}

/* ---------------- 小节标注（带引线的注释） ---------------- */
export function Leader({ children, className }) {
  return (
    <div className={cn('flex items-start gap-2', className)}>
      <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden className="mt-[5px] shrink-0 text-line/60">
        <path d="M0.5 9.5 L5 1.5 L13.5 1.5" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="0.9" cy="9.1" r="1.1" fill="currentColor" />
      </svg>
      <span className="text-[11.5px] leading-[1.75] text-ink-soft">{children}</span>
    </div>
  )
}
