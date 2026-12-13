import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

const cleanId = (id) => id.replace(/[^a-zA-Z0-9_-]/g, '')

/* 宝相花 / 五瓣团花：小节标题、小盘心 */
export function Bloom({ size = 14, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={cn('shrink-0', className)}>
      {[0, 72, 144, 216, 288].map(a => (
        <path
          key={a}
          d="M12 12 C 10.2 9.6, 10.4 6.6, 12 5 C 13.6 6.6, 13.8 9.6, 12 12 Z"
          transform={`rotate(${a} 12 12)`}
          fill="currentColor"
          fillOpacity=".18"
          stroke="currentColor"
          strokeWidth=".9"
          strokeOpacity=".8"
        />
      ))}
      <circle cx="12" cy="12" r="1.5" fill="currentColor" fillOpacity=".85" />
    </svg>
  )
}

/* 缠枝莲横带：卡片顶部 / 页头边饰，按像素平铺，不拉伸 */
export function VineBand({ className = '' }) {
  const raw = cleanId(useId())
  const pid = `vband-${raw}`
  return (
    <svg width="100%" height="15" aria-hidden focusable="false" className={cn('block', className)}>
      <defs>
        <pattern id={pid} width="56" height="15" patternUnits="userSpaceOnUse">
          <path d="M0 8.5 C 9.33 2.5, 18.67 2.5, 28 8.5 C 37.33 14.5, 46.67 14.5, 56 8.5" fill="none" stroke="#1e4f8f" strokeOpacity=".42" strokeWidth=".9" strokeLinecap="round" />
          <path d="M12 6 C 9.4 3.2, 12.2 1.6, 14.8 4.4 C 13.8 6.2, 12.8 6.6, 12 6 Z" fill="#1e4f8f" fillOpacity=".24" />
          <path d="M37 11.6 C 39.8 14.2, 36.6 15.8, 34.2 13.2 C 35 11.4, 36.2 11.2, 37 11.6 Z" fill="#1e4f8f" fillOpacity=".20" />
          <g transform="translate(46 8.5)">
            <circle r="1.35" fill="#1e4f8f" fillOpacity=".45" />
            {[0, 72, 144, 216, 288].map(a => (
              <ellipse key={a} rx="2" ry="1" cy="-2.5" fill="#2f6fb0" fillOpacity=".18" stroke="#1e4f8f" strokeOpacity=".32" strokeWidth=".6" transform={`rotate(${a})`} />
            ))}
          </g>
          <circle cx="21" cy="8.5" r=".85" fill="#1e4f8f" fillOpacity=".35" />
          <path d="M0 1.2 H56" stroke="#1e4f8f" strokeOpacity=".20" strokeWidth=".7" />
          <path d="M0 13.8 H56" stroke="#1e4f8f" strokeOpacity=".13" strokeWidth=".7" />
        </pattern>
      </defs>
      <rect width="100%" height="15" fill={`url(#${pid})`} />
    </svg>
  )
}

/* 缠枝莲角饰：hero / 归纳盘 / 白瓷板右上角 */
export function VineCorner({ className = '' }) {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden className={cn('shrink-0', className)}>
      <g stroke="#1e4f8f" strokeLinecap="round">
        <path d="M70 5 C 54 9, 42 20, 36 34 C 30 48, 20 56, 6 61" strokeWidth="1" strokeOpacity=".42" />
        <path d="M63 5 C 55 15, 53 25, 47 35 C 41 45, 31 50, 21 53" strokeWidth=".8" strokeOpacity=".24" />
        <path d="M53 9 C 49 15, 49 21, 53 27 C 59 25, 61 19, 59 13 C 57 10, 55 9, 53 9 Z" fill="#1e4f8f" fillOpacity=".07" strokeWidth=".8" strokeOpacity=".34" />
        <path d="M25 47 C 19 45, 13 47, 9 53 C 15 57, 21 57, 27 53 Z" fill="#1e4f8f" fillOpacity=".06" strokeWidth=".8" strokeOpacity=".30" />
        <circle cx="36" cy="34" r="7" fill="#2f6fb0" fillOpacity=".05" strokeWidth=".8" strokeOpacity=".30" />
        {[0, 72, 144, 216, 288].map(a => (
          <ellipse key={a} cx="36" cy="28.6" rx="2.1" ry="3.4" fill="#2f6fb0" fillOpacity=".14" strokeWidth=".7" strokeOpacity=".30" transform={`rotate(${a} 36 34)`} />
        ))}
        <circle cx="36" cy="34" r="1.4" fill="#1e4f8f" fillOpacity=".42" stroke="none" />
        <circle cx="60" cy="44" r=".9" fill="#1e4f8f" fillOpacity=".32" stroke="none" />
        <circle cx="15" cy="20" r=".9" fill="#1e4f8f" fillOpacity=".28" stroke="none" />
      </g>
    </svg>
  )
}

/* 双圈青花线 */
export function CobaltRule({ className = '' }) {
  return (
    <div aria-hidden className={cn('flex flex-col gap-[3px]', className)}>
      <span className="h-px w-full bg-gradient-to-r from-cobalt-600/25 via-cobalt-600/15 to-cobalt-600/5" />
      <span className="h-px w-[calc(100%-26px)] bg-gradient-to-r from-cobalt-600/15 to-transparent" />
    </div>
  )
}

/* 圈足式底边：两道内收的线 + 淡淡的釉积 */
export function FootBand({ className = '' }) {
  return (
    <div aria-hidden className={cn('w-full', className)}>
      <div className="h-px w-full bg-cobalt-600/20" />
      <div className="mt-[3px] h-px w-[calc(100%-22px)] bg-cobalt-600/10" />
    </div>
  )
}

/* 方形款印 */
export function Seal({ ch, tone = 'cinnabar', size = 'md', className = '' }) {
  const tones = { cinnabar: 'seal', cobalt: 'seal-cobalt', ghost: 'seal-ghost' }
  const sizes = {
    sm: 'h-[16px] w-[16px] text-[9px]',
    md: 'h-[20px] w-[20px] text-[10.5px]',
    lg: 'h-[24px] w-[24px] text-[12px]',
  }
  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 items-center justify-center leading-none', tones[tone] || tones.cinnabar, sizes[size] || sizes.md, className)}
    >
      {ch}
    </span>
  )
}

/* hero 青花瓷盘：盘沿莲瓣 + 宝相花盘心 */
export function PorcelainPlate({ className = '' }) {
  const raw = cleanId(useId())
  const glaze = `pg-${raw}`
  const halo = `ph-${raw}`
  const rimPetal = `pr-${raw}`
  const bigPetal = `pb-${raw}`
  const smallPetal = `ps-${raw}`
  const curl = `pc-${raw}`

  return (
    <svg
      viewBox="0 0 360 360"
      aria-hidden
      className={cn('block select-none', className)}
      style={{ filter: 'drop-shadow(0 28px 40px rgba(30,79,143,.16))' }}
    >
      <defs>
        <radialGradient id={glaze} cx="40%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#fafcfe" />
          <stop offset="82%" stopColor="#f0f6fa" />
          <stop offset="100%" stopColor="#e6eff7" />
        </radialGradient>
        <radialGradient id={halo} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2f6fb0" stopOpacity=".15" />
          <stop offset="68%" stopColor="#7fa8c9" stopOpacity=".07" />
          <stop offset="100%" stopColor="#7fa8c9" stopOpacity="0" />
        </radialGradient>
        <path id={rimPetal} d="M0 -149 C -7 -141, -8 -132, 0 -123 C 8 -132, 7 -141, 0 -149 Z" />
        <path id={bigPetal} d="M0 -18 C -26 -30, -36 -60, -14 -82 C 12 -72, 20 -40, 0 -18 Z" />
        <path id={smallPetal} d="M0 -12 C -15 -20, -20 -38, -7 -50 C 8 -42, 12 -26, 0 -12 Z" />
        <path id={curl} d="M0 -64 C -16 -74, -30 -64, -28 -50 C -26 -40, -14 -38, -11 -46 C -9 -51, -13 -55, -17 -53" />
      </defs>

      <circle cx="180" cy="184" r="172" fill={`url(#${halo})`} className="animate-halo-breathe" />

      <g fill="none" stroke="#6b8398" strokeWidth=".6" opacity=".15">
        <path d="M92 74 L108 98 L101 121" />
        <path d="M108 98 L132 92 L146 106" />
        <path d="M252 82 L238 104 L246 126" />
        <path d="M238 104 L214 110" />
        <path d="M78 232 L95 246 L90 268" />
        <path d="M95 246 L118 242 L131 254" />
        <path d="M248 250 L232 266 L239 286" />
        <path d="M300 168 L286 180" />
      </g>

      <circle cx="180" cy="180" r="160" fill={`url(#${glaze})`} stroke="#1e4f8f" strokeOpacity=".18" />
      <circle cx="180" cy="180" r="160" fill="none" stroke="#ffffff" strokeWidth="2" strokeOpacity=".85" transform="translate(0 -1)" />
      <circle cx="180" cy="180" r="153" fill="none" stroke="#1e4f8f" strokeOpacity=".55" strokeWidth="1.1" />
      <circle cx="180" cy="180" r="147" fill="none" stroke="#1e4f8f" strokeOpacity=".30" strokeWidth=".8" />

      <g fill="#2f6fb0" fillOpacity=".055" stroke="#1e4f8f" strokeOpacity=".42" strokeWidth=".8">
        {Array.from({ length: 24 }).map((_, k) => (
          <g key={k} transform={`rotate(${k * 15} 180 180)`}>
            <g transform="translate(180 180)">
              <use href={`#${rimPetal}`} />
            </g>
          </g>
        ))}
      </g>

      <g fill="#1e4f8f" fillOpacity=".32">
        {Array.from({ length: 24 }).map((_, k) => (
          <circle key={k} cx="180" cy="46" r="1.25" transform={`rotate(${k * 15 + 7.5} 180 180)`} />
        ))}
      </g>

      <circle cx="180" cy="180" r="112" fill="none" stroke="#1e4f8f" strokeOpacity=".45" strokeWidth="1" />
      <circle cx="180" cy="180" r="106" fill="none" stroke="#1e4f8f" strokeOpacity=".25" strokeWidth=".7" />

      <g stroke="#1e4f8f" strokeOpacity=".45" strokeWidth=".9" fill="#2f6fb0" fillOpacity=".05">
        {Array.from({ length: 8 }).map((_, k) => (
          <g key={k} transform={`rotate(${k * 45} 180 180)`}>
            <g transform="translate(180 180)">
              <use href={`#${bigPetal}`} />
            </g>
          </g>
        ))}
      </g>
      <g stroke="#1e4f8f" strokeOpacity=".5" strokeWidth=".8" fill="#2f6fb0" fillOpacity=".07">
        {Array.from({ length: 8 }).map((_, k) => (
          <g key={k} transform={`rotate(${k * 45 + 22.5} 180 180)`}>
            <g transform="translate(180 180)">
              <use href={`#${smallPetal}`} />
            </g>
          </g>
        ))}
      </g>
      <g fill="none" stroke="#1e4f8f" strokeOpacity=".36" strokeWidth=".9" strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, k) => (
          <g key={k} transform={`rotate(${k * 45 + 22.5} 180 180)`}>
            <g transform="translate(180 180)">
              <use href={`#${curl}`} />
            </g>
          </g>
        ))}
      </g>

      <circle cx="180" cy="180" r="26" fill="#2f6fb0" fillOpacity=".05" stroke="#1e4f8f" strokeOpacity=".35" strokeWidth=".8" />
      <circle cx="180" cy="180" r="17" fill="none" stroke="#1e4f8f" strokeOpacity=".4" strokeWidth=".8" />
      {Array.from({ length: 8 }).map((_, k) => (
        <circle key={k} cx="180" cy="166" r="1.8" fill="#1e4f8f" fillOpacity=".45" transform={`rotate(${k * 45} 180 180)`} />
      ))}
      <circle cx="180" cy="180" r="5" fill="none" stroke="#1e4f8f" strokeOpacity=".55" strokeWidth=".9" />
      <circle cx="180" cy="180" r="1.8" fill="#1e4f8f" fillOpacity=".55" />

      <ellipse cx="126" cy="112" rx="54" ry="26" fill="#ffffff" opacity=".5" transform="rotate(-24 126 112)" />
      <path d="M 58 236 A 150 150 0 0 0 244 310" fill="none" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/* 归纳页小瓷盘：盘心留白写组名 */
export function PorcelainDisc({ className = '' }) {
  const raw = cleanId(useId())
  const glaze = `dg-${raw}`
  const halo = `dh-${raw}`
  const petal = `dp-${raw}`

  return (
    <svg viewBox="0 0 240 240" aria-hidden className={cn('block select-none', className)}>
      <defs>
        <radialGradient id={glaze} cx="38%" cy="32%" r="74%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="58%" stopColor="#fafcfe" />
          <stop offset="100%" stopColor="#e9f2f8" />
        </radialGradient>
        <radialGradient id={halo} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#2f6fb0" stopOpacity=".12" />
          <stop offset="100%" stopColor="#7fa8c9" stopOpacity="0" />
        </radialGradient>
        <path id={petal} d="M0 -103 C -5 -98, -6 -92, 0 -86 C 6 -92, 5 -98, 0 -103 Z" />
      </defs>

      <circle cx="120" cy="120" r="116" fill={`url(#${halo})`} />
      <circle cx="120" cy="120" r="110" fill={`url(#${glaze})`} stroke="#1e4f8f" strokeOpacity=".2" />
      <circle cx="120" cy="120" r="110" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeOpacity=".85" transform="translate(0 -1)" />
      <circle cx="120" cy="120" r="104" fill="none" stroke="#1e4f8f" strokeOpacity=".5" strokeWidth=".9" />
      <circle cx="120" cy="120" r="99" fill="none" stroke="#1e4f8f" strokeOpacity=".26" strokeWidth=".7" />

      <g fill="#2f6fb0" fillOpacity=".05" stroke="#1e4f8f" strokeOpacity=".38" strokeWidth=".7">
        {Array.from({ length: 16 }).map((_, k) => (
          <g key={k} transform={`rotate(${k * 22.5} 120 120)`}>
            <g transform="translate(120 120)">
              <use href={`#${petal}`} />
            </g>
          </g>
        ))}
      </g>
      <g fill="#1e4f8f" fillOpacity=".26">
        {Array.from({ length: 16 }).map((_, k) => (
          <circle key={k} cx="120" cy="38" r=".9" transform={`rotate(${k * 22.5 + 11.25} 120 120)`} />
        ))}
      </g>

      <circle cx="120" cy="120" r="74" fill="none" stroke="#1e4f8f" strokeOpacity=".32" strokeWidth=".8" />
      <circle cx="120" cy="120" r="70" fill="none" stroke="#1e4f8f" strokeOpacity=".18" strokeWidth=".7" />
      <g fill="#1e4f8f" fillOpacity=".22">
        {Array.from({ length: 8 }).map((_, k) => (
          <circle key={k} cx="120" cy="86" r="1.1" transform={`rotate(${k * 45} 120 120)`} />
        ))}
      </g>
      <circle cx="120" cy="120" r="34" fill="#2f6fb0" fillOpacity=".035" stroke="#1e4f8f" strokeOpacity=".14" strokeWidth=".7" />

      <ellipse cx="88" cy="78" rx="38" ry="18" fill="#ffffff" opacity=".55" transform="rotate(-22 88 78)" />
    </svg>
  )
}

/* 侧栏小圆章 */
export function MiniMark({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('block select-none', className)}>
      <circle cx="16" cy="16" r="15" fill="#fdfefe" stroke="#1e4f8f" strokeOpacity=".32" />
      <circle cx="16" cy="16" r="12.5" fill="none" stroke="#1e4f8f" strokeOpacity=".5" strokeWidth=".9" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="#1e4f8f" strokeOpacity=".2" strokeWidth=".7" />
      {[0, 72, 144, 216, 288].map(a => (
        <ellipse key={a} cx="16" cy="12.2" rx="1.7" ry="3.2" fill="#2f6fb0" fillOpacity=".16" stroke="#1e4f8f" strokeOpacity=".42" strokeWidth=".6" transform={`rotate(${a} 16 16)`} />
      ))}
      <circle cx="16" cy="16" r="1.6" fill="#1e4f8f" fillOpacity=".6" />
    </svg>
  )
}
