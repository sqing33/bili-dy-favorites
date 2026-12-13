import React from 'react'
import { Check } from 'lucide-react'
import { cn } from '../lib/utils.js'

export const PLAT = { bili: 'B站', dy: '抖音' }
export const pad = n => String(n).padStart(2, '0')

/* ------------------------------ 底板 ------------------------------ */

export function Plate({
  as,
  label,
  serial,
  right,
  tone = 'light',
  className,
  bodyClass,
  children,
  ...rest
}) {
  const T = as || 'div'
  const dark = tone === 'dark'
  return (
    <T className={cn('relative overflow-hidden rounded-[4px]', dark ? 'plate-dark' : 'plate', className)} {...rest}>
      <span aria-hidden className={cn('rivets', dark && 'rivets-light')} />
      <span aria-hidden className={cn('hatch', dark && 'hatch-light')} />
      {(label || serial || right) && (
        <div className={cn(
          'relative z-[2] flex items-center gap-2.5 border-b px-4 pb-1.5 pt-2',
          dark ? 'border-white/10' : 'border-steel-300/80',
        )}>
          <span className={cn(
            'text-[9.5px] font-semibold uppercase tracking-[0.2em]',
            dark ? 'engrave-light text-steel-300' : 'engrave text-ink-mute',
          )}>
            {label}
          </span>
          <span className={cn('h-px min-w-[10px] flex-1', dark ? 'bg-white/15' : 'bg-steel-400/60')} />
          {right}
          {serial && (
            <span className={cn('font-mono text-[9px] tracking-[0.16em]', dark ? 'text-steel-400' : 'text-steel-500')}>
              {serial}
            </span>
          )}
        </div>
      )}
      <div className={cn('relative z-[2]', bodyClass)}>{children}</div>
    </T>
  )
}

/* ------------------------------ 按钮 ------------------------------ */

export function Btn({ primary, small, className, children, ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-[3px] font-semibold transition-all duration-150 active:translate-y-[1px]',
        small ? 'px-2.5 py-[5px] text-[11.5px]' : 'px-3.5 py-[7px] text-[12.5px]',
        primary ? 'btn-accent' : 'btn-metal',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ------------------------------ 标签 ------------------------------ */

export function Tag({ children }) {
  return (
    <span className="tag-etch inline-flex items-center rounded-[2px] px-1.5 py-[1px] font-mono text-[10px] tracking-[0.06em]">
      {children}
    </span>
  )
}

export function Plat({ p, dark }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-[2px] border px-1.5 py-[1px] font-mono text-[9.5px] font-semibold tracking-[0.12em]',
      dark
        ? 'border-white/25 bg-white/10 text-steel-100'
        : 'border-steel-400/70 bg-steel-100 text-steel-700',
    )}>
      {PLAT[p]}
    </span>
  )
}

/* ------------------------------ 区块标题 ------------------------------ */

export function Sec({ n, title, aside }) {
  return (
    <div className="mb-2.5 flex items-center gap-2.5">
      <span className="stamp-no font-mono text-[9px]">{n}</span>
      <h2 className="engrave text-[14px] font-bold tracking-tight text-ink">{title}</h2>
      <span className="h-px flex-1 bg-steel-400/50" />
      <span className="font-mono text-[9.5px] tracking-[0.14em] text-steel-500">{aside}</span>
    </div>
  )
}

/* ------------------------------ 页头 ------------------------------ */

export function Head({ n, en, title, sub, acts, big, rule }) {
  return (
    <header className="mb-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.2em] text-steel-500">
            <span className="stamp-no">{n}</span>
            <span className="h-px w-5 bg-steel-400/70" />
            <span className="uppercase">{en}</span>
          </div>
          <h1 className={cn(
            'engrave mt-2 font-bold tracking-tight text-ink',
            big ? 'text-[23px] leading-[1.4]' : 'text-[27px] leading-[1.2]',
          )}>
            {title}
          </h1>
          {sub && <p className="mt-2 max-w-[660px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>}
        </div>
        {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pb-0.5">{acts}</div>}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="h-[4px] w-[4px] bg-steel-500" />
        <span className="h-px flex-1 bg-steel-400/60" />
        <span className="font-mono text-[9px] tracking-[0.18em] text-steel-500">{rule}</span>
      </div>
    </header>
  )
}

/* ------------------------------ 进度 ------------------------------ */

export function Bar({ v, tone = 'ink', className }) {
  const w = Math.max(0, Math.min(100, v))
  return (
    <div className={cn('slot relative h-[8px] w-full overflow-hidden rounded-[2px]', className)}>
      <div
        className={cn('h-full rounded-[1px]', tone === 'accent' ? 'slot-fill-accent' : tone === 'hatch' ? 'slot-fill-hatch' : 'slot-fill')}
        style={{ width: w + '%' }}
      />
    </div>
  )
}

/* ------------------------------ 程序化封面 ------------------------------ */

export function MediaFrame({ h = 178, platform, duration, meta = '程序化封面' }) {
  const rings = [26, 42, 58, 74, 90, 106]
  return (
    <div
      className="relative overflow-hidden rounded-[3px] border border-steel-800/80"
      style={{
        height: h,
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, rgba(255,255,255,0) 1px 3px), repeating-linear-gradient(135deg, rgba(255,255,255,.05) 0 1px, rgba(255,255,255,0) 1px 7px), linear-gradient(158deg, #3e484d 0%, #262d31 52%, #2f383c 100%)',
      }}
    >
      <svg className="absolute right-[-26px] top-[-30px] opacity-70" width="210" height="210" viewBox="0 0 210 210" aria-hidden="true">
        {rings.map(r => (
          <circle key={r} cx="105" cy="105" r={r} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1" />
        ))}
        <circle cx="105" cy="105" r="12" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="1" />
        <path d="M0 105 H210 M105 0 V210" stroke="rgba(255,255,255,.1)" strokeWidth="1" />
        <path d="M105 105 L183 62" stroke="rgba(255,255,255,.4)" strokeWidth="1" />
      </svg>
      {[[8, 8], [-8, 8], [8, -8], [-8, -8]].map(([t, l], k) => (
        <span
          key={k}
          aria-hidden
          className="absolute h-[7px] w-[7px] rounded-full"
          style={{
            top: t > 0 ? 8 : undefined,
            bottom: t < 0 ? 8 : undefined,
            left: l > 0 ? 8 : undefined,
            right: l < 0 ? 8 : undefined,
            backgroundImage: 'radial-gradient(circle at 34% 32%, #98a4a8, #4a5459 62%, #2a3135 100%)',
            boxShadow: '0 1px 0 rgba(255,255,255,.2)',
          }}
        />
      ))}
      <span className="absolute left-3 top-2.5 font-mono text-[9px] tracking-[0.2em] text-steel-400">FRAME · 程序化</span>
      <span className="absolute left-1/2 top-1/2 flex h-[36px] w-[36px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/5">
        <span className="ml-[3px] h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent border-l-white/70" />
      </span>
      <div
        className="absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 py-2"
        style={{ backgroundImage: 'linear-gradient(180deg, rgba(16,21,23,0) 0%, rgba(12,17,19,.82) 68%)' }}
      >
        <Plat p={platform} dark />
        <span className="font-mono text-[10.5px] text-steel-200">{duration}</span>
        <span className="ml-auto font-mono text-[9px] tracking-[0.16em] text-steel-400">{meta}</span>
      </div>
    </div>
  )
}

/* ------------------------------ 指示表盘 ------------------------------ */

const pt = (deg, r, cx = 100, cy = 100) => [
  cx + Math.cos((deg * Math.PI) / 180) * r,
  cy + Math.sin((deg * Math.PI) / 180) * r,
]
const arc = (from, to, r) => {
  const [x1, y1] = pt(from, r)
  const [x2, y2] = pt(to, r)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  return 'M ' + x1 + ' ' + y1 + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2
}

export function Gauge({ value = 62 }) {
  const start = -135
  const sweep = 270
  const ang = start + (sweep * value) / 100
  const [nx, ny] = pt(ang, 58)
  const [px, py] = pt(ang, 24)
  const ticks = Array.from({ length: 37 }, (_, i) => {
    const a = start + (sweep * i) / 36
    const major = i % 3 === 0
    const [x1, y1] = pt(a, major ? 49 : 56)
    const [x2, y2] = pt(a, 63)
    return { x1, y1, x2, y2, major, key: i }
  })
  return (
    <svg viewBox="0 0 200 200" width="196" height="196" aria-label="队列占用 62%">
      <circle cx="100" cy="100" r="86" fill="none" stroke="#b8c2c5" strokeWidth="1.5" />
      <circle cx="100" cy="100" r="83" fill="none" stroke="#ffffff" strokeOpacity=".8" strokeWidth="1" />
      <circle cx="100" cy="100" r="68" fill="none" stroke="#c3ccce" strokeWidth="1" />
      <path d={arc(start, start + sweep, 66)} fill="none" stroke="#a1adb1" strokeWidth="1" />
      <path d={arc(start + sweep * 0.82, start + sweep, 66)} fill="none" stroke="#cf4a1a" strokeWidth="2.5" />
      {ticks.map(t => (
        <line
          key={t.key}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={t.major ? '#4a5459' : '#a1adb1'}
          strokeWidth={t.major ? 1.4 : 1}
        />
      ))}
      <text x="46" y="150" fill="#7f8c91" fontSize="8" fontFamily="ui-monospace, monospace">0</text>
      <text x="140" y="150" fill="#7f8c91" fontSize="8" fontFamily="ui-monospace, monospace">100</text>
      <text x="93" y="42" fill="#7f8c91" fontSize="8" fontFamily="ui-monospace, monospace">50</text>
      <line x1={px} y1={py} x2={nx} y2={ny} stroke="#313a3e" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="100" cy="100" r="7" fill="#e8ecee" stroke="#4a5459" strokeWidth="1.4" />
      <circle cx="100" cy="100" r="2" fill="#4a5459" />
      <text x="100" y="126" textAnchor="middle" fill="#1e2529" fontSize="21" fontWeight="700" fontFamily="ui-monospace, monospace">
        {value}
      </text>
      <text x="100" y="140" textAnchor="middle" fill="#7f8c91" fontSize="8" letterSpacing="2" fontFamily="ui-monospace, monospace">
        QUEUE %
      </text>
      <circle cx="26" cy="34" r="2.4" fill="#a1adb1" />
      <circle cx="174" cy="34" r="2.4" fill="#a1adb1" />
      <circle cx="26" cy="170" r="2.4" fill="#a1adb1" />
      <circle cx="174" cy="170" r="2.4" fill="#a1adb1" />
    </svg>
  )
}

/* ------------------------------ 状态标记 ------------------------------ */

export function StatusMark({ s }) {
  if (s === 'ok') {
    return (
      <span className="stamp-no h-[22px] w-[22px] shrink-0">
        <Check size={12} strokeWidth={3.2} />
      </span>
    )
  }
  if (s === 'run') {
    return (
      <span className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center overflow-hidden rounded-[1px] border border-steel-400 bg-steel-200">
        <span className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(30,37,41,.12) 0 2px, rgba(30,37,41,0) 2px 5px)' }} />
        <span className="relative h-[8px] w-[8px] animate-[spin_2.6s_linear_infinite] rounded-full border-[1.5px] border-steel-600 border-t-accent" />
      </span>
    )
  }
  return (
    <span className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center overflow-hidden rounded-[1px] border border-steel-500 bg-steel-300">
      <span className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(30,37,41,.22) 0 2px, rgba(30,37,41,0) 2px 5px)' }} />
      <span className="relative h-[2px] w-[9px] rounded-[1px] bg-steel-800" />
    </span>
  )
}

/* ------------------------------ 徽标 ------------------------------ */

export function BrandMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="3" fill="#e8ecee" stroke="#8f9b9f" strokeWidth="1.2" />
      <rect x="5" y="5" width="30" height="30" rx="2" fill="none" stroke="#c3ccce" strokeWidth="1" />
      <path d="M8 8 L14 14" stroke="#a1adb1" strokeWidth="1.2" />
      <path d="M32 8 L26 14" stroke="#a1adb1" strokeWidth="1.2" />
      <path d="M8 32 L14 26" stroke="#a1adb1" strokeWidth="1.2" />
      <path d="M32 32 L26 26" stroke="#a1adb1" strokeWidth="1.2" />
      <circle cx="5.5" cy="5.5" r="1.5" fill="#7f8c91" />
      <circle cx="34.5" cy="5.5" r="1.5" fill="#7f8c91" />
      <circle cx="5.5" cy="34.5" r="1.5" fill="#7f8c91" />
      <circle cx="34.5" cy="34.5" r="1.5" fill="#7f8c91" />
      <text x="20" y="26" textAnchor="middle" fontSize="14" fontWeight="700" fill="#313a3e" fontFamily="-apple-system, PingFang SC, sans-serif">
        夹
      </text>
    </svg>
  )
}
