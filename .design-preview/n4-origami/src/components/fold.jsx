import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   N4 · Bento × 折纸几何 —— 材质组件
   卡片 = 一张折出来的纸：切角 + 右上折角翻起 + 折痕明暗面
   无 border，靠 face / face-2 / face-3 三个明度阶分层
   ============================================================ */

/* 明度三阶：同一色相的三个面 */
export const TONE = {
  face: 'bg-face',
  face2: 'bg-face-2',
  face3: 'bg-face-3',
  mint: 'bg-mint',
  peach: 'bg-peach',
  accent: 'bg-accent',
}

/* 折角露出的「纸背」：永远比卡面暗一档 */
const EAR = {
  face: '', face2: '', face3: '',
  mint: 'ear-mint', peach: 'ear-peach', accent: 'ear-accent',
}

/* 切角位置：不同卡片切不同角 */
export const CUT = {
  tr: 'cut-tr', tl: 'cut-tl', bl: 'cut-bl', br: 'cut-br',
  trbl: 'cut-trbl', tlbr: 'cut-tlbr', none: '',
}

/* 折痕：h 水平 / d 斜 / d2 双斜 / none */
export const Fold = ({
  as: Tag = 'div', cut = 'tr', tone = 'face', crease = 'h', ear = true,
  hover = false, pad = '', className = '', children, ...rest
}) => (
  <Tag {...rest} className={cn('fold', hover && 'fold-hover', className)}>
    <div className={cn(
      'fold-face',
      CUT[cut],
      TONE[tone],
      crease === 'h' ? 'cr-h' : crease === 'd' ? 'cr-d' : crease === 'd2' ? 'cr-d2' : '',
    )}>
      {ear && <span aria-hidden className={cn('dog-ear', EAR[tone])} />}
      <div className={cn('relative z-[1] h-full', pad)}>{children}</div>
    </div>
  </Tag>
)

/* 整块折面格：纯色面 + 超大数字 / 一句短文案 */
export const FoldCell = ({ cut = 'bl', tone = 'accent', className = '', pad = 'p-5', children, ...rest }) => (
  <Fold cut={cut} tone={tone} crease="none" className={className} pad={pad} {...rest}>{children}</Fold>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'btn-fold',
      small ? 'px-3 py-[6px] text-[12.5px]' : 'px-4 py-[9px] text-[13px]',
      primary ? 'btn-primary' : 'btn-ghost',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 平台标签：同语言的小切角 ---------------- */
export const PLAT = {
  bili: { label: 'B站', cls: 'bg-peach-soft text-peach-deep' },
  dy: { label: '抖音', cls: 'bg-mint-soft text-mint-deep' },
}

export const Pill = ({ tone, className = '', children }) => (
  <span className={cn(
    'tag-cut inline-flex items-center px-2 py-[1.5px] text-[11px] font-semibold leading-[1.6]',
    PLAT[tone]?.cls || 'bg-face-3 text-ink-soft',
    className,
  )}>{children}</span>
)

/* ---------------- 折纸方块标记 ---------------- */
export const FoldMark = ({ lg = false, className = '' }) => (
  <span aria-hidden className={cn('foldmark shrink-0', lg && 'foldmark-lg', className)} />
)

/* ---------------- 小节标题：折纸标记 + 淡出的折痕线 ---------------- */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <FoldMark />
    <span className="shrink-0 text-[11.5px] font-bold uppercase tracking-[0.16em] text-ink-mute">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-crease to-transparent" />
    {aside && <span className="shrink-0 text-[11.5px] text-ink-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="text-[28px] font-bold leading-[1.24] tracking-[-0.03em] text-ink sm:text-[32px]">{t}</h1>
      <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2.5 pt-1.5">{acts}</div>
  </div>
)

/* ---------------- 进度条：折面凹槽 + 斜切末端 ---------------- */
export const Bar = ({ v, color = '#6c4bf4', className = '' }) => (
  <div className={cn('bar-cut h-[7px] w-full bg-face-3', className)}>
    <div className="h-full" style={{ width: `${v}%`, background: color }} />
  </div>
)

/* ---------------- 折纸装饰件 ---------------- */
export const FoldArt = ({ className = '' }) => (
  <div aria-hidden className={cn('fold-art', className)}>
    <span className="fa fa-1" /><span className="fa fa-2" />
    <span className="fa fa-3" /><span className="fa fa-4" />
    <span className="fa fa-5" /><span className="fa fa-6" />
  </div>
)
