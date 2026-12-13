import React from 'react'
import { Check, X } from 'lucide-react'
import { cn } from '../lib/utils.js'

export const PLAT = { bili: 'B 站', dy: '抖音' }
export const pad = (n) => String(n).padStart(2, '0')

/* ============================================================
   签名 1：波浪雕刻带（guilloche）—— 每张卡片头部下方一条
   ============================================================ */
export function WaveArc({ h = 10, className, lines = 5 }) {
  const W = 600
  const amp = (h - 2) / 2
  const paths = []
  for (let k = 0; k < lines; k++) {
    const phase = (k / lines) * Math.PI * 2 + (k % 2 ? Math.PI : 0)
    const a = amp * (0.55 + 0.45 * ((k + 1) / lines))
    let d = ''
    for (let x = 0; x <= W; x += 6) {
      const y = h / 2 + Math.sin((x / 74) * Math.PI * 2 + phase) * a
      d += (x === 0 ? 'M' : 'L') + x + ' ' + y.toFixed(2)
    }
    paths.push(
      <path
        key={k}
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        vectorEffect="non-scaling-stroke"
        opacity={k === 2 ? 0.95 : 0.55}
      />
    )
  }
  return (
    <svg
      viewBox={'0 0 ' + W + ' ' + h}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('block w-full', className)}
      style={{ height: h }}
    >
      {paths}
    </svg>
  )
}

/* ============================================================
   签名 5：罗塞塔花徽（内摆线 spirograph）—— 主视觉徽记 + 卡片水印
   ============================================================ */
function gcd(a, b) { return b ? gcd(b, a % b) : a }
function spiro(R, r, d, sign = 1, n = 1100) {
  const g = gcd(R - r, r)
  const tMax = (2 * Math.PI * r) / g
  let p = ''
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tMax
    const x = 100 + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t)
    const y = 100 + (R - r) * Math.sin(t) - sign * d * Math.sin(((R - r) / r) * t)
    p += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)
  }
  return p
}
const ROS_A = spiro(90, 42, 20, 1)
const ROS_B = spiro(90, 42, 20, -1)
const ROS_C = spiro(90, 42, 9, 1, 700)

const TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = (i * 5 * Math.PI) / 180
  const long = i % 6 === 0
  const r1 = 96
  const r2 = long ? 89 : 93
  return (
    <line
      key={i}
      x1={100 + Math.cos(a) * r1}
      y1={100 + Math.sin(a) * r1}
      x2={100 + Math.cos(a) * r2}
      y2={100 + Math.sin(a) * r2}
      stroke="currentColor"
      strokeWidth={long ? 1 : 0.6}
      opacity={long ? 0.7 : 0.4}
    />
  )
})

export function Rosette({ size = 120, className, rings = true, ticks = false, weight = 0.85 }) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {rings && (
        <>
          <circle cx="100" cy="100" r="97" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
          <circle cx="100" cy="100" r="91" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.42" />
        </>
      )}
      {ticks && TICKS}
      <path d={ROS_A} fill="none" stroke="currentColor" strokeWidth={weight} opacity="0.75" />
      <path d={ROS_B} fill="none" stroke="currentColor" strokeWidth={weight} opacity="0.5" />
      <path d={ROS_C} fill="none" stroke="currentColor" strokeWidth={weight * 0.8} opacity="0.35" />
      {rings && <circle cx="100" cy="100" r="54" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />}
    </svg>
  )
}

/* 票面中央徽记 */
export function Medallion({ char = '藏', className }) {
  return (
    <div className={cn('medallion', className)}>
      <Rosette size={196} ticks />
      <span className="med-ring" aria-hidden="true" />
      <span className="med-core">
        <span className="font-serif text-[40px] leading-none tracking-[0.06em]">{char}</span>
        <span className="micro mt-1.5">Ed · I</span>
      </span>
    </div>
  )
}

/* 手写签发线 */
export function Signature({ className }) {
  return (
    <svg viewBox="0 0 118 24" aria-hidden="true" className={cn('block', className)}>
      <path
        d="M3 16C10 5 16 22 22 13S31 4 36 14S45 22 50 13S60 6 65 15S76 20 81 12S92 4 97 14S108 20 114 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  )
}

/* 四角刻线 */
export function Corners() {
  return (
    <>
      <span className="pc pc-tl" aria-hidden="true" />
      <span className="pc pc-tr" aria-hidden="true" />
      <span className="pc pc-bl" aria-hidden="true" />
      <span className="pc pc-br" aria-hidden="true" />
    </>
  )
}

/* ============================================================
   票面卡片：头（标题 + 冠字号）→ 雕刻带 → 内容
   ============================================================ */
export function Plate({
  as: El = 'div',
  t,
  serial,
  className,
  bodyClass,
  act,
  rose,
  headExtra,
  children,
  ...rest
}) {
  return (
    <El
      {...(El === 'button' ? { type: rest.type || 'button' } : {})}
      className={cn('plate', act && 'plate-act', className)}
      {...rest}
    >
      <span className="plate-frame" aria-hidden="true" />
      <Corners />
      {t && (
        <div className="plate-head">
          <span className="pt-mark" aria-hidden="true" />
          <span className="plate-title">{t}</span>
          <span className="plate-rule" aria-hidden="true" />
          {headExtra}
          {serial && <span className="plate-serial">{serial}</span>}
        </div>
      )}
      {rose && (
        <Rosette
          size={rose}
          rings={false}
          ticks={false}
          className="plate-rose right-2 top-8"
        />
      )}
      <div className="plate-wave" aria-hidden="true">
        <WaveArc h={9} />
      </div>
      <div className={cn('plate-body', bodyClass)}>{children}</div>
    </El>
  )
}

/* 页头 */
export function Head({ code, title, sub, acts, size = 30 }) {
  return (
    <header className="mb-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="pt-mark" aria-hidden="true" />
            <span className="micro">{code}</span>
          </div>
          <h1 className="mt-2 font-serif leading-[1.22] tracking-[-0.005em]" style={{ fontSize: size }}>
            {title}
          </h1>
          {sub && (
            <p className="mt-2 max-w-[620px] text-[12.5px] leading-[1.8] text-ink-soft">{sub}</p>
          )}
        </div>
        {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pb-1">{acts}</div>}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <WaveArc h={8} className="max-w-[300px] opacity-80" />
        <span className="h-px flex-1 bg-ink/15" aria-hidden="true" />
      </div>
    </header>
  )
}

/* 分节标题 */
export function Section({ t, no, aside }) {
  return (
    <div className="mb-2.5 flex items-center gap-3">
      <span className="font-mono text-[9.5px] tracking-[0.18em] text-ochre">{no}</span>
      <h2 className="font-serif text-[15px] tracking-[0.02em]">{t}</h2>
      <span className="h-px flex-1 bg-ink/15" aria-hidden="true" />
      {aside && <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">{aside}</span>}
    </div>
  )
}

/* 按钮 */
export function Btn({ primary, small, className, children, ...rest }) {
  return (
    <button
      type="button"
      className={cn('btn', primary && 'btn-primary', small && 'btn-sm', className)}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Field({ className, ...rest }) {
  return <input className={cn('field', className)} {...rest} />
}

export function Tag({ children }) {
  return <span className="tag">{children}</span>
}

export function LegendItem({ sym, children }) {
  return (
    <span className="flex items-center gap-2 text-[11.5px] leading-[1.7] text-ink-soft">
      {sym}
      {children}
    </span>
  )
}

export function Stat({ k, v, accent, unit }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-ink/10 py-2.5 last:border-0">
      <span className="text-[11.5px] text-ink-soft">{k}</span>
      <span className={cn('font-serif text-[21px] leading-none tabular-nums', accent ? 'text-seal' : 'text-ink')}>
        {v}
        {unit && <span className="ml-0.5 font-sans text-[10px] text-ink-mute">{unit}</span>}
      </span>
    </div>
  )
}

export function Bar({ v = 0, run, className }) {
  return (
    <div className={cn('bar', className)}>
      <span className={cn('bar-fill', run && 'bar-march')} style={{ width: v + '%' }} />
    </div>
  )
}

export function StatusMark({ s }) {
  if (s === 'ok') return <span className="mark"><Check size={10} strokeWidth={3.4} /></span>
  if (s === 'run') return <span className="mark mark-run" aria-label="运行中" />
  return <span className="mark mark-fail"><X size={10} strokeWidth={3.2} /></span>
}

/* 票面图样（缩略图占位）：纯 SVG 雕线 */
export function Thumb({ h = 128, platform, duration, label, className, style }) {
  const rings = [44, 68, 92, 116, 140, 164, 188, 212, 236, 260, 284]
  return (
    <div className={cn('thumb', className)} style={{ height: h, ...style }}>
      <svg className="thumb-arcs" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {rings.map((r, i) => (
          <circle key={r} cx="322" cy="170" r={r} fill="none" stroke="currentColor" strokeWidth="0.7" opacity={0.34 - i * 0.022} />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1="0" y1={16 + i * 20} x2="400" y2={16 + i * 20} stroke="currentColor" strokeWidth="0.4" opacity="0.14" />
        ))}
        <line x1="0" y1="200" x2="400" y2="0" stroke="currentColor" strokeWidth="0.5" opacity="0.12" />
      </svg>
      <span className="thumb-edge" aria-hidden="true" />
      {label && <span className="thumb-label">{label}</span>}
      <span className="thumb-plat font-serif">{PLAT[platform]}</span>
      <span className="thumb-dur">{duration}</span>
    </div>
  )
}

export function Stamp({ children }) {
  return <span className="stamp">{children}</span>
}

/* 命中词高亮 */
export function Marked({ text, q }) {
  if (!q) return <>{text}</>
  const idx = text.indexOf(q)
  if (idx < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark>{q}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}
