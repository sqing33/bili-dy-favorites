import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   R5 · 水磨石 Terrazzo —— 材质组件
   每张卡片都跑一遍：碎石板 (.tz) + 抛光厚板 (.slab)
   ============================================================ */

const TONE = { cream: '', coral: 'tz-coral', sage: 'tz-sage', sand: 'tz-sand' }
const GRAIN = { base: '', soft: 'tz-soft', bold: 'tz-bold' }
const RADIUS = { slab: '', soft: 'slab-soft', tight: 'slab-tight' }

export function Panel({ as: Tag = 'div', tone = 'cream', grain = 'base', radius = 'slab', className = '', children, ...rest }) {
  return (
    <Tag className={cn('slab tz', TONE[tone], GRAIN[grain], RADIUS[radius], className)} {...rest}>
      {children}
    </Tag>
  )
}

const CHIP = { cream: '', coral: 'chip-coral', sage: 'chip-sage', ochre: 'chip-ochre', navy: 'chip-navy', plain: 'chip-plain' }

export function Chip({ tone = 'cream', flip = false, as: Tag = 'span', className = '', children, ...rest }) {
  return (
    <Tag className={cn('chip', CHIP[tone], flip && 'chip-flip', 'text-[11px] leading-[1.65]', className)} {...rest}>
      {children}
    </Tag>
  )
}

const BTN_SIZE = {
  sm: 'px-3 py-1.5 text-[11.5px]',
  md: 'px-4 py-2 text-[12.5px]',
  lg: 'px-5 py-2.5 text-[13px]',
}

export function Btn({ variant = 'outline', size = 'md', as: Tag = 'button', className = '', children, ...rest }) {
  return (
    <Tag
      {...(Tag === 'button' ? { type: 'button' } : {})}
      className={cn('btn font-medium', variant === 'primary' && 'btn-primary', BTN_SIZE[size], className)}
      {...rest}
    >
      {children}
    </Tag>
  )
}

const BAR_TONE = { coral: 'bg-coral', sage: 'bg-sage', ochre: 'bg-ochre', ink: 'bg-ink' }

export function Bar({ v = 0, tone = 'coral', breathe = false, className = '' }) {
  const width = Math.max(0, Math.min(100, v))
  return (
    <div className={cn('bar', className)}>
      <span className={cn(BAR_TONE[tone], breathe && 'animate-breathe')} style={{ width: width + '%' }} />
    </div>
  )
}

export function Plat({ p, className = '' }) {
  const dy = p === 'dy'
  return (
    <Chip tone="plain" className={cn('gap-1.5 text-[11px]', className)}>
      <span className={cn('h-[5px] w-[5px] rounded-full', dy ? 'bg-sage-deep' : 'bg-coral-deep')} />
      {dy ? '抖音' : 'B站'}
    </Chip>
  )
}

const THUMB = { a: 'thumb-a', b: 'thumb-b', c: 'thumb-c', d: 'thumb-d' }

export function Thumb({ variant = 'a', h = 160, play = false, className = '' }) {
  return (
    <div className={cn('thumb relative w-full', THUMB[variant], className)} style={{ height: h }}>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent" />
      {play && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-11 w-11 place-items-center rounded-full border border-white/70 bg-cream/80 shadow-pip">
            <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 2.4 11.4 7 4 11.6Z" fill="#b95f45" />
            </svg>
          </span>
        </span>
      )}
    </div>
  )
}

export function SectionHead({ no, title, aside, className = '' }) {
  return (
    <div className={cn('mb-3 flex items-baseline gap-3', className)}>
      <span className="font-serif text-[12.5px] leading-none tracking-wide text-coral-deep">{no}</span>
      <h3 className="text-[13.5px] font-semibold tracking-wide text-ink">{title}</h3>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      {aside ? <span className="font-mono text-[11px] text-mute">{aside}</span> : null}
    </div>
  )
}

export function PageHead({ kicker, title, sub, acts }) {
  return (
    <header className="mb-5 flex flex-wrap items-end gap-4">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center gap-2.5">
          <span aria-hidden="true" className="h-[3px] w-6 rounded-full bg-coral" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-mute">{kicker}</span>
        </div>
        <h1 className="font-serif text-[26px] leading-[1.25] tracking-tight text-ink">{title}</h1>
        {sub ? <p className="mt-1.5 max-w-[640px] text-[12.5px] leading-[1.8] text-body">{sub}</p> : null}
      </div>
      {acts ? <div className="flex flex-wrap items-center gap-2.5 pb-1">{acts}</div> : null}
    </header>
  )
}

export function Stat({ v, unit, label, className = '' }) {
  return (
    <div className={className}>
      <div className="flex items-baseline gap-1">
        <span className="font-serif text-[30px] leading-none tracking-tight tabular-nums text-coral-deep">{v}</span>
        {unit ? <span className="text-[11px] text-mute">{unit}</span> : null}
      </div>
      <div className="mt-1.5 text-[11.5px] leading-[1.7] text-body">{label}</div>
    </div>
  )
}

const DOT_TONE = { coral: 'bg-coral', sage: 'bg-sage', ochre: 'bg-ochre', deep: 'bg-coral-deep', navy: 'bg-ink', line: 'bg-line' }

export function Dot({ tone = 'coral', className = '' }) {
  return <span className={cn('inline-block h-[6px] w-[6px] rounded-full', DOT_TONE[tone], className)} />
}

const BLOB_TONE = { coral: 'bg-coral', sage: 'bg-sage', ochre: 'bg-ochre', navy: 'bg-ink', soft: 'bg-coral-soft', sageSoft: 'bg-sage-soft' }

export function Blob({ tone = 'coral', size = 14, className = '', style }) {
  return (
    <span
      aria-hidden="true"
      className={cn('blob inline-block shrink-0', BLOB_TONE[tone], className)}
      style={{ width: size, height: size * 0.82, ...style }}
    />
  )
}
