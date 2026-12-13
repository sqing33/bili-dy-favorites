import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   V3 · 霓虹手写招牌 —— 材质组件
   signature：手绘弯管（SVG path，带轻微手抖）+ 双层辉光
   灯管画法：细芯接近白，辉光靠两层 drop-shadow（粉 / 青 / 琥珀）
   只用于装饰层，正文一律不上 filter。
   ============================================================ */

export const TONE = {
  pink: { rgb: '255,95,162', core: '#ffdcea', solid: '#ff5fa2' },
  cyan: { rgb: '77,225,255', core: '#defaff', solid: '#4de1ff' },
  amber: { rgb: '255,207,92', core: '#fff1c9', solid: '#ffcf5c' },
  frost: { rgb: '216,216,226', core: '#e6e6ef', solid: '#b9bacb' },
}

export const glowStyle = (tone = 'pink', strength = 1) => {
  const t = TONE[tone] || TONE.pink
  return {
    filter:
      `drop-shadow(0 0 2px rgba(${t.rgb},${(0.8 * strength).toFixed(2)})) ` +
      `drop-shadow(0 0 ${Math.round(9 * strength)}px rgba(${t.rgb},${(0.3 * strength).toFixed(2)}))`,
  }
}

/* 横管：手绘的微弯路径（viewBox 300×8，非等比拉伸） */
const H_PATH = 'M 0 4.15 C 22 3.15, 45 4.75, 68 3.95 C 92 3.1, 116 4.65, 140 4.2 C 164 3.55, 188 4.8, 214 4.0 C 238 3.3, 264 4.5, 300 4.1'
const V_PATH = 'M 4.1 0 C 3.15 26, 4.8 52, 3.95 78 C 3.1 104, 4.65 132, 4.2 158 C 3.55 184, 4.8 212, 4.0 236 C 3.3 260, 4.5 282, 4.1 300'

export const TubeEdge = ({ tone = 'pink', side = 'top', strength = 1, className = '' }) => {
  const t = TONE[tone] || TONE.pink
  const horizontal = side === 'top' || side === 'bottom'
  return (
    <svg
      aria-hidden focusable="false"
      viewBox={horizontal ? '0 0 300 8' : '0 0 8 300'}
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute block',
        horizontal ? 'left-2.5 right-2.5 h-2' : 'top-2.5 bottom-2.5 w-2',
        side === 'top' && 'top-0',
        side === 'bottom' && 'bottom-0',
        side === 'left' && 'left-0',
        side === 'right' && 'right-0',
        className,
      )}
      style={glowStyle(tone, strength)}
    >
      <path
        d={horizontal ? H_PATH : V_PATH}
        fill="none" stroke={t.core} strokeWidth="1.4" strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/* 转角灯管：一根 L 形弯管，四个角通过镜像复用 */
const CORNER_PATH = 'M 1.2 19 C 1.6 11, 2.6 3.2, 9.8 1.6 C 13 1.0, 16 1.2, 18.8 1.0'

export const TubeCorner = ({ tone = 'pink', corner = 'tl', strength = 1, className = '', style }) => {
  const t = TONE[tone] || TONE.pink
  const mirror = corner === 'tr' ? 'scaleX(-1)'
    : corner === 'bl' ? 'scaleY(-1)'
      : corner === 'br' ? 'scale(-1,-1)' : undefined
  const pos = corner === 'tr' ? 'right-0 top-0'
    : corner === 'bl' ? 'bottom-0 left-0'
      : corner === 'br' ? 'bottom-0 right-0' : 'left-0 top-0'
  return (
    <svg
      aria-hidden focusable="false" viewBox="0 0 20 20"
      className={cn('pointer-events-none absolute block h-5 w-5', pos, className)}
      style={{ ...glowStyle(tone, strength), transform: mirror, ...style }}
    >
      <path
        d={CORNER_PATH} fill="none" stroke={t.core} strokeWidth="1.4"
        strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  )
}

/* 整圈手绘灯管：四条边 + 四个角，允许只亮一部分（用 CSS opacity / hover 控制） */
export const TubeFrame = ({ tone = 'pink', strength = 1, className = '' }) => (
  <div aria-hidden className={cn('pointer-events-none absolute inset-0 z-[2]', className)}>
    <TubeEdge tone={tone} side="top" strength={strength} />
    <TubeEdge tone={tone} side="bottom" strength={strength} />
    <TubeEdge tone={tone} side="left" strength={strength} />
    <TubeEdge tone={tone} side="right" strength={strength} />
    <TubeCorner tone={tone} corner="tl" strength={strength} />
    <TubeCorner tone={tone} corner="tr" strength={strength} />
    <TubeCorner tone={tone} corner="bl" strength={strength} />
    <TubeCorner tone={tone} corner="br" strength={strength} />
  </div>
)

/* 短下划线 / 小节勾线：同一条手绘横管 */
export const TubeUnderline = ({ tone = 'pink', strength = 1.15, className = '' }) => {
  const t = TONE[tone] || TONE.pink
  return (
    <svg
      aria-hidden focusable="false" viewBox="0 0 300 8" preserveAspectRatio="none"
      className={cn('block h-2 w-[120px]', className)}
      style={glowStyle(tone, strength)}
    >
      <path
        d={H_PATH} fill="none" stroke={t.core} strokeWidth="1.6" strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/* 侧栏当前项的一小截竖灯管 */
export const TubeTick = ({ tone = 'pink', className = '' }) => {
  const t = TONE[tone] || TONE.pink
  return (
    <svg
      aria-hidden focusable="false" viewBox="0 0 6 18"
      className={cn('pointer-events-none absolute block h-[18px] w-[6px]', className)}
      style={glowStyle(tone, 1)}
    >
      <path
        d="M 3 0.8 C 2.2 5, 3.7 9, 3 13 C 2.5 15.2, 2.5 16.2, 3 17.2"
        fill="none" stroke={t.core} strokeWidth="1.3" strokeLinecap="round"
      />
    </svg>
  )
}

/* 不发光的手绘细线：分隔、表线（细线一律走 path，不用滤镜） */
export const HandLine = ({ className = '', color = 'rgba(216,216,226,.14)' }) => (
  <svg
    aria-hidden focusable="false" viewBox="0 0 300 6" preserveAspectRatio="none"
    className={cn('block h-[6px] w-full min-w-0', className)}
  >
    <path
      d="M 0 3.1 C 42 2.1, 74 4.2, 112 3.0 S 196 2.0, 232 3.5 S 282 2.5, 300 3.0"
      fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* 手绘弯箭头灯管 */
export const HandArrow = ({ tone = 'pink', strength = 0.9, className = '' }) => {
  const t = TONE[tone] || TONE.pink
  return (
    <svg
      aria-hidden focusable="false" viewBox="0 0 120 64" fill="none"
      className={cn('block', className)} style={glowStyle(tone, strength)}
    >
      <g stroke={t.core} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 7 7 C 34 2, 66 17, 93 45" />
        <path d="M 93 45 L 78 42 M 93 45 L 89 30" />
      </g>
    </svg>
  )
}

/* ---------------- 哑光牌面 + 只亮一角的灯管 ---------------- */
export const GlowCard = ({
  tone = 'pink', corner = 'tl', className = '', cornerClass = '', children, ...rest
}) => (
  <div {...rest} className={cn('sign-card group relative', className)}>
    <TubeCorner
      tone={tone} corner={corner} strength={0.85}
      className={cn('opacity-80 transition-opacity duration-300 group-hover:opacity-100', cornerClass)}
    />
    {children}
  </div>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    type="button"
    {...p}
    className={cn(
      'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium transition-all duration-200 active:translate-y-px',
      small ? 'px-2.5 py-[5px] text-[11.5px]' : 'px-3.5 py-[7px] text-[12.5px]',
      primary
        ? 'border border-neon-pink/60 bg-neon-pink/10 text-[#ffdbeb] shadow-[inset_0_0_0_1px_rgba(255,95,162,.08),0_0_18px_-6px_rgba(255,95,162,.55)] hover:bg-neon-pink/20 hover:shadow-[0_0_22px_-4px_rgba(255,95,162,.55)]'
        : 'border border-frost-200/10 bg-white/5 text-frost-300 hover:border-frost-200/20 hover:bg-white/10 hover:text-frost-100',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 平台牌 ---------------- */
export const Plat = ({ p }) => {
  const bili = p === 'bili'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium tracking-[0.04em]',
        bili
          ? 'bg-neon-pink/10 text-[#ffc7de] shadow-[inset_0_0_0_1px_rgba(255,95,162,.32)]'
          : 'bg-neon-cyan/10 text-[#c9f5ff] shadow-[inset_0_0_0_1px_rgba(77,225,255,.30)]',
      )}
    >
      <span aria-hidden className={cn('h-[3px] w-[3px] rounded-full', bili ? 'bg-neon-pink' : 'bg-neon-cyan')} />
      {bili ? 'B站' : '抖音'}
    </span>
  )
}

/* ---------------- 标签 ---------------- */
export const Tag = ({ children }) => (
  <span className="inline-flex items-center rounded-[5px] bg-white/5 px-1.5 py-[1px] text-[10.5px] leading-[1.7] text-frost-400 shadow-[inset_0_0_0_1px_rgba(216,216,226,.08)] transition-colors duration-200 hover:text-frost-300 hover:shadow-[inset_0_0_0_1px_rgba(77,225,255,.25)]">
    {children}
  </span>
)

/* ---------------- 小节标题 ---------------- */
export const Sec = ({ t, aside, tone = 'pink' }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="flex shrink-0 items-center gap-2">
      <span
        aria-hidden
        className="h-[5px] w-[5px] rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,95,162,.85)]"
        style={tone === 'cyan' ? { background: '#4de1ff', boxShadow: '0 0 8px rgba(77,225,255,.85)' }
          : tone === 'amber' ? { background: '#ffcf5c', boxShadow: '0 0 8px rgba(255,207,92,.85)' } : undefined}
      />
      <span className="text-[11.5px] font-semibold tracking-[0.1em] text-frost-300">{t}</span>
    </span>
    <HandLine className="flex-1" />
    {aside && (
      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-frost-600">{aside}</span>
    )}
  </div>
)

/* ---------------- 页头：招牌标题 + 手绘下划线 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="neon-title text-[27px] font-semibold leading-[1.32] tracking-[0.015em] text-frost-100">{t}</h1>
      <TubeUnderline tone="pink" className="mt-2.5 w-[92px]" />
      {sub && <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.85] text-frost-400">{sub}</p>}
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1.5">{acts}</div>
  </div>
)

/* ---------------- 输入框 ---------------- */
export const Field = ({ icon, className = '', inputClassName = '', ...p }) => (
  <div className={cn('relative min-w-0 flex-1', className)}>
    {icon && (
      <span className="pointer-events-none absolute left-3 top-1/2 z-[3] -translate-y-1/2 text-frost-500">
        {icon}
      </span>
    )}
    <input
      {...p}
      className={cn(
        'sign-field w-full bg-transparent py-2.5 text-[13px] text-frost-100 outline-none',
        'placeholder:text-frost-600',
        icon ? 'pl-9 pr-3' : 'px-3.5',
        inputClassName,
      )}
    />
  </div>
)

/* ---------------- 进度条：暗槽 + 发光灯带 ---------------- */
export const Bar = ({ v, tone = 'cyan', className = '' }) => {
  const t = TONE[tone] || TONE.cyan
  return (
    <div className={cn('h-[5px] w-full overflow-hidden rounded-full bg-white/5 shadow-[inset_0_0_0_1px_rgba(216,216,226,.06)]', className)}>
      <span
        className="block h-full rounded-full transition-[width] duration-500"
        style={{
          width: v + '%',
          background: t.solid,
          boxShadow: `0 0 8px rgba(${t.rgb},.65)`,
          opacity: v > 0 ? 1 : 0,
        }}
      />
    </div>
  )
}

/* ---------------- 侧栏底部：会偶尔接触不良的 OPEN 牌 ---------------- */
export const OpenSign = ({ className = '' }) => (
  <div className={cn('sign-card relative px-4 py-3', className)}>
    <TubeFrame tone="amber" strength={0.9} className="open-flicker" />
    <div className="relative">
      <div className="flex items-baseline justify-between gap-2">
        <span
          className="font-mono text-[15px] font-semibold tracking-[0.28em] text-[#fff1c9]"
          style={{ textShadow: '0 0 14px rgba(255,207,92,.45)' }}
        >
          OPEN
        </span>
        <span className="font-mono text-[10px] tracking-[0.12em] text-frost-500">24H</span>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] leading-[1.6] text-frost-400">
        <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-neon-amber shadow-[0_0_8px_rgba(255,207,92,.9)]" />
        在线 · 网关正常
      </div>
    </div>
  </div>
)
