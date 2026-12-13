import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* 玻璃宝石色：light = 迎光面，base = 主体，deep = 背光，lit = 文字用浅色 */
export const GLASS = {
  ruby: { light: '#c76b79', base: '#8e2030', deep: '#4b0f19', lit: '#d08b96' },
  sapphire: { light: '#7d9bd2', base: '#1f3f7a', deep: '#122544', lit: '#b7c8ea' },
  emerald: { light: '#6fb298', base: '#1f5c46', deep: '#0f3325', lit: '#a8d2c2' },
  amber: { light: '#e3ba6e', base: '#b8862f', deep: '#684714', lit: '#e2bd79' },
  violet: { light: '#a68bcb', base: '#4a2f6b', deep: '#28163d', lit: '#c4b1de' },
}

export const BANDS = {
  five: ['ruby', 'sapphire', 'emerald', 'amber', 'violet'],
  warm: ['ruby', 'amber', 'violet', 'emerald'],
  cool: ['sapphire', 'violet', 'emerald', 'amber'],
  mixed: ['emerald', 'amber', 'ruby', 'sapphire', 'violet'],
  deep: ['sapphire', 'emerald', 'ruby', 'amber'],
  trio: ['ruby', 'sapphire', 'amber'],
}

/* 把若干宝石色拼成一条带铅条的硬边渐变 */
export function segGradient(tones) {
  const n = tones.length
  const stops = []
  tones.forEach((tone, i) => {
    const g = GLASS[tone]
    const s = (100 / n) * i
    const e = (100 / n) * (i + 1)
    stops.push(`#0a0b0e ${s.toFixed(2)}%`)
    stops.push(`#0a0b0e ${(s + 0.8).toFixed(2)}%`)
    stops.push(`${g.light} ${(s + 1.4).toFixed(2)}%`)
    stops.push(`${g.base} ${(s + (e - s) * 0.52).toFixed(2)}%`)
    stops.push(`${g.deep} ${(e - 1.4).toFixed(2)}%`)
    stops.push(`#0a0b0e ${(e - 0.4).toFixed(2)}%`)
  })
  return `linear-gradient(90deg, ${stops.join(', ')})`
}

export function GlassBand({ tones = BANDS.five, rail = false, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(rail ? 'glass-rail' : 'glass-band', className)}
      style={{ '--segs': segGradient(tones) }}
    />
  )
}

/* 尖拱小窗：图标 / 序号 */
export function Arch({ tone = 'amber', children, className = '', innerClassName = '' }) {
  const g = GLASS[tone]
  return (
    <span className={cn('arch-frame inline-flex items-center justify-center bg-[#0a0b0e] p-[2px]', className)}>
      <span
        className={cn('arch-glass flex h-full w-full items-center justify-center', innerClassName)}
        style={{
          backgroundImage: `linear-gradient(165deg, ${g.lit} 0%, ${g.light} 22%, ${g.base} 58%, ${g.deep} 100%)`,
        }}
      >
        {children}
      </span>
    </span>
  )
}

/* 共享玻璃渐变 defs（每个实例一套唯一 id） */
function GlassDefs({ id }) {
  return (
    <defs>
      <radialGradient id={`${id}-halo`} cx="50%" cy="40%" r="62%">
        <stop offset="0%" stopColor="#ffe9bd" stopOpacity="0.2" />
        <stop offset="58%" stopColor="#ffdf9e" stopOpacity="0.07" />
        <stop offset="100%" stopColor="#ffdf9e" stopOpacity="0" />
      </radialGradient>
      {Object.entries(GLASS).map(([name, g]) => (
        <radialGradient key={name} id={`${id}-${name}`} cx="34%" cy="24%" r="88%">
          <stop offset="0%" stopColor={g.light} />
          <stop offset="46%" stopColor={g.base} />
          <stop offset="100%" stopColor={g.deep} />
        </radialGradient>
      ))}
    </defs>
  )
}

const ARCH_OUTER = 'M26 388 L26 172 C26 92 96 46 180 22 C264 46 334 92 334 172 L334 388 Z'
const ARCH_MID = 'M38 380 L38 176 C38 102 104 60 180 38 C256 60 322 102 322 176 L322 380 Z'
const ARCH_INNER = 'M48 372 L48 180 C48 110 110 70 180 50 C250 70 312 110 312 180 L312 372 Z'

/* 玫瑰窗：哥特尖拱框内的十二瓣圆窗 */
export function RoseWindow({ className = '' }) {
  const raw = useId()
  const id = `rose-${raw.replace(/:/g, '')}`
  const cx = 180
  const cy = 178
  const tones = ['ruby', 'sapphire', 'emerald', 'amber', 'violet']
  const point = (r, a) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`

  const petals = Array.from({ length: 12 }, (_, i) => {
    const r1 = 46
    const r2 = 105
    const a1 = ((-90 + i * 30) * Math.PI) / 180
    const a2 = ((-90 + (i + 1) * 30) * Math.PI) / 180
    return {
      tone: tones[i % tones.length],
      d: `M ${point(r1, a1)} A ${r1} ${r1} 0 0 1 ${point(r1, a2)} L ${point(r2, a2)} A ${r2} ${r2} 0 0 0 ${point(r2, a1)} Z`,
    }
  })

  const studs = Array.from({ length: 12 }, (_, i) => {
    const a = ((-90 + 15 + i * 30) * Math.PI) / 180
    return { x: cx + 78 * Math.cos(a), y: cy + 78 * Math.sin(a) }
  })

  const star = Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 === 0 ? 21 : 7
    const a = ((-90 + i * 22.5) * Math.PI) / 180
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

  const lancets = [
    { x: 103, tone: 'ruby' },
    { x: 157, tone: 'sapphire' },
    { x: 211, tone: 'amber' },
  ]

  return (
    <svg
      viewBox="0 0 360 400"
      role="img"
      aria-label="哥特式玫瑰窗"
      className={cn('block h-auto w-full', className)}
    >
      <GlassDefs id={id} />
      <clipPath id={`${id}-clip`}>
        <path d={ARCH_INNER} />
      </clipPath>

      <path d={ARCH_OUTER} fill="#171a22" stroke="#0a0b0e" strokeWidth="6" />
      <path d={ARCH_MID} fill="none" stroke="#333947" strokeWidth="1.4" />

      <g clipPath={`url(#${id}-clip)`}>
        <path d={ARCH_INNER} fill="#0f1116" />
        <circle className="anim-breathe" cx={cx} cy={cy} r="138" fill={`url(#${id}-halo)`} />

        <circle cx={cx} cy={cy} r="117" fill="none" stroke="#0a0b0e" strokeWidth="9" />
        {petals.map((p, i) => (
          <path key={i} d={p.d} fill={`url(#${id}-${p.tone})`} stroke="#0a0b0e" strokeWidth="2.5" />
        ))}
        <circle cx={cx} cy={cy} r="106" fill={`url(#${id}-halo)`} opacity="0.55" />
        <circle cx={cx} cy={cy} r="111" fill="none" stroke="#0a0b0e" strokeWidth="5" />
        <circle cx={cx} cy={cy} r="108.5" fill="none" stroke="#2b303b" strokeWidth="1" />

        {studs.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="4.5" fill="#1a1e27" stroke="#0a0b0e" strokeWidth="2" />
        ))}

        <circle cx={cx} cy={cy} r="46" fill="#0e1016" stroke="#0a0b0e" strokeWidth="6" />
        <circle cx={cx} cy={cy} r="36" fill={`url(#${id}-amber)`} stroke="#0a0b0e" strokeWidth="3" />
        <polygon points={star} fill="#2a1a08" stroke="#0a0b0e" strokeWidth="1.5" opacity="0.9" />
        <circle cx={cx} cy={cy} r="7" fill="#f4d391" stroke="#0a0b0e" strokeWidth="1.5" />

        {lancets.map(({ x, tone }) => {
          const top = 306
          const bottom = 366
          const w = 46
          const spring = top + 24
          const d = `M ${x} ${bottom} L ${x} ${spring} Q ${x} ${top + 4} ${x + w / 2} ${top} Q ${x + w} ${top + 4} ${x + w} ${spring} L ${x + w} ${bottom} Z`
          return (
            <g key={tone}>
              <path d={d} fill={`url(#${id}-${tone})`} stroke="#0a0b0e" strokeWidth="3" />
              <circle cx={x + w / 2} cy={top + 18} r="6" fill="none" stroke="#0a0b0e" strokeWidth="1.5" />
              <line x1={x + w / 2} y1={top + 24} x2={x + w / 2} y2={bottom - 4} stroke="#0a0b0e" strokeWidth="1.5" opacity="0.6" />
            </g>
          )
        })}
        <path d="M92 369 H268" stroke="#0a0b0e" strokeWidth="5" />
        <path d="M92 365 H268" stroke="#343a47" strokeWidth="1" />
      </g>

      <path d={ARCH_INNER} fill="none" stroke="#0a0b0e" strokeWidth="3" />
    </svg>
  )
}

const lancetPath = (x, top, w, bottom) => {
  const spring = top + 42
  return `M ${x} ${bottom} L ${x} ${spring} Q ${x} ${top + 10} ${x + w / 2} ${top} Q ${x + w} ${top + 10} ${x + w} ${spring} L ${x + w} ${bottom} Z`
}

/* 三扇尖拱长窗：总览大卡与详情封面 */
export function LancetTrio({ className = '', tones = ['ruby', 'sapphire', 'emerald'] }) {
  const raw = useId()
  const id = `trio-${raw.replace(/:/g, '')}`
  const windows = [
    { x: 30, top: 44, w: 100, tone: tones[0] },
    { x: 160, top: 24, w: 100, tone: tones[1] },
    { x: 290, top: 44, w: 100, tone: tones[2] },
  ]
  return (
    <svg
      viewBox="0 0 420 240"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn('block h-full w-full', className)}
    >
      <GlassDefs id={id} />
      <rect width="420" height="240" fill="#0e1015" />
      <rect width="420" height="240" fill={`url(#${id}-halo)`} opacity="0.5" />
      {windows.map(({ x, top, w, tone }, i) => (
        <g key={i}>
          <path d={lancetPath(x, top, w, 218)} fill={`url(#${id}-${tone})`} stroke="#0a0b0e" strokeWidth="4" />
          <path d={lancetPath(x + 9, top + 14, w - 18, 209)} fill="none" stroke="rgba(255,244,220,0.16)" strokeWidth="1" />
          <line x1={x + w / 2} y1={top + 44} x2={x + w / 2} y2={209} stroke="#0a0b0e" strokeWidth="2" />
          <circle cx={x + w / 2} cy={top + 30} r="9" fill="none" stroke="#0a0b0e" strokeWidth="2" />
          <circle cx={x + w / 2} cy={top + 30} r="4" fill={`url(#${id}-amber)`} stroke="#0a0b0e" strokeWidth="1" />
        </g>
      ))}
      <path d="M18 222 H402" stroke="#0a0b0e" strokeWidth="5" />
      <path d="M18 219 H402" stroke="#343a47" strokeWidth="1" />
    </svg>
  )
}

const LIGHT_OUTER = 'M20 292 L20 120 C20 62 68 32 120 16 C172 32 220 62 220 120 L220 292 Z'
const LIGHT_INNER = 'M32 280 L32 124 C32 72 76 44 120 30 C164 44 208 72 208 124 L208 280 Z'
const LIGHT_LANCET = (x, w) =>
  `M ${x} 270 L ${x} 186 Q ${x} 168 ${x + w / 2} 162 Q ${x + w} 168 ${x + w} 186 L ${x + w} 270 Z`

/* 单扇尖拱长窗：归纳页三扇 */
export function ArchLight({ tone = 'ruby', accent = 'amber', className = '' }) {
  const raw = useId()
  const id = `light-${raw.replace(/:/g, '')}`
  const lancets = [
    { x: 42, w: 64, fill: tone },
    { x: 134, w: 64, fill: accent },
  ]
  return (
    <svg
      viewBox="0 0 240 300"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className={cn('block h-auto w-full', className)}
    >
      <GlassDefs id={id} />
      <rect width="240" height="300" fill="#0e1015" />
      <path d={LIGHT_OUTER} fill="#171a22" stroke="#0a0b0e" strokeWidth="5" />
      <path d={LIGHT_INNER} fill={`url(#${id}-${tone})`} stroke="#0a0b0e" strokeWidth="3" />
      <path d={LIGHT_INNER} fill={`url(#${id}-halo)`} opacity="0.6" />

      <circle cx="120" cy="96" r="36" fill="#101319" stroke="#0a0b0e" strokeWidth="4" />
      <circle cx="120" cy="96" r="27" fill={`url(#${id}-${tone})`} stroke="#0a0b0e" strokeWidth="2.5" />
      <circle cx="120" cy="96" r="15" fill={`url(#${id}-amber)`} stroke="#0a0b0e" strokeWidth="2" />
      <circle cx="120" cy="96" r="5" fill="#f4d391" stroke="#0a0b0e" strokeWidth="1" />
      <circle cx="62" cy="96" r="10" fill={`url(#${id}-${tone})`} stroke="#0a0b0e" strokeWidth="2.5" />
      <circle cx="178" cy="96" r="10" fill={`url(#${id}-${tone})`} stroke="#0a0b0e" strokeWidth="2.5" />
      <circle cx="120" cy="47" r="7" fill={`url(#${id}-${accent})`} stroke="#0a0b0e" strokeWidth="1.5" />

      <line x1="32" y1="150" x2="208" y2="150" stroke="#0a0b0e" strokeWidth="3" />
      <line x1="120" y1="150" x2="120" y2="280" stroke="#0a0b0e" strokeWidth="3" />
      {lancets.map(({ x, w, fill }) => (
        <g key={x}>
          <path d={LIGHT_LANCET(x, w)} fill={`url(#${id}-${fill})`} stroke="#0a0b0e" strokeWidth="3" />
          <circle cx={x + w / 2} cy="181" r="7" fill={`url(#${id}-amber)`} stroke="#0a0b0e" strokeWidth="1.5" />
          <line x1={x + w / 2} y1="190" x2={x + w / 2} y2="264" stroke="#0a0b0e" strokeWidth="1.5" opacity="0.7" />
        </g>
      ))}
      <path d="M28 274 H212" stroke="#0a0b0e" strokeWidth="4" />
      <path d="M28 270 H212" stroke="#343a47" strokeWidth="1" />
      <path d="M32 280 L32 124 C32 72 76 44 120 30 C164 44 208 72 208 124 L208 280" fill="none" stroke="rgba(255,244,220,0.16)" strokeWidth="1" />
    </svg>
  )
}
