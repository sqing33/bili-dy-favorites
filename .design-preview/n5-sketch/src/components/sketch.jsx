import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   N5 · Bento × 手绘笔记本 —— 材质组件
   signature：SVG feTurbulence + feDisplacementMap 手绘抖动边框
   约定：方框 → filter 抖动边框（元素高宽需 ≥14px，滤镜区域才够）
        细线 → 手绘 SVG 波浪 path（不用滤镜，避免被滤镜区域裁掉）
   ============================================================ */

/* 全站只挂一次的滤镜定义。不能 display:none，否则引用失效。 */
export const SketchDefs = () => (
  <svg
    aria-hidden focusable="false" width="0" height="0"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
  >
    <defs>
      <filter id="sketch">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" />
      </filter>
      <filter id="sketch-b">
        <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed="19" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
      </filter>
      <filter id="sketch-c">
        <feTurbulence type="fractalNoise" baseFrequency="0.031" numOctaves="2" seed="41" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" />
      </filter>
    </defs>
  </svg>
)

const SEED = { a: '', b: 'f-b', c: 'f-c' }

/* ---------------- 纸片：白纸底 + 手绘抖动边框 + 柔和投影 ---------------- */
export const Sheet = ({
  as: Tag = 'div', rot = 0, seed = 'a', tape = null, onGrid = false,
  lift = false, frame = '', className = '', style, children, ...rest
}) => (
  <Tag
    {...rest}
    className={cn('sheet', onGrid && 'on-grid', lift && 'lift', className)}
    style={{ '--rot': rot + 'deg', ...style }}
  >
    <span aria-hidden className={cn('sketch-frame', SEED[seed] ?? '', frame)} />
    {tape && <Tape tone={tape} />}
    {children}
  </Tag>
)

/* ---------------- 胶带 ----------------
   注意：Tailwind v3 会 tree-shake 掉 @layer components 里「内容里没出现过的」类名，
   所以这里一律用字面量映射表，不做字符串拼接。 */
const TAPE_CLS = { y: 'tape-y', b: 'tape-b', r: 'tape-r' }

export const Tape = ({ tone = 'y', className = '', style }) => (
  <span aria-hidden className={cn('tape', TAPE_CLS[tone] || TAPE_CLS.y, className)} style={style} />
)

/* ---------------- 荧光笔高亮 ---------------- */
const MK_CLS = { y: '', b: 'mk-b', r: 'mk-r', ink: 'mk-ink' }

export const Mk = ({ tone = 'y', className = '', children }) => (
  <span className={cn('mk', MK_CLS[tone] ?? MK_CLS.y, className)}>{children}</span>
)

/* ---------------- 圈注 ---------------- */
const RING_CLS = { r: '', b: 'ring-b', p: 'ring-p', y: 'ring-y' }

export const Ring = ({ color = 'r', className = '', children }) => (
  <span className={cn('ring-wrap', className)}>
    <span className="relative z-[1] flex items-center justify-center">{children}</span>
    <span aria-hidden className={cn('ring', RING_CLS[color] ?? '')} />
  </span>
)

/* ---------------- 手绘弯箭头 ---------------- */
export const Arrow = ({ className = '', color = '#7a7a7a' }) => (
  <svg aria-hidden viewBox="0 0 120 64" fill="none" className={cn('block', className)}>
    <g
      stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      filter="url(#sketch-c)"
    >
      <path d="M7 7 C 34 2, 66 17, 93 45" />
      <path d="M93 45 L 78 42 M93 45 L 89 30" />
    </g>
  </svg>
)

/* ---------------- 手绘横线（细线一律走 path，不用滤镜） ---------------- */
export const Rule = ({ className = '', color = '#cfcbba', w = 1.4, style }) => (
  <svg
    aria-hidden viewBox="0 0 300 6" preserveAspectRatio="none"
    style={style}
    className={cn('block h-[6px] w-full min-w-0', className)}
  >
    <path
      d="M0 3.1 C 42 2.1, 74 4.2, 112 3.0 S 196 2.0, 232 3.5 S 282 2.5, 300 3.0"
      fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* ---------------- 手绘竖线 ---------------- */
export const VRule = ({ className = '', color = '#cfcbba', w = 1.4, style }) => (
  <svg
    aria-hidden viewBox="0 0 6 200" preserveAspectRatio="none"
    style={style}
    className={cn('block h-full w-[6px]', className)}
  >
    <path
      d="M3.1 0 C 2.1 30, 4.2 62, 3.0 100 S 2.0 160, 3.2 200"
      fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    {...p}
    className={cn('btn', small ? 'btn-sm' : 'btn-md', primary && 'btn-primary', className)}
  >
    {children}
  </button>
)

/* ---------------- 小节标题：荧光笔顿笔 + 手绘横线 ---------------- */
const TICK_CLS = { y: '', b: 'mk-tick-b', r: 'mk-tick-r', p: 'mk-tick-p' }

export const Sec = ({ t, aside, tone = 'y' }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="flex shrink-0 items-center gap-2">
      <span aria-hidden className={cn('mk-tick', TICK_CLS[tone] ?? '')} />
      <span className="text-[12.5px] font-bold tracking-[0.04em] text-ink">{t}</span>
    </span>
    <Rule className="flex-1" />
    {aside && <span className="hand shrink-0 text-[11.5px] text-pencil">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="text-[28px] font-bold leading-[1.3] tracking-[-0.01em] text-ink">{t}</h1>
      <p className="mt-2 max-w-[620px] text-[13px] leading-[1.85] text-pencil">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2.5 pt-1.5">{acts}</div>
  </div>
)

/* ---------------- 平台标签 ---------------- */
export const Plat = ({ p }) => (
  <span className={cn('plat', p === 'bili' ? 'plat-bili' : 'plat-dy')}>
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

/* ---------------- 普通标签 ---------------- */
export const Tag = ({ children }) => <span className="tag">{children}</span>

/* ---------------- 输入框（手绘边框层在 input 之上，pointer-events:none） ---------------- */
export const Field = ({ icon, className = '', inputClassName = '', ...p }) => (
  <div className={cn('relative min-w-0 flex-1', className)}>
    {icon && (
      <span className="pointer-events-none absolute left-3.5 top-1/2 z-[3] -translate-y-1/2 text-pencil">
        {icon}
      </span>
    )}
    <input
      {...p}
      className={cn(
        'field-input w-full bg-white/75 py-3 text-[13.5px] text-ink outline-none',
        'placeholder:text-pencil-light',
        icon ? 'pl-10 pr-3' : 'px-3.5',
        inputClassName,
      )}
    />
    <span aria-hidden className="sketch-frame f-b" />
  </div>
)

/* ---------------- 进度条：手绘凹槽 + 马克笔填充 ---------------- */
export const Bar = ({ v, fill = 'rgba(74,144,217,.55)', className = '' }) => (
  <div className={cn('relative h-[16px] w-full bg-white/70', className)}>
    <span aria-hidden className="sketch-frame soft f-b" />
    <span className="absolute inset-[3px] overflow-hidden rounded-[2px]">
      <span
        className="fill-marker block h-full transition-[width] duration-500"
        style={{ width: v + '%', background: fill }}
      />
    </span>
  </div>
)
