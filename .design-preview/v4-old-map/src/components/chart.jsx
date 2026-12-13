import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   V4 · 古航海图 —— 材质组件
   双线框 + 四角短线 + 顶针（filter 只作用于框层）
   罗盘 / 手绘细线 / 图例 / 潮汐尺
   ============================================================ */

/* 全站挂载一次。不能 display:none，否则 CSS filter 引用失效。 */
export const ChartDefs = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    width="0"
    height="0"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
  >
    <defs>
      <filter id="coast-frame" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="coast-frame-b" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.016 0.02" numOctaves="2" seed="29" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="coast-frame-c" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.024" numOctaves="2" seed="43" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="coast-strong" x="-18%" y="-22%" width="136%" height="144%">
        <feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="3" seed="9" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="6.5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="coast-soft" x="-18%" y="-22%" width="136%" height="144%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves="2" seed="17" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
)

const FRAME = { a: '', b: 'frame-b', c: 'frame-c' }

/* ---------------- 框层 ---------------- */
export const ChartFrame = ({ seed = 'b', tone = '', className = '' }) => (
  <span
    aria-hidden="true"
    className={cn(
      'chart-frame',
      FRAME[seed] ?? '',
      tone === 'rust' && 'frame-rust',
      tone === 'soft' && 'frame-soft',
      className,
    )}
  >
    <i className="chart-corner tl" />
    <i className="chart-corner tr" />
    <i className="chart-corner bl" />
    <i className="chart-corner br" />
    <span className="chart-pin" />
    <span className="chart-pin b" />
  </span>
)

/* ---------------- 图幅卡片 ---------------- */
export const Chart = ({
  as: Tag = 'div',
  children,
  className = '',
  frame = 'b',
  tone = '',
  sea = false,
  flat = false,
  style,
  ...rest
}) => (
  <Tag
    {...rest}
    className={cn('sheet', sea && 'sea', flat && 'flat', className)}
    style={style}
  >
    <ChartFrame seed={frame} tone={tone} />
    {children}
  </Tag>
)

/* ---------------- 手绘细线（不用滤镜，避免高度 <14px 被裁） ---------------- */
export const Rule = ({ className = '', color = '#c3ae8c', w = 1.2, style }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 300 6"
    preserveAspectRatio="none"
    style={style}
    className={cn('block h-[6px] w-full min-w-0', className)}
  >
    <path
      d="M0 3.1 C 42 2.1, 74 4.2, 112 3.0 S 196 2.1, 232 3.5 S 282 2.5, 300 3.0"
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

export const VRule = ({ className = '', color = '#c3ae8c', w = 1.2, style }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 6 200"
    preserveAspectRatio="none"
    style={style}
    className={cn('block h-full w-[6px]', className)}
  >
    <path
      d="M3.1 0 C 2.1 30, 4.2 62, 3.0 100 S 2.0 160, 3.2 200"
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* ---------------- 罗盘 ---------------- */
const starPath = (cx, cy, outer, inner) => {
  const pts = []
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? outer : inner
    const a = ((i * 45 - 90) * Math.PI) / 180
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join(' L')} Z`
}

export const CompassRose = ({ size = 140, className = '', style }) => {
  const ticks = Array.from({ length: 32 }, (_, i) => {
    const a = ((i * 11.25 - 90) * Math.PI) / 180
    const outer = 63
    const inner = i % 8 === 0 ? 55 : i % 4 === 0 ? 58 : 60.5
    return {
      x1: 80 + inner * Math.cos(a),
      y1: 80 + inner * Math.sin(a),
      x2: 80 + outer * Math.cos(a),
      y2: 80 + outer * Math.sin(a),
      strong: i % 8 === 0,
    }
  })

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 160"
      width={size}
      height={size}
      className={cn('block shrink-0', className)}
      style={style}
    >
      <circle cx="80" cy="80" r="66" fill="none" stroke="#4a3826" strokeOpacity=".55" strokeWidth=".9" />
      <circle cx="80" cy="80" r="61.5" fill="none" stroke="#4a3826" strokeOpacity=".28" strokeWidth=".5" />
      <circle cx="80" cy="80" r="38" fill="none" stroke="#4a3826" strokeOpacity=".22" strokeWidth=".5" strokeDasharray="1 4" />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke="#4a3826"
          strokeOpacity={t.strong ? 0.62 : 0.32}
          strokeWidth={t.strong ? 1 : 0.5}
        />
      ))}
      <g transform="rotate(45 80 80)">
        <path d={starPath(80, 80, 36, 6.5)} fill="rgba(74,56,38,.06)" stroke="#4a3826" strokeOpacity=".55" strokeWidth=".7" />
      </g>
      <path d={starPath(80, 80, 55, 8)} fill="rgba(169,138,79,.1)" stroke="#4a3826" strokeOpacity=".68" strokeWidth=".9" />
      <path d="M80 80 L72 72 L80 17 L88 72 Z" fill="#a4553f" fillOpacity=".82" stroke="#84412f" strokeOpacity=".9" strokeWidth=".6" />
      <path d="M80 80 L72 88 L80 143 L88 88 Z" fill="rgba(74,56,38,.08)" stroke="#4a3826" strokeOpacity=".4" strokeWidth=".6" />
      <circle cx="80" cy="80" r="3.2" fill="#f4ead5" stroke="#4a3826" strokeWidth=".9" />
      <circle cx="80" cy="80" r="1" fill="#4a3826" />
      <text x="80" y="11" textAnchor="middle" fontSize="10.5" fontFamily="Georgia, serif" fill="#4a3826" fillOpacity=".85">N</text>
      <text x="80" y="156" textAnchor="middle" fontSize="10.5" fontFamily="Georgia, serif" fill="#4a3826" fillOpacity=".7">S</text>
      <text x="9" y="84" textAnchor="middle" fontSize="10.5" fontFamily="Georgia, serif" fill="#4a3826" fillOpacity=".7">W</text>
      <text x="151" y="84" textAnchor="middle" fontSize="10.5" fontFamily="Georgia, serif" fill="#4a3826" fillOpacity=".7">E</text>
    </svg>
  )
}

/* ---------------- 按钮 ---------------- */
export const Btn = ({
  primary = false,
  on = false,
  quiet = false,
  small = false,
  className = '',
  children,
  ...p
}) => (
  <button
    type="button"
    {...p}
    className={cn(
      'btn-chart inline-flex items-center justify-center gap-1.5',
      small ? 'px-2.5 py-1 text-[11.5px]' : 'px-3.5 py-[7px] text-[12.5px]',
      primary && 'is-primary',
      on && 'is-on',
      quiet && 'is-quiet',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 平台 / 状态图例 ---------------- */
export const Plat = ({ p, label }) => (
  <span className={cn('plat-chart inline-flex items-center gap-1.5 px-1.5 py-[1px]', p === 'bili' ? 'bili' : 'dy')}>
    <span className={cn('legend-swatch', p === 'bili' ? 'bili' : 'dy')} />
    {label || (p === 'bili' ? 'B站' : '抖音')}
  </span>
)

export const Tag = ({ children }) => <span className="tag-chart">{children}</span>

/* ---------------- 小节标题 ---------------- */
export const Sec = ({ t, aside }) => (
  <div className="mb-3.5 flex items-center gap-3">
    <span className="flex shrink-0 items-center gap-2">
      <span aria-hidden="true" className="inline-block h-[5px] w-[5px] rotate-45 border border-rust/70" />
      <span className="serif text-[13px] font-semibold tracking-[0.02em] text-ink">{t}</span>
    </span>
    <Rule className="flex-1" />
    {aside && <span className="shrink-0 text-[10.5px] tracking-[0.06em] text-ink-faint">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ kicker, t, sub, acts }) => (
  <header className="mb-7">
    <div className="mb-3 flex items-center gap-3">
      <span className="inline-block h-[5px] w-[5px] rotate-45 border border-rust/70" />
      <span className="coord text-[10px] uppercase tracking-[0.16em] text-ink-mute">{kicker}</span>
      <span className="h-px flex-1 bg-line/60" />
      <span className="smallcaps text-[10px] text-ink-faint">Chart of Collected Waters</span>
    </div>
    <div className="flex items-start justify-between gap-8">
      <div className="min-w-0">
        <h1 className="serif text-[27px] font-semibold leading-[1.35] tracking-[0.01em] text-ink">{t}</h1>
        <p className="mt-2 max-w-[640px] text-[13px] leading-[1.85] text-ink-mute">{sub}</p>
      </div>
      {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pt-2">{acts}</div>}
    </div>
  </header>
)

/* ---------------- 输入框 ---------------- */
export const Field = ({ icon, className = '', inputClassName = '', ...p }) => (
  <div className={cn('relative min-w-0 flex-1', className)}>
    {icon && (
      <span className="pointer-events-none absolute left-3 top-1/2 z-[2] -translate-y-1/2 text-ink-faint">
        {icon}
      </span>
    )}
    <input
      {...p}
      className={cn(
        'field-chart w-full py-2.5 text-[13px] outline-none',
        icon ? 'pl-9 pr-3.5' : 'px-3.5',
        inputClassName,
      )}
    />
  </div>
)

/* ---------------- 潮汐尺 / 进度 ---------------- */
const BAR_TONE = { rust: '', verd: 'is-verd', gold: 'is-gold', faint: 'is-faint' }

export const Bar = ({ value, tone = 'rust', ticks = false, className = '' }) => (
  <div className={cn('bar-track relative h-[8px] w-full overflow-hidden', className)}>
    <span
      className={cn('bar-fill block h-full', BAR_TONE[tone] ?? '')}
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
    {ticks && <span aria-hidden="true" className="bar-ticks absolute inset-0 opacity-50" />}
  </div>
)

/* ---------------- 坐标小注 ---------------- */
export const Coord = ({ children, className = '' }) => (
  <span className={cn('coord text-[10px] uppercase tracking-[0.08em] text-ink-faint', className)}>
    {children}
  </span>
)
