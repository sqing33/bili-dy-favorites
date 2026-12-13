import React from 'react'
import { cn } from '../lib/utils.js'

/* ------------------------------------------------------------------
   剪纸叠层材质基元
   Paper  = 2 张错位底纸（各带投影）+ 正面奶油纸 + 波浪裁切下摆 + 底部纸叶
   ------------------------------------------------------------------ */

export const PLAT = {
  bili: { label: 'B站', cls: 'border-mist/40 bg-mist-soft text-mist-deep' },
  dy: { label: '抖音', cls: 'border-sage/40 bg-sage-soft text-sage-deep' },
}

const PAIRS = {
  mist: { back: 'sheet-sage', near: 'sheet-mist' },
  sage: { back: 'sheet-mist', near: 'sheet-sage' },
  coral: { back: 'sheet-mist', near: 'sheet-coral' },
  sand: { back: 'sheet-sage', near: 'sheet-sand' },
}

const HEM_C = {
  mist: { a: '#c3d8e4', b: '#a3c0d3', leaf: '#6f8fa8' },
  sage: { a: '#cddcbc', b: '#aec39a', leaf: '#7c926a' },
  coral: { a: '#f2c1b4', b: '#e6a28d', leaf: '#d0745f' },
  sand: { a: '#e6d3b6', b: '#d5bd99', leaf: '#b1986f' },
}

const HEM_H = { sm: 'h-[11px]', md: 'h-[18px]', lg: 'h-[27px]' }

const W1 = 'M0 7 C 34 0 66 0 102 5 C 140 10 170 13 210 9 C 250 5 280 0 322 3 C 356 5 380 10 400 6 L400 18 L0 18 Z'
const W2 = 'M0 13 C 30 8 64 5 102 9 C 140 13 168 17 208 14 C 248 11 280 6 320 9 C 354 11 380 15 400 12 L400 18 L0 18 Z'

/* 剪纸植物：一片小枝，叶片交替深浅 */
export function Sprig({ className = '', tone = '#9db08a', deep = '#7c926a', flip = false }) {
  const leaves = [
    { x: 22, y: 76, rx: 15, ry: 7, r: -34 },
    { x: 57, y: 70, rx: 14, ry: 6.5, r: 30 },
    { x: 25, y: 56, rx: 13, ry: 6, r: -42 },
    { x: 55, y: 47, rx: 12, ry: 5.8, r: 38 },
    { x: 33, y: 35, rx: 10, ry: 5, r: -52 },
    { x: 47, y: 25, rx: 8, ry: 4.2, r: 46 },
  ]
  return (
    <svg viewBox="0 0 80 105" className={cn(className, flip && '-scale-x-100')} aria-hidden="true">
      <path d="M40 103 C37 79 41 55 35 31 C33 23 30 15 26 9" stroke={deep} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.85" />
      {leaves.map((l, i) => (
        <ellipse
          key={i}
          cx={l.x}
          cy={l.y}
          rx={l.rx}
          ry={l.ry}
          transform={'rotate(' + l.r + ' ' + l.x + ' ' + l.y + ')'}
          fill={i % 2 ? tone : deep}
          opacity={i % 2 ? 0.95 : 0.82}
        />
      ))}
    </svg>
  )
}

/* 波浪裁切下摆：两层同色系纸浪 */
function Hem({ tone, size }) {
  const c = HEM_C[tone] || HEM_C.mist
  return (
    <div aria-hidden="true" className={cn('relative -mx-px -mb-px w-[calc(100%+2px)]', HEM_H[size])}>
      <svg viewBox="0 0 400 18" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d={W1} fill={c.a} />
        <path d={W2} fill={c.b} />
        <g fill={c.leaf} opacity="0.9">
          <path d="M12 16 C7 11 10 6 18 4 C20 9 18 14 12 16Z" />
          <path d="M22 16 C22 10 27 6 34 6 C34 11 29 15 22 16Z" />
          <path d="M8 15 C5 12 6 9 9 7 C11 9 11 12 8 15Z" />
          <path d="M30 4 C33 1 38 1 41 3 C39 6 34 7 30 4Z" opacity="0.75" />
        </g>
      </svg>
      <span className="absolute inset-x-0 top-0 h-px bg-white/60" />
    </div>
  )
}

export function Paper({ tone = 'mist', layers = 2, hem = 'md', leaf = true, className = '', faceClass = '', children }) {
  const p = PAIRS[tone] || PAIRS.mist
  return (
    <div className={cn('group relative flex flex-col', className)}>
      {layers > 1 && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -inset-x-1.5 -bottom-3 top-2.5 rotate-[-1.2deg] rounded-[24px] transition-all duration-500 ease-out group-hover:-bottom-4 group-hover:rotate-[-2deg]',
            p.back,
          )}
        />
      )}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -inset-x-0.5 -bottom-1.5 top-1 rotate-[0.8deg] rounded-[23px] transition-all duration-500 ease-out group-hover:-bottom-2.5 group-hover:rotate-[1.7deg]',
          p.near,
        )}
      />
      {leaf && (
        <Sprig
          className="pointer-events-none absolute -bottom-3.5 -left-4 z-[1] w-[84px] rotate-[-14deg] opacity-90"
          tone="#a8b995"
          deep="#87a072"
        />
      )}
      <div className={cn('paper-face relative z-10 flex-1 overflow-hidden rounded-[22px]', faceClass)}>
        {children}
        {hem !== 'none' && <Hem tone={tone} size={hem} />}
      </div>
    </div>
  )
}

/* 剪纸按钮：底边 3px 纸厚，按下时压平 */
export function Btn({ tone = 'plain', size = 'md', className = '', children, ...rest }) {
  const tones = {
    primary:
      'border-coral-deep/40 bg-coral text-cream-light shadow-btn-primary hover:-translate-y-[1px] hover:bg-[#ea8d79] active:translate-y-[2px] active:shadow-btn-primary-active',
    plain:
      'border-ink/15 bg-cream-light/85 text-ink-soft shadow-btn-plain hover:-translate-y-[1px] hover:border-ink/25 hover:bg-cream-light hover:text-ink active:translate-y-[1px] active:shadow-none',
    ghost: 'border-transparent bg-transparent text-ink-mute hover:bg-ink/5 hover:text-ink active:translate-y-[1px]',
  }
  const sizes = {
    sm: 'gap-1.5 px-3 py-[5px] text-[12px]',
    md: 'gap-2 px-4 py-[8px] text-[12.5px]',
  }
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'inline-flex items-center justify-center rounded-full border font-medium transition-all duration-200',
        tones[tone] || tones.plain,
        sizes[size] || sizes.md,
        className,
      )}
    >
      {children}
    </button>
  )
}

export function PlatPill({ k, className = '' }) {
  const p = PLAT[k] || PLAT.bili
  return (
    <span
      className={cn(
        'inline-flex rotate-[-1.1deg] items-center rounded-[8px] border px-[7px] py-[1px] text-[11px] font-medium shadow-tile-sm',
        p.cls,
        className,
      )}
    >
      {p.label}
    </span>
  )
}

export function Tag({ children, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-ink/15 bg-cream-light/70 px-2 py-[1px] text-[11px] text-ink-soft transition-colors',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* 小标题：字距 + 虚线裁切 */
export function Sec({ children, right, className = '' }) {
  return (
    <div className={cn('mb-3 flex items-center gap-3', className)}>
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-mute">{children}</span>
      <span className="h-0 flex-1 border-t border-dashed border-ink/15" />
      {right && <span className="shrink-0 text-[11px] text-ink-mute">{right}</span>}
    </div>
  )
}

export function PageHead({ eyebrow, title, sub, acts }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-mute">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-coral" />
          {eyebrow}
        </div>
        <h1 className="font-serif text-[26px] leading-[1.35] text-ink sm:text-[29px]">{title}</h1>
        <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-mute">{sub}</p>
      </div>
      {acts && <div className="flex shrink-0 flex-wrap items-center gap-2.5 pb-1">{acts}</div>}
    </header>
  )
}

/* 纸片缩略：天、日、丘、播放卡 */
export function Thumb({ label, className = '', tone = 'mist' }) {
  const sky = tone === 'sage' ? '#cbdcc0' : '#c3d8e4'
  return (
    <div className={cn('relative overflow-hidden rounded-[16px] border border-ink/10 shadow-[inset_0_1px_0_rgba(255,255,255,.7)]', className)}>
      <svg viewBox="0 0 320 180" preserveAspectRatio="none" className="h-full w-full">
        <rect width="320" height="180" fill={sky} />
        <circle cx="250" cy="52" r="26" fill="#e8836f" opacity="0.9" />
        <g fill="#fcf8ef" opacity="0.95">
          <circle cx="212" cy="90" r="13" />
          <circle cx="234" cy="84" r="10" />
          <rect x="197" y="90" width="50" height="12" rx="6" />
        </g>
        <path d="M0 132 C40 112 66 126 104 122 C142 118 168 100 206 110 C246 120 282 142 320 128 V180 H0 Z" fill="#9db08a" opacity="0.85" />
        <path d="M0 154 C46 136 84 150 124 152 C176 155 214 138 254 146 C280 151 302 160 320 154 V180 H0 Z" fill="#7c926a" opacity="0.9" />
        <g transform="rotate(-5 160 92)">
          <rect x="120" y="52" width="80" height="72" rx="11" fill="#fcf8ef" />
          <path d="M151 74 L185 90 L151 106 Z" fill="#e8836f" />
        </g>
      </svg>
      {label && (
        <span className="absolute bottom-2 right-2 rounded-full bg-cream-light/90 px-2 py-[1px] font-mono text-[11px] text-ink-soft shadow-tile-sm">
          {label}
        </span>
      )}
    </div>
  )
}

/* 主视觉：整片剪纸风景 */
export function PaperScene({ className = '' }) {
  return (
    <svg viewBox="0 0 460 320" className={className} aria-hidden="true" fill="none">
      <g style={{ filter: 'drop-shadow(0 9px 11px rgba(43,58,74,.20))' }}>
        <path
          d="M52 26 H408 C429 26 438 40 438 60 V252 C420 268 396 250 366 258 C332 267 314 288 272 284 C230 280 214 258 172 264 C132 270 108 290 72 278 C50 271 40 252 40 232 V60 C40 40 44 26 52 26Z"
          fill="#bcd2e0"
        />
      </g>
      <path
        d="M64 44 H396 C410 44 418 54 418 68 V196 C396 210 372 196 344 202 C310 209 294 228 256 224 C218 220 202 200 166 206 C136 211 114 224 82 216 C70 213 64 204 64 192Z"
        fill="#a8c2d4"
        opacity="0.72"
      />
      <g className="floaty">
        <circle cx="352" cy="86" r="34" fill="#e8836f" opacity="0.92" />
        <g stroke="#fcf8ef" strokeWidth="5" strokeLinecap="round" opacity="0.85">
          <path d="M352 34 V22" />
          <path d="M398 60 L410 52" />
          <path d="M306 40 L296 30" />
        </g>
      </g>
      <g fill="#fcf8ef" opacity="0.95">
        <circle cx="324" cy="140" r="18" />
        <circle cx="352" cy="132" r="14" />
        <rect x="300" y="140" width="70" height="17" rx="8" />
      </g>
      <g style={{ filter: 'drop-shadow(0 10px 12px rgba(43,58,74,.28))' }}>
        <rect x="152" y="122" width="132" height="118" rx="16" fill="#dbe7ee" transform="rotate(6 218 181)" />
        <rect x="128" y="104" width="140" height="126" rx="18" fill="#fcf8ef" transform="rotate(-5 198 167)" />
        <path d="M196 140 L246 167 L196 194 Z" fill="#e8836f" transform="rotate(-5 220 167)" />
      </g>
      <path
        d="M28 258 C72 236 108 250 146 262 C184 274 216 258 258 262 C300 266 330 284 366 276 C400 268 424 254 444 262 V300 H28Z"
        fill="#9db08a"
        opacity="0.92"
      />
      <path
        d="M20 286 C70 268 120 288 168 292 C216 296 262 276 310 284 C360 292 402 302 448 292 V320 H20Z"
        fill="#7c926a"
        opacity="0.88"
      />
      <g opacity="0.9" fill="#7c926a">
        <ellipse cx="64" cy="250" rx="16" ry="7" transform="rotate(-38 64 250)" />
        <ellipse cx="52" cy="232" rx="13" ry="6" transform="rotate(-52 52 232)" />
        <ellipse cx="78" cy="228" rx="12" ry="5.6" transform="rotate(24 78 228)" />
        <ellipse cx="62" cy="212" rx="10" ry="5" transform="rotate(-46 62 212)" />
      </g>
    </svg>
  )
}
