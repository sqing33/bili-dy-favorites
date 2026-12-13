import React, { useEffect, useState } from 'react'
import { cn } from '../lib/utils.js'

/* 翻片尺寸一律用字面量映射，避免 Tailwind 拼接类名被 purge */
const SIZE = {
  xs: 'h-[20px] min-w-[15px] px-[3px] text-[11px]',
  sm: 'h-[26px] min-w-[20px] px-1 text-[13px]',
  md: 'h-[34px] min-w-[25px] px-1.5 text-[17px]',
  lg: 'h-[46px] min-w-[34px] px-2 text-[24px]',
  xl: 'h-[60px] min-w-[44px] px-2.5 text-[30px]',
}

export function Flap({ ch, size = 'md', lit = false, animate = false, delay = 0, className = '', style }) {
  return (
    <span
      aria-hidden="true"
      style={animate ? { animationDelay: `${delay}ms`, ...style } : style}
      className={cn(
        'sf-flap relative inline-flex select-none items-center justify-center overflow-hidden font-mono font-semibold leading-none tabular-nums',
        SIZE[size],
        lit && 'sf-flap-lit',
        animate && 'sf-flip',
        className
      )}
    >
      {ch}
    </span>
  )
}

export function Flaps({ text, size = 'md', animate = false, lit = false, className = '', gap = 'gap-[3px]' }) {
  const chars = String(text).split('')
  return (
    <span className={cn('inline-flex items-center', gap, animate && 'sf-persp', className)}>
      {chars.map((c, n) => (
        c === ' ' ? (
          <span key={`sp-${n}`} aria-hidden="true" className="w-[5px]" />
        ) : (
          <Flap
            key={`${n}-${c}`}
            ch={c}
            size={size}
            lit={lit}
            animate={animate}
            delay={n * 45}
            className={!animate && n % 3 === 1 ? 'translate-y-[0.5px]' : ''}
          />
        )
      ))}
    </span>
  )
}

/* 翻片时钟：4 个数字片，每 20 秒对一次表 */
export function BoardClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20000)
    return () => window.clearInterval(id)
  }, [])
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return (
    <span className="sf-persp inline-flex items-center gap-[3px]">
      <span className="sr-only">当前时间 {hh}:{mm}</span>
      {hh.split('').map((c, n) => <Flap key={`h-${n}-${c}`} ch={c} size="xs" animate />)}
      <span aria-hidden="true" className="px-[1px] font-mono text-[12px] leading-none text-amber">:</span>
      {mm.split('').map((c, n) => <Flap key={`m-${n}-${c}`} ch={c} size="xs" animate />)}
    </span>
  )
}

/* 小节标题：编号 + 名称 + 航显点线 */
export function Sec({ code, t, aside, className = '' }) {
  return (
    <div className={cn('mb-4 flex items-center gap-2.5', className)}>
      {code ? <span className="shrink-0 font-mono text-[9px] tracking-[0.16em] text-bone-faint">{code}</span> : null}
      <span className="shrink-0 text-[11px] font-semibold tracking-[0.1em] text-bone-mute">{t}</span>
      <span aria-hidden="true" className="sf-dotline h-[2px] flex-1 opacity-60" />
      {aside ? <span className="shrink-0 font-mono text-[9px] tracking-[0.1em] text-bone-faint">{aside}</span> : null}
    </div>
  )
}

const STATUS_TONES = {
  amber: { dot: 'bg-amber', text: 'text-amber' },
  steel: { dot: 'bg-steel-light', text: 'text-steel-light' },
  mute: { dot: 'bg-bone-faint', text: 'text-bone-mute' },
}

export function Status({ label, en, tone = 'amber', className = '' }) {
  const s = STATUS_TONES[tone] || STATUS_TONES.amber
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] tracking-[0.06em]', s.text, className)}>
      <span aria-hidden="true" className={cn('h-[5px] w-[5px] shrink-0', s.dot)} />
      <span>{label}</span>
      {en ? <span className="text-bone-faint">{en}</span> : null}
    </span>
  )
}

export function PlatformTag({ p, className = '' }) {
  const bili = p === 'bili'
  return (
    <span className={cn('sf-tag inline-flex items-center gap-1 whitespace-nowrap rounded-[3px] px-1.5 py-[1px] text-[10px] font-medium', className)}>
      <span aria-hidden="true" className={cn('h-[4px] w-[4px] shrink-0', bili ? 'bg-steel-light' : 'bg-amber')} />
      {bili ? 'B站' : '抖音'}
    </span>
  )
}

export function Btn({ children, primary = false, small = false, className = '', ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'sf-btn inline-flex items-center justify-center gap-1.5 text-[12.5px]',
        primary ? 'sf-btn-primary font-semibold' : 'sf-btn-ghost',
        small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
        className
      )}
    >
      {children}
    </button>
  )
}
