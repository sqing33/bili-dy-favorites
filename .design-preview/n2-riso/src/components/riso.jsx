import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   N2 · Bento × 孔版印刷 Riso —— 组件语言
   纸 #f0e9dc / 卡 #f6f1e7 · 墨黑 #1a1a1a
   油墨一 荧光粉 #ff4f8b · 油墨二 riso 蓝 #0f5fd6
   signature：双色套印错位（蓝版在下、粉版在上，multiply 叠印，偏移 2–3px）
   叠印处的深紫/深蓝一律由 multiply 自己算，组件里不出现第三个颜色
   ============================================================ */

export const PINK = '#ff4f8b'
export const BLUE = '#0f5fd6'
export const INK = '#1a1a1a'
export const PAPER = '#f0e9dc'
export const CARD = '#f6f1e7'

/* ---------------- 双色套印错位标题 ---------------- */
/* 底层墨蓝 + 上层荧光粉，两层 multiply，上层偏移 3px/2px —— 全站最强识别符号 */
export const RisoTitle = ({ as: Tag = 'h1', className = '', children, ...rest }) => (
  <Tag className={cn('riso-title', className)} {...rest}>
    <span className="rt-ghost" aria-hidden="true">{children}</span>
    <span className="rt-ink">{children}</span>
  </Tag>
)

/* ---------------- 卡片外壳：2px 圆角 + 1px 墨线 + 纸纹 ---------------- */
export const RisoCard = ({ as: Tag = 'div', grain = false, className = '', children, ...rest }) => (
  <Tag className={cn('riso-card', grain && 'paper-grain', className)} {...rest}>{children}</Tag>
)

/* ---------------- 油墨块（半透明墨 + multiply） ---------------- */
export const InkBlock = ({ color = 'pink', solid = false, rough = false, className = '', style }) => (
  <span
    aria-hidden="true"
    className={cn('ink-layer', solid ? `ink-${color}-solid` : `ink-${color}`, rough && 'ink-rough', className)}
    style={style}
  />
)

/* ---------------- 印刷网点 ---------------- */
export const Halftone = ({ color = BLUE, variant = 'fine', fade, className = '', style }) => (
  <span
    aria-hidden="true"
    className={cn(
      'halftone',
      variant === 'coarse' && 'halftone-coarse',
      variant === 'ramp' && 'halftone-ramp',
      fade && `halftone-fade-${fade}`,
      className,
    )}
    style={{ '--ht': color, ...style }}
  />
)

/* ---------------- 叠印色块：蓝版 + 粉版错位，中间自然出深色 ---------------- */
export const Overprint = ({ dx = 3, dy = 2, rough = false, className = '', children }) => (
  <span className={cn('relative isolate block', className)}>
    <InkBlock color="blue" solid rough={rough} style={{ transform: `translate(${-dx}px,${-dy}px)` }} />
    <InkBlock color="pink" solid rough={rough} style={{ transform: `translate(${dx}px,${dy}px)` }} />
    {children != null && <span className="relative z-10 block">{children}</span>}
  </span>
)

/* ---------------- 叠印方块：编号 / 图标底（蓝版 + 粉版错位） ---------------- */
export const NumBox = ({ n, size = 20, className = '' }) => (
  <span
    aria-hidden="true"
    className={cn('relative isolate block shrink-0', className)}
    style={{ width: size, height: size }}
  >
    <span className="absolute inset-0" style={{ background: BLUE }} />
    <span
      className="absolute inset-0 mix-blend-multiply"
      style={{ background: PINK, transform: 'translate(2px,1.5px)' }}
    />
    <span className="absolute inset-0 grid place-items-center font-mono text-[10.5px] font-bold leading-none text-card">
      {n}
    </span>
  </span>
)

/* ---------------- 印刷标记：裁切角线 ---------------- */
export const CropMarks = ({ className = '' }) => (
  <span aria-hidden="true" className={cn('pointer-events-none absolute inset-0 z-0', className)}>
    <span className="crop left-0 top-0" />
    <span className="crop right-0 top-0" />
    <span className="crop bottom-0 left-0" />
    <span className="crop bottom-0 right-0" />
  </span>
)

/* ---------------- 印刷标记：色标条（粉 / 蓝 / 黑） ---------------- */
export const ColorBar = ({ size = 9, className = '' }) => (
  <span aria-hidden="true" className={cn('inline-flex shrink-0 items-center gap-[3px]', className)}>
    <span className="block" style={{ width: size, height: size, background: PINK }} />
    <span className="block mix-blend-multiply" style={{ width: size, height: size, background: BLUE }} />
    <span className="block" style={{ width: size, height: size, background: INK }} />
  </span>
)

/* ---------------- 印刷标记：套准十字（registration target） ---------------- */
export const RegMark = ({ size = 15, className = '' }) => (
  <span
    aria-hidden="true"
    className={cn('relative inline-block shrink-0', className)}
    style={{ width: size, height: size }}
  >
    <span className="absolute inset-[3px] rounded-full border" style={{ borderColor: BLUE }} />
    <span
      className="absolute inset-[3px] rounded-full border mix-blend-multiply"
      style={{ borderColor: PINK, transform: 'translate(1.5px,1px)' }}
    />
    <span className="absolute left-1/2 top-[-3px] h-[calc(100%+6px)] w-px -translate-x-1/2 bg-ink/70" />
    <span className="absolute left-[-3px] top-1/2 h-px w-[calc(100%+6px)] -translate-y-1/2 bg-ink/70" />
  </span>
)

/* ---------------- 等宽小字大写标注 ---------------- */
export const Mono = ({ children, className = '' }) => (
  <span className={cn('font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-mute', className)}>{children}</span>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-ink/80 font-bold tracking-[-0.01em]',
      small ? 'px-2.5 py-1 text-[12px]' : 'px-3.5 py-1.5 text-[13px]',
      primary
        ? 'btn-plate bg-riso text-card hover:bg-[#0b4fb8]'
        : 'btn-ghost bg-card text-ink',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 平台标签：B站=粉版，抖音=蓝版 ---------------- */
export const Pill = ({ tone = 'bili', children }) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center rounded-[2px] border border-ink/70 px-1.5 py-[1px]',
      'font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink',
      tone === 'bili' ? 'bg-fluo/25' : 'bg-riso/20',
    )}
  >
    {children}
  </span>
)

/* ---------------- 标签 chip ---------------- */
export const TagChip = ({ children }) => (
  <span className="inline-flex items-center rounded-[2px] border border-ink/25 px-1.5 py-[1px] font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-mute">
    {children}
  </span>
)

/* ---------------- 小节标题：叠印方块 + 等宽大写 + 细墨线 ---------------- */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-2.5">
    <Overprint dx={2} dy={1.5} className="h-[10px] w-[10px] shrink-0" />
    <span className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink">{t}</span>
    <span className="h-px flex-1 bg-ink/25" />
    {aside && <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头：套印错位大标题 ---------------- */
export const Head = ({ t, sub, acts, size = 'text-[34px]' }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <RisoTitle className={cn(size, 'leading-[1.14]')}>{t}</RisoTitle>
      <p className="mt-3 max-w-[660px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-2">{acts}</div>
  </div>
)

/* ---------------- 进度条：网点填充 ---------------- */
export const Bar = ({ v, color = BLUE, roll = false, className = '' }) => (
  <div className={cn('relative h-[9px] w-full overflow-hidden border border-ink/55 bg-card', className)}>
    <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${v}%` }}>
      <span className="absolute inset-0" style={{ background: color === PINK ? 'rgba(255,79,139,.34)' : 'rgba(15,95,214,.28)' }} />
      <span
        className={cn('halftone absolute inset-0', roll && 'animate-roll')}
        style={{ '--ht': color }}
      />
    </div>
  </div>
)
