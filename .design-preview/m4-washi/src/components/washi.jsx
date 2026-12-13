import React from 'react'
import { cn } from '../lib/utils.js'

/* 和纸卡片：浅纸底 + 1px 墨线 + 极淡阴影 + 4px 圆角（不用大圆角） */
export const PaperCard = ({ className, hover, children, as: Tag = 'div', ...rest }) => (
  <Tag {...rest} className={cn('washi', hover && 'washi-hover', className)}>{children}</Tag>
)

/* ③ 墨迹渐隐分隔线：两端化开，中间一段墨 */
export const InkRule = ({ className, tone = 'ink' }) => (
  <span aria-hidden="true" className={cn(tone === 'indigo' ? 'ink-rule-l' : 'ink-rule', className)} />
)

/* ② 朱红印章式主按钮 */
export const SealButton = ({ children, className, ...p }) => (
  <button {...p} className={cn('seal', className)}>{children}</button>
)

/* 次级按钮 */
export const InkButton = ({ children, small, className, ...p }) => (
  <button {...p} className={cn('ink-btn', small && 'ink-btn-sm', className)}>{children}</button>
)

/* 墨晕装饰：纯 CSS 径向渐变 + clip-path 远山，模拟宣纸上化开的淡墨 */
export const InkWash = ({ className }) => (
  <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
    <span className="absolute -right-28 -top-32 h-[340px] w-[460px] blur-[2px]"
      style={{ background: 'radial-gradient(ellipse at 42% 46%, rgba(35,32,28,.10), rgba(35,32,28,.03) 46%, transparent 70%)' }} />
    <span className="absolute -bottom-36 -left-16 h-[300px] w-[380px] blur-[3px]"
      style={{ background: 'radial-gradient(ellipse at 55% 50%, rgba(43,76,126,.11), transparent 68%)' }} />
    <span className="absolute right-1/3 top-4 h-[130px] w-[200px] animate-inkbreathe"
      style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(35,32,28,.07), transparent 70%)' }} />
    {/* 远山剪影 */}
    <span className="absolute inset-x-0 bottom-0 h-[86px] opacity-[.55]"
      style={{
        background: 'linear-gradient(180deg, rgba(35,32,28,.10), rgba(35,32,28,.02))',
        clipPath: 'polygon(0 70%, 11% 44%, 22% 60%, 34% 26%, 47% 52%, 58% 34%, 71% 56%, 84% 30%, 100% 50%, 100% 100%, 0 100%)',
      }} />
  </div>
)

/* ④ 金句：左侧竖向墨条 + 右上竖排小标 */
export const SumiQuote = ({ children, footer, label = '金句', className }) => (
  <figure className={cn('sumi-quote', className)}>
    {label && (
      <span className="vertical-label absolute right-3 top-3 font-serif text-[10.5px] leading-none text-ink-mute">{label}</span>
    )}
    <blockquote className="pr-6 font-serif text-[14px] leading-[2] tracking-[.02em] text-ink-soft">{children}</blockquote>
    {footer && <figcaption className="mt-2 font-mono text-[11px] text-ink-mute">— {footer}</figcaption>}
  </figure>
)

/* 竖排小标（用于详情页/归纳页的边注） */
export const VerticalNote = ({ children, className }) => (
  <span className={cn('vertical-label font-serif text-[11px] text-ink-mute', className)}>{children}</span>
)
