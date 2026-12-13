import React from 'react'
import { cn } from '../lib/utils.js'

export const BAYER = ['α', 'β', 'γ', 'δ', 'ε', 'ζ']
export const MAGS = ['2.1', '2.8', '3.2', '3.6']

/* ---------------- 星图符号 ---------------- */

export function StarMark({ size = 12, className = '', ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"
      className={className} {...rest}>
      <path d="M12 0c.9 8.2 3.8 11.1 12 12-8.2.9-11.1 3.8-12 12-.9-8.2-3.8-11.1-12-12C8.2 11.1 11.1 8.2 12 0Z" />
    </svg>
  )
}

/* 四角金线角标 —— 星图分幅的记号 */
export function CornerMarks({ size = 7 }) {
  const base = 'pointer-events-none absolute border-gold/75 transition-colors duration-300 group-hover:border-gold group-hover/plate:border-gold'
  return (
    <>
      <span aria-hidden="true" className={cn(base, 'left-[4px] top-[4px] border-l border-t')} style={{ width: size, height: size }} />
      <span aria-hidden="true" className={cn(base, 'right-[4px] top-[4px] border-r border-t')} style={{ width: size, height: size }} />
      <span aria-hidden="true" className={cn(base, 'bottom-[4px] left-[4px] border-b border-l')} style={{ width: size, height: size }} />
      <span aria-hidden="true" className={cn(base, 'bottom-[4px] right-[4px] border-b border-r')} style={{ width: size, height: size }} />
    </>
  )
}

/* 星图分幅卡片 */
export function Plate({ children, className = '', corners = true, coordTop, coordBottom, hot = false, ...rest }) {
  return (
    <div {...rest} className={cn('plate group/plate', hot && 'plate-hot', className)}>
      {corners && <CornerMarks />}
      {coordTop && (
        <span className="coord pointer-events-none absolute right-3 top-2 z-10 text-[9px] uppercase text-gold/60">{coordTop}</span>
      )}
      {coordBottom && (
        <span className="coord pointer-events-none absolute bottom-2 left-3 z-10 text-[9px] uppercase text-gold/55">{coordBottom}</span>
      )}
      {children}
    </div>
  )
}

/* 星座连线：stars=[[x,y,r]..] links=[[a,b]..] */
export function Constellation({ stars, links = [], labels = [], className = '', lineWidth = 0.34, lineOpacity = 0.5, starScale = 1, tone = '#d4af6a', fill = '#eef2ff', labelSize = 4.6 }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" fill="none" aria-hidden="true" className={className}>
      <g stroke={tone} strokeWidth={lineWidth} strokeOpacity={lineOpacity} strokeLinecap="round">
        {links.map(([a, b], k) => (
          <line key={k} x1={stars[a][0]} y1={stars[a][1]} x2={stars[b][0]} y2={stars[b][1]} />
        ))}
      </g>
      {stars.map(([x, y, r], k) => (
        <g key={k}>
          <circle cx={x} cy={y} r={r * 3.1} fill={r >= 2.2 ? fill : tone} opacity="0.06" />
          <circle cx={x} cy={y} r={r * starScale} fill={r >= 1.8 ? fill : tone} opacity={r >= 1.8 ? 0.95 : 0.7} />
        </g>
      ))}
      {labels.map(([i, t]) => (
        <text key={t} x={stars[i][0] + 2.4} y={stars[i][1] - 2.1} fontSize={labelSize} fill={tone}
          opacity="0.85" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic">{t}</text>
      ))}
    </svg>
  )
}

export const CONSTELLATIONS = [
  {
    name: 'CURRUS', cn: '星车',
    stars: [[18, 60, 1.3], [38, 32, 2.3], [58, 44, 1.5], [78, 22, 2.6], [72, 70, 1.2]],
    links: [[0, 1], [1, 2], [2, 3], [2, 4]],
  },
  {
    name: 'TURRIS', cn: '星塔',
    stars: [[28, 74, 1.2], [32, 38, 2.4], [52, 22, 1.5], [68, 42, 2.0], [64, 78, 1.1]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
  {
    name: 'LIBRA', cn: '星秤',
    stars: [[18, 28, 1.2], [50, 50, 2.3], [82, 28, 1.4], [24, 74, 1.1], [76, 74, 1.5]],
    links: [[0, 1], [1, 2], [0, 3], [2, 4], [3, 1], [4, 1]],
  },
  {
    name: 'SERMO', cn: '星语',
    stars: [[22, 30, 1.4], [60, 26, 2.2], [80, 52, 1.3], [36, 64, 1.9], [64, 78, 1.2]],
    links: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4]],
  },
]

/* ---------------- 月相 ---------------- */

export function MoonPhase({ phase = 4, size = 18, className = '' }) {
  const r = 8
  const lit = phase >= 4 ? (phase === 4 ? 1 : (8 - phase) / 4) : phase / 4
  const waxing = phase <= 4
  const rx = Math.abs(1 - 2 * lit) * r
  const fill = '#e9cd94'
  let shape = null
  if (lit >= 1) shape = <circle r={r} fill={fill} opacity="0.95" />
  else if (lit > 0) {
    if (lit === 0.5) shape = <path d="M0,-8 A8,8 0 0 1 0,8 Z" fill={fill} opacity="0.95" />
    else if (lit > 0.5) shape = <path d={`M0,-8 A8,8 0 0 1 0,8 A${rx},8 0 0 0 0,-8 Z`} fill={fill} opacity="0.95" />
    else shape = <path d={`M0,-8 A8,8 0 0 1 0,8 A${rx},8 0 0 1 0,-8 Z`} fill={fill} opacity="0.95" />
  }
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" aria-hidden="true" className={className}>
      <g transform={waxing ? undefined : 'scale(-1,1)'}>{shape}</g>
      <circle r="8.7" fill="none" stroke="#d4af6a" strokeOpacity="0.32" strokeWidth="0.8" />
      <circle r="8" fill="none" stroke="#d4af6a" strokeOpacity="0.22" strokeWidth="0.5" />
    </svg>
  )
}

export function MoonStrip({ size = 15, phases = [1, 2, 3, 4, 5, 6, 7, 0], className = '' }) {
  return (
    <div aria-hidden="true" className={cn('flex items-center gap-[5px]', className)}>
      {phases.map((p, i) => (
        <MoonPhase key={i} phase={p} size={size} className={i === 3 ? 'opacity-100' : 'opacity-70'} />
      ))}
    </div>
  )
}

/* ---------------- 背景星野 ---------------- */

const FIELD = (() => {
  let a = 20261126
  const rnd = () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Array.from({ length: 190 }, (_, i) => ({
    x: +(rnd() * 1440).toFixed(1),
    y: +(rnd() * 1000).toFixed(1),
    r: +(0.35 + rnd() * 0.95).toFixed(2),
    o: +(0.14 + rnd() * 0.62).toFixed(2),
    flare: i % 21 === 0,
    gold: i % 29 === 0,
    delay: +(rnd() * 8).toFixed(1),
    dur: +(3.2 + rnd() * 4.5).toFixed(1),
  }))
})()

export function Starfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <radialGradient id="milky" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#7fa7c9" stopOpacity="0.15" />
            <stop offset="55%" stopColor="#7fa7c9" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#7fa7c9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="goldhaze" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d4af6a" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#d4af6a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="1010" cy="260" rx="560" ry="180" fill="url(#milky)" transform="rotate(-24 1010 260)" />
        <ellipse cx="300" cy="880" rx="420" ry="170" fill="url(#goldhaze)" />
        {FIELD.map((s, i) => (
          <g key={i}>
            {s.flare ? (
              <g stroke={s.gold ? '#d4af6a' : '#eef2ff'} strokeWidth="0.5" opacity={s.o * 0.55}>
                <line x1={s.x - 3} y1={s.y} x2={s.x + 3} y2={s.y} />
                <line x1={s.x} y1={s.y - 3} x2={s.x} y2={s.y + 3} />
              </g>
            ) : null}
            <circle cx={s.x} cy={s.y} r={s.r} fill={s.gold ? '#d4af6a' : '#eef2ff'} fillOpacity={s.o}
              style={{ animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
          </g>
        ))}
      </svg>
    </div>
  )
}

/* ---------------- 英雄区星图 ---------------- */

const HERO_TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = (i * 5 * Math.PI) / 180
  const major = i % 6 === 0
  const r1 = 166
  const r2 = major ? 154 : 159
  return {
    x1: 190 + Math.cos(a) * r1, y1: 180 + Math.sin(a) * r1,
    x2: 190 + Math.cos(a) * r2, y2: 180 + Math.sin(a) * r2,
    major,
  }
})

const HERO_STARS = [[228, 76, 2.9], [282, 122, 1.9], [246, 196, 2.6], [308, 214, 1.5], [198, 232, 1.7]]
const HERO_LINKS = [[0, 1], [1, 2], [2, 0], [2, 3], [2, 4], [4, 1]]
const DUST = [[214, 146, 0.7, 0.5], [262, 158, 0.6, 0.35], [174, 118, 0.8, 0.45], [298, 176, 0.5, 0.3], [236, 250, 0.7, 0.4], [318, 110, 0.6, 0.3], [156, 208, 0.5, 0.35], [272, 68, 0.5, 0.3], [204, 172, 0.9, 0.45], [330, 154, 0.5, 0.25]]

export function HeroChart({ className = '' }) {
  return (
    <svg viewBox="0 0 380 360" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d4af6a" stopOpacity="0.13" />
          <stop offset="48%" stopColor="#7fa7c9" stopOpacity="0.045" />
          <stop offset="100%" stopColor="#0b1026" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="190" cy="180" r="176" fill="url(#heroGlow)" />
      <g stroke="#d4af6a" strokeLinecap="round">
        <circle cx="190" cy="180" r="166" strokeOpacity="0.4" strokeWidth="0.9" />
        <circle cx="190" cy="180" r="150" strokeOpacity="0.18" strokeDasharray="2 6" strokeWidth="0.7" />
        <circle cx="190" cy="180" r="112" strokeOpacity="0.26" strokeWidth="0.8" />
        <circle cx="190" cy="180" r="72" strokeOpacity="0.2" strokeDasharray="1.5 5" strokeWidth="0.7" />
        <circle cx="190" cy="180" r="34" strokeOpacity="0.16" strokeWidth="0.7" />
        {HERO_TICKS.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeOpacity={t.major ? 0.5 : 0.28} strokeWidth={t.major ? 0.9 : 0.6} />
        ))}
        <line x1="24" y1="180" x2="356" y2="180" strokeOpacity="0.14" />
        <line x1="190" y1="14" x2="190" y2="346" strokeOpacity="0.14" />
        <ellipse cx="190" cy="180" rx="166" ry="92" strokeOpacity="0.34" strokeDasharray="4 5" transform="rotate(-18 190 180)" />
      </g>
      {DUST.map(([x, y, r, o], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#eef2ff" fillOpacity={o * 0.7} />
      ))}
      <g stroke="#d4af6a" strokeWidth="0.8" strokeOpacity="0.6" strokeLinecap="round">
        {HERO_LINKS.map(([a, b], i) => (
          <line key={i} x1={HERO_STARS[a][0]} y1={HERO_STARS[a][1]} x2={HERO_STARS[b][0]} y2={HERO_STARS[b][1]} />
        ))}
      </g>
      {HERO_STARS.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r * 4.4} fill="#eef2ff" opacity="0.06" />
          <circle cx={x} cy={y} r={r} fill={i === 0 || i === 2 ? '#eef2ff' : '#d4af6a'} opacity="0.95" />
          {i === 0 || i === 2 ? (
            <g stroke="#eef2ff" strokeWidth="0.55" opacity="0.45">
              <line x1={x - 7} y1={y} x2={x + 7} y2={y} />
              <line x1={x} y1={y - 7} x2={x} y2={y + 7} />
            </g>
          ) : null}
        </g>
      ))}
      <g fill="#d4af6a" fillOpacity="0.8" fontFamily="Georgia, serif" fontStyle="italic" fontSize="8">
        <text x="236" y="70">α</text>
        <text x="288" y="118">β</text>
        <text x="254" y="192">γ</text>
        <text x="314" y="212">δ</text>
      </g>
      <g fill="#d4af6a" fillOpacity="0.6" fontFamily="Georgia, serif" letterSpacing="1.4" fontSize="6">
        <text x="176" y="10">SEPTENTRIO</text>
        <text x="346" y="183">ORIENS</text>
        <text x="178" y="354">MERIDIES</text>
        <text x="12" y="183">OCCIDENS</text>
      </g>
      <g fill="#d4af6a" fillOpacity="0.65" fontFamily="ui-monospace, monospace" fontSize="5.5">
        <text x="178" y="30">0ʰ</text>
        <text x="326" y="183">6ʰ</text>
        <text x="178" y="338">12ʰ</text>
        <text x="36" y="183">18ʰ</text>
      </g>
      <g fill="#7fa7c9" fillOpacity="0.6" fontFamily="Georgia, serif" fontStyle="italic" fontSize="5.5">
        <text x="286" y="322" transform="rotate(-18 286 322)" letterSpacing="1.2">ECLIPTICA</text>
        <text x="48" y="62" transform="rotate(-18 48 62)" letterSpacing="1.2">AEQUATOR</text>
      </g>
      <circle cx="190" cy="180" r="1.6" fill="#d4af6a" fillOpacity="0.6" />
    </svg>
  )
}

/* 小徽记 */
export function SidebarMark({ size = 36, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <circle cx="20" cy="20" r="18" stroke="#d4af6a" strokeOpacity="0.42" strokeWidth="0.9" />
      <circle cx="20" cy="20" r="13.5" stroke="#d4af6a" strokeOpacity="0.25" strokeDasharray="1.5 3.5" strokeWidth="0.7" />
      <circle cx="20" cy="20" r="7.5" stroke="#d4af6a" strokeOpacity="0.2" strokeWidth="0.7" />
      <line x1="20" y1="2" x2="20" y2="38" stroke="#d4af6a" strokeOpacity="0.14" strokeWidth="0.6" />
      <line x1="2" y1="20" x2="38" y2="20" stroke="#d4af6a" strokeOpacity="0.14" strokeWidth="0.6" />
      <path d="M20 11c.7 6.5 2.8 8.6 9 9-6.2.4-8.3 2.5-9 9-.7-6.5-2.8-8.6-9-9 6.2-.4 8.3-2.5 9-9Z" fill="#d4af6a" opacity="0.9" />
      <circle cx="20" cy="20" r="18" stroke="#d4af6a" strokeOpacity="0.18" strokeDasharray="1 4" />
    </svg>
  )
}

/* 详情页「标本」图 */
export function SpecimenChart({ index = 0, className = '' }) {
  const c = CONSTELLATIONS[index % CONSTELLATIONS.length]
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i * 7.5 * Math.PI) / 180
    const major = i % 4 === 0
    return {
      x1: 268 + Math.cos(a) * 128, y1: 112 + Math.sin(a) * 128,
      x2: 268 + Math.cos(a) * (major ? 119 : 123), y2: 112 + Math.sin(a) * (major ? 119 : 123),
      major,
    }
  })
  return (
    <div className={cn('relative overflow-hidden bg-[#080d20]', className)}>
      <div className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 74% 42%, rgba(127,167,201,.16), transparent 55%), radial-gradient(circle at 22% 88%, rgba(212,175,106,.1), transparent 55%)' }} />
      <svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
        <g stroke="#d4af6a" strokeLinecap="round">
          <circle cx="268" cy="112" r="128" strokeOpacity="0.3" strokeWidth="0.8" />
          <circle cx="268" cy="112" r="96" strokeOpacity="0.18" strokeDasharray="2 6" strokeWidth="0.7" />
          <circle cx="268" cy="112" r="62" strokeOpacity="0.22" strokeWidth="0.7" />
          <circle cx="268" cy="112" r="30" strokeOpacity="0.14" strokeWidth="0.6" />
          {ticks.map((t, i) => (
            <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeOpacity={t.major ? 0.38 : 0.22} strokeWidth="0.6" />
          ))}
          <ellipse cx="268" cy="112" rx="128" ry="64" strokeOpacity="0.22" strokeDasharray="3 5" transform="rotate(-16 268 112)" />
          <line x1="12" y1="204" x2="308" y2="204" strokeOpacity="0.2" />
          <line x1="12" y1="204" x2="12" y2="196" strokeOpacity="0.35" />
          <line x1="84" y1="204" x2="84" y2="198" strokeOpacity="0.28" />
          <line x1="156" y1="204" x2="156" y2="196" strokeOpacity="0.35" />
          <line x1="228" y1="204" x2="228" y2="198" strokeOpacity="0.28" />
          <line x1="300" y1="204" x2="300" y2="196" strokeOpacity="0.35" />
        </g>
        <g fill="#7fa7c9" fillOpacity="0.55" fontFamily="ui-monospace, monospace" fontSize="5">
          <text x="16" y="194">0°</text>
          <text x="160" y="194">30°</text>
          <text x="232" y="194">45°</text>
        </g>
        <circle cx="268" cy="112" r="1.5" fill="#d4af6a" fillOpacity="0.6" />
      </svg>
      <Constellation stars={c.stars} links={c.links} labels={[[1, 'α'], [3, 'β']]}
        className="absolute left-[6%] top-[14%] h-[72%] w-[66%]" labelSize={4.4} />
      <span className="latin pointer-events-none absolute bottom-1.5 left-2 text-[7.5px] text-gold/50">
        {c.name} · Specimen
      </span>
    </div>
  )
}

/* ---------------- 文本组件 ---------------- */

export function Sec({ t, latin, aside, className = '' }) {
  return (
    <div className={cn('mb-4 flex items-baseline gap-2.5', className)}>
      <StarMark size={8} className="shrink-0 self-center text-gold" />
      <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.16em] text-gold">{t}</span>
      {latin && <span className="latin hidden shrink-0 self-center text-[8.5px] text-ink-faint/70 sm:inline">{latin}</span>}
      <span className="h-px flex-1 self-center bg-gradient-to-r from-gold/45 via-gold/15 to-transparent" />
      {aside && <span className="shrink-0 text-[10.5px] italic text-ink-mute/75">{aside}</span>}
    </div>
  )
}

export function PageHead({ t, sub, latin, acts, className = '' }) {
  return (
    <div className={cn('mb-8 flex items-start justify-between gap-8', className)}>
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <StarMark size={9} className="text-gold" />
          <span className="latin text-[9px] text-gold/70">{latin}</span>
          <span className="h-px w-8 bg-gold/40" />
        </div>
        <h1 className="font-serif text-[26px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink">{t}</h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-mute">{sub}</p>
      </div>
      {acts ? <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 pt-1">{acts}</div> : null}
    </div>
  )
}

export function GoldDivider({ className = '' }) {
  return (
    <div aria-hidden="true" className={cn('flex items-center gap-2', className)}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/35" />
      <StarMark size={7} className="text-gold/60" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/35" />
    </div>
  )
}
