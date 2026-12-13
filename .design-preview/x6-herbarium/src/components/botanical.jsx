import React from 'react'
import { cn } from '../lib/utils.js'

/* ------------------------------------------------------------------ */
/* 亚麻胶带                                                           */
/* ------------------------------------------------------------------ */

export const Tape = ({ className = '' }) => (
  <span aria-hidden="true" className={cn('tape', className)} />
)

export const TapeCorners = ({ small = false }) => (
  <>
    <Tape className={cn('absolute z-20 rotate-45', small ? '-left-4 -top-2 h-[13px] w-[44px]' : '-left-5 -top-2.5 h-[17px] w-[76px]')} />
    <Tape className={cn('absolute z-20 -rotate-45', small ? '-right-4 -top-2 h-[13px] w-[44px]' : '-right-5 -top-2.5 h-[17px] w-[76px]')} />
    <Tape className={cn('absolute z-20 -rotate-45', small ? '-bottom-2 -left-4 h-[13px] w-[44px]' : '-bottom-2.5 -left-5 h-[17px] w-[76px]')} />
    <Tape className={cn('absolute z-20 rotate-45', small ? '-bottom-2 -right-4 h-[13px] w-[44px]' : '-bottom-2.5 -right-5 h-[17px] w-[76px]')} />
  </>
)

/* ------------------------------------------------------------------ */
/* 朱印                                                               */
/* ------------------------------------------------------------------ */

export const Seal = ({ char = '采', className = '' }) => (
  <span aria-hidden="true" className={cn('stamp inline-flex h-[21px] w-[21px] items-center justify-center text-[12px]', className)}>
    {char}
  </span>
)

/* ------------------------------------------------------------------ */
/* 压制叶片                                                           */
/* ------------------------------------------------------------------ */

const LEAF_TONES = {
  green: { fill: '#5f6f4a', vein: '#35402d' },
  sage: { fill: '#8a9a6b', vein: '#4c5a3e' },
  dry: { fill: '#b08a4f', vein: '#745a30' },
  deep: { fill: '#3f4d36', vein: '#283120' },
}

const LEAF_PATH = 'M60 166 C 41 142 28 116 29 88 C 30 57 43 28 60 6 C 77 28 90 57 91 88 C 92 116 79 142 60 166 Z'
const LEAF_VEINS = [146, 127, 108, 89, 70, 52, 34]

const LeafGlyph = ({ x = 60, y = 166, rotate = 0, scale = 1, tone = 'green', opacity = 1 }) => {
  const t = LEAF_TONES[tone] || LEAF_TONES.green
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale}) translate(-60 -166)`}
      opacity={opacity}
    >
      <path d={LEAF_PATH} fill={t.fill} />
      <path d="M60 164 C 59 128 60 70 60 9" stroke={t.vein} strokeWidth="1.2" fill="none" opacity="0.62" />
      {LEAF_VEINS.map(vy => {
        const progress = (166 - vy) / 160
        const reach = 5 + 21 * Math.sin(progress * Math.PI)
        return (
          <g key={vy} stroke={t.vein} strokeWidth="0.7" fill="none" opacity="0.46">
            <path d={`M60 ${vy} C ${60 + reach * 0.35} ${vy - 4} ${60 + reach * 0.68} ${vy - 8} ${60 + reach} ${vy - 15}`} />
            <path d={`M60 ${vy} C ${60 - reach * 0.35} ${vy - 4} ${60 - reach * 0.68} ${vy - 8} ${60 - reach} ${vy - 15}`} />
          </g>
        )
      })}
    </g>
  )
}

export const PressedLeaf = ({ className = '', tone = 'green' }) => (
  <svg viewBox="0 0 120 180" className={className} aria-hidden="true">
    <ellipse cx="60" cy="96" rx="42" ry="74" fill="#8a9a6b" opacity="0.05" />
    <LeafGlyph tone={tone} />
    <path d="M60 166 C 60 170 60 173 59 179" stroke="#4c5a3e" strokeWidth="1.2" fill="none" opacity="0.7" />
  </svg>
)

/* 一小枝，用于大卡片里的“台纸”视觉 */
export const PressedSprig = ({ className = '', tone = 'green' }) => (
  <svg viewBox="0 0 180 242" className={className} aria-hidden="true">
    <ellipse cx="90" cy="130" rx="62" ry="94" fill="#8a9a6b" opacity="0.05" />
    <path
      d="M32 234 C 62 204 88 168 112 132 C 130 106 142 78 148 46"
      stroke="#4c5a3e"
      strokeWidth="1.7"
      fill="none"
      strokeLinecap="round"
    />
    <LeafGlyph x={52} y={200} rotate={-36} scale={0.36} tone={tone} />
    <LeafGlyph x={77} y={170} rotate={32} scale={0.4} tone="sage" />
    <LeafGlyph x={100} y={140} rotate={-30} scale={0.34} tone={tone} />
    <LeafGlyph x={120} y={110} rotate={28} scale={0.3} tone="dry" />
    <LeafGlyph x={137} y={80} rotate={-26} scale={0.24} tone={tone} />
    <LeafGlyph x={146} y={55} rotate={20} scale={0.19} tone={tone} />
  </svg>
)

/* ------------------------------------------------------------------ */
/* 大蕨叶                                                             */
/* ------------------------------------------------------------------ */

const FROND = [
  { x: 122, y: 292, len: 60, w: 9.5, a: 5 },
  { x: 119, y: 268, len: 68, w: 10.5, a: -3 },
  { x: 116, y: 242, len: 66, w: 10, a: -11 },
  { x: 116, y: 216, len: 60, w: 9.5, a: -19 },
  { x: 118, y: 190, len: 54, w: 8.5, a: -28 },
  { x: 122, y: 166, len: 46, w: 7.5, a: -38 },
  { x: 128, y: 144, len: 39, w: 6.5, a: -48 },
  { x: 135, y: 124, len: 32, w: 5.5, a: -58 },
  { x: 141, y: 106, len: 26, w: 4.5, a: -67 },
  { x: 147, y: 90, len: 21, w: 3.8, a: -73 },
  { x: 152, y: 76, len: 16, w: 3, a: -78 },
  { x: 156, y: 64, len: 12, w: 2.4, a: -82 },
]

const FERN_TONES = {
  green: { top: '#83906a', bottom: '#5f6f4a', vein: '#3f4d36', dry: '#a98a54' },
  dry: { top: '#b08a4f', bottom: '#987a48', vein: '#6f5730', dry: '#8a6a38' },
}

const pinnaPath = (len, w) =>
  `M0 0 C ${len * 0.3} ${-w * 0.95} ${len * 0.72} ${-w * 0.9} ${len} ${-w * 0.05} C ${len * 0.8} ${w * 0.52} ${len * 0.42} ${w * 0.98} 0 0 Z`

export const PressedFern = ({ className = '', tone = 'green' }) => {
  const t = FERN_TONES[tone] || FERN_TONES.green
  return (
    <svg viewBox="0 0 240 332" className={className} aria-hidden="true">
      <ellipse cx="122" cy="186" rx="78" ry="120" fill="#8a9a6b" opacity="0.05" />
      <path
        d="M121 324 C 120 308 122 300 122 292 C 118 258 116 228 116 202 C 115 170 122 140 131 112 C 139 88 148 62 157 31"
        stroke="#4c5a3e"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M122 322 C 121 312 122 302 122 293" stroke="#8a9a6b" strokeWidth="0.9" fill="none" opacity="0.65" />
      {FROND.map((p, i) => {
        const jitter = (i % 3 - 1) * 2.5
        return (
          <g key={`${p.x}-${p.y}`}>
            {[p.a, 180 - p.a + jitter].map((angle, side) => {
              const dried = (i === 2 && side === 0) || (i === 8 && side === 1) || (i === 10 && side === 0)
              return (
                <g key={side} transform={`translate(${p.x} ${p.y}) rotate(${angle})`}>
                  <path
                    d={pinnaPath(p.len, p.w)}
                    fill={dried ? t.dry : side === 0 ? t.bottom : t.top}
                    opacity={dried ? 0.58 : 0.86}
                  />
                  <path
                    d={`M0 0 C ${p.len * 0.35} ${-p.w * 0.1} ${p.len * 0.72} ${-p.w * 0.16} ${p.len * 0.95} ${-p.w * 0.05}`}
                    stroke={t.vein}
                    strokeWidth="0.62"
                    opacity="0.5"
                    fill="none"
                  />
                  <path
                    d={`M${p.len * 0.3} ${-p.w * 0.1} L ${p.len * 0.4} ${-p.w * 0.52}`}
                    stroke={t.vein}
                    strokeWidth="0.44"
                    opacity="0.38"
                  />
                  <path
                    d={`M${p.len * 0.56} ${-p.w * 0.14} L ${p.len * 0.67} ${-p.w * 0.54}`}
                    stroke={t.vein}
                    strokeWidth="0.44"
                    opacity="0.38"
                  />
                </g>
              )
            })}
          </g>
        )
      })}
      <g transform="translate(186 298) rotate(34)">
        <path d={pinnaPath(26, 4.4)} fill="#b08a4f" opacity="0.5" />
        <path d="M0 0 C 8 -1 17 -2 25 0" stroke="#7f5f2e" strokeWidth="0.55" fill="none" opacity="0.6" />
      </g>
      <g transform="translate(196 318) rotate(12)">
        <path d={pinnaPath(17, 3)} fill="#9a7e4c" opacity="0.4" />
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* 小叶片 / 分类标签 / 行标题                                          */
/* ------------------------------------------------------------------ */

const MINI_TONES = {
  green: '#5f6f4a',
  sage: '#8a9a6b',
  dry: '#b08a4f',
  deep: '#3f4d36',
}

export const MiniLeaf = ({ className = '', tone = 'green' }) => (
  <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
    <path
      d="M10.6 18C10.2 13.4 10.9 9.6 15.1 3.2c2.3 3.6 2 7 0.2 9.6-1.1 1.5-2.8 4-4.7 5.2Z"
      fill={MINI_TONES[tone] || MINI_TONES.green}
    />
    <path d="M10.8 17.5C10.3 12.8 11.2 9.2 14.2 5.4" stroke="#e6d7b8" strokeWidth="0.7" fill="none" opacity="0.7" />
  </svg>
)

export const SectionHead = ({ label, aside, className = '' }) => (
  <div className={cn('mb-3.5 flex items-center gap-2.5', className)}>
    <MiniLeaf className="h-3 w-3 shrink-0 opacity-80" />
    <span className="shrink-0 text-[12px] font-medium tracking-[0.18em] text-ink-mute">{label}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-ink/25 via-ink/10 to-transparent" />
    {aside && <span className="shrink-0 font-mono text-[12px] text-ink-faint">{aside}</span>}
  </div>
)

/* ------------------------------------------------------------------ */
/* 采集标签：学名 / 地点 / 日期 / 编号                                 */
/* ------------------------------------------------------------------ */

export const SpecimenLabel = ({
  latin = 'Herbarium memoriae',
  place = '私人收藏 · 2026 采集季',
  date = '2026-11-26',
  code = 'X6-000',
  compact = false,
  className = '',
}) => (
  <div className={cn('label-paper', compact ? 'px-2.5 py-1.5' : 'px-3.5 py-3', className)}>
    {!compact && <Tape className="absolute -top-2 left-1/2 h-[11px] w-[56px] -translate-x-1/2 rotate-[-2deg]" />}
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="font-mono text-[12px] uppercase leading-[1.4] tracking-[0.16em] text-ink-mute">
          EXSICCATUM · 标本
        </div>
        <div className={cn('latin mt-0.5 leading-[1.35] text-ink', compact ? 'text-[13px]' : 'text-[15px]')}>
          {latin}
        </div>
      </div>
      <Seal char="采" className="-mt-0.5 shrink-0" />
    </div>
    {compact ? (
      <div className="mt-1 flex items-center justify-between gap-2 border-t border-ink/15 pt-1 font-mono text-[12px] text-ink-mute">
        <span>{date}</span>
        <span className="text-ink-soft">No. {code}</span>
      </div>
    ) : (
      <>
        <div className="mt-1.5 h-px bg-ink/15" />
        <dl className="mt-1.5 space-y-0.5 text-[12px] leading-[1.6]">
          <div className="flex gap-2">
            <dt className="shrink-0 text-ink-faint">采集地</dt>
            <dd className="hand truncate text-ink-soft">{place}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="shrink-0 text-ink-faint">日期</dt>
            <dd className="font-mono text-ink-soft">{date}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="shrink-0 text-ink-faint">编号</dt>
            <dd className="font-mono text-ink-soft">No. {code}</dd>
          </div>
        </dl>
      </>
    )}
  </div>
)

/* 条目卡右下角的编号小标签 */
export const MiniNoLabel = ({ code = 'X6-001', date = '', className = '' }) => (
  <div className={cn('label-paper px-2 py-1', className)}>
    <div className="flex items-center gap-1.5 font-mono text-[12px] leading-[1.4] text-ink-soft">
      <span className="text-ink-faint">№</span>
      {code}
    </div>
    {date ? <div className="hand mt-0.5 text-[12px] leading-[1.3] text-ink-mute">{date}</div> : null}
  </div>
)
