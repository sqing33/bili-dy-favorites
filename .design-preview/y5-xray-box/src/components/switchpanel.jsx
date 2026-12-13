import React from 'react'
import { cn } from '../lib/utils.js'

/* 灯箱开关面板：拨钮轨道 + 金属推头 */
export const Toggle = ({ on, className }) => (
  <span
    className={cn(
      'relative block h-[15px] w-[30px] shrink-0 rounded-[3px]',
      on ? 'track-on' : 'track-off',
      className
    )}
    aria-hidden="true"
  >
    <span
      className={cn(
        'knob absolute top-[2px] block h-[11px] w-[12px] transition-all duration-200',
        on ? 'left-[16px]' : 'left-[2px]'
      )}
    />
  </span>
)

/* 亮度刻度：8 格，亮 / 灭 */
export const Brightness = ({ level = 5, className }) => (
  <span className={cn('flex items-end gap-[3px]', className)} aria-hidden="true">
    {[0, 1, 2, 3, 4, 5, 6, 7].map(n => (
      <span
        key={n}
        className={cn('block w-[4px] rounded-[1px]', n < level ? 'tick-lit' : 'tick-dim')}
        style={{ height: `${5 + n * 2}px` }}
      />
    ))}
  </span>
)

/* 丝印标签 */
export const Silk = ({ children, className }) => (
  <span className={cn('silkscreen font-mono text-[10.5px] uppercase', className)}>{children}</span>
)
