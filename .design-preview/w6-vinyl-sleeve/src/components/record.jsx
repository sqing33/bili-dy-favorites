import React from 'react'
import { cn } from '../lib/utils'

/* 四色封套：一页一个饱和主色，内页永远回到纸色 */
export const TONES = {
  orange: { hex: '#d95f2b', deep: '#a8421a', soft: '#f0d9cb' },
  blue: { hex: '#2e5fa3', deep: '#204678', soft: '#dbe4ef' },
  green: { hex: '#3f7d5a', deep: '#2c5c40', soft: '#dde7db' },
  mustard: { hex: '#c9a227', deep: '#8f7216', soft: '#f1e6c5' },
}

export const TONE_BY_ID = { '1': 'blue', '2': 'orange', '3': 'green', '4': 'mustard' }
const ART_BY_ID = { '1': 'horizon', '2': 'grid', '3': 'bars', '4': 'voice' }

export function toneKeyFor(item) {
  return TONE_BY_ID[item?.id] || (item?.tone && TONES[item.tone] ? item.tone : 'orange')
}

export function toneFor(item) {
  return TONES[toneKeyFor(item)]
}

export function artFor(item) {
  return item?.art || ART_BY_ID[item?.id] || 'comp'
}

export function catalogFor(item) {
  const raw = String(item?.id || '1')
  return 'KOL–' + (raw.length >= 3 ? raw : raw.padStart(3, '0'))
}

/* 黑胶盘：纯 CSS 同心纹 + 中心纸标 */
export function VinylDisc({ label = '#d95f2b', className = '' }) {
  return (
    <div className={cn('vinyl-disc relative aspect-square w-full', className)} aria-hidden="true">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 205deg at 50% 50%, rgba(247,242,230,.14), rgba(247,242,230,0) 18%, rgba(247,242,230,0) 50%, rgba(247,242,230,.08) 62%, rgba(247,242,230,0) 76%)',
        }}
      />
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,.4) 100%)' }}
      />
      <div
        className="absolute inset-[33%] flex flex-col items-center justify-center overflow-hidden rounded-full"
        style={{ background: label, boxShadow: 'inset 0 0 0 1px rgba(27,23,18,.3)' }}
      >
        <span className="text-[7px] font-medium uppercase leading-none tracking-[0.14em]" style={{ color: 'rgba(27,23,18,.74)' }}>
          收藏夹唱片
        </span>
        <span className="mt-[3px] font-mono text-[6px] leading-none tracking-[0.08em]" style={{ color: 'rgba(27,23,18,.55)' }}>
          33⅓ RPM
        </span>
      </div>
      <div className="absolute left-1/2 top-1/2 h-[6%] w-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper shadow-[inset_0_1px_1px_rgba(0,0,0,.65)]" />
    </div>
  )
}

/* 封面构成：四种母题 + 合辑靶心，全部内联 SVG */
export function CoverArt({ variant = 'horizon', hex = '#2e5fa3', className = '', paper = '#f2ead9', ink = '#1b1712' }) {
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={cn('h-full w-full', className)} aria-hidden="true">
      <rect width="200" height="200" fill={hex} />
      {variant === 'horizon' && (
        <g>
          <circle cx="132" cy="70" r="42" fill={paper} />
          <circle cx="132" cy="70" r="42" fill="none" stroke={ink} strokeWidth="1.5" />
          <rect x="0" y="108" width="200" height="2" fill={ink} opacity="0.9" />
          <path d="M10 200 L84 110 H116 L190 200 Z" fill={ink} opacity="0.88" />
          <path d="M62 200 L96 110" stroke={paper} strokeWidth="1.5" opacity="0.5" />
          <path d="M100 110 V200" stroke={paper} strokeWidth="3" strokeDasharray="9 8" opacity="0.8" />
          <path d="M138 200 L104 110" stroke={paper} strokeWidth="1.5" opacity="0.5" />
          <path d="M0 128 H200" stroke={paper} strokeWidth="2" opacity="0.4" />
          <path d="M0 146 H200" stroke={paper} strokeWidth="1.5" opacity="0.25" />
          <path d="M0 164 H200" stroke={paper} strokeWidth="1" opacity="0.18" />
          <rect x="158" y="80" width="3" height="30" fill={ink} />
          <circle cx="159.5" cy="78" r="5" fill={ink} />
          <path d="M0 94 Q56 104 159 92" stroke={paper} strokeWidth="1" fill="none" opacity="0.65" />
          <rect x="18" y="22" width="24" height="3" fill={paper} opacity="0.85" />
          <rect x="18" y="30" width="13" height="2.5" fill={paper} opacity="0.5" />
        </g>
      )}
      {variant === 'grid' && (
        <g>
          {[25, 50, 75, 100, 125, 150, 175].map((v) => (
            <g key={v}>
              <line x1={v} y1="0" x2={v} y2="200" stroke={paper} strokeWidth="1" opacity="0.16" />
              <line x1="0" y1={v} x2="200" y2={v} stroke={paper} strokeWidth="1" opacity="0.16" />
            </g>
          ))}
          <circle cx="66" cy="70" r="36" fill="none" stroke={paper} strokeWidth="7" />
          <circle cx="66" cy="70" r="35" fill="none" stroke={ink} strokeWidth="1" opacity="0.45" />
          <circle cx="66" cy="70" r="14" fill={paper} />
          <circle cx="66" cy="70" r="5" fill={ink} />
          <line x1="66" y1="22" x2="66" y2="118" stroke={ink} strokeWidth="1.5" opacity="0.8" />
          <line x1="18" y1="70" x2="114" y2="70" stroke={ink} strokeWidth="1.5" opacity="0.8" />
          <circle cx="146" cy="126" r="26" fill={ink} />
          <circle cx="146" cy="126" r="10" fill={paper} />
          <path d="M28 174 L66 118 L108 158 L172 92" stroke={paper} strokeWidth="4" fill="none" strokeDasharray="3 7" />
          <rect x="148" y="30" width="28" height="28" fill={paper} />
          <rect x="156" y="38" width="12" height="12" fill={ink} />
          <path d="M20 34 H44" stroke={ink} strokeWidth="4" />
          <path d="M20 44 H34" stroke={ink} strokeWidth="2" />
        </g>
      )}
      {variant === 'bars' && (
        <g>
          <rect x="24" y="40" width="152" height="16" fill={paper} />
          <rect x="24" y="64" width="120" height="16" fill={paper} opacity="0.55" />
          <rect x="24" y="88" width="152" height="16" fill={ink} />
          <rect x="24" y="112" width="88" height="16" fill={paper} />
          <rect x="24" y="140" width="152" height="2" fill={paper} opacity="0.5" />
          <path d="M24 160 H176" stroke={paper} strokeWidth="1" strokeDasharray="2 5" />
          <circle cx="146" cy="158" r="19" fill={ink} />
          <circle cx="146" cy="158" r="7" fill={paper} />
          <rect x="24" y="152" width="10" height="10" fill={paper} />
          <rect x="24" y="20" width="34" height="3" fill={paper} opacity="0.7" />
          <rect x="160" y="20" width="16" height="3" fill={paper} opacity="0.45" />
          <path d="M24 180 H176" stroke={ink} strokeWidth="2" opacity="0.4" />
        </g>
      )}
      {variant === 'voice' && (
        <g>
          <rect x="34" y="42" width="118" height="70" rx="6" fill={paper} />
          <path d="M58 110 V134 L86 110 Z" fill={paper} />
          <rect x="50" y="60" width="72" height="4" fill={ink} opacity="0.8" />
          <rect x="50" y="74" width="50" height="4" fill={ink} opacity="0.45" />
          <circle cx="58" cy="94" r="3.5" fill={ink} />
          <circle cx="72" cy="94" r="3.5" fill={ink} />
          <circle cx="86" cy="94" r="3.5" fill={ink} />
          <path d="M30 160 q8 -20 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke={paper} strokeWidth="2.5" />
          <path d="M30 174 q8 -12 16 0 t16 0 t16 0 t16 0" fill="none" stroke={paper} strokeWidth="1.5" opacity="0.55" />
          <rect x="152" y="24" width="24" height="24" fill={ink} />
          <circle cx="164" cy="36" r="4" fill={paper} />
          <path d="M160 92 h28 M160 100 h20" stroke={ink} strokeWidth="2" opacity="0.5" />
        </g>
      )}
      {variant === 'comp' && (
        <g>
          <circle cx="100" cy="100" r="76" fill="none" stroke={paper} strokeWidth="2" opacity="0.9" />
          <circle cx="100" cy="100" r="54" fill="none" stroke={paper} strokeWidth="12" opacity="0.5" />
          <circle cx="100" cy="100" r="32" fill={paper} />
          <circle cx="100" cy="100" r="9" fill={ink} />
          <rect x="98.5" y="10" width="3" height="180" fill={paper} opacity="0.45" />
          <rect x="10" y="98.5" width="180" height="3" fill={paper} opacity="0.45" />
          <path d="M16 176 L184 24" stroke={ink} strokeWidth="2" opacity="0.5" />
          <rect x="18" y="18" width="14" height="14" fill={ink} />
        </g>
      )}
    </svg>
  )
}

/* 封套 + 书脊 + 探出的黑胶 */
export function SleeveCover({
  item,
  tone,
  gutter = 36,
  disc = 'peek',
  showTitle = false,
  catalog,
  className = '',
  coverClassName = '',
  children,
}) {
  const key = tone || toneKeyFor(item)
  const t = TONES[key] || TONES.orange
  const cat = catalog || catalogFor(item)
  return (
    <div className={cn('relative', className)}>
      <div
        className={cn('absolute right-0 top-1/2 z-0', disc === 'out' ? 'disc-out' : 'disc-peek')}
        style={{ width: 'calc(100% - 24px)' }}
        aria-hidden="true"
      >
        <VinylDisc label={t.hex} />
      </div>
      <div className="relative z-10" style={{ marginRight: gutter }}>
        <div
          className={cn('cover-inner relative aspect-square overflow-hidden', coverClassName)}
          style={{ background: t.hex }}
        >
          <CoverArt variant={artFor(item)} hex={t.hex} />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-[24px]"
            style={{
              background: 'linear-gradient(90deg, rgba(20,17,13,.36), rgba(20,17,13,.18))',
              boxShadow: 'inset -1px 0 0 rgba(247,242,230,.25)',
            }}
          >
            <span
              className="spine-text absolute left-[7px] top-3 font-mono text-[9px] uppercase tracking-[0.2em]"
              style={{ color: 'rgba(247,242,230,.88)' }}
            >
              {cat} · SIDE A
            </span>
          </div>
          <span
            className="absolute right-2 top-2 border px-1 py-[1px] font-mono text-[8px] tracking-[0.14em]"
            style={{ borderColor: 'rgba(247,242,230,.45)', color: 'rgba(247,242,230,.92)' }}
          >
            STEREO
          </span>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%]"
            style={{ background: 'linear-gradient(to top, rgba(20,17,13,.58), rgba(20,17,13,0))' }}
          />
          <div className="pointer-events-none absolute bottom-2 left-[30px] right-2">
            <div className="font-mono text-[8px] uppercase tracking-[0.2em]" style={{ color: 'rgba(247,242,230,.72)' }}>
              {cat} · {item?.platform === 'bili' ? 'BILI' : item?.platform === 'dy' ? 'DY' : 'COMP'}
            </div>
            {showTitle && (
              <div className="mt-0.5 text-[10px] font-medium leading-[1.45]" style={{ color: '#f7f2e6' }}>
                {item?.title}
              </div>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
