import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   R6 · POP ART 组件件
   signature 全站复用：
   ① pop-card  —— 3px 黑墨框 + 硬黑偏移投影
   ② Card 抬头 —— 网点底 + 黑墨 tab 标签 + 右上双斜线
   ③ Burst     —— clip-path 星爆贴纸（关键数字 / 编号）
   ④ dots-*    —— 只出现在装饰带与标题底
   ⑤ bubble-*  —— 只用 border-radius 拼出的漫画气泡
   ============================================================ */

const HEAD_BG = { sun: 'bg-sun', sky: 'bg-sky', red: 'bg-red', ink: 'bg-ink', paper: 'bg-paper', cream: 'bg-cream' }
const HEAD_DOTS = { sun: 'dots-w', sky: 'dots-w', red: 'dots-w', ink: 'dots-w', paper: 'dots-k', cream: 'dots-k' }
const HEAD_FG = { sun: 'text-ink', sky: 'text-paper', red: 'text-paper', ink: 'text-paper', paper: 'text-ink', cream: 'text-ink' }

const FILL = { red: 'bg-red', sun: 'bg-sun', sky: 'bg-sky', ink: 'bg-ink' }
const FG = { red: 'text-paper', sun: 'text-ink', sky: 'text-paper', ink: 'text-paper' }

export function pad(n) {
  return String(n).padStart(2, '0')
}

/* 右上角的漫画速度线 // */
export function Slash({ className }) {
  return (
    <svg viewBox="0 0 20 12" aria-hidden className={cn('h-[9px] w-[15px] shrink-0', className)}>
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M3.2 10.5 L6.8 1.8" />
        <path d="M9.4 10.5 L13 1.8" />
        <path d="M15.6 10.5 L18.2 4.4" />
      </g>
    </svg>
  )
}

/* 星爆贴纸：黑边靠底下一层放大 8% 的黑星实现 */
export function Burst({ children, tone = 'red', className, textClass }) {
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center', className)}>
      <span aria-hidden className="burst absolute inset-0 bg-ink" style={{ transform: 'scale(1.09)' }} />
      <span aria-hidden className={cn('burst absolute inset-0', FILL[tone])} />
      <span className={cn('relative z-10 font-display font-black leading-none', FG[tone], textClass)}>{children}</span>
    </span>
  )
}

/* 卡片外壳：抬头带永远是「网点底 + 黑墨 tab + 双斜线」 */
export function Card({ tab, tone = 'sun', sub, right, children, className, bodyClass = 'p-4', as: As = 'div', lift, ...rest }) {
  const isInk = tone === 'ink'
  return (
    <As className={cn('pop-card flex flex-col rounded-[10px]', lift && 'pop-lift', className)} {...rest}>
      {tab ? (
        <div
          className={cn(
            'flex items-center gap-2 rounded-t-[7px] border-b-[3px] border-ink px-2.5 py-[7px]',
            HEAD_BG[tone],
            HEAD_DOTS[tone],
            HEAD_FG[tone],
          )}
        >
          <span
            className={cn(
              'shrink-0 rounded-[3px] px-1.5 py-[2px] font-mono text-[9.5px] font-black tracking-[0.14em]',
              isInk ? 'bg-paper text-ink' : 'bg-ink text-paper',
            )}
          >
            {tab}
          </span>
          {sub ? <span className="truncate text-[11.5px] font-bold opacity-85">{sub}</span> : null}
          <span className="ml-auto flex shrink-0 items-center gap-2.5">
            {right}
            <Slash className="opacity-80" />
          </span>
        </div>
      ) : null}
      <div className={cn('flex min-h-0 flex-1 flex-col', bodyClass)}>{children}</div>
    </As>
  )
}

/* 按钮 */
export function Btn({ kind = 'paper', children, className, ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        'pop-btn inline-flex items-center justify-center gap-1.5 rounded-[6px] px-3.5 py-[7px] text-[12px] font-black tracking-[0.01em]',
        kind === 'red' && 'pop-btn-red',
        kind === 'ink' && 'pop-btn-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Tag({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[3px] border-[2px] border-ink bg-paper px-1.5 py-[1px] text-[11px] font-bold leading-[1.5] text-ink transition-colors hover:bg-sun',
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
        'inline-flex shrink-0 items-center gap-1 rounded-[3px] border-[2px] border-ink px-1.5 py-[1px] font-mono text-[9.5px] font-black tracking-[0.08em]',
        p === 'bili' ? 'bg-sky text-paper' : 'bg-ink text-paper',
        className,
      )}
    >
      {p === 'bili' ? 'B站' : '抖音'}
    </span>
  )
}

/* 页头：黄底黑框标题牌 —— 每页都挂 */
export function PageHead({ kicker, title, sub, acts, small }) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <div className="mb-2.5 flex items-center gap-2">
          <span className="rounded-[3px] bg-ink px-1.5 py-[2px] font-mono text-[9.5px] font-black tracking-[0.2em] text-paper">
            {kicker}
          </span>
          <Slash className="text-ink/45" />
        </div>
        <h1 className="flex">
          <span
            className={cn(
              'pop-plate inline-block max-w-full border-[3px] border-ink bg-sun px-2.5 py-1 font-display font-black leading-[1.28] tracking-tight text-ink',
              small ? 'text-[21px]' : 'text-[29px]',
            )}
          >
            {title}
          </span>
        </h1>
        {sub ? <p className="mt-3 max-w-[660px] text-[12.5px] leading-[1.8] text-soft">{sub}</p> : null}
      </div>
      {acts ? <div className="flex flex-wrap items-center gap-2.5 pt-1">{acts}</div> : null}
    </header>
  )
}

/* 小节标题：黑方块编号 + 虚线尺 + 右侧计数 */
export function SecHead({ no, t, aside }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[3px] border-[3px] border-ink bg-ink font-mono text-[10px] font-black text-paper">
        {no}
      </span>
      <h2 className="shrink-0 text-[14.5px] font-black tracking-tight text-ink">{t}</h2>
      <span aria-hidden className="dots-k h-[9px] flex-1 rounded-full border-[2px] border-ink" />
      {aside ? <span className="shrink-0 font-mono text-[10px] font-bold tracking-[0.1em] text-ink/55">{aside}</span> : null}
    </div>
  )
}

export function Bar({ v, tone = 'red', className }) {
  return (
    <div
      className={cn('pop-bar rounded-[2px]', className)}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: v + '%' }} className={tone === 'ink' ? 'is-ink' : undefined} />
    </div>
  )
}

/* 封面：纯 SVG 几何拼贴，无位图无外链 */
export function Cover({ seed = '1', platform = 'bili', duration, className }) {
  const uid = 'c' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const v = Math.abs(Number(seed) || 0) % 3
  const field = platform === 'bili' ? '#2a6fdb' : '#e63946'

  return (
    <div className={cn('relative overflow-hidden rounded-[7px] border-[3px] border-ink bg-cream', className)}>
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>
        <defs>
          <pattern id={uid + 'd'} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.9" fill="#fffdf6" opacity="0.42" />
          </pattern>
        </defs>
        <rect width="400" height="220" fill={field} />
        <rect width="400" height="220" fill={'url(#' + uid + 'd)'} />

        {v === 0 ? (
          <g>
            <circle cx="296" cy="82" r="56" fill="#ffd23f" stroke="#141414" strokeWidth="4" />
            <path d="M0 170 L118 96 L214 170 Z" fill="#141414" />
            <path d="M118 170 L252 110 L364 170 Z" fill="#fffdf6" stroke="#141414" strokeWidth="4" strokeLinejoin="round" />
            <rect x="0" y="168" width="400" height="52" fill="#141414" />
            <g stroke="#141414" strokeWidth="5" strokeLinecap="round">
              <path d="M26 38 L64 54" />
              <path d="M18 76 L58 82" />
              <path d="M32 114 L70 106" />
            </g>
          </g>
        ) : null}

        {v === 1 ? (
          <g>
            <polygon
              points="200,22 226,84 294,66 252,118 306,158 230,148 200,200 170,148 94,158 148,118 106,66 174,84"
              fill="#ffd23f"
              stroke="#141414"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="200" cy="106" r="26" fill="#fffdf6" stroke="#141414" strokeWidth="4" />
            <rect x="0" y="176" width="400" height="44" fill="#141414" />
            <g stroke="#fffdf6" strokeWidth="4" strokeLinecap="round">
              <path d="M24 198 L92 198" />
              <path d="M112 198 L150 198" />
              <path d="M250 198 L318 198" />
              <path d="M338 198 L376 198" />
            </g>
          </g>
        ) : null}

        {v === 2 ? (
          <g>
            <g fill="#141414" opacity="0.22">
              <rect x="-60" y="10" width="26" height="300" transform="rotate(22 0 110)" />
              <rect x="-20" y="10" width="26" height="300" transform="rotate(22 0 110)" />
              <rect x="20" y="10" width="26" height="300" transform="rotate(22 0 110)" />
              <rect x="60" y="10" width="26" height="300" transform="rotate(22 0 110)" />
            </g>
            <circle cx="128" cy="108" r="56" fill="#fffdf6" stroke="#141414" strokeWidth="4" />
            <circle cx="128" cy="108" r="26" fill="#ffd23f" stroke="#141414" strokeWidth="4" />
            <path d="M262 178 L292 68 L322 178 Z" fill="#141414" />
            <path d="M292 68 L292 42" stroke="#141414" strokeWidth="5" strokeLinecap="round" />
            <rect x="0" y="176" width="400" height="44" fill="#141414" />
            <path d="M0 176 L400 176" stroke="#141414" strokeWidth="0" />
          </g>
        ) : null}
      </svg>

      <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-[3px] border-[2px] border-ink bg-paper px-1.5 py-[2px] font-mono text-[9px] font-black tracking-[0.1em] text-ink">
        <span className={cn('h-[7px] w-[7px] rounded-full', platform === 'bili' ? 'bg-sky' : 'bg-red')} />
        {platform === 'bili' ? 'BILIBILI' : 'DOUYIN'}
      </span>
      {duration ? (
        <span className="absolute bottom-2 right-2 rounded-[3px] border-[2px] border-ink bg-sun px-1.5 py-[2px] font-mono text-[10px] font-black text-ink">
          {duration}
        </span>
      ) : null}
    </div>
  )
}
