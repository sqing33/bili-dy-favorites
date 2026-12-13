import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   M2 · Bento × 新拟态软 UI —— 材质基元
   规则：全站零边框；页面底色 = 卡片底色 = #e8edf4；
        层级只来自双向光影（凸 raise / 凹 press / 凹槽 groove）；
        所有可点元素 active 时按进材料里。
   ============================================================ */

/* 凸起卡片（22px 圆角，零边框） */
export const SoftCard = ({ className = '', children, ...p }) => (
  <div {...p} className={cn('rounded-soft bg-base shadow-raise', className)}>{children}</div>
)

/* 凹面 / 凹槽容器 */
export const Well = ({ className = '', children, ...p }) => (
  <div {...p} className={cn('rounded-well bg-base shadow-groove', className)}>{children}</div>
)

/* 按钮：primary = accent 实心；否则同材料小凸 */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-chip text-[13px] font-medium',
      small ? 'px-3 py-[7px]' : 'px-4 py-2',
      primary ? 'press-accent' : 'press-raise text-ink',
      className,
    )}
  >
    {children}
  </button>
)

/* 凹槽输入框 */
export const Field = ({ className = '', ...p }) => (
  <input
    {...p}
    className={cn(
      'groove-input w-full rounded-chip bg-base px-4 py-2.5 text-[13px] leading-[1.6] text-ink outline-none placeholder:text-ink-mute',
      className,
    )}
  />
)

/* 凹槽进度条：groove 容器 + accent 填充 */
export const Groove = ({ value = 0, className = '', thick = 'h-[8px]' }) => (
  <div className={cn('groove-track w-full overflow-hidden rounded-full', thick, className)}>
    <div
      className="groove-fill h-full rounded-full transition-[width] duration-700 ease-out"
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
)

/* 凹槽分隔线，代替描边 */
export const Rule = ({ className = '' }) => <div className={cn('groove-rule w-full', className)} />
export const RuleV = ({ className = '' }) => <div className={cn('groove-rule-v', className)} />

/* 极淡青色柔光 */
export const SoftGlow = ({ className = '' }) => (
  <div aria-hidden className={cn('soft-glow pointer-events-none absolute animate-glow', className)} />
)

/* 平台标记：同材料小凸 + 平台色点 */
export const PLAT = {
  bili: { label: 'B站', dot: 'bg-bili', text: 'text-bili' },
  dy: { label: '抖音', dot: 'bg-dy', text: 'text-dy' },
}

export const Pill = ({ tone, children }) => {
  const p = PLAT[tone] || PLAT.bili
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-base px-2.5 py-[3px] text-[11px] font-medium shadow-raise-sm">
      <span className={cn('h-[5px] w-[5px] shrink-0 rounded-full', p.dot)} />
      <span className={p.text}>{children || p.label}</span>
    </span>
  )
}

/* 标签小片：微凸 */
export const Chip = ({ children, className = '' }) => (
  <span className={cn('inline-flex items-center rounded-[9px] bg-base px-2 py-[2px] text-[11px] text-ink-soft shadow-raise-xs', className)}>
    {children}
  </span>
)

/* 小节标题：文字 + 凹槽线 */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{t}</span>
    <Rule className="flex-1" />
    {aside && <span className="shrink-0 text-[11.5px] text-ink-soft">{aside}</span>}
  </div>
)

/* 分段控件：凹槽轨道 + 凸起的当前段（signature 之一） */
export const Segmented = ({ options, value, onChange, className = '' }) => (
  <div className={cn('groove-track inline-flex items-center gap-1 rounded-chip p-1', className)}>
    {options.map(o => (
      <button
        key={o.value}
        onClick={() => onChange(o.value)}
        className={cn(
          'select-none rounded-[10px] px-3 py-[6px] text-[12.5px] font-medium transition-all duration-200',
          value === o.value
            ? 'bg-base text-accent shadow-raise-sm'
            : 'text-ink-soft hover:text-ink active:shadow-press-sm',
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
)

/* 凹槽里的小圆点（状态灯 / 网关灯） */
export const Socket = ({ color = 'bg-good', size = 'h-4 w-4', dot = 'h-[7px] w-[7px]', className = '' }) => (
  <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-base shadow-groove', size, className)}>
    <span className={cn('rounded-full', color, dot)} />
  </span>
)
