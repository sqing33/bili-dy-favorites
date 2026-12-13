import React from 'react'
import { cn } from '../lib/utils.js'

/* 方形朱砂印：全站唯一的高饱和色块 */
export const Seal = ({ children, size = 22, className = '', title, ...rest }) => (
  <span
    {...rest}
    title={title}
    aria-hidden={title ? undefined : true}
    className={cn(
      'seal-chip inline-flex shrink-0 select-none items-center justify-center bg-cinnabar font-serif font-semibold leading-none text-paper',
      className
    )}
    style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.52)) }}
  >
    {children}
  </span>
)

/* 拓片墨底卡：深色、石花、白刻字 */
export const RubCard = ({ children, className = '', as: As = 'div', ...rest }) => (
  <As {...rest} className={cn('rub text-paper', className)}>{children}</As>
)

/* 宣纸卡：浅色、纤维、墨字 */
export const PaperCard = ({ children, className = '', as: As = 'div', ...rest }) => (
  <As {...rest} className={cn('slip text-ink', className)}>{children}</As>
)
