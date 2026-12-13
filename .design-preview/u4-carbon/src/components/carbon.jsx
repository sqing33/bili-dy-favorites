import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   U4 · 复写纸 Carbon Copy —— 材质组件
   ① .cc / .cc::before  每张卡背后错位 3px 的蓝色碳副本
   ② Sheet 抬头         表单 A-01 + 虚线延伸 + ///
   ③ Clip               回形针夹在卡片上沿
   ④ Stamp / cc-type    橡皮图章日期 + 打字机等宽字段
   ⑤ SheetStack / Nib   复写纸叠 + 笔尖（侧栏角落）
   ============================================================ */

export function pad(n) {
  return String(n).padStart(2, '0')
}

/* ---------------- ③ 回形针 ---------------- */
export function Clip({ className }) {
  return (
    <svg
      viewBox="0 0 14 26"
      aria-hidden
      className={cn('h-[26px] w-[14px]', className)}
      fill="none"
    >
      <path
        d="M10 7.5 V20.5 a3.5 3.5 0 0 1 -7 0 V6 a2.5 2.5 0 0 1 5 0 v13.5 a1.3 1.3 0 0 1 -2.6 0 V9"
        stroke="#7d90ad"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 7.5 V20.5 a3.5 3.5 0 0 1 -7 0 V6 a2.5 2.5 0 0 1 5 0 v13.5 a1.3 1.3 0 0 1 -2.6 0 V9"
        stroke="#2b2b2f"
        strokeWidth="0.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.35"
      />
    </svg>
  )
}

/* ---------------- ② 抬头零件 ---------------- */
export function Slashes({ className }) {
  return (
    <span aria-hidden className={cn('cc-slash shrink-0', className)}>
      ///
    </span>
  )
}

export function SheetMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('h-[22px] w-[22px]', className)} fill="none">
      <rect x="7.5" y="2.5" width="14" height="17" rx="1.5" fill="#a9b8ce" opacity="0.55" />
      <rect x="4.5" y="5" width="14" height="17" rx="1.5" fill="#c3cede" opacity="0.8" />
      <rect x="1.5" y="7.5" width="14" height="14" rx="1.5" fill="#f7f5f0" stroke="#7d90ad" strokeWidth="1.2" />
      <path d="M4.5 11.5 H12 M4.5 14.5 H12 M4.5 17.5 H9" stroke="#7d90ad" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

/* ---------------- ④ 橡皮图章 ---------------- */
export function Stamp({ children, className, small }) {
  return (
    <span
      className={cn(
        'cc-stamp self-start',
        small ? 'cc-stamp-sm px-1.5 py-[2px] text-[9.5px]' : 'px-2.5 py-[3px] text-[11px]',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------------- ① 卡片外壳 ---------------- */
export function Sheet({
  no,
  title,
  titleRight,
  right,
  sub,
  children,
  className,
  faceClass,
  bodyClass = 'p-3.5',
  as: As = 'div',
  lift,
  tint,
  clip = true,
  ...rest
}) {
  return (
    <As className={cn('cc flex flex-col', lift && 'cc-lift', className)} {...rest}>
      <div className={cn('cc-face flex flex-1 flex-col', tint && 'cc-face-tint', faceClass)}>
        {clip ? (
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[-13px] z-20 -translate-x-1/2 -rotate-[6deg]"
          >
            <Clip />
          </span>
        ) : null}

        {no || title ? (
          <div className="cc-head px-3.5 pb-2 pt-2.5">
            <div className="flex items-center gap-2">
              {no ? <span className="cc-no">{no}</span> : null}
              <span aria-hidden className="cc-hr h-px min-w-[12px] flex-1" />
              {right ? <span className="flex shrink-0 items-center gap-2">{right}</span> : null}
              <Slashes />
            </div>
            {title ? (
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span role="heading" aria-level={3} className="cc-title text-[15px] font-bold leading-[1.45]">
                  {title}
                </span>
                {sub ? <span className="text-[11px] leading-[1.6] text-faint">{sub}</span> : null}
                {titleRight ? <span className="ml-auto flex shrink-0 items-center gap-2">{titleRight}</span> : null}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={cn('flex min-h-0 flex-1 flex-col', bodyClass)}>{children}</div>
      </div>
    </As>
  )
}

/* ---------------- 按钮 ---------------- */
export function Btn({ kind = 'plain', children, className, ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        'cc-btn shrink-0 rounded-[2px] px-3 py-[6px] text-[12px] font-medium',
        kind === 'primary' && 'cc-btn-primary',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ---------------- 标签 / 平台 ---------------- */
export function Tag({ children, className }) {
  return (
    <span className={cn('cc-tag rounded-[2px] px-1.5 py-[1px] text-[11px] leading-[1.6]', className)}>
      {children}
    </span>
  )
}

const PLAT_TONE = {
  bili: 'border-[#b9c6da] bg-[#eef1f7] text-[#3f5f8f]',
  dy: 'border-[#d5d0c4] bg-[#f3f1ea] text-[#57544e]',
}

export function Plat({ p, className }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-[2px] border px-1.5 py-[1px] font-mono text-[9.5px] leading-[1.6] tracking-[0.08em]',
        p === 'bili' ? PLAT_TONE.bili : PLAT_TONE.dy,
        className,
      )}
    >
      {p === 'bili' ? 'B站' : '抖音'}
    </span>
  )
}

/* ---------------- 复选框 ---------------- */
export function Check({ on, className }) {
  return (
    <span
      className={cn(
        'cc-box flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-[1px]',
        on && 'cc-box-on',
        className,
      )}
    >
      {on ? (
        <svg viewBox="0 0 12 12" aria-hidden className="h-[11px] w-[11px]" fill="none">
          <path
            d="M2 6.3 L4.7 9 L10 2.6"
            stroke="#3f5f8f"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </span>
  )
}

/* ---------------- 进度尺 ---------------- */
export function Bar({ v, tone = 'carbon', className }) {
  const w = Math.max(0, Math.min(100, v))
  return (
    <span className={cn('cc-track block h-[7px] w-full overflow-hidden rounded-[1px]', className)}>
      <span
        className={cn('block h-full', tone === 'carbon' ? 'cc-fill' : 'cc-fill-ink')}
        style={{ width: w + '%' }}
      />
    </span>
  )
}

/* ---------------- 关键数字（碳蓝只用在这里） ---------------- */
export function Num({ children, className, off }) {
  return (
    <span
      className={cn(
        'font-mono font-bold leading-none tracking-tight',
        off ? 'text-faint' : 'text-carbon',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------------- 打字机字段行 ---------------- */
export function Field({ k, v, last, mono = true }) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-3 py-2',
        !last && 'border-b border-hair',
      )}
    >
      <span className="shrink-0 text-[11.5px] leading-[1.7] text-faint">{k}</span>
      <span
        className={cn(
          'truncate text-right text-[11.5px] leading-[1.7] text-ink',
          mono && 'font-mono',
        )}
      >
        {v}
      </span>
    </div>
  )
}

/* ---------------- 小节标题 ---------------- */
export function SecHead({ no, t, aside }) {
  return (
    <div className="mb-2.5 flex items-center gap-2.5">
      <span className="cc-no shrink-0">{no}</span>
      <h2 className="cc-title shrink-0 text-[14.5px] font-bold leading-[1.5]">{t}</h2>
      <span aria-hidden className="cc-dash h-px min-w-[16px] flex-1" />
      {aside ? <span className="shrink-0 font-mono text-[10px] text-faint">{aside}</span> : null}
    </div>
  )
}

/* ---------------- 页头 ---------------- */
export function PageHead({ kicker, title, sub, acts, stamp, serial = 'No. KB-000417' }) {
  return (
    <header className="mb-6 animate-sheet-in">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-[260px] flex-1">
          <div className="flex items-center gap-2.5">
            <span className="cc-no">{kicker}</span>
            <span aria-hidden className="cc-hr h-px w-12" />
          </div>
          <h1 className="cc-title mt-2 text-[28px] font-bold leading-[1.25] sm:text-[32px]">
            {title}
          </h1>
          {sub ? (
            <p className="mt-2.5 max-w-[620px] text-[12.5px] leading-[1.85] text-soft">{sub}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2.5 pr-1 pt-1">
          <span className="rounded-[2px] border border-dashed border-rule px-2 py-[3px] font-mono text-[9.5px] tracking-[0.14em] text-faint">
            {serial}
          </span>
          {stamp ? <Stamp className="animate-stamp-in">{stamp}</Stamp> : null}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span aria-hidden className="cc-dash h-px min-w-[24px] flex-1" />
        {acts ? <span className="flex shrink-0 flex-wrap items-center gap-2">{acts}</span> : null}
      </div>
    </header>
  )
}

/* ---------------- 封面：视频帧的蓝色碳印 ---------------- */
export function Cover({ seed, platform, duration, className }) {
  const n = Number(seed) || 1
  const bars = [0, 1, 2, 3, 4, 5].map((k) => ({
    x: 6 + k * 26,
    h: 16 + ((n * 9 + k * 17) % 30),
  }))
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[2px] border border-[#c8d2e0] bg-[#eaeef5]',
        className,
      )}
    >
      <svg
        viewBox="0 0 160 90"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id={'cg' + seed} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#eef2f8" />
            <stop offset="100%" stopColor="#d5dde9" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="160" height="90" fill={'url(#cg' + seed + ')'} />
        <circle cx={30 + ((n * 13) % 90)} cy="30" r="13" fill="#f7f5f0" opacity="0.8" />
        {bars.map((b, k) => (
          <rect
            key={k}
            x={b.x}
            y={72 - b.h}
            width="17"
            height={b.h}
            fill="#7d90ad"
            opacity={0.2 + ((k + n) % 3) * 0.09}
          />
        ))}
        <rect x="0" y="72" width="160" height="18" fill="#7d90ad" opacity="0.26" />
        <g stroke="#3f5f8f" strokeWidth="0.4" opacity="0.16">
          {Array.from({ length: 15 }).map((_, k) => (
            <line key={k} x1="0" y1={k * 6 + 2} x2="160" y2={k * 6 + 2} />
          ))}
        </g>
      </svg>

      <span className="absolute left-0 top-0 flex items-center gap-1 border-b border-r border-[#c8d2e0] bg-[#f7f5f0]/90 px-1.5 py-[2px] font-mono text-[9px] tracking-[0.1em] text-[#3f5f8f]">
        {platform === 'bili' ? 'BILI' : 'DOUYIN'}
      </span>
      <span className="absolute bottom-0 right-0 border-l border-t border-[#c8d2e0] bg-[#f7f5f0]/90 px-1.5 py-[2px] font-mono text-[9.5px] text-ink">
        {duration}
      </span>
      <span className="absolute left-1/2 top-1/2 flex h-[26px] w-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#7d90ad] bg-[#f7f5f0]/80">
        <svg viewBox="0 0 10 12" aria-hidden className="ml-[1px] h-[11px] w-[9px]">
          <path d="M0.5 0.8 L9 6 L0.5 11.2 Z" fill="#55637a" />
        </svg>
      </span>
    </div>
  )
}

/* ---------------- ⑤ 角落装置：复写纸叠 + 笔尖 ---------------- */
export function SheetStack({ className }) {
  return (
    <svg viewBox="0 0 156 96" aria-hidden className={cn('block w-full', className)} fill="none">
      <g transform="rotate(-7 78 50)">
        <rect x="30" y="30" width="96" height="58" rx="2" fill="#8fa5c2" opacity="0.5" />
        <rect x="24" y="25" width="96" height="58" rx="2" fill="#a9b8ce" opacity="0.65" />
        <rect x="18" y="20" width="96" height="58" rx="2" fill="#c3cede" opacity="0.85" />
        <rect
          x="12"
          y="15"
          width="96"
          height="58"
          rx="2"
          fill="#f7f5f0"
          stroke="#7d90ad"
          strokeWidth="1.2"
        />
        <text
          x="22"
          y="36"
          fill="#3f5f8f"
          fontFamily="ui-monospace, Menlo, monospace"
          fontSize="8.5"
          letterSpacing="1.4"
        >
          CARBON COPY
        </text>
        <text
          x="22"
          y="50"
          fill="#57544e"
          fontFamily="ui-monospace, Menlo, monospace"
          fontSize="8"
          letterSpacing="1.2"
        >
          NO. 2 / 3 / 4
        </text>
        <path d="M22 58 H72 M22 64 H60" stroke="#a9b8ce" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function Nib({ className }) {
  return (
    <svg viewBox="0 0 46 46" aria-hidden className={cn('h-[46px] w-[46px]', className)} fill="none">
      <g transform="rotate(28 23 23)">
        <path
          d="M23 3 C30 13 35 21 35 28 A12 12 0 0 1 11 28 C11 21 16 13 23 3 Z"
          fill="#9aa8bd"
          stroke="#4d5766"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M23 13 V39" stroke="#4d5766" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="23" cy="21" r="3.1" fill="#f7f5f0" stroke="#4d5766" strokeWidth="1.2" />
        <path d="M23 39 A12 12 0 0 1 18.5 37.6 L23 30 Z" fill="#2b2b2f" opacity="0.75" />
        <path d="M14 27 A12 12 0 0 1 20 16" stroke="#f7f5f0" strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/* ---------------- 空态 ---------------- */
export function Empty({ children }) {
  return (
    <div className="flex items-center justify-center rounded-[2px] border border-dashed border-rule px-4 py-10">
      <span className="cc-no">{children}</span>
    </div>
  )
}
