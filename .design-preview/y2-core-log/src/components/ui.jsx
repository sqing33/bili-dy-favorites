import React from 'react'
import { cn } from '../lib/utils.js'

/* 按钮：赭石只给 primary */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[4px] text-[13px] font-medium transition-all active:translate-y-[1px]',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'bg-ochre text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_1px_2px_rgba(35,33,29,.18)] hover:bg-ochre-deep'
        : 'bg-[#f7f5f0] text-ink-soft shadow-[inset_0_0_0_1px_rgba(35,33,29,.16)] hover:bg-white hover:text-ink hover:shadow-[inset_0_0_0_1px_rgba(176,92,30,.45)]',
      className,
    )}
  >
    {children}
  </button>
)

/* 区块小标题：一条细刻度线 + 等宽小标题 */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">{t}</span>
    <span className="h-px flex-1 bg-rule-soft" />
    {aside && <span className="shrink-0 font-mono text-[10.5px] text-ink-mute/75">{aside}</span>}
  </div>
)

export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="text-[25px] font-semibold leading-[1.32] tracking-[-0.01em] text-ink">{t}</h1>
      <p className="mt-1.5 text-[13px] leading-[1.75] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 记录纸面板（表格 / 列表用） */
export const Panel = ({ className = '', children }) => (
  <div className={cn('core-card overflow-hidden', className)}>{children}</div>
)

/* 面板内的表头带 */
export const PanelHead = ({ cols, labels }) => (
  <div
    className="grid items-center gap-3 border-b border-rule/70 bg-[#f2efe8] px-4 py-2"
    style={{ gridTemplateColumns: cols }}
  >
    {labels.map((l, k) => (
      <span
        key={k}
        className={cn(
          'font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute',
          k === labels.length - 1 && 'text-right',
        )}
      >
        {l}
      </span>
    ))}
  </div>
)

/* 键值行 */
export const KV = ({ k, v, last }) => (
  <div className={cn('flex items-baseline justify-between gap-3 py-2 text-[12.5px]', !last && 'border-b border-rule-soft')}>
    <span className="shrink-0 text-ink-mute">{k}</span>
    <span className="min-w-0 truncate text-right text-ink-soft">{v}</span>
  </div>
)
