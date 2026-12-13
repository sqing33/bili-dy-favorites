import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* 白色花丝：首字母内部的藤蔓装饰 */
export const Filigree = ({ className }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.55">
      <path d="M5 44c1-9 9-12 14-8s1 11-5 9-2-8 4-7" />
      <path d="M43 4c-1 9-9 12-14 8s-1-11 5-9 2 8-4 7" />
      <path d="M5 4c6 2 8 7 5 11" />
      <path d="M43 44c-6-2-8-7-5-11" />
    </g>
    <g fill="currentColor" opacity="0.45">
      <circle cx="9" cy="9" r="1.1" />
      <circle cx="39" cy="39" r="1.1" />
      <circle cx="9" cy="39" r="0.8" />
      <circle cx="39" cy="9" r="0.8" />
    </g>
  </svg>
)

const SIZE = {
  xs: 'h-[20px] w-[20px] text-[12px]',
  sm: 'h-[26px] w-[26px] text-[15px]',
  md: 'h-[38px] w-[38px] text-[23px]',
  lg: 'h-[54px] w-[54px] text-[32px]',
  xl: 'h-[78px] w-[78px] text-[48px]',
}

const TONE = {
  gold: 'ms-foil text-ink',
  lapis: 'ms-lapis text-vellum-hi',
}

/* 泥金首字母：金底或蓝底 + 白色花丝 */
export const Initial = ({ ch, size = 'md', tone = 'gold', className }) => (
  <span
    aria-hidden="true"
    className={cn(
      'ms-initial relative inline-flex shrink-0 items-center justify-center overflow-hidden',
      SIZE[size],
      TONE[tone],
      className
    )}
  >
    <Filigree className="pointer-events-none absolute inset-0 h-full w-full text-white" />
    <span className="relative font-serif font-semibold leading-none">{ch}</span>
  </span>
)

const CORNERS = [
  'left-[7px] top-[7px]',
  'right-[7px] top-[7px]',
  'bottom-[7px] left-[7px]',
  'bottom-[7px] right-[7px]',
]

/* 犊皮纸叶：纸底 + 双框 + 四角金箔小方块 */
export const Folio = ({ children, className, corners = true, ...rest }) => (
  <div {...rest} className={cn('ms-leaf relative', className)}>
    {corners &&
      CORNERS.map((c) => (
        <span
          key={c}
          aria-hidden="true"
          className={cn('ms-foil pointer-events-none absolute h-[5px] w-[5px]', c)}
        />
      ))}
    {children}
  </div>
)

/* 藤蔓饰带：用 pattern 横向无限重复，不随宽度变形 */
export const VineStrip = ({ className }) => {
  const raw = useId()
  const uid = 'msvine' + raw.replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg width="100%" height="10" className={className} aria-hidden="true">
      <defs>
        <pattern id={uid} width="44" height="10" patternUnits="userSpaceOnUse">
          <path
            d="M0 5h4M7 5c4 0 4-3.6 8-3.6s4 7.2 8 7.2 4-3.6 8-3.6 4 3.6 9 3.6"
            stroke="currentColor"
            strokeWidth="0.9"
            fill="none"
            opacity="0.8"
          />
          <path
            d="M15 1.4c1.6 0 2.2 1.4 1.7 2.6M31 8.6c-1.6 0-2.2-1.4-1.7-2.6"
            stroke="currentColor"
            strokeWidth="0.7"
            fill="none"
            opacity="0.65"
          />
          <circle cx="25" cy="8.4" r="1" fill="currentColor" opacity="0.7" />
          <circle cx="39" cy="1.6" r="1" fill="currentColor" opacity="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={`url(#${uid})`} />
    </svg>
  )
}

/* 页首小花饰：两侧卷草收束到中央金菱 */
export const Flourish = ({ className }) => (
  <svg width="132" height="14" viewBox="0 0 132 14" className={className} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.7">
      <path d="M2 7h32c5 0 5-4 10-4" />
      <path d="M130 7h-32c-5 0-5-4-10-4" />
      <path d="M34 7c3 0 4 5 8 5" opacity="0.55" />
      <path d="M98 7c-3 0-4 5-8 5" opacity="0.55" />
    </g>
    <path d="M66 2.2 70 6.2 66 10.2 62 6.2Z" fill="currentColor" />
    <circle cx="48" cy="7" r="1.1" fill="currentColor" opacity="0.8" />
    <circle cx="84" cy="7" r="1.1" fill="currentColor" opacity="0.8" />
  </svg>
)

/* 细密画徽章：青金石底 + 金色玫瑰窗 */
export const Rosette = ({ className, letter = '藏' }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <circle cx="60" cy="60" r="57" fill="none" stroke="#d4af5f" strokeWidth="1" opacity="0.85" />
    <circle
      cx="60"
      cy="60"
      r="52"
      fill="none"
      stroke="#d4af5f"
      strokeWidth="1"
      strokeDasharray="1.5 3.5"
      opacity="0.5"
    />
    <g stroke="#d4af5f" strokeWidth="1" fill="none" opacity="0.75">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <ellipse key={a} cx="60" cy="34" rx="6.5" ry="17" transform={`rotate(${a} 60 60)`} />
      ))}
    </g>
    <g stroke="#efe3c8" strokeWidth="0.8" fill="none" opacity="0.45">
      <path d="M26 92c8-4 9-14 2-17s-12 6-7 11" />
      <path d="M94 28c-8 4-9 14-2 17s12-6 7-11" />
    </g>
    <circle cx="60" cy="60" r="18" fill="#b8913f" stroke="#dcc27c" strokeWidth="1" />
    <circle cx="60" cy="60" r="14" fill="none" stroke="#efe3c8" strokeWidth="0.8" opacity="0.55" />
    <text
      x="60"
      y="65.5"
      textAnchor="middle"
      fontFamily="'Noto Serif CJK SC','Source Han Serif SC',Songti SC,serif"
      fontSize="15"
      fill="#2a2118"
    >
      {letter}
    </text>
  </svg>
)
