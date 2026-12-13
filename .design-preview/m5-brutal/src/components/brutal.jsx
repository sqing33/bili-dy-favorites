import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   M5 · Bento × 新粗野主义 —— 组件语言
   signature：3px 黑边 + 5px 硬投影 + 实色块拼贴 + 按下位移
   统一规格：卡片边 3px，贴纸边 2px，卡间距 16px，圆角 ≤4px
   ============================================================ */

/* 色板 → 类名映射（写死字面量，保证 Tailwind JIT 能扫到） */
export const TONE_BG = {
  yellow: 'bg-pop-yellow',
  blue: 'bg-pop-blue',
  pink: 'bg-pop-pink',
  green: 'bg-pop-green',
  white: 'bg-white',
  ink: 'bg-ink',
}

/* ---------------- 硬边卡片：3px 黑边 + 5px 硬投影 ---------------- */
export const BCard = ({
  as: Tag = 'div', size = 'hard', press = false, className = '', children, ...rest
}) => (
  <Tag
    {...rest}
    className={cn(
      'border-3 border-ink bg-white',
      size === 'none' ? '' : size === 'sm' ? 'shadow-hard-sm' : 'shadow-hard',
      press && 'press',
      className,
    )}
  >
    {children}
  </Tag>
)

/* ---------------- 实色拼贴格子：纯色块 + 黑边硬影 ---------------- */
export const SolidCell = ({
  as: Tag = 'div', tone = 'yellow', press = false, className = '', children, ...rest
}) => (
  <Tag
    {...rest}
    className={cn('border-3 border-ink shadow-hard', TONE_BG[tone], press && 'press', className)}
  >
    {children}
  </Tag>
)

/* ---------------- 贴纸标签：2px 黑边 + 实色底 + 极小圆角 ---------------- */
export const Sticker = ({ tone = 'white', className = '', children, ...rest }) => (
  <span
    {...rest}
    className={cn(
      'inline-flex items-center gap-1 rounded-[3px] border-2 border-ink px-1.5 py-[1px]',
      'text-[11px] font-bold leading-[1.5] tracking-[0.01em]',
      tone === 'ink' ? 'bg-ink text-white' : cn(TONE_BG[tone], 'text-ink'),
      className,
    )}
  >
    {children}
  </span>
)

/* ---------------- 按钮：黑边 + 硬投影 + 按下位移 ---------------- */
export const Btn = ({
  children, primary = false, tone, small = false, className = '', ...p
}) => (
  <button
    {...p}
    className={cn(
      'press inline-flex items-center justify-center gap-1.5 border-3 border-ink font-extrabold tracking-[-0.01em] text-ink',
      small ? 'px-2.5 py-1 text-[12px] shadow-hard-sm' : 'px-3.5 py-1.5 text-[13px] shadow-hard',
      primary ? 'bg-pop-yellow' : tone ? TONE_BG[tone] : 'bg-white',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 进度条：黑边凹槽 + 实色填充 ---------------- */
export const Bar = ({ v, tone = 'green', className = '' }) => (
  <div className={cn('h-[15px] w-full border-2 border-ink bg-white p-[2px]', className)}>
    <div className={cn('h-full', TONE_BG[tone])} style={{ width: `${v}%` }} />
  </div>
)

/* ---------------- 小节标题：黑方块 + 粗标签 + 细分隔 ---------------- */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="flex shrink-0 items-center gap-2">
      <span className="h-[15px] w-[7px] bg-ink" />
      <span className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink">{t}</span>
    </span>
    <span className="h-[3px] flex-1 bg-ink/15" />
    {aside && <span className="shrink-0 font-mono text-[11px] font-bold text-ink/55">{aside}</span>}
  </div>
)

/* ---------------- 页头：超粗大标题 + 紧字距 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="text-[34px] font-extrabold leading-[1.15] tracking-[-0.035em] text-ink">{t}</h1>
      <p className="mt-2.5 max-w-[620px] text-[13px] leading-[1.8] text-ink/70">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2.5 pt-1.5">{acts}</div>
  </div>
)

/* ---------------- Memphis 装饰件（黑白，不额外加色） ---------------- */
export const Dots = ({ className = '' }) => <span aria-hidden className={cn('dots block', className)} />

export const Stripes = ({ className = '' }) => <span aria-hidden className={cn('stripes block', className)} />

export const Zigzag = ({ className = '' }) => (
  <svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden className={cn('block', className)}>
    <polyline
      points="0,9 10,3 20,9 30,3 40,9 50,3 60,9 70,3 80,9 90,3 100,9 110,3 120,9"
      fill="none" stroke="#0a0a0a" strokeWidth="3"
    />
  </svg>
)
