import React from 'react'
import { cn } from '../lib/utils.js'

/* 霓虹面板：panel 底 + 1px #1e2531 边框 + 顶部渐变高光；hover 时边框转青并加辉光 */
export const NeonCard = ({ children, className, hover = false, ...rest }) => (
  <div className={cn('neon', hover && 'neon-hover', className)} {...rest}>{children}</div>
)

/* 终端提示行：$ + 命令 + 闪烁光标 */
export const Prompt = ({ children, className }) => (
  <div className={cn('flex items-center gap-2 font-mono text-[11px] leading-none text-ink-mute', className)}>
    <span className="text-cyan">$</span>
    <span className="truncate">{children}</span>
    <span className="caret" />
  </div>
)

/* 状态点（带同色辉光） */
export const Dot = ({ tone, className }) => <span className={cn('dot', 'dot-' + tone, className)} />

/* 进度条（带同色辉光） */
export const Bar = ({ tone, value, className }) => (
  <div className={cn('bar', 'bar-' + tone, className)}><i style={{ width: value + '%' }} /></div>
)

/* 编号徽标：等宽 + cyan */
export const Num = ({ children, className, round = false }) => (
  <span className={cn(
    'inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center border border-cyan-line bg-cyan-soft font-mono text-[10.5px] font-bold text-cyan',
    round ? 'rounded-full' : 'rounded-md', className)}>
    {children}
  </span>
)

/* 元数据：时间戳 / 时长 / 百分比 / 编号 —— 一律等宽 + cyan */
export const Meta = ({ children, className, dim = false }) => (
  <span className={cn('font-mono tabular-nums', dim ? 'text-cyan/70' : 'text-cyan', className)}>{children}</span>
)

/* 分区标题：青色竖条 + 等宽大写标签 + 渐隐细线 */
export const Sec = ({ t, aside, className }) => (
  <div className={cn('mb-4 flex items-center gap-3', className)}>
    <span className="h-[13px] w-[2px] shrink-0 rounded-full bg-cyan shadow-[0_0_8px_rgba(34,211,238,.9)]" />
    <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-edge-hi via-edge to-transparent" />
    {aside && <span className="shrink-0 font-mono text-[11px] text-cyan/70">{aside}</span>}
  </div>
)
