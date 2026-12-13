import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   Y3 · 木刻版画 · 材质组件
   白底黑线 + 刀味切角 + 排线
   ============================================================ */

/* 四种刀口：四角切角大小各不相同，像被刻刀随手削过 */
const CUTS = ['a', 'b', 'c', 'd']

/* 刀刻卡片外壳：纸面 + 沿刀形走的黑轮廓线 + 压印错位投影。
   外层只做 filter（描边/投影），内层才 clip-path —— 顺序反了线会被切掉。 */
export const Plate = ({ cut = 'a', className, children }) => (
  <div className={cn('wb', 'wb-' + cut, className)}>
    <div className="wb-face h-full">{children}</div>
  </div>
)

export const cutOf = (n) => CUTS[n % CUTS.length]

/* 反白块标题带：黑底白字 + 排线，像版画的阴刻。
   只在归纳页换成套色底。cut 给标题带也削一个刀口。 */
const BAND = {
  ink: 'wb-band',
  shu: 'wb-band wb-band-shu',
  dian: 'wb-band wb-band-dian',
  teng: 'wb-band wb-band-teng',
}

export const Band = ({ tone = 'ink', cut, className, children }) => (
  <div className={cn(BAND[tone] || BAND.ink, cut && 'wb-' + cut, className)}>{children}</div>
)

/* 粗黑分割刀线 */
const RULE = {
  ink: 'wb-rule',
  shu: 'wb-rule-shu',
  dian: 'wb-rule-dian',
  teng: 'wb-rule-teng',
}

export const Rule = ({ tone = 'ink', className }) => (
  <span className={cn(RULE[tone] || RULE.ink, className)} />
)

/* 排线装饰块：只铺装饰区，不铺正文 */
export const Hatch = ({ dir = 'fwd', className }) => {
  const cls = dir === 'rev' ? 'wb-hatch-rev'
    : dir === 'fine' ? 'wb-hatch-fine'
      : dir === 'cross' ? 'wb-hatch-cross'
        : dir === 'inv' ? 'wb-hatch-inv'
          : 'wb-hatch'
  return <span aria-hidden="true" className={cn(cls, 'block', className)} />
}

/* 阴刻标签 / 阳刻标签 */
export const Tag = ({ invert, className, children }) => (
  <span className={cn(invert ? 'wb-tag' : 'wb-tag-out', 'inline-flex items-center px-1.5 py-[1px] text-[10.5px] font-medium tracking-wide', className)}>
    {children}
  </span>
)

/* 按钮：硬边矩形 + 实心错位投影，按下时压进投影里 */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border border-ink text-[13px] font-semibold transition-all duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'bg-shu text-paper shadow-[2px_2px_0_0_#16120f] hover:bg-[#9c3123]'
        : 'bg-paper text-ink shadow-[2px_2px_0_0_rgba(22,18,15,.28)] hover:bg-ink hover:text-paper',
      className,
    )}
  >
    {children}
  </button>
)

/* 章节标：反白小方块 + 粗黑线 */
export const SecRule = ({ t, aside, tone = 'ink' }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className={cn(BAND[tone] || BAND.ink, 'shrink-0 px-2 py-[3px] text-[11px] font-bold tracking-[0.2em]')}>{t}</span>
    <Rule className="h-[2px] flex-1" />
    {aside && <span className="shrink-0 text-[11px] text-ink-mute">{aside}</span>}
  </div>
)

/* 套色规矩线（registration mark）：印刷套版对位用的十字 */
export const RegMark = ({ className, color = '#16120f' }) => (
  <svg width="13" height="13" viewBox="0 0 13 13" className={className} aria-hidden="true">
    <circle cx="6.5" cy="6.5" r="3.6" fill="none" stroke={color} strokeWidth="1" />
    <path d="M6.5 0v13M0 6.5h13" stroke={color} strokeWidth="1" />
  </svg>
)

/* 侧栏刻痕：长短不一的竖线，像刻刀试刀痕 */
const NICK_H = [26, 8, 18, 6, 23, 11, 30, 7, 15, 21, 9, 17]
export const Nicks = ({ className }) => (
  <div className={cn('flex items-end gap-[3px]', className)} aria-hidden="true">
    {NICK_H.map((h, i) => (
      <span key={i} className="block w-[2px] shrink-0 bg-ink/30" style={{ height: h }} />
    ))}
  </div>
)

/* ---------------- 木刻插图 ---------------- */
/* 纯 SVG 生成的版画：放射刀线（光）+ 横向排线（雾）+ 实心剪影（建筑） */

const RAYS = Array.from({ length: 19 }, (_, i) => {
  const a = ((-18 + i * 11.5) * Math.PI) / 180
  const r = 460
  return {
    x2: 84 + Math.cos(a) * r,
    y2: 46 + Math.sin(a) * r,
    w: i % 3 === 0 ? 2.6 : i % 3 === 1 ? 1.2 : 0.7,
  }
})

const SKY = [
  [0, 118, 46, 62], [40, 96, 30, 84], [64, 128, 24, 52], [82, 74, 34, 106],
  [110, 110, 28, 70], [132, 88, 22, 92], [148, 122, 40, 58], [182, 100, 26, 80],
  [202, 130, 34, 50], [230, 82, 24, 98], [248, 116, 30, 64], [272, 104, 44, 76],
]

const FOG = [
  [0, 60, 320, 7, 0.5], [0, 74, 320, 5, 0.34], [0, 86, 320, 9, 0.42],
  [0, 102, 320, 4, 0.28], [0, 112, 320, 6, 0.36],
]

export const Engraving = ({ className, tone = '#16120f' }) => {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      className={cn('absolute inset-0 block h-full w-full', className)}
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="木刻插图"
    >
      <defs>
        <pattern id={`h-${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={tone} strokeWidth="1" strokeOpacity=".55" />
        </pattern>
        <pattern id={`d-${id}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke={tone} strokeWidth="1" strokeOpacity=".7" />
        </pattern>
        <clipPath id={`c-${id}`}><rect x="0" y="0" width="320" height="180" /></clipPath>
      </defs>

      <g clipPath={`url(#c-${id})`}>
        <rect x="0" y="0" width="320" height="180" fill="#fbfaf6" />

        {/* 放射刀线：光从左上角打出来 */}
        <g stroke={tone} strokeLinecap="butt">
          {RAYS.map((r, i) => (
            <line key={i} x1="84" y1="46" x2={r.x2} y2={r.y2} strokeWidth={r.w} strokeOpacity={i % 3 === 2 ? 0.3 : 0.5} />
          ))}
        </g>

        {/* 横向排线：雾的层次，越远越疏 */}
        {FOG.map((f, i) => (
          <rect key={i} x={f[0]} y={f[1]} width={f[2]} height={f[3]} fill={`url(#h-${id})`} opacity={f[4]} />
        ))}

        {/* 实心剪影：近景建筑，刀刻的块面 */}
        <g fill={tone}>
          {SKY.map((s, i) => <rect key={i} x={s[0]} y={s[1]} width={s[2]} height={s[3]} />)}
        </g>

        {/* 剪影上的留白刻线：窗户 */}
        <g fill="#fbfaf6">
          {[[46, 104], [46, 122], [90, 84], [90, 102], [90, 120], [138, 96], [138, 114],
          [188, 110], [208, 138], [236, 92], [236, 110], [256, 124], [282, 114], [292, 132]]
            .map((w, i) => <rect key={i} x={w[0]} y={w[1]} width="5" height="9" />)}
        </g>

        {/* 地面交叉排线：最暗的一层 */}
        <rect x="0" y="150" width="320" height="30" fill={`url(#d-${id})`} opacity=".8" />
        <rect x="0" y="148" width="320" height="2.5" fill={tone} />
      </g>
    </svg>
  )
}

/* 套色版小色块：三组归纳各一块，像印刷色版 */
export const PlateChip = ({ color, fg = '#fbfaf6', n, className }) => (
  <span
    className={cn('inline-flex h-[19px] w-[19px] shrink-0 items-center justify-center text-[10.5px] font-bold', className)}
    style={{ background: color, color: fg }}
  >
    {n}
  </span>
)
