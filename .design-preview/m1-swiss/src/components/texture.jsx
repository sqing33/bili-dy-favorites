import React from 'react'
import { cn } from '../lib/utils.js'

/* ---------------------------------------------------------------
   M1 · 瑞士国际主义网格的材质件
   1) RuleGrid —— 报纸栏线网格：容器底色即细线，gap-px 让卡片之间
      露出 1px #e6e6e6，整体像版心。容器自带 1px 外框。
   2) Cell —— 网格单元（= 卡片）。零圆角零阴影，hover 时只有线变黑。
   3) Ghost —— 卡片左上角的超大幽灵编号。
   --------------------------------------------------------------- */

export const RuleGrid = ({ className = '', children, ...p }) => (
  <div {...p} className={cn('grid gap-px border border-line bg-line', className)}>
    {children}
  </div>
)

/* 左上角幽灵编号：56px / leading-none / bold / #f2f2f2，绝对定位在角落 */
export const Ghost = ({ n, className = '' }) => (
  <span
    aria-hidden="true"
    className={cn(
      'pointer-events-none absolute left-4 top-1 z-0 select-none text-[56px] font-bold leading-none tracking-[-0.05em] text-ghost tabular-nums',
      className,
    )}
  >
    {n}
  </span>
)

export const Cell = ({
  n, className = '', inner = '', hover = true, onClick, children, ...p
}) => {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      {...p}
      onClick={onClick}
      className={cn(
        'group relative block bg-paper text-left',
        onClick && 'cursor-pointer',
        className,
      )}
    >
      {n ? <Ghost n={n} /> : null}
      {/* hover：只有线从 #e6e6e6 变 #111111，无位移无阴影 */}
      {hover && (
        <span className="pointer-events-none absolute inset-0 z-30 border border-transparent transition-colors duration-150 group-hover:border-ink" />
      )}
      <div className={cn('relative z-10 h-full', inner)}>{children}</div>
    </Tag>
  )
}

/* 栏线分隔的横向条（用于把一块内容再切成报纸栏） */
export const Rule = ({ className = '' }) => (
  <span className={cn('block h-px w-full bg-line', className)} />
)
