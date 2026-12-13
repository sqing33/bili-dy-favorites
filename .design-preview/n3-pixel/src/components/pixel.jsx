import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   N3 · Bento × 像素游戏机 —— 组件语言
   规格：卡片边 4px / 按钮边 3px / 零圆角 / 零模糊 / 投影一律硬像素
   ============================================================ */

/* 色板 → 类名 / 色值（写死字面量，保证 Tailwind JIT 扫得到） */
export const TONE_CLS = {
  blue: 'pix-blue', yellow: 'pix-yellow', green: 'pix-green', pink: 'pix-pink', dim: 'pix-dim',
}
export const TONE_HEX = {
  blue: '#4cc9f0', yellow: '#ffd166', green: '#06d6a0', pink: '#ef476f', dim: '#5b3fa6',
}
export const TONE_BG = {
  blue: 'bg-px-blue', yellow: 'bg-px-yellow', green: 'bg-px-green', pink: 'bg-px-pink', dim: 'bg-edge',
}
export const TONE_TEXT = {
  blue: 'text-px-blue', yellow: 'text-px-yellow', green: 'text-px-green', pink: 'text-px-pink', dim: 'text-txt-soft',
}

/* ---------------- signature 4 · 像素图形 ----------------
   每个字符 = 一个像素方块，X 为实色，. 为透明 */
const SPRITES = {
  heart: [
    '.XX.XX.',
    'XXXXXXX',
    'XXXXXXX',
    '.XXXXX.',
    '..XXX..',
    '...X...',
  ],
  star: [
    '...X...',
    '..XXX..',
    'XXXXXXX',
    '.XXXXX.',
    '..XXX..',
    '.XX.XX.',
    'XX...XX',
  ],
  play: [
    'X.....',
    'XX....',
    'XXX...',
    'XXXX..',
    'XXX...',
    'XX....',
    'X.....',
  ],
  coin: [
    '..X..',
    '.XXX.',
    'XXXXX',
    'XXXXX',
    'XXXXX',
    '.XXX.',
    '..X..',
  ],
  bolt: [
    '...XX',
    '..XX.',
    '.XX..',
    'XXXXX',
    '..XX.',
    '.XX..',
    'XX...',
  ],
  dpad: [
    '..XXX..',
    '..XXX..',
    'XXXXXXX',
    'XXXXXXX',
    'XXXXXXX',
    '..XXX..',
    '..XXX..',
  ],
  check: [
    '.....XX',
    '....XX.',
    'X..XX..',
    'XX.XX..',
    '.XXX...',
    '..X....',
  ],
  cursor: [
    'X......',
    'XX.....',
    'XXX....',
    'XXXX...',
    'XXX.X..',
    'XX..XX.',
    'X....XX',
  ],
  diamond: [
    '..X..',
    '.XXX.',
    'XXXXX',
    '.XXX.',
    '..X..',
  ],
}

export const Sprite = ({ name = 'coin', color = '#ffd166', px = 4, className = '', style }) => {
  const rows = SPRITES[name] || SPRITES.coin
  const w = rows[0].length
  return (
    <span
      aria-hidden
      className={cn('inline-grid shrink-0 align-middle', className)}
      style={{
        gridTemplateColumns: `repeat(${w}, ${px}px)`,
        gridTemplateRows: `repeat(${rows.length}, ${px}px)`,
        ...style,
      }}
    >
      {rows.map((row, y) => row.split('').map((c, x) => (
        <span key={`${y}-${x}`} style={{ background: c === 'X' ? color : 'transparent' }} />
      )))}
    </span>
  )
}

/* ---------------- 像素卡片：4px 阶梯边框 ---------------- */
export const PixelCard = ({
  as: Tag = 'div', tone = 'blue', solid = false, lift = false, flat = false,
  inner = 'flex flex-col', className = '', children, ...rest
}) => (
  <Tag
    {...rest}
    className={cn('pix', TONE_CLS[tone], solid && 'pix-solid', lift && 'pix-lift', flat && 'pix-flat', className)}
  >
    <div className={cn('pix-in', inner)}>{children}</div>
  </Tag>
)

/* ---------------- signature 3 · 8-bit 分段进度条 ---------------- */
const SEG_ON = {
  green: 'bg-px-green', yellow: 'bg-px-yellow', pink: 'bg-px-pink',
  blue: 'bg-px-blue', dark: 'bg-night',
}

export const SegBar = ({
  v = 0, tone = 'green', n = 14, h = 12, solid = false, blinkLast = false, className = '',
}) => {
  const on = Math.max(0, Math.min(n, Math.round((v / 100) * n)))
  return (
    <span className={cn('seg inline-flex items-center gap-[2px]', solid && 'seg-solid', className)}>
      {Array.from({ length: n }, (_, i) => {
        const filled = i < on
        return (
          <i
            key={i}
            className={cn(
              filled && 'on',
              filled && SEG_ON[tone],
              blinkLast && filled && i === on - 1 && 'animate-blink',
            )}
            style={{ height: h }}
          />
        )
      })}
    </span>
  )
}

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    {...p}
    className={cn('pix-btn', small && 'pix-btn-sm', primary && 'pix-btn-primary', className)}
  >
    <span className="pix-btn-in">{children}</span>
  </button>
)

/* ---------------- 像素标签 ---------------- */
const TAG_TONE = {
  dim: 'border-edge-dim bg-panel-lo text-txt-soft',
  yellow: 'border-px-yellow/60 bg-px-yellow/10 text-px-yellow',
  green: 'border-px-green/60 bg-px-green/10 text-px-green',
  pink: 'border-px-pink/60 bg-px-pink/10 text-px-pink',
  blue: 'border-px-blue/60 bg-px-blue/10 text-px-blue',
}

export const Tag = ({ tone = 'dim', className = '', children, ...rest }) => (
  <span
    {...rest}
    className={cn(
      'inline-flex items-center gap-1 border-2 px-1.5 py-[2px]',
      'font-mono text-[11px] font-bold leading-[1.5] tracking-[.06em]',
      TAG_TONE[tone], className,
    )}
  >
    {children}
  </span>
)

/* ---------------- 小节标题：像素方块 + 点阵虚线 ---------------- */
export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="flex shrink-0 items-center gap-2">
      <span className="h-[10px] w-[10px] bg-px-yellow" />
      <span className="font-mono text-[11.5px] font-bold uppercase tracking-[.16em] text-txt">{t}</span>
    </span>
    <span className="pix-rule h-[4px] flex-1" />
    {aside && <span className="shrink-0 font-mono text-[11px] tracking-[.08em] text-txt-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头：像素描边大标题 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="pix-title text-[28px] font-bold leading-[1.25] tracking-[.01em] text-txt">{t}</h1>
      <p className="mt-2.5 max-w-[620px] text-[13px] leading-[1.8] text-txt-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2.5 pt-1.5">{acts}</div>
  </div>
)

/* ---------------- CRT 屏幕：封面 / 代表帧 ---------------- */
export const Screen = ({ platform, duration, caption, className = '' }) => (
  <div className={cn('pix-screen flex items-center justify-center', className)}>
    <span aria-hidden className="pix-checker pointer-events-none absolute inset-0" />
    <span aria-hidden className="pix-scan pointer-events-none absolute inset-0" />
    {caption && (
      <span className="relative font-mono text-[11px] tracking-[.1em] text-txt-mute">{caption}</span>
    )}
    {!caption && (
      <span className="relative flex h-[52px] w-[52px] items-center justify-center bg-px-yellow shadow-[inset_4px_4px_0_rgba(255,255,255,.45),inset_-4px_-4px_0_rgba(0,0,0,.22)] transition-transform duration-100 group-hover:translate-x-[3px]">
        <Sprite name="play" color="#1b1033" px={4} className="ml-[3px]" />
      </span>
    )}
    <span className="absolute left-2.5 top-2.5">
      <Tag tone={platform === 'bili' ? 'pink' : 'blue'}>{platform === 'bili' ? 'B站' : '抖音'}</Tag>
    </span>
    <span className="absolute bottom-2.5 right-2.5 bg-night px-1.5 py-[3px] font-mono text-[11px] tracking-[.08em] text-px-blue">
      {duration}
    </span>
  </div>
)

/* ---------------- signature 2 · 扫描线 + 暗角 ---------------- */
export const Scanlines = () => (
  <>
    <span aria-hidden className="crt" />
    <span aria-hidden className="scanlines" />
  </>
)
