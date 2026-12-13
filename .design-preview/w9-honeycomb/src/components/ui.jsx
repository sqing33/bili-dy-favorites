import React, { useId } from 'react'
import { cn } from '../lib/utils'

export const PLAT = {
  bili: {
    label: 'B站',
    dot: '#b4553e',
    soft: '#f7e6e0',
    text: '#8f3f2c',
    edge: 'rgba(180,85,62,.28)',
    btn: 'border-clay/35 bg-clay-soft/70 text-clay hover:bg-clay-soft',
  },
  dy: {
    label: '抖音',
    dot: '#42706a',
    soft: '#e3eeeb',
    text: '#2f5651',
    edge: 'rgba(66,112,106,.28)',
    btn: 'border-pond/35 bg-pond-soft/70 text-pond hover:bg-pond-soft',
  },
}

const TONES = {
  honey: {
    outer: 'linear-gradient(155deg,#e9b347,#9a6516)',
    inner: 'linear-gradient(160deg,#ffeeb4 0%,#f6c453 55%,#e5a733 100%)',
    ink: '#3b2a1a',
    shadow: 'inset 0 1px 0 rgba(255,255,255,.6), inset 0 -2px 5px rgba(138,90,19,.18)',
  },
  bark: {
    outer: 'linear-gradient(155deg,#5e4429,#24170d)',
    inner: 'linear-gradient(160deg,#4d3721,#302114)',
    ink: '#f6c453',
    shadow: 'inset 0 1px 0 rgba(246,196,83,.22), inset 0 -2px 5px rgba(0,0,0,.35)',
  },
  cream: {
    outer: 'linear-gradient(155deg,rgba(217,154,43,.55),rgba(184,121,26,.35))',
    inner: 'linear-gradient(160deg,#fffdf5,#fdf2d6)',
    ink: '#7a4d14',
    shadow: 'inset 0 1px 0 #fff, inset 0 -2px 5px rgba(184,121,26,.12)',
  },
  leaf: {
    outer: 'linear-gradient(155deg,#8aa96c,#4f6d38)',
    inner: 'linear-gradient(160deg,#e7f0d8,#c3d6aa)',
    ink: '#334924',
    shadow: 'inset 0 1px 0 rgba(255,255,255,.6), inset 0 -2px 5px rgba(79,109,56,.18)',
  },
  clay: {
    outer: 'linear-gradient(155deg,#c77a63,#843524)',
    inner: 'linear-gradient(160deg,#f7ded5,#e7b3a3)',
    ink: '#6d2a1a',
    shadow: 'inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 5px rgba(132,53,36,.15)',
  },
}

/* 六边形徽章：所有图标/数字/头像的底座，全站统一语言 */
export function Hex({ tone = 'honey', size = 24, className = '', children, style }) {
  const t = TONES[tone] || TONES.honey
  const pad = Math.max(1.25, Math.round(size * 0.045 * 10) / 10)
  return (
    <span
      className={cn('hex-clip inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size, padding: pad, background: t.outer, ...style }}
    >
      <span
        className="hex-clip inline-flex h-full w-full items-center justify-center"
        style={{ background: t.inner, color: t.ink, boxShadow: t.shadow }}
      >
        {children}
      </span>
    </span>
  )
}

export function WaxCard({ className = '', children, hover = false, ...rest }) {
  return (
    <div {...rest} className={cn('wax-card relative', hover && 'wax-hover', className)}>
      {children}
    </div>
  )
}

export function Btn({ children, primary, small, className = '', ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg border text-[12.5px] font-medium transition-all active:translate-y-px',
        small ? 'px-2.5 py-1' : 'px-3.5 py-[7px]',
        primary
          ? 'border-wax-deep/80 bg-gradient-to-b from-honey-200 via-honey to-honey-500 text-bark shadow-[inset_0_1px_0_rgba(255,255,255,.65),0_2px_0_#b8791a,0_5px_12px_-6px_rgba(59,42,26,.45)] hover:from-honey-100 hover:to-honey-400 active:shadow-[inset_0_1px_3px_rgba(138,90,19,.35)]'
          : 'border-wax/35 bg-paper/70 text-bark-soft shadow-[inset_0_1px_0_rgba(255,255,255,.85)] hover:border-wax/60 hover:bg-paper hover:text-bark',
        className
      )}
    >
      {children}
    </button>
  )
}

export function PlatformTag({ platform, className = '' }) {
  const p = PLAT[platform] || PLAT.bili
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-[1.5px] text-[10.5px] font-medium', className)}
      style={{ background: p.soft, color: p.text, boxShadow: `inset 0 0 0 1px ${p.edge}` }}
    >
      <span className="hex-clip h-[7px] w-[6px] shrink-0" style={{ background: p.dot }} />
      {p.label}
    </span>
  )
}

export function Tag({ children }) {
  return (
    <span className="wax-chip inline-flex items-center gap-1 px-1.5 py-[1.5px] text-[10.5px] leading-[1.5] text-bark-soft">
      <span className="hex-clip h-[5px] w-[4px] shrink-0 bg-wax/70" />
      {children}
    </span>
  )
}

/* 章节标题：一枚小蜂巢 + 蜡滴虚线，全站重复的识别细节 */
export function SectionTitle({ t, aside }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <Hex size={17} tone="honey">
        <span className="h-[3px] w-[3px] rounded-full bg-bark" />
      </Hex>
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-bark-soft">{t}</span>
      <span className="comb-dash h-px flex-1" />
      {aside && <span className="shrink-0 text-[11px] italic text-bark-mute">{aside}</span>}
    </div>
  )
}

/* 页头：左侧三枚竖排小蜂窝，是贯穿所有内页的签名字符 */
export function Head({ t, sub, acts }) {
  return (
    <header className="mb-8 flex items-start justify-between gap-8">
      <div className="flex min-w-0 gap-3.5">
        <div className="mt-[7px] hidden shrink-0 flex-col gap-[5px] sm:flex" aria-hidden="true">
          <span className="hex-clip h-[10px] w-[9px] bg-honey" />
          <span className="hex-clip ml-[6px] h-[10px] w-[9px] bg-wax/45" />
          <span className="hex-clip h-[10px] w-[9px] bg-honey/60" />
        </div>
        <div className="min-w-0">
          <h1 className="gold-title font-serif text-[27px] font-semibold leading-[1.3] tracking-[-0.01em]">{t}</h1>
          <p className="mt-1.5 max-w-[640px] text-[13px] leading-[1.75] text-bark-soft">{sub}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
    </header>
  )
}

/* 手绘蜜蜂：少量点缀，翅膀用半透明奶油色 */
export function Bee({ className = '', style }) {
  const uid = useId().replace(/[:]/g, '')
  const bodyId = `beeBody-${uid}`
  const clipId = `beeClip-${uid}`
  return (
    <svg viewBox="0 0 58 46" className={className} style={style} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={bodyId} x1="16" y1="16" x2="44" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffe9a8" />
          <stop offset="0.55" stopColor="#f6c453" />
          <stop offset="1" stopColor="#e0a02f" />
        </linearGradient>
        <clipPath id={clipId}>
          <ellipse cx="27" cy="27" rx="15" ry="10.5" />
        </clipPath>
      </defs>
      <g opacity="0.92">
        <ellipse cx="22" cy="14" rx="12" ry="6.5" transform="rotate(-24 22 14)" fill="#fffdf3" fillOpacity="0.82" stroke="#d99a2b" strokeOpacity="0.55" />
        <ellipse cx="35" cy="13" rx="11" ry="6" transform="rotate(20 35 13)" fill="#fffdf3" fillOpacity="0.72" stroke="#d99a2b" strokeOpacity="0.45" />
      </g>
      <ellipse cx="27" cy="27" rx="15" ry="10.5" fill={`url(#${bodyId})`} stroke="#b8791a" strokeWidth="1.2" />
      <g clipPath={`url(#${clipId})`} stroke="#3b2a1a" strokeWidth="2.4" strokeOpacity="0.78" strokeLinecap="round">
        <path d="M21 16v22" />
        <path d="M27 15v24" />
        <path d="M33 16v22" />
      </g>
      <path d="M12.5 27l-4 2.5 4 2.5-1.4-5z" fill="#3b2a1a" />
      <circle cx="43" cy="24.5" r="6.4" fill="#3b2a1a" />
      <circle cx="45" cy="22.5" r="1.4" fill="#fff6d8" />
      <path d="M45 18c.6-3.2 2.4-5 4.8-6" stroke="#3b2a1a" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="50.4" cy="11.6" r="1.2" fill="#b8791a" />
      <ellipse cx="24" cy="23" rx="5" ry="2.3" transform="rotate(-12 24 23)" fill="#fff6d8" fillOpacity="0.4" />
    </svg>
  )
}
