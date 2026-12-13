import React from 'react'
import { cn } from '../lib/utils.js'

/* ---------------- 黄铜板 / 奶油纸 ---------------- */

export const BrassCard = ({ children, className = '', hover = false, ...rest }) => (
  <div className={cn('sp-card relative', hover && 'sp-card-hover', className)} {...rest}>
    {children}
  </div>
)

export const PaperCard = ({ children, className = '', ...rest }) => (
  <div className={cn('sp-paper relative', className)} {...rest}>
    {children}
  </div>
)

export const Plate = ({ children, className = '', ...rest }) => (
  <span className={cn('sp-plate inline-flex items-center', className)} {...rest}>
    {children}
  </span>
)

/* ---------------- 齿轮（装饰，慢转） ---------------- */

const TONES = {
  brass: [
    ['0%', '#f6e7b8'], ['22%', '#d9b76e'], ['46%', '#a67f42'],
    ['64%', '#e6cf94'], ['82%', '#8a6a35'], ['100%', '#c9a45c'],
  ],
  copper: [
    ['0%', '#e2b28c'], ['24%', '#c07a52'], ['48%', '#9a5b3a'],
    ['66%', '#d18f62'], ['84%', '#6f4028'], ['100%', '#a86a45'],
  ],
  dark: [
    ['0%', '#8a6a35'], ['32%', '#4a3620'], ['64%', '#6b512c'], ['100%', '#2a1e15'],
  ],
}

export const Gear = ({
  teeth = 12, size = 96, duration = 60, dir = 'cw', tone = 'brass',
  detail = false, className = '', ...rest
}) => {
  const uid = React.useId().replace(/:/g, '')
  const cx = 60, cy = 60, R = 55, r = 44, step = 360 / teeth
  const rad = (a) => (a - 90) * Math.PI / 180
  const pt = (a, rr) => `${(cx + Math.cos(rad(a)) * rr).toFixed(2)} ${(cy + Math.sin(rad(a)) * rr).toFixed(2)}`

  let d = ''
  for (let i = 0; i < teeth; i++) {
    const b = i * step
    d += `${i === 0 ? 'M' : 'L'}${pt(b - step * 0.16, R)} L${pt(b + step * 0.16, R)} L${pt(b + step * 0.26, r)} L${pt(b + step * 0.74, r)} `
  }
  d += 'Z '
  d += `M${cx - 7} ${cy} a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 `

  if (detail && size >= 48) {
    for (let i = 0; i < 5; i++) {
      const a = i * 72 + 18
      const hx = cx + Math.cos(rad(a)) * 29
      const hy = cy + Math.sin(rad(a)) * 29
      d += `M${hx - 5} ${hy} a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 `
    }
  }

  const gid = `${uid}-g`
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={cn('sp-turn pointer-events-none', className)}
      style={{ animationDuration: `${duration}s`, animationDirection: dir === 'ccw' ? 'reverse' : 'normal' }}
      {...rest}
    >
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          {TONES[tone].map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
      </defs>
      <path
        d={d}
        fill={`url(#${gid})`}
        fillRule="evenodd"
        stroke={tone === 'dark' ? '#241a14' : '#4a3620'}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy} r="13" fill="none" stroke={`url(#${gid})`} strokeWidth="3" opacity=".9" />
      <circle cx={cx} cy={cy} r="2.4" fill="#241a14" opacity=".55" />
    </svg>
  )
}

/* ---------------- 压力表 ---------------- */

export const Gauge = ({
  value = 68, size = 216, label = '蒸汽压力', unit = 'PSI',
  compact = false, className = '',
}) => {
  const uid = React.useId().replace(/:/g, '')
  const v = Math.max(0, Math.min(100, value))
  const angle = -120 + v * 2.4

  const ticks = []
  for (let i = 0; i <= 20; i++) {
    const a = -120 + i * 12
    const major = i % 5 === 0
    ticks.push(
      <line
        key={i}
        x1="100" y1={major ? 18 : 21} x2="100" y2="28"
        transform={`rotate(${a} 100 100)`}
        stroke={major ? '#4a3620' : '#8a6a35'}
        strokeWidth={major ? 1.8 : 1}
        opacity={major ? .9 : .55}
      />
    )
  }

  const nums = compact ? null : [0, 25, 50, 75, 100].map((n, i) => {
    const a = (-120 + i * 60) * Math.PI / 180
    const x = 100 + Math.sin(a) * 61
    const y = 100 - Math.cos(a) * 61
    return (
      <text key={n} x={x} y={y + 3} textAnchor="middle" fontSize="11"
        fontFamily="ui-monospace, Menlo, monospace" fill="#6f5a41">{n}</text>
    )
  })

  const screws = [45, 135, 225, 315].map((a) => {
    const rad = a * Math.PI / 180
    return (
      <circle
        key={a}
        cx={100 + Math.cos(rad) * 92}
        cy={100 + Math.sin(rad) * 92}
        r="2.8" fill="#d9b76e" stroke="#4a3620" strokeWidth="1"
      />
    )
  })

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}>
      <defs>
        <linearGradient id={`${uid}-bezel`} x1="8%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor="#f6e7b8" />
          <stop offset="18%" stopColor="#d9b76e" />
          <stop offset="40%" stopColor="#8a6a35" />
          <stop offset="56%" stopColor="#e6cf94" />
          <stop offset="74%" stopColor="#a67f42" />
          <stop offset="88%" stopColor="#6b512c" />
          <stop offset="100%" stopColor="#c9a45c" />
        </linearGradient>
        <radialGradient id={`${uid}-dial`} cx="42%" cy="34%" r="78%">
          <stop offset="0%" stopColor="#f4ead1" />
          <stop offset="52%" stopColor="#e9dcc0" />
          <stop offset="82%" stopColor="#ddcdac" />
          <stop offset="100%" stopColor="#c9b68f" />
        </radialGradient>
        <linearGradient id={`${uid}-needle`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6f4028" />
          <stop offset="45%" stopColor="#9a5b3a" />
          <stop offset="100%" stopColor="#d18f62" />
        </linearGradient>
        <radialGradient id={`${uid}-glass`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".42" />
          <stop offset="70%" stopColor="#ffffff" stopOpacity=".06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="100" r="98" fill={`url(#${uid}-bezel)`} stroke="#4a3620" strokeWidth="1.4" />
      <circle cx="100" cy="100" r="96" fill="none" stroke="#f6e7b8" strokeWidth="1" opacity=".38" />
      <circle cx="100" cy="100" r="86" fill={`url(#${uid}-dial)`} stroke="#6b512c" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="80" fill="none" stroke="#6f5a41" strokeWidth=".8" opacity=".35" />

      {screws}
      {ticks}
      {nums}

      <g transform={`rotate(${angle} 100 100)`}>
        <path d="M100 33 L96.6 100 L100 110 L103.4 100 Z" fill={`url(#${uid}-needle)`} stroke="#4a3620" strokeWidth=".8" />
        <line x1="100" y1="40" x2="100" y2="96" stroke="#f0dca6" strokeWidth=".8" opacity=".55" />
      </g>

      <circle cx="100" cy="100" r="9.5" fill={`url(#${uid}-bezel)`} stroke="#4a3620" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="3.4" fill="#241a14" />
      <circle cx="98.2" cy="97.8" r="1" fill="#f6e7b8" opacity=".7" />

      {!compact && (
        <>
          <text x="100" y="146" textAnchor="middle" fontSize="11" letterSpacing="1.4" fill="#6f5a41">{label}</text>
          <text x="100" y="166" textAnchor="middle" fontSize="17" fontWeight="600" fill="#241d16" fontFamily="ui-monospace, Menlo, monospace">
            {v}<tspan fontSize="8.5" fontWeight="400" dx="1"> {unit}</tspan>
          </text>
        </>
      )}

      <ellipse cx="64" cy="50" rx="43" ry="23" transform="rotate(-24 64 50)" fill={`url(#${uid}-glass)`} />
      <ellipse cx="140" cy="152" rx="18" ry="7" transform="rotate(-24 140 152)" fill="#ffffff" opacity=".08" />
    </svg>
  )
}
