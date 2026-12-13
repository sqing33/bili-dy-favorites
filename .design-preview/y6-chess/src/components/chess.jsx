import React from 'react'
import { cn } from '../lib/utils.js'

/* ---------------- 棋子字形 ---------------- */
/* 实心棋子（黑方）：在浅纸底上笔画是实心的，小字号也读得清；
   空心 ♔♕♖ 在 14–17px 下只有 1px 细线，对比度不够。 */
export const PIECES = ['♚', '♛', '♜', '♝', '♞', '♟']

export const pieceFor = (n) => PIECES[((n % 6) + 6) % 6]

export const Piece = ({ n = 0, size = 15, className = '' }) => (
  <span aria-hidden className={cn('glyph shrink-0', className)} style={{ fontSize: size }}>
    {pieceFor(n)}
  </span>
)

/* ---------------- 小棋盘角 ---------------- */
/* 8×8 棋盘的一角切块：n×n 格，2px 格线，深浅交替（a8 为浅格）。 */
export const BoardCorner = ({ n = 4, cell = 8, className = '' }) => {
  const S = n * cell
  const dark = []
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if ((r + c) % 2 === 1) dark.push(r + '-' + c)
  }
  return (
    <svg
      aria-hidden
      width={S + 2}
      height={S + 2}
      viewBox={`0 0 ${S + 2} ${S + 2}`}
      className={cn('shrink-0', className)}
      shapeRendering="crispEdges"
    >
      <rect x="1" y="1" width={S} height={S} fill="#ece7d8" />
      {dark.map(k => {
        const [r, c] = k.split('-').map(Number)
        return <rect key={k} x={1 + c * cell} y={1 + r * cell} width={cell} height={cell} fill="#b5ad96" />
      })}
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i} fill="#a89f87">
          <rect x={i * cell} y={0} width={2} height={S + 2} />
          <rect x={0} y={i * cell} width={S + 2} height={2} />
        </g>
      ))}
    </svg>
  )
}

/* ---------------- 代数记号 / 注释符号 / 评估符号 ---------------- */

export const MoveNo = ({ n, className = '' }) => (
  <span className={cn('alg', className)}>{n}.</span>
)

/* 注释符号：! 好棋 / ? 疑问 / !? 有趣 */
export const NOTES = { good: '!', bad: '?', odd: '!?' }
export const NOTE_TITLE = { good: '好棋', bad: '疑问', odd: '有趣' }

export const NoteMark = ({ kind = 'good', className = '' }) => (
  <span
    title={NOTE_TITLE[kind]}
    className={cn('alg inline-block w-[18px] shrink-0 text-center font-bold leading-[1.7]', className)}
  >
    {NOTES[kind]}
  </span>
)

/* 局面评估符号 */
export const EVALS = [
  { sym: '±', label: '略优' },
  { sym: '+/−', label: '可下' },
  { sym: '∞', label: '未定' },
]

export const EvalMark = ({ n = 0, size = 15, withLabel = true, className = '' }) => {
  const e = EVALS[((n % 3) + 3) % 3]
  return (
    <span className={cn('inline-flex shrink-0 items-baseline gap-1.5', className)}>
      <span className="eval text-board-deep" style={{ fontSize: size }}>{e.sym}</span>
      {withLabel && <span className="text-[11px] tracking-wide text-ink-mute">{e.label}</span>}
    </span>
  )
}

/* ---------------- 卡片外壳 ---------------- */

export const Sheet = ({ children, className = '', corner = true, cornerN = 4, cornerCell = 8 }) => (
  <div className={cn('sheet relative overflow-hidden', className)}>
    {corner && (
      <span className="pointer-events-none absolute right-0 top-0 z-0">
        <BoardCorner n={cornerN} cell={cornerCell} />
      </span>
    )}
    <div className="relative z-10">{children}</div>
  </div>
)

/* 无棋盘角的浅内页 */
export const Inset = ({ children, className = '' }) => (
  <div className={cn('inset', className)}>{children}</div>
)

/* ---------------- 通用零件 ---------------- */

const PLAT = {
  bili: { label: 'B站', cls: 'border-bili-line bg-bili-soft text-bili' },
  dy: { label: '抖音', cls: 'border-dy-line bg-dy-soft text-dy' },
}
export const platOf = (k) => PLAT[k] || { label: k, cls: 'border-line bg-page text-ink-mute' }

export const Pill = ({ children, tone, className = '' }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-[3px] border px-1.5 py-[1px] text-[11px] font-medium leading-[1.5]',
      platOf(tone).cls,
      className,
    )}
  >
    {children}
  </span>
)

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[3px] border text-[13px] font-medium transition-colors duration-150 active:translate-y-[0.5px]',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'border-board-deep bg-board text-white hover:bg-board-deep'
        : 'border-line bg-paper text-ink-soft hover:border-line-hard hover:bg-white hover:text-ink',
      className,
    )}
  >
    {children}
  </button>
)

/* 小节标题：左侧等宽小标签 + 一条延伸到右边的细线 */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="alg shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">{t}</span>
    <span className="h-px flex-1 bg-line-soft" />
    {aside && <span className="shrink-0 text-[11px] text-ink-mute">{aside}</span>}
  </div>
)

export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="text-[24px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">{t}</h1>
      <p className="mt-1.5 text-[13px] leading-[1.75] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)
