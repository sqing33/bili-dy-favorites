import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   V5 · 白板马克笔 —— 材质组件
   signature：3 组 seed 不同的抖动滤镜，CSS steps(1) 以 8.3fps
   轮换 filter，形成白板笔迹的「线条沸腾」。
   约定：滤镜只挂装饰框 / 线 / 箭头 / 圈注，绝不挂文字；
        动态件一屏 ≤ 5 个，其余保持静态抖动。
   ============================================================ */

export const BoardDefs = () => (
  <svg
    aria-hidden
    focusable="false"
    width="0"
    height="0"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
  >
    <defs>
      {/* 框线组：三帧 seed 不同，参数一致，只换「笔迹相位」 */}
      <filter id="boil-a" x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.019" numOctaves="2" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="boil-b" x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.019" numOctaves="2" seed="29" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="boil-c" x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.019" numOctaves="2" seed="53" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      {/* 细线组：加大纵向滤镜区域，2–3px 的笔线不会被裁掉 */}
      <filter id="boil-la" x="-4%" y="-600%" width="108%" height="1300%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="boil-lb" x="-4%" y="-600%" width="108%" height="1300%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="29" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="boil-lc" x="-4%" y="-600%" width="108%" height="1300%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="53" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
)

const TONE = {
  ink: 'text-ink',
  soft: 'text-ink-soft',
  mute: 'text-ink-mute',
  faint: 'text-ink-faint',
  blue: 'text-mark-blue',
  red: 'text-mark-red',
  green: 'text-mark-green',
}

const FRAME = {
  ink: '',
  blue: 'f-blue',
  red: 'f-red',
  green: 'f-green',
  soft: 'f-soft',
  'blue-soft': 'f-blue-soft',
  'red-soft': 'f-red-soft',
  'green-soft': 'f-green-soft',
}

const RADIUS = { md: '', sm: 'r-sm', lg: 'r-lg' }

/* ---------------- 白板卡片 ---------------- */
export const BoardCard = ({
  as: Tag = 'div',
  frame = 'ink',
  radius = 'md',
  boil = false,
  hover = false,
  className = '',
  children,
  ...rest
}) => (
  <Tag
    {...rest}
    className={cn('wb-card', hover && 'card-lift group', className)}
  >
    <span
      aria-hidden
      className={cn('wb-frame', FRAME[frame] ?? '', RADIUS[radius] ?? '', boil && 'boil', hover && 'frame-hover')}
    />
    {children}
  </Tag>
)

/* ---------------- 手绘横线 / 下划线 ---------------- */
export const Rule = ({ tone = 'faint', w = 1.6, boil = false, className = '' }) => (
  <svg
    aria-hidden
    viewBox="0 0 300 8"
    preserveAspectRatio="none"
    className={cn('block h-[8px] w-full min-w-0', boil ? 'boil-line' : 'ink-line', TONE[tone] ?? TONE.faint, className)}
  >
    <path
      d="M1 4.6 C 44 3.2, 88 5.6, 132 4.2 S 218 3.2, 262 4.8 S 292 4.0, 299 4.4"
      fill="none"
      stroke="currentColor"
      strokeWidth={w}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      opacity="0.72"
    />
    <path
      d="M3 5.9 C 50 4.9, 96 6.4, 142 5.5 S 230 4.8, 298 5.6"
      fill="none"
      stroke="currentColor"
      strokeWidth={Math.max(1, w * 0.5)}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      opacity="0.22"
    />
  </svg>
)

export const Underline = ({ boil = true, tone = 'blue', className = '' }) => (
  <svg
    aria-hidden
    viewBox="0 0 240 10"
    preserveAspectRatio="none"
    className={cn('pointer-events-none block', boil ? 'boil-line' : 'ink-line', TONE[tone] ?? TONE.blue, className)}
  >
    <path
      d="M2 6.2 C 40 4.2, 82 7.4, 124 5.4 S 192 6.8, 238 4.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      opacity="0.82"
    />
    <path
      d="M5 8.2 C 52 6.8, 96 9.0, 142 7.4 S 202 8.0, 234 6.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      opacity="0.28"
    />
  </svg>
)

/* ---------------- 手绘圈注 ---------------- */
export const CircleMark = ({ tone = 'red', boil = false, className = '', children }) => (
  <span className={cn('relative inline-block', className)}>
    <span className="relative z-[1]">{children}</span>
    <svg
      aria-hidden
      viewBox="0 0 120 54"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute -left-[6%] -top-[11%] h-[124%] w-[112%]',
        boil ? 'boil-line' : 'ink-line',
        TONE[tone] ?? TONE.red
      )}
    >
      <path
        d="M18 27 C 22 9, 62 3, 92 11 C 114 17, 118 35, 94 45 C 66 56, 22 51, 8 35 C 1 27, 8 14, 26 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.78"
      />
      <path
        d="M30 46 C 62 51, 100 44, 111 30"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity="0.34"
      />
    </svg>
  </span>
)

/* ---------------- 手绘箭头 ---------------- */
const ARROW = {
  right: {
    viewBox: '0 0 120 40',
    d: 'M4 21 C 30 13, 64 27, 111 20',
    head: 'M111 20 L 96 13 M111 20 L 99 28',
  },
  curve: {
    viewBox: '0 0 120 64',
    d: 'M7 8 C 34 2, 66 17, 93 45',
    head: 'M93 45 L 78 42 M93 45 L 89 30',
  },
}

export const Arrow = ({ dir = 'right', tone = 'ink', boil = false, className = '' }) => {
  const a = ARROW[dir] ?? ARROW.right
  return (
    <svg
      aria-hidden
      viewBox={a.viewBox}
      preserveAspectRatio="none"
      fill="none"
      className={cn('block', boil ? 'boil-line' : 'ink-line', TONE[tone] ?? TONE.ink, className)}
    >
      <g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
        <path d={a.d} vectorEffect="non-scaling-stroke" />
        <path d={a.head} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  )
}

/* ---------------- 手绘勾 / 叉 ---------------- */
export const CheckMark = ({ className = '' }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" className={cn('block', className)}>
    <path
      d="M3.2 12.8 C 6.2 14.8, 8.4 17.2, 10.2 20 C 13.4 13.4, 17.4 7.6, 21.6 4.4"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const CrossMark = ({ className = '' }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" className={cn('block', className)}>
    <path
      d="M4.4 4.8 C 8.8 9.2, 13.2 13.6, 19.4 19.4 M19.6 4.4 C 15.2 9.4, 9.6 15.0, 4.6 19.6"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
)

/* ---------------- 便签 ---------------- */
export const Sticky = ({ className = '', children, ...rest }) => (
  <div {...rest} className={cn('sticky-note', className)}>
    {children}
  </div>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    type="button"
    {...p}
    className={cn('btn', small ? 'btn-sm' : 'btn-md', primary && 'btn-primary', className)}
  >
    {children}
  </button>
)

/* ---------------- 小节标题：编号 + 标题 + 马克笔分隔线 + 红笔批注 ---------------- */
export const Sec = ({ n, t, aside, tone = 'blue' }) => (
  <div className="mb-4 flex items-end gap-3">
    <span className="flex shrink-0 items-baseline gap-2">
      {n && <span className={cn('sec-num', TONE[tone] ?? TONE.blue)}>{n}</span>}
      <h2 className="text-[13px] font-bold tracking-[0.01em] text-ink">{t}</h2>
    </span>
    <Rule tone="faint" w={1.5} className="translate-y-[-3px] flex-1" />
    {aside && <span className="shrink-0 text-[11px] font-semibold text-mark-red/90">{aside}</span>}
  </div>
)

/* ---------------- 页头：马克笔下划线 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <span className="relative inline-block max-w-full align-top">
        <h1 className="text-[28px] font-extrabold leading-[1.25] tracking-[-0.015em] text-ink">{t}</h1>
        <Underline boil className="absolute -bottom-2 left-0 h-[9px] w-full" />
      </span>
      <p className="mt-3 max-w-[620px] text-[13px] leading-[1.85] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2.5 pt-1.5">{acts}</div>
  </div>
)

/* ---------------- 平台标签 / 普通标签 ---------------- */
export const Plat = ({ p }) => (
  <span className={cn('plat', p === 'bili' ? 'plat-bili' : 'plat-dy')}>
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

export const Tag = ({ children }) => <span className="tag">{children}</span>

/* ---------------- 输入框：框层在 input 之上，focus-within 变蓝笔 ---------------- */
export const Field = ({ icon, tone = 'soft', className = '', inputClassName = '', ...p }) => (
  <div className={cn('field-wrap min-w-0 flex-1', className)}>
    {icon && (
      <span className="pointer-events-none absolute left-3.5 top-1/2 z-[3] -translate-y-1/2 text-ink-faint">
        {icon}
      </span>
    )}
    <input
      {...p}
      className={cn(
        'field-input w-full bg-white py-3 text-[13.5px] text-ink outline-none placeholder:text-ink-faint',
        icon ? 'pl-10 pr-3.5' : 'px-3.5',
        inputClassName
      )}
    />
    <span aria-hidden className={cn('wb-frame f-b r-sm', tone === 'blue' ? 'f-blue' : 'f-soft')} />
  </div>
)

/* ---------------- 进度条：笔槽 + 马克笔填充 ---------------- */
const FILL = {
  blue: 'bg-mark-blue/75',
  green: 'bg-mark-green/75',
  red: 'bg-mark-red/70',
  ink: 'bg-ink/70',
}

export const Bar = ({ v, tone = 'blue', className = '' }) => (
  <div className={cn('bar-track h-[14px]', className)}>
    <span aria-hidden className="wb-frame f-soft r-sm" />
    <span className="absolute inset-[3px] overflow-hidden rounded-[4px]">
      <span
        className={cn('bar-fill block h-full', FILL[tone] ?? FILL.blue)}
        style={{ width: `${v}%` }}
      />
    </span>
  </div>
)

/* ---------------- 白板流程图（总览页 hero 右侧） ---------------- */
const FlowNode = ({ n, label, tone = 'ink', check = false }) => (
  <div className="relative flex min-w-0 flex-1 flex-col justify-center rounded-[8px] bg-white px-2.5 py-2">
    <span aria-hidden className="wb-frame f-soft r-sm" />
    <div className="flex items-baseline justify-between gap-1">
      <span className={cn('text-[19px] font-extrabold leading-none tabular-nums', TONE[tone] ?? TONE.ink)}>
        {n}
      </span>
      {check && <CheckMark className="h-3 w-3 shrink-0 text-mark-green" />}
    </div>
    <div className="mt-1 truncate text-[10.5px] text-ink-mute">{label}</div>
  </div>
)

export const WorkflowDiagram = () => (
  <div className="relative">
    <div className="mb-3 flex items-center gap-2">
      <span className="shrink-0 text-[10px] font-bold tracking-[0.16em] text-ink-faint">WORKFLOW</span>
      <Rule tone="faint" w={1.4} className="flex-1" />
      <span className="shrink-0 text-[10.5px] font-semibold text-mark-red">白板说明</span>
    </div>

    <div className="flex items-stretch">
      <FlowNode n="04" label="条收藏" tone="blue" />
      <Arrow dir="right" tone="ink" boil className="mx-0.5 mt-[21px] h-[22px] w-[30px] shrink-0" />
      <FlowNode n="04" label="张卡片" tone="green" check />
      <Arrow dir="right" tone="ink" className="mx-0.5 mt-[21px] h-[22px] w-[30px] shrink-0" />
      <FlowNode n="03" label="组归纳" tone="ink" />
    </div>

    <div className="mt-4 flex items-start gap-3">
      <Arrow dir="curve" tone="blue" className="mt-1 h-[34px] w-[54px] shrink-0" />
      <div className="relative min-w-0 flex-1 rounded-[8px] bg-white px-3 py-2">
        <span aria-hidden className="wb-frame f-blue f-b r-sm" />
        <div className="text-[11.5px] font-bold text-ink">随时提问</div>
        <div className="mt-0.5 text-[10.5px] leading-[1.65] text-ink-mute">
          答案只来自你的收藏，每条都带
          <CircleMark tone="red" boil className="font-semibold text-ink">出处</CircleMark>
        </div>
      </div>
    </div>

    <div className="mt-2 flex items-center justify-end gap-1.5 text-[10.5px] text-ink-mute">
      <CheckMark className="h-3 w-3 text-mark-green" />
      全部条目已提炼为卡片
    </div>
  </div>
)

/* ---------------- 最近入库卡的手绘场景：薄雾电车街角 ---------------- */
export const SceneSketch = ({ className = '' }) => (
  <div className={cn('relative overflow-hidden rounded-[10px] bg-board-soft', className)}>
    <svg
      viewBox="0 0 600 210"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="薄雾中的电车街角示意图"
      className="block h-full w-full"
      fontFamily="'Noto Sans CJK SC','PingFang SC',sans-serif"
    >
      {/* 远处天际 + 黄昏太阳 */}
      <circle cx="520" cy="42" r="12" fill="rgba(255,224,138,.55)" />
      <path
        d="M14 98 C 130 95, 260 101, 586 97"
        fill="none" stroke="#2b2b2b" strokeWidth="1.4" opacity="0.35" strokeLinecap="round"
      />

      {/* 远景建筑 */}
      <g fill="rgba(255,255,255,.4)" stroke="#2b2b2b" strokeWidth="1.7" strokeLinejoin="round" opacity="0.7">
        <path d="M26 98 C 25 82, 27 64, 26 52 L62 51 L62 42 L94 43 L95 98" />
        <path d="M108 98 C 107 82, 109 70, 108 62 L146 61 L147 98" />
        <path d="M470 98 L471 50 L500 48 L501 40 L530 41 L531 98" />
        <path d="M540 98 L541 68 L578 67 L579 98" />
      </g>
      <g fill="rgba(47,111,208,.13)">
        <rect x="36" y="60" width="8" height="10" rx="1" />
        <rect x="50" y="60" width="8" height="10" rx="1" />
        <rect x="70" y="53" width="8" height="9" rx="1" />
        <rect x="120" y="72" width="7" height="9" rx="1" />
        <rect x="132" y="72" width="7" height="9" rx="1" />
        <rect x="480" y="58" width="7" height="9" rx="1" />
        <rect x="492" y="58" width="7" height="9" rx="1" />
        <rect x="552" y="76" width="7" height="9" rx="1" />
      </g>

      {/* 薄雾：三道蓝色半透明笔迹 */}
      <g stroke="#2f6fd0" fill="none" strokeLinecap="round">
        <path d="M118 78 C 168 74, 220 80, 268 77 S 352 75, 404 79" strokeWidth="1.7" opacity="0.28" />
        <path d="M88 90 C 142 86, 198 92, 250 89 S 340 88, 392 91" strokeWidth="1.5" opacity="0.2" />
        <path d="M154 104 C 206 101, 262 106, 318 103 S 390 102, 442 105" strokeWidth="1.3" opacity="0.14" />
      </g>

      {/* 路面与轨道 */}
      <g fill="none" strokeLinecap="round">
        <path d="M4 207 C 88 166, 184 128, 282 98" stroke="#2b2b2b" strokeWidth="1.5" opacity="0.42" />
        <path d="M596 207 C 512 166, 416 128, 318 98" stroke="#2b2b2b" strokeWidth="1.5" opacity="0.42" />
        <path d="M214 205 C 244 164, 274 126, 290 100" stroke="#2b2b2b" strokeWidth="1.3" opacity="0.3" />
        <path d="M268 205 C 284 164, 290 126, 294 100" stroke="#2b2b2b" strokeWidth="1.3" opacity="0.3" />
        <path d="M384 205 C 354 164, 326 126, 306 100" stroke="#2b2b2b" strokeWidth="1.3" opacity="0.3" />
        <path d="M330 205 C 316 164, 310 126, 306 100" stroke="#2b2b2b" strokeWidth="1.3" opacity="0.3" />
      </g>

      {/* 湿地反光 */}
      <g fill="none" strokeLinecap="round" strokeDasharray="5 7">
        <path d="M286 170 C 283 180, 287 190, 284 201" stroke="#2f6fd0" strokeWidth="1.4" opacity="0.22" />
        <path d="M318 172 C 316 181, 319 191, 317 202" stroke="#2b2b2b" strokeWidth="1.2" opacity="0.18" />
        <path d="M362 170 C 360 181, 363 191, 361 201" stroke="#2f6fd0" strokeWidth="1.4" opacity="0.2" />
        <path d="M444 170 C 448 180, 444 190, 448 201" stroke="#c9a12b" strokeWidth="1.5" opacity="0.3" />
        <path d="M462 168 C 465 179, 461 190, 465 200" stroke="#c9a12b" strokeWidth="1.2" opacity="0.24" />
      </g>

      {/* 电车 */}
      <g>
        <path d="M300 81 L 306 63 L 330 63 L 337 81" fill="none" stroke="#2b2b2b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M302 72 L 335 72" fill="none" stroke="#2b2b2b" strokeWidth="1.2" opacity="0.6" />
        <path
          d="M258 160 C 256 140, 258 110, 257 88 C 257 83, 262 80, 270 80 L 382 81 C 391 81, 397 86, 397 94 L 397 154 C 397 159, 393 162, 386 162 L 267 161 C 261 161, 258 161, 258 160 Z"
          fill="#ffffff" stroke="#2b2b2b" strokeWidth="2.2" strokeLinejoin="round"
        />
        <path d="M258 100 C 300 99, 350 101, 396 99" fill="none" stroke="#2b2b2b" strokeWidth="1.3" opacity="0.6" />
        <g fill="rgba(47,111,208,.13)" stroke="#2b2b2b" strokeWidth="1.2">
          <rect x="270" y="106" width="33" height="26" rx="2" />
          <rect x="310" y="106" width="33" height="26" rx="2" />
          <rect x="350" y="106" width="33" height="26" rx="2" />
        </g>
        <path d="M303 106 L 303 132 M 343 106 L 343 132" stroke="#2b2b2b" strokeWidth="1.2" opacity="0.55" />
        <rect x="350" y="85" width="30" height="9" rx="1.5" fill="rgba(47,111,208,.16)" stroke="#2b2b2b" strokeWidth="1" />
        <text x="365" y="92.4" textAnchor="middle" fontSize="7" fontWeight="700" fill="#2f6fd0">07</text>
        <circle cx="285" cy="162" r="8" fill="#ffffff" stroke="#2b2b2b" strokeWidth="1.8" />
        <circle cx="285" cy="162" r="2.6" fill="#2b2b2b" opacity="0.55" />
        <circle cx="360" cy="162" r="8" fill="#ffffff" stroke="#2b2b2b" strokeWidth="1.8" />
        <circle cx="360" cy="162" r="2.6" fill="#2b2b2b" opacity="0.55" />
        <circle cx="391" cy="151" r="11" fill="rgba(255,224,138,.22)" />
        <circle cx="391" cy="151" r="4.6" fill="rgba(255,224,138,.95)" stroke="#2b2b2b" strokeWidth="1.1" />
      </g>

      {/* 路灯 + 暖光 */}
      <g>
        <path d="M462 184 C 460 156, 462 126, 461 102" fill="none" stroke="#2b2b2b" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M450 100 C 454 92, 468 92, 472 100" fill="none" stroke="#2b2b2b" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="461" cy="105" r="9" fill="rgba(255,224,138,.62)" stroke="rgba(43,43,43,.3)" strokeWidth="1.1" />
        <path d="M452 112 L 432 184 L 490 184 L 470 112 Z" fill="rgba(255,224,138,.11)" />
      </g>

      {/* 批注：薄雾 */}
      <g transform="translate(32,48) rotate(-4)">
        <text fontSize="11" fontWeight="700" fill="#2f6fd0">薄雾</text>
        <path d="M1 15 C 15 14, 26 16, 38 15" fill="none" stroke="#2f6fd0" strokeWidth="1.8" opacity="0.7" strokeLinecap="round" />
      </g>
      <path d="M76 66 C 98 70, 114 76, 128 86" fill="none" stroke="#2f6fd0" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <path d="M128 86 L 118 83 M128 86 L 123 77" fill="none" stroke="#2f6fd0" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />

      {/* 批注：湿地面 */}
      <g transform="translate(268,194) rotate(-1.5)">
        <text fontSize="10.5" fontWeight="700" fill="#e04b3a">湿地面 · 光斑</text>
        <path d="M0 5 C 34 4, 66 6, 96 4.4" fill="none" stroke="#e04b3a" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
      </g>
      <path d="M346 190 C 352 183, 356 177, 358 170" fill="none" stroke="#e04b3a" strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />

      {/* 左上角小注 */}
      <g>
        <text x="18" y="22" fontSize="8.5" fill="#737875">街角 / 黄昏 · 08:24</text>
        <path d="M18 26 C 48 25, 78 27, 106 26" fill="none" stroke="#2b2b2b" strokeWidth="1.1" opacity="0.25" strokeLinecap="round" />
      </g>
    </svg>
  </div>
)
