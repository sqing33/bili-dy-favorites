import React, { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils'

/* 画幅编号：12 / 12A / 13 / 13A —— 接触印相表上的手写号 */
export const frameNo = (n) => `${12 + Math.floor(n / 2)}${n % 2 === 1 ? 'A' : ''}`

/* ---------------- 35mm 齿孔 ---------------- */

export function Perf({ tone = 'room', height = 14, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const holes = tone === 'paper' ? '#f2efe9' : '#0b0b0b'
  return (
    <svg width="100%" height={height} className={cn('block', className)} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`perf-${uid}`} width="20" height={height} patternUnits="userSpaceOnUse">
          <rect x="5" y="3.5" width="10" height={height - 7} rx="2.4" fill={holes} />
        </pattern>
      </defs>
      <rect width="100%" height={height} fill="#1a1a1a" />
      <rect width="100%" height={height} fill={`url(#perf-${uid})`} />
    </svg>
  )
}

function Edge({ left, right }) {
  return (
    <div className="flex items-center justify-between gap-2 px-2.5 py-[3px] font-mono text-[8px] uppercase leading-none tracking-[0.2em] text-white/35">
      <span className="truncate">{left}</span>
      {right && <span className="shrink-0">{right}</span>}
    </div>
  )
}

export function FilmStrip({ children, className = '', top, bottom, tone = 'paper', pad = true }) {
  return (
    <div className={cn('film-strip overflow-hidden rounded-[2px]', className)}>
      <Perf tone={tone} />
      {top && <Edge left={top} right="35MM" />}
      <div className={cn(pad && 'px-2 py-1.5')}>{children}</div>
      {bottom && <Edge left={bottom} right="SAFETY FILM" />}
      <Perf tone={tone} />
    </div>
  )
}

/* ---------------- 红蜡笔标记 ---------------- */

export function Grease({ type = 'circle', size = 64, className = '', stroke = 2.4 }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size}
      className={cn('pointer-events-none absolute', className)} aria-hidden="true" focusable="false">
      <g fill="none" stroke="#d84a3c" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        {type === 'circle' && (
          <>
            <ellipse cx="61" cy="60" rx="45" ry="39" transform="rotate(-9 61 60)" opacity="0.9" />
            <ellipse cx="58" cy="62" rx="49" ry="42" transform="rotate(-3 58 62)" opacity="0.32" />
          </>
        )}
        {type === 'check' && <path d="M30 66 L52 88 L96 34" />}
        {type === 'x' && (
          <>
            <path d="M34 32 L88 90" />
            <path d="M88 32 L34 90" opacity="0.6" />
          </>
        )}
        {type === 'arrow' && <path d="M24 84 C48 70 66 58 92 34 M92 34 L72 36 M92 34 L89 54" />}
        {type === 'underline' && (
          <>
            <path d="M14 62 C38 56 78 56 106 60" />
            <path d="M20 72 C44 67 74 67 100 70" opacity="0.6" />
          </>
        )}
      </g>
    </svg>
  )
}

/* ---------------- 灰阶「照片」：全部内联 SVG ---------------- */

export function Still({ variant = 0 }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const v = variant % 4
  return (
    <svg viewBox="0 0 320 214" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true" focusable="false">
      {v === 0 && (
        <>
          <defs>
            <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#cdc9c1" />
              <stop offset="0.62" stopColor="#8f8a81" />
              <stop offset="1" stopColor="#5e5a53" />
            </linearGradient>
            <linearGradient id={`gnd-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a4741" />
              <stop offset="1" stopColor="#121110" />
            </linearGradient>
            <radialGradient id={`lamp-${uid}`}>
              <stop offset="0" stopColor="#f5f1e7" stopOpacity="0.95" />
              <stop offset="0.35" stopColor="#e9e2d4" stopOpacity="0.5" />
              <stop offset="1" stopColor="#e9e2d4" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`fog-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9d4c9" stopOpacity="0" />
              <stop offset="0.5" stopColor="#d9d4c9" stopOpacity="0.3" />
              <stop offset="1" stopColor="#d9d4c9" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="214" fill={`url(#sky-${uid})`} />
          <circle cx="238" cy="64" r="58" fill={`url(#lamp-${uid})`} />
          <rect x="0" y="94" width="48" height="54" fill="#4b4842" />
          <rect x="40" y="78" width="34" height="70" fill="#3c3934" />
          <rect x="74" y="102" width="28" height="46" fill="#55514a" />
          <rect x="230" y="88" width="42" height="60" fill="#413e39" />
          <rect x="274" y="72" width="46" height="76" fill="#2f2d29" />
          <g fill="#d8d2c6" opacity="0.45">
            <rect x="8" y="104" width="6" height="8" /><rect x="22" y="104" width="6" height="8" />
            <rect x="8" y="120" width="6" height="8" /><rect x="22" y="120" width="6" height="8" />
            <rect x="46" y="90" width="5" height="7" /><rect x="58" y="90" width="5" height="7" />
            <rect x="46" y="106" width="5" height="7" />
            <rect x="240" y="100" width="6" height="8" /><rect x="254" y="100" width="6" height="8" />
            <rect x="240" y="118" width="6" height="8" />
            <rect x="284" y="86" width="5" height="7" /><rect x="298" y="86" width="5" height="7" />
            <rect x="284" y="102" width="5" height="7" />
          </g>
          <rect x="0" y="146" width="320" height="68" fill={`url(#gnd-${uid})`} />
          <path d="M0 176 L320 160" stroke="#8d877c" strokeWidth="1" opacity="0.22" />
          <path d="M0 190 L320 172" stroke="#8d877c" strokeWidth="1" opacity="0.16" />
          <path d="M224 140 L320 126 L320 160 Z" fill="#e9e2d4" opacity="0.07" />
          <rect x="96" y="118" width="118" height="50" rx="3" fill="#21201d" />
          <rect x="103" y="125" width="104" height="22" rx="1.5" fill="#cfc9bd" opacity="0.32" />
          <rect x="103" y="152" width="12" height="9" fill="#e6e0d3" opacity="0.5" />
          <rect x="196" y="152" width="10" height="8" fill="#e6e0d3" opacity="0.32" />
          <path d="M110 118 L118 104 M198 118 L190 104" stroke="#3c3934" strokeWidth="1.4" />
          <path d="M118 104 L190 104" stroke="#3c3934" strokeWidth="1.4" />
          <circle cx="238" cy="92" r="3.2" fill="#f1ece1" opacity="0.9" />
          <circle cx="238" cy="92" r="12" fill={`url(#lamp-${uid})`} />
          <rect x="0" y="136" width="320" height="32" fill={`url(#fog-${uid})`} />
        </>
      )}

      {v === 1 && (
        <>
          <defs>
            <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a9a59c" />
              <stop offset="0.55" stopColor="#5b5750" />
              <stop offset="1" stopColor="#2b2926" />
            </linearGradient>
            <linearGradient id={`gnd-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#302e2a" />
              <stop offset="1" stopColor="#0d0d0c" />
            </linearGradient>
          </defs>
          <rect width="320" height="214" fill={`url(#sky-${uid})`} />
          <circle cx="252" cy="50" r="22" fill="#ded8cb" opacity="0.2" />
          <circle cx="252" cy="50" r="40" fill="#ded8cb" opacity="0.05" />
          <rect x="0" y="132" width="320" height="82" fill={`url(#gnd-${uid})`} />
          <path d="M-6 202 C60 178 84 170 122 148 C158 128 186 132 216 112 C246 92 274 90 326 74"
            fill="none" stroke="#d8d1c3" strokeWidth="1.6" strokeDasharray="3 5" opacity="0.4" />
          <g fill="#1a1917" stroke="#8f897d" strokeWidth="0.8">
            <path d="M64 168 L80 168 L84 202 L60 202 Z" />
            <path d="M80 168 L86 146 L92 168 Z" />
            <path d="M148 138 L166 138 L170 178 L144 178 Z" />
            <path d="M166 138 L172 112 L178 138 Z" />
            <path d="M232 152 L248 152 L252 190 L228 190 Z" />
            <path d="M248 152 L254 128 L260 152 Z" />
          </g>
          <g fill="#efe9dd" opacity="0.75">
            <circle cx="86" cy="143" r="2.2" /><circle cx="172" cy="109" r="2.2" /><circle cx="254" cy="125" r="2.2" />
          </g>
          <g fill="#f1ece1" opacity="0.55">
            <circle cx="136" cy="150" r="1.6" /><circle cx="198" cy="122" r="1.6" /><circle cx="272" cy="98" r="1.6" />
            <circle cx="108" cy="182" r="1.4" /><circle cx="286" cy="166" r="1.4" />
          </g>
          <g stroke="#f1ece1" strokeWidth="1" opacity="0.22">
            <path d="M56 150 L96 150 M46 160 L106 160" />
            <path d="M140 120 L184 120" />
            <path d="M224 136 L264 136" />
          </g>
        </>
      )}

      {v === 2 && (
        <>
          <defs>
            <radialGradient id={`bg-${uid}`} cx="0.42" cy="0.36" r="0.85">
              <stop offset="0" stopColor="#7e7971" />
              <stop offset="0.5" stopColor="#413e39" />
              <stop offset="1" stopColor="#141312" />
            </radialGradient>
            <linearGradient id={`glint-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4efe3" stopOpacity="0" />
              <stop offset="0.5" stopColor="#f4efe3" stopOpacity="0.18" />
              <stop offset="1" stopColor="#f4efe3" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="214" fill={`url(#bg-${uid})`} />
          <rect x="58" y="40" width="204" height="134" rx="8" fill="#242220" stroke="#8d877c" strokeWidth="1" />
          <rect x="80" y="60" width="160" height="94" rx="3" fill="#37342f" stroke="#6f6a61" strokeWidth="0.8" />
          <g stroke="#cfc8ba" strokeWidth="0.7" opacity="0.22">
            <path d="M80 78 H240 M80 96 H240 M80 114 H240 M80 132 H240" />
            <path d="M104 60 V154 M128 60 V154 M152 60 V154 M176 60 V154 M200 60 V154 M224 60 V154" />
          </g>
          <rect x="138" y="92" width="44" height="34" rx="2" fill="#57534c" stroke="#a39c8f" strokeWidth="0.8" />
          <path d="M58 40 L262 174 L262 140 L92 40 Z" fill={`url(#glint-${uid})`} />
          <g fill="#1b1a18">
            <rect x="66" y="178" width="16" height="8" /><rect x="92" y="178" width="10" height="8" />
            <rect x="216" y="178" width="18" height="8" /><rect x="242" y="178" width="9" height="8" />
            <rect x="30" y="60" width="14" height="30" rx="1" /><rect x="30" y="98" width="14" height="22" rx="1" />
            <rect x="276" y="72" width="14" height="36" rx="1" />
          </g>
          <rect width="320" height="214" fill="#0b0b0b" opacity="0.18" />
        </>
      )}

      {v === 3 && (
        <>
          <defs>
            <radialGradient id={`bg-${uid}`} cx="0.28" cy="0.22" r="0.9">
              <stop offset="0" stopColor="#8a857c" />
              <stop offset="0.45" stopColor="#3c3934" />
              <stop offset="1" stopColor="#111110" />
            </radialGradient>
            <linearGradient id={`win-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#efe9dc" stopOpacity="0.5" />
              <stop offset="1" stopColor="#efe9dc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="214" fill={`url(#bg-${uid})`} />
          <rect x="196" y="18" width="106" height="82" fill={`url(#win-${uid})`} />
          <circle cx="167" cy="92" r="34" fill="#171614" />
          <path d="M106 214 C110 164 134 142 167 142 C200 142 224 164 228 214 Z" fill="#1d1c19" />
          <rect x="34" y="120" width="112" height="54" rx="3" fill="#e4ded1" opacity="0.92" />
          <rect x="42" y="128" width="60" height="4" rx="2" fill="#3c3933" opacity="0.6" />
          <rect x="42" y="138" width="90" height="3" rx="1.5" fill="#6c665c" opacity="0.55" />
          <rect x="42" y="146" width="76" height="3" rx="1.5" fill="#6c665c" opacity="0.45" />
          <rect x="42" y="158" width="34" height="8" rx="2" fill="#c0392b" opacity="0.65" />
          <rect x="188" y="168" width="104" height="34" rx="3" fill="#252320" stroke="#8d877c" strokeWidth="0.7" />
          <rect x="196" y="176" width="52" height="3" rx="1.5" fill="#cfc8ba" opacity="0.32" />
          <rect x="196" y="184" width="80" height="3" rx="1.5" fill="#cfc8ba" opacity="0.22" />
          <circle cx="267" cy="186" r="7" fill="#c0392b" opacity="0.5" />
        </>
      )}
    </svg>
  )
}

/* ---------------- 卡片与画幅 ---------------- */

export function NegFrame({ idx = 0, className = '', onClick, mark, note, children, ratio = 'aspect-[3/2]', dim = false }) {
  const Comp = onClick ? 'button' : 'div'
  const extra = onClick ? { type: 'button', onClick } : {}
  return (
    <Comp {...extra}
      className={cn('group/neg relative block w-full overflow-hidden bg-room-deep text-left', className)}>
      <div className={cn('relative w-full overflow-hidden', ratio)}>
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.015] group-hover/neg:scale-[1.04]">
          <Still variant={idx} />
        </div>
        <span className={cn('pointer-events-none absolute inset-0 grain-bg opacity-30 mix-blend-overlay', dim && 'bg-black/30')} aria-hidden="true" />
        <span className="absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-1 rounded-[1px] bg-black/40 px-1 py-[2px] font-mono text-[8.5px] leading-none tracking-[0.14em] text-paper/85 backdrop-blur-[1px]">
          <span className="h-[4px] w-[4px] rounded-full bg-safelight-bright" />{frameNo(idx)}
        </span>
        {mark && <Grease type={mark} size={54} className="left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 opacity-90" />}
        {note && <span className="absolute bottom-1.5 left-2 z-10 rotate-[-2deg] font-hand text-[13px] leading-none text-safelight-bright">{note}</span>}
        {children}
      </div>
    </Comp>
  )
}

export function Tape({ className = '' }) {
  return <span aria-hidden="true" className={cn('pointer-events-none absolute tape h-[18px] w-[64px] rotate-[-4deg] opacity-80', className)} />
}

export function Paper({ children, className = '', ...rest }) {
  return <div className={cn('paper-card rounded-sm', className)} {...rest}>{children}</div>
}

export function RoomCard({ children, className = '', ...rest }) {
  return <div className={cn('room-card rounded-sm', className)} {...rest}>{children}</div>
}

export function Stamp({ children, className = '' }) {
  return <span className={cn('stamp inline-block rounded-[2px] px-1.5 py-[3px] font-mono text-[9px] leading-none', className)}>{children}</span>
}

/* ---------------- 基础控件 ---------------- */

export function Btn({ children, primary, dark, small, className = '', ...p }) {
  return (
    <button type="button" {...p} className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[2px] border text-[12.5px] font-medium transition-all duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-40',
      small ? 'px-2.5 py-1' : 'px-3.5 py-[7px]',
      primary
        ? 'border-safelight bg-safelight text-paper shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_10px_20px_-12px_rgba(192,57,43,.9)] hover:border-safelight-bright hover:bg-safelight-bright active:bg-safelight-deep'
        : dark
          ? 'border-white/15 bg-white/5 text-bone hover:border-white/30 hover:bg-white/10 hover:text-cream'
          : 'border-ink/20 bg-paper-white/60 text-ink-soft hover:border-ink/40 hover:bg-paper-white hover:text-ink',
      className)}>
      {children}
    </button>
  )
}

const PLAT = {
  bili: { label: 'B站', dot: 'bg-safelight' },
  dy: { label: '抖音', dot: 'bg-ink/60' },
}

export function PlatChip({ tone, dark = false }) {
  const p = PLAT[tone] || PLAT.bili
  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-[1px] font-mono text-[9.5px] leading-[1.5] tracking-[0.06em]',
      dark ? 'border-white/15 bg-white/5 text-bone' : 'border-ink/15 bg-paper-white/70 text-ink-soft')}>
      <span className={cn('h-[4px] w-[4px] rounded-full', dark && tone === 'dy' ? 'bg-bone' : p.dot)} />
      {p.label}
    </span>
  )
}

export function Tag({ children, dark = false }) {
  return (
    <span className={cn(
      'inline-block rounded-[2px] border px-1.5 py-[1px] font-mono text-[9.5px] leading-[1.6]',
      dark ? 'border-white/10 bg-white/5 text-ash' : 'border-ink/10 bg-paper-white/60 text-ink-mute')}>
      {children}
    </span>
  )
}

export function SecHead({ no, t, aside, dark = false }) {
  return (
    <div className="mb-3 flex items-baseline gap-3">
      <span className={cn('font-mono text-[10px] tracking-[0.16em]', dark ? 'text-safelight-bright' : 'text-safelight')}>{no}</span>
      <h2 className={cn('shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em]', dark ? 'text-bone' : 'text-ink-mute')}>{t}</h2>
      <span className={cn('h-px flex-1', dark ? 'bg-white/15' : 'bg-ink/15')} />
      {aside && <span className={cn('shrink-0 font-mono text-[9.5px] uppercase tracking-[0.12em]', dark ? 'text-ash' : 'text-ink-faint')}>{aside}</span>}
    </div>
  )
}

export function PageHead({ roll, t, sub, acts }) {
  return (
    <header className="mb-7 flex items-end justify-between gap-8">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.24em] text-safelight-bright">
          <span className="h-[5px] w-[5px] animate-safe-flicker rounded-full bg-safelight-bright" />{roll}
        </div>
        <h1 className="font-serif text-[28px] font-semibold leading-[1.28] tracking-[-0.01em] text-cream">{t}</h1>
        <p className="mt-1.5 max-w-[640px] text-[13px] leading-[1.8] text-bone">{sub}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-1">{acts}</div>
    </header>
  )
}

/* 条目卡：相纸 + 一条 35mm 胶片 */
export function ItemCard({ i, idx, onClick, large = false }) {
  return (
    <article className="group h-full">
      <button type="button" onClick={onClick} className={cn(
        'paper-card flex h-full w-full flex-col rounded-sm p-2.5 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-lift active:translate-y-0',
        large && 'p-3')}>
        <FilmStrip
          tone="paper"
          top={`ROLL 001 · FRAME ${frameNo(idx)}`}
          bottom="KODAK 400TX · 35MM"
        >
          <NegFrame
            idx={idx}
            mark={idx === 0 ? 'circle' : idx === 2 ? 'check' : undefined}
            ratio={large ? 'aspect-[16/9]' : 'aspect-[3/2]'}
          />
        </FilmStrip>
        <div className={cn('flex flex-1 flex-col px-1.5 pb-1 pt-3', large && 'pt-4')}>
          <div className="mb-1.5 flex items-center gap-2">
            <PlatChip tone={i.platform} />
            <span className="font-mono text-[10px] tracking-[0.08em] text-ink-faint">{i.duration}</span>
            <ArrowRight size={13} className="ml-auto -translate-x-1 text-ink-faint opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-safelight group-hover:opacity-100" />
          </div>
          <h3 className={cn('font-semibold leading-[1.55] text-ink', large ? 'text-[16px]' : 'text-[13.5px]')}>{i.title}</h3>
          <p className={cn('mt-1 leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
          </div>
          <div className="mt-auto flex items-center gap-2 pt-3 font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-faint">
            <span className="truncate">{i.author}</span>
            <span className="text-ink/20">/</span>
            <span className="shrink-0">{i.added}</span>
            <span className="ml-auto shrink-0 text-safelight/80">#{frameNo(idx)}</span>
          </div>
        </div>
      </button>
    </article>
  )
}

/* 归纳/引用里的小画幅 */
export function MiniFrame({ idx, className = '' }) {
  return (
    <span className={cn('relative block shrink-0 overflow-hidden bg-room-deep', className)}>
      <Still variant={idx} />
      <span className="pointer-events-none absolute inset-0 grain-bg opacity-30 mix-blend-overlay" aria-hidden="true" />
    </span>
  )
}
