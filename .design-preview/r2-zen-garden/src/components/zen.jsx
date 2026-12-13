import React from 'react'
import { cn } from '../lib/utils.js'
import { Check, X } from 'lucide-react'

/* =========================================================
   石组：有机路径的石头 + 苔簇，全站装饰母题
   ========================================================= */

/* 棱角石：多边形轮廓 + 一道受光面 + 一道背光面，圆角靠 stroke-linejoin 收 */
const ROCK =
  'M12 50 L15 34 L24 22 L38 13 L54 9 L70 10 L83 17 L91 28 L94 41 L86 50 L70 56 L50 58 L30 57 L18 55 Z'
const ROCK_LIGHT = 'M15 34 L24 22 L38 13 L54 9 L70 10 L66 24 L46 29 L30 39 L20 46 Z'
const ROCK_SHADE = 'M86 50 L70 56 L50 58 L58 50 L76 45 L88 42 Z'
const PEBBLE =
  'M5 30 L8 20 L16 13 L27 10 L38 13 L45 20 L46 27 L39 33 L24 35 L11 34 Z'
const PEBBLE_LIGHT = 'M8 20 L16 13 L27 10 L38 13 L34 21 L20 24 L12 27 Z'
const PEBBLE_SHADE = 'M39 33 L24 35 L11 34 L18 30 L32 29 L43 27 Z'

export function StoneCluster({ className, style, variant = 'cluster' }) {
  return (
    <svg viewBox="0 0 120 72" className={className} style={style} aria-hidden fill="none">
      <ellipse cx="60" cy="62" rx="48" ry="4" fill="#2a2a28" opacity=".08" />
      {variant !== 'solo' && (
        <g transform="translate(72 20) scale(.5) rotate(-7 60 40)" opacity=".8">
          <path d={ROCK} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <path d={ROCK_SHADE} fill="#2a2a28" opacity=".14" />
        </g>
      )}
      <path d={ROCK} fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={ROCK_LIGHT} fill="#ffffff" opacity=".12" />
      <path d={ROCK_SHADE} fill="#2a2a28" opacity=".13" />
      <ellipse cx="22" cy="56" rx="11" ry="4" fill="#7d8c6a" opacity=".82" />
      <ellipse cx="33" cy="58" rx="6" ry="2.6" fill="#66754f" opacity=".6" />
      <ellipse cx="12" cy="57.5" rx="4.5" ry="2" fill="#98a684" opacity=".55" />
    </svg>
  )
}

export function Pebble({ className, style }) {
  return (
    <svg viewBox="0 0 56 40" className={className} style={style} aria-hidden fill="none">
      <ellipse cx="27" cy="35" rx="22" ry="3" fill="#2a2a28" opacity=".08" />
      <path d={PEBBLE} fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d={PEBBLE_LIGHT} fill="#ffffff" opacity=".12" />
      <path d={PEBBLE_SHADE} fill="#2a2a28" opacity=".12" />
      <ellipse cx="14" cy="32" rx="6" ry="2.4" fill="#7d8c6a" opacity=".78" />
      <ellipse cx="22" cy="33.4" rx="3.4" ry="1.6" fill="#66754f" opacity=".55" />
    </svg>
  )
}

/* 卡片头的小石标：两粒石子 + 一粒苔 */
export function StoneMark({ className }) {
  return (
    <svg viewBox="0 0 28 12" className={className} aria-hidden fill="none">
      <path d="M2 10C0 7 2 3 6 2.5C10 2 13 4.5 12.5 7C12 9.5 9 10.5 6 10.5C4.6 10.5 3 10.6 2 10Z" fill="currentColor" opacity=".75" />
      <path d="M15 10.5C13.6 8.4 15 5.2 18 4.6C21 4 23.6 5.8 23.4 7.8C23.2 9.8 20.8 10.8 18.4 10.8C17 10.8 15.8 10.9 15 10.5Z" fill="currentColor" opacity=".45" />
      <circle cx="26" cy="9.2" r="1.5" fill="#7d8c6a" />
    </svg>
  )
}

/* =========================================================
   耙沙纹层（圆心由 --rx / --ry 控制）
   ========================================================= */
export function Rake({ className, style }) {
  return <span aria-hidden className={cn('zn-rake pointer-events-none absolute', className)} style={style} />
}

/* =========================================================
   纸沙卡片
   ========================================================= */
export function Card({ as: Comp = 'div', className, bodyClass, rake, children, style, ...rest }) {
  const r = rake || {}
  return (
    <Comp
      {...rest}
      className={cn('zn-card relative overflow-hidden', className)}
      style={{ '--rx': r.x || '104%', '--ry': r.y || '-8%', '--rg': r.gap || '5px', ...style }}
    >
      <span aria-hidden className="zn-rake pointer-events-none absolute inset-0" />
      <div className={cn('relative', bodyClass)}>{children}</div>
    </Comp>
  )
}

export function CardHead({ label, en, right, className, dense }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 border-b border-hairline/80',
        dense ? 'px-4 py-2.5' : 'px-5 py-3',
        className,
      )}
    >
      <StoneMark className="h-[11px] w-[26px] shrink-0 text-rock" />
      <span className="shrink-0 text-[10.5px] tracking-[0.2em] text-char-mute">{label}</span>
      {en ? <span className="hidden shrink-0 font-mono text-[9px] tracking-[0.18em] text-rock-mute/70 sm:block">{en}</span> : null}
      {right ? (
        <div className="ml-auto flex min-w-0 items-center gap-2 text-[11px] text-char-mute">{right}</div>
      ) : null}
    </div>
  )
}

/* 小节标题：苔环序号 + 衬线标题 + 发丝线 */
const CN = ['一', '二', '三', '四', '五', '六', '七', '八']
export function SecHead({ no = 1, title, aside, className }) {
  return (
    <div className={cn('mb-3.5 flex items-center gap-3', className)}>
      <span className="flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full border border-moss/50 font-serif text-[11px] leading-none text-char">
        {CN[(no - 1) % CN.length]}
      </span>
      <h2 className="shrink-0 font-serif text-[15px] tracking-[0.16em] text-char">{title}</h2>
      <span className="zn-hair h-px flex-1" />
      {aside ? <span className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-char-mute">{aside}</span> : null}
    </div>
  )
}

/* =========================================================
   按钮 / 输入 / 标签
   ========================================================= */
export function Btn({ variant = 'quiet', size = 'md', className, children, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'zn-btn group/btn',
        variant === 'primary' ? 'zn-btn-moss' : variant === 'ghost' ? 'zn-btn-ghost' : 'zn-btn-quiet',
        size === 'sm' && 'zn-btn-sm',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Field({ className, ...rest }) {
  return <input {...rest} className={cn('zn-field', className)} />
}

export const PLAT = { bili: 'B站', dy: '抖音' }

export function Plat({ p, className }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-sand-50/50 px-2 py-[1px] text-[10px] tracking-[0.1em] text-char-soft',
        className,
      )}
    >
      <span className={cn('h-[5px] w-[5px] rounded-full', p === 'bili' ? 'bg-rock' : 'bg-rock-mute')} />
      {PLAT[p]}
    </span>
  )
}

export function Tag({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-hairline bg-sand-50/40 px-2 py-[2px] text-[10px] tracking-[0.08em] text-char-soft transition-colors',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* =========================================================
   进度 / 状态 / 数据环
   ========================================================= */
export function Bar({ v = 0, tone = 'run', className }) {
  return (
    <span className={cn('relative block h-[3px] w-full overflow-hidden rounded-full bg-sand-400/70', className)}>
      <span
        className={cn(
          'block h-full origin-left rounded-full animate-grow',
          tone === 'fail' ? 'bg-rock-mute' : tone === 'ok' ? 'bg-rock' : 'bg-moss',
        )}
        style={{ width: v + '%' }}
      />
    </span>
  )
}

export function StatusMark({ s, className }) {
  if (s === 'ok') {
    return (
      <span className={cn('flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-rock/60 text-rock', className)}>
        <Check size={10} strokeWidth={2} />
      </span>
    )
  }
  if (s === 'run') {
    return (
      <span className={cn('flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-moss/70', className)}>
        <span className="h-[5px] w-[5px] animate-breathe rounded-full bg-moss" />
      </span>
    )
  }
  return (
    <span className={cn('flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-rock-mute/70 text-rock-mute', className)}>
      <X size={10} strokeWidth={2} />
    </span>
  )
}

export function Donut({ size = 118, segs = [], track = '#e4dccb', width = 9 }) {
  const r = 44
  const c = 2 * Math.PI * r
  let acc = 0
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden className="shrink-0">
      <circle cx="60" cy="60" r={r} stroke={track} strokeWidth={width} />
      {segs.map((s, i) => {
        const len = Math.max((s.p / 100) * c - 4, 0.8)
        const el = (
          <circle
            key={i}
            cx="60"
            cy="60"
            r={r}
            stroke={s.c}
            strokeWidth={width}
            strokeDasharray={len + ' ' + (c - len)}
            strokeDashoffset={-acc}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
          />
        )
        acc += (s.p / 100) * c
        return el
      })}
    </svg>
  )
}

/* =========================================================
   条目缩略：一块微型枯山水
   ========================================================= */
const GARDENS = [
  { rx: '74%', ry: '62%', s: 'right-[7%] bottom-[4%] h-[46px] w-[62px]', p: 'left-[12%] top-[18%] h-[26px] w-[36px]' },
  { rx: '32%', ry: '40%', s: 'left-[9%] bottom-[2%] h-[42px] w-[56px]', p: 'right-[16%] top-[14%] h-[22px] w-[30px]' },
  { rx: '58%', ry: '24%', s: 'left-[42%] bottom-[0%] h-[50px] w-[66px]', p: 'left-[12%] bottom-[12%] h-[24px] w-[32px]' },
  { rx: '88%', ry: '18%', s: 'left-[10%] top-[14%] h-[38px] w-[50px]', p: 'right-[12%] bottom-[14%] h-[24px] w-[32px]' },
]

export function Garden({ seed = 0, h = 78, className, children }) {
  const g = GARDENS[Math.abs(seed) % GARDENS.length]
  return (
    <div
      className={cn('relative overflow-hidden rounded-[9px] border border-hairline bg-sand-100', className)}
      style={{ height: h }}
    >
      <Rake className="inset-0" style={{ '--rx': g.rx, '--ry': g.ry, '--rg': '5px', '--ra': '.12' }} />
      <Pebble className={cn('absolute text-rock/80', g.s)} />
      <Pebble className={cn('absolute text-rock/50', g.p)} />
      <span className="pointer-events-none absolute inset-0 rounded-[9px] shadow-[inset_0_1px_0_rgba(255,255,255,.65)]" />
      {children}
    </div>
  )
}

/* 空态 */
export function Empty({ label, sub, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 px-6 py-12', className)}>
      <span className="relative flex h-[78px] w-[78px] items-center justify-center">
        <Rake className="inset-0 rounded-full" style={{ '--rx': '50%', '--ry': '50%', '--rg': '4px' }} />
        <span className="relative h-[9px] w-[9px] rounded-full bg-rock/40" />
      </span>
      <span className="text-[12px] tracking-[0.16em] text-char-mute">{label}</span>
      {sub ? <span className="text-[11px] tracking-[0.06em] text-rock-mute">{sub}</span> : null}
    </div>
  )
}
