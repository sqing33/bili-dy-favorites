import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   U1 · 铅笔素描 Graphite Sketch —— 材质组件
   ------------------------------------------------------------
   每一张卡片都同时挂上 5 个 signature：
     S1 gph-line / gph-line2   手抖石墨勾边（描两遍）
     S2 gph-shade              排线阴影（clip-path 切出的 L 形带）
     S3 gph-tick / gph-guide   留在下面的浅色辅助线
     S4 gph-smudge             手指涂抹的灰晕
     S5 num-key                红铅笔批注（关键数字）
   ============================================================ */

export function pad(n) {
  return String(n).padStart(2, '0')
}

/* 确定性伪随机：同一个 seed 永远画出同一张图 */
export function rnd(seed, salt) {
  const x = Math.sin((Number(seed) + 1) * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/* ------------------------------------------------------------
   SVG 滤镜定义：手抖的核心
   colorInterpolationFilters 必须是 sRGB，否则位移结果发灰
   ------------------------------------------------------------ */
export function SvgDefs() {
  return (
    <svg width="0" height="0" aria-hidden focusable="false" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        {/* 大框：卡片勾边，低频大抖动 */}
        <filter id="gph-wob" x="-9%" y="-9%" width="118%" height="118%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.016 0.024" numOctaves="3" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* 小件：按钮 / 标签 / 进度槽，抖动更细，滤镜区域留大防止裁切 */}
        <filter id="gph-wob2" x="-32%" y="-32%" width="164%" height="164%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.05 0.07" numOctaves="2" seed="29" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* 第二遍浅线 */}
        <filter id="gph-wob3" x="-14%" y="-14%" width="128%" height="128%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.028 0.036" numOctaves="3" seed="47" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* 排线图案：全站共用一份，避免重复 id */}
        <pattern id="gph-hatch" width="6" height="6" patternTransform="rotate(46)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#5d5851" strokeWidth="1" />
        </pattern>
        <pattern id="gph-hatch2" width="5" height="5" patternTransform="rotate(46)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="5" stroke="#736d64" strokeWidth="1" />
        </pattern>
        <pattern id="gph-hatch3" width="5" height="5" patternTransform="rotate(46)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="5" stroke="#948d82" strokeWidth="1" />
        </pattern>
        <pattern id="gph-hatch4" width="4.5" height="4.5" patternTransform="rotate(46)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="4.5" stroke="#736d64" strokeWidth="1" />
        </pattern>
        {/* 字：铅笔笔压不均，抖动极小 */}
        <filter id="gph-ink" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.11" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.25" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}

/* ------------------------------------------------------------
   S4 · 手指涂抹：一块低透明度的灰晕，位置由 seed 决定
   ------------------------------------------------------------ */
function smudgeStyle(seed) {
  const cx = 6 + rnd(seed, 1) * 86
  const cy = 4 + rnd(seed, 2) * 90
  const rx = 24 + rnd(seed, 3) * 34
  const ry = 20 + rnd(seed, 4) * 32
  const op = (0.055 + rnd(seed, 5) * 0.055).toFixed(3)
  return {
    background:
      'radial-gradient(' + rx + '% ' + ry + '% at ' + cx + '% ' + cy + '%, rgba(58,55,50,' + op + '), rgba(58,55,50,0) 72%)',
  }
}

/* ============================================================
   Card —— 全站唯一的卡片外壳，5 个 signature 一次挂齐
   ============================================================ */
export function Card({
  tab, icon, no, sub, right, children, className, bodyClass = 'p-4',
  as: As = 'div', lift, shade = 'r', ticks = true, seed = 0, guide = true,
  tabClass, ...rest
}) {
  return (
    <As
      className={cn('gph-paper relative flex flex-col rounded-[5px]', lift && 'gph-lift', className)}
      {...rest}
    >
      {/* S2 · 排线阴影（几何上完全在卡片外，不会盖住内容） */}
      {shade !== 'none' ? (
        <span
          aria-hidden
          className={cn(
            'gph-shade',
            shade === 'l' && 'gph-shade-l',
            shade === 'soft' && 'gph-shade-soft',
            shade === 'dense' && 'gph-shade-dense',
          )}
        />
      ) : null}

      {/* S4 · 手指涂抹 */}
      <span aria-hidden className="gph-smudge" style={smudgeStyle(seed)} />

      {/* S3 · 四角定位角标 */}
      {ticks ? (
        <>
          <span aria-hidden className="gph-tick gph-tick-tl" />
          <span aria-hidden className="gph-tick gph-tick-tr" />
          <span aria-hidden className="gph-tick gph-tick-bl" />
          <span aria-hidden className="gph-tick gph-tick-br" />
        </>
      ) : null}

      {/* 抬头 */}
      {tab ? (
        <div className={cn('relative flex items-center gap-2 px-3 pb-2 pt-2.5', tabClass)}>
          {icon ? <span className="shrink-0 text-graph-600">{icon}</span> : null}
          <span className="shrink-0 text-[12.5px] font-semibold leading-none tracking-[0.01em] text-graph-800">
            {tab}
          </span>
          {sub ? (
            <span className="min-w-0 truncate text-[11px] leading-none text-graph-500">{sub}</span>
          ) : null}
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {right}
            {no ? (
              <span className="hand text-[13px] leading-none text-graph-400">{no}</span>
            ) : null}
          </span>
          {/* S3 · 越出卡片边缘的浅色辅助线（画在纸上、穿过卡片） */}
          {guide ? (
            <>
              <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, bottom: 0 }} />
              <span aria-hidden className="gph-guide" style={{ left: -5, right: -14, bottom: 3, opacity: 0.45 }} />
            </>
          ) : null}
        </div>
      ) : null}

      {/* 正文 */}
      <div className={cn('relative flex min-h-0 flex-1 flex-col', bodyClass)}>{children}</div>

      {/* S1 · 手抖勾边（放最后，压在内容之上） */}
      <span aria-hidden className="gph-line" />
      <span aria-hidden className="gph-line2" />
    </As>
  )
}

/* ============================================================
   按钮
   ============================================================ */
export function Btn({ kind = 'paper', size = 'md', children, className, ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        'gph-btn shrink-0',
        size === 'md' ? 'gph-btn-md' : 'gph-btn-sm',
        kind === 'red' && 'gph-btn-red',
        className,
      )}
      {...rest}
    >
      {children}
      <span aria-hidden className={cn('gph-line', kind === 'red' ? 'gph-line-red' : 'gph-line-soft')} />
      <span aria-hidden className="gph-line2" />
    </button>
  )
}

/* ============================================================
   小件
   ============================================================ */
export function Tag({ children, className }) {
  return <span className={cn('gph-chip', className)}>{children}</span>
}

/* 平台章：用排线方向区分来源，全站只有石墨灰 */
export function Plat({ p, className }) {
  return (
    <span className={cn('gph-plat', p === 'bili' ? 'gph-plat-bili' : 'gph-plat-dy', className)}>
      {p === 'bili' ? 'B站' : '抖音'}
    </span>
  )
}

/* 进度条：槽是浅框，填充是石墨排线 */
export function Bar({ v, className, fillClass }) {
  return (
    <span className={cn('gph-track block', className)}>
      <span className={cn('gph-fill block', fillClass)} style={{ width: Math.max(0, Math.min(100, v)) + '%' }} />
    </span>
  )
}

/* 关键数字 —— 红铅笔（红 #3） */
export function KeyNum({ children, className }) {
  return <span className={cn('num-key', className)}>{children}</span>
}

/* 手写体数字 / 拉丁标签 */
export function Hand({ children, className }) {
  return <span className={cn('hand', className)}>{children}</span>
}

/* 手绘双线分隔（不用 SVG，避免 viewBox 缩放错位） */
export function Rule({ className, soft }) {
  return (
    <span aria-hidden className={cn('block', className)}>
      <span
        className={cn('block h-px w-full', soft ? 'bg-graph-200' : 'bg-graph-300')}
        style={{ transform: 'rotate(-.14deg)' }}
      />
      <span
        className="mt-[3px] block h-px w-full bg-graph-200"
        style={{ transform: 'rotate(.1deg)', opacity: 0.6 }}
      />
    </span>
  )
}

/* 波浪线：preserveAspectRatio=none + non-scaling-stroke，横向拉伸不变形 */
export function Squiggle({ className, tone = 'graph' }) {
  return (
    <svg
      viewBox="0 0 120 6"
      preserveAspectRatio="none"
      aria-hidden
      className={cn('block h-[6px] w-full', className)}
    >
      <path
        d="M0 4 Q 7.5 1 15 4 T 30 4 T 45 4 T 60 4 T 75 4 T 90 4 T 105 4 T 120 4"
        fill="none"
        stroke={tone === 'red' ? '#c0392b' : '#b3ab9e'}
        strokeWidth="1.3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/* 铅笔画的勾选框 / 叉 / 圈 */
export function PencilCheck({ size = 15, className }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className={cn('shrink-0', className)}>
      <path
        d="M2.6 8.6 L6.3 12.2 L13.4 3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PencilCross({ size = 15, className }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className={cn('shrink-0', className)}>
      <path d="M3.4 3.6 L12.6 12.4 M12.6 3.6 L3.4 12.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/* 铅笔画的播放三角（封面用） */
export function PlayTri({ size = 22, className }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={cn('shrink-0', className)}>
      <path d="M7.5 4.6 L19 12 L7.5 19.4 Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

/* ============================================================
   封面占位：用铅笔画出来的缩略图（几何体 + 排线 + 播放键）
   ============================================================ */
export function Cover({ seed = 1, platform = 'bili', duration = '', className, dense }) {
  const s = Number(seed) || 1
  const blocks = [0, 1, 2].map((k) => ({
    x: 6 + k * 62 + rnd(s, k * 3 + 10) * 16,
    w: 26 + rnd(s, k * 3 + 11) * 24,
    h: 24 + rnd(s, k * 3 + 12) * 46,
  }))
  const sun = { cx: 22 + rnd(s, 30) * 140, cy: 18 + rnd(s, 31) * 16, r: 9 + rnd(s, 32) * 6 }
  const pat = dense ? 'url(#gph-hatch2)' : 'url(#gph-hatch3)'

  return (
    <div className={cn('relative', className)}>
      <span aria-hidden className="absolute inset-0 rounded-[4px]" style={{ background: 'rgba(253,251,245,.55)' }} />
      <span aria-hidden className="absolute inset-0 rounded-[4px]" style={smudgeStyle(s + 7)} />
      <svg
        viewBox="0 0 200 120"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        className="relative block h-full w-full text-graph-600"
      >
        {/* S3 · 留在下面的浅色辅助线 */}
        <g stroke="#d8d1c3" strokeWidth="1">
          <path d="M0 30 H200" />
          <path d="M0 70 H200" />
          <path d="M26 0 V120" />
          <path d="M174 0 V120" />
        </g>
        {/* 天空角落的一点点排线（不是铺满，只是 shading） */}
        <path d="M0 0 H74 L0 44 Z" fill={pat} opacity=".3" />
        {/* 太阳 / 路灯 */}
        <circle cx={sun.cx} cy={sun.cy} r={sun.r} fill="none" stroke="#a8a096" strokeWidth="1.3" />
        <circle cx={sun.cx} cy={sun.cy} r={sun.r * 0.5} fill="none" stroke="#cdc5b7" strokeWidth="1" />
        {/* 建筑体块：勾边 + 内部淡排线 + 右侧投影排线 */}
        {blocks.map((b, k) => (
          <g key={k}>
            <path
              d={'M' + (b.x + b.w) + ' ' + (104 - b.h) + ' l7 5 l0 ' + b.h + ' l-7 -5 Z'}
              fill={pat}
              opacity=".55"
            />
            <rect
              x={b.x}
              y={104 - b.h}
              width={b.w}
              height={b.h}
              fill="rgba(253,251,245,.72)"
              stroke="#6e6961"
              strokeWidth="1.4"
            />
            <rect x={b.x} y={104 - b.h} width={b.w} height={b.h} fill={pat} opacity={0.22 + k * 0.1} />
          </g>
        ))}
        {/* 地面 + 地面上的投影排线 */}
        <path d="M0 104 H200" stroke="#5d5851" strokeWidth="1.6" />
        <rect x="0" y="104" width="200" height="16" fill={pat} opacity=".42" />
        <path d="M0 110 H200" stroke="#b3ab9e" strokeWidth="1" strokeDasharray="6 5" />
        {/* 播放键 */}
        <g transform="translate(100 56)">
          <circle r="19" fill="rgba(250,247,240,.94)" stroke="#4c4842" strokeWidth="1.6" />
          <path d="M-6 -9 L10 0 L-6 9 Z" fill="none" stroke="#3a3733" strokeWidth="1.7" strokeLinejoin="round" />
        </g>
        {/* 进度条 */}
        <path d="M14 113 H186" stroke="#8b857c" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx={14 + rnd(s, 40) * 150} cy="113" r="3" fill="#fdfbf5" stroke="#5d5851" strokeWidth="1.5" />
      </svg>
      {duration ? (
        <span className="absolute bottom-[5px] right-[7px] rounded-[2px] border border-graph-200 bg-paper px-1">
          <Hand className="text-[13px] leading-none text-graph-700">{duration}</Hand>
        </span>
      ) : null}
      <span aria-hidden className="gph-line gph-line-soft" />
      <span aria-hidden className="gph-line2" />
    </div>
  )
}

/* ============================================================
   页头 / 小节头
   ============================================================ */
export function PageHead({ kicker, title, sub, acts, small }) {
  return (
    <header className="mb-6 animate-pencil-in">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-graph-400">
              {kicker}
            </span>
            <span aria-hidden className="gph-guide relative" style={{ position: 'relative', flex: 1, minWidth: 24 }} />
          </div>
          <h1
            className={cn(
              'pencil-ink mt-2 font-semibold leading-[1.24] tracking-[0.005em] text-graph-900',
              small ? 'text-[23px]' : 'text-[30px]',
            )}
          >
            {title}
          </h1>
          {sub ? (
            <p className="mt-2.5 max-w-[720px] text-[12.5px] leading-[1.85] text-graph-500">{sub}</p>
          ) : null}
        </div>
        {acts ? <div className="flex shrink-0 flex-wrap items-center gap-2.5 pb-1">{acts}</div> : null}
      </div>
      <Rule className="mt-4" />
    </header>
  )
}

export function SecHead({ no, t, aside, className }) {
  return (
    <div className={cn('mb-3 flex items-center gap-2.5', className)}>
      <span className="hand shrink-0 text-[15px] leading-none text-graph-400">{no}</span>
      <h2 className="shrink-0 text-[14px] font-semibold tracking-[0.01em] text-graph-800">{t}</h2>
      <Squiggle className="min-w-[30px] flex-1" />
      {aside ? (
        <span className="shrink-0 font-mono text-[10px] tracking-[0.1em] text-graph-400">{aside}</span>
      ) : null}
    </div>
  )
}

/* ============================================================
   构图角落的静物：橡皮 / 铅笔头 / 金属卷笔刀
   全部用铅笔画出来，不上色
   ============================================================ */

/* 橡皮：磨掉一角的长方体，一侧排线 */
export function Eraser({ className }) {
  return (
    <svg viewBox="0 0 92 58" aria-hidden className={cn('block', className)}>
      <g transform="rotate(-9 46 29)">
        <path d="M8 20 L70 12 L84 24 L84 40 L22 48 L8 36 Z" fill="rgba(253,251,245,.9)" stroke="#5d5851" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M8 20 L70 12 L84 24 L22 32 Z" fill="rgba(58,55,50,.07)" stroke="#736d64" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M70 12 L84 24 L84 40 L70 30 Z" fill="url(#gph-hatch2)" stroke="#736d64" strokeWidth="1.2" strokeLinejoin="round" />
        {/* 磨圆的角 */}
        <path d="M22 48 q6 -5 12 -3" fill="none" stroke="#948d82" strokeWidth="1.1" />
        {/* 蹭在纸上的灰痕 */}
        <path d="M30 53 q14 3 30 -1" fill="none" stroke="#b3ab9e" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
      </g>
    </svg>
  )
}

/* 铅笔头：六棱杆 + 削出来的锥 + 石墨尖，杆身用排线表示木质 */
export function PencilTip({ className }) {
  return (
    <svg viewBox="0 0 140 40" aria-hidden className={cn('block', className)}>
      <g transform="rotate(-7 70 20)">
        {/* 杆 */}
        <path d="M6 11 L96 11 L96 29 L6 29 Z" fill="rgba(253,251,245,.92)" stroke="#5d5851" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M6 11 L96 11 L96 17 L6 17 Z" fill="url(#gph-hatch3)" stroke="none" />
        <path d="M6 17 H96 M6 23 H96" stroke="#b3ab9e" strokeWidth="1" />
        {/* 削口 */}
        <path d="M96 11 L120 20 L96 29 Z" fill="rgba(58,55,50,.06)" stroke="#5d5851" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M110 16 L120 20 L110 24" fill="none" stroke="#736d64" strokeWidth="1.2" strokeLinejoin="round" />
        {/* 石墨尖 */}
        <path d="M120 20 L134 20" stroke="#2b2926" strokeWidth="2.6" strokeLinecap="round" />
        {/* 笔杆末端 */}
        <path d="M6 11 L6 29" stroke="#5d5851" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}

/* 金属卷笔刀：小铁盒 + 刀片 + 螺丝，金属感靠排线疏密 */
export function Sharpener({ className }) {
  return (
    <svg viewBox="0 0 84 64" aria-hidden className={cn('block', className)}>
      <g transform="rotate(6 42 32)">
        {/* 盒体 */}
        <path d="M8 18 L58 10 L76 22 L76 46 L26 54 L8 42 Z" fill="rgba(253,251,245,.92)" stroke="#5d5851" strokeWidth="1.6" strokeLinejoin="round" />
        {/* 顶面 */}
        <path d="M8 18 L58 10 L76 22 L26 30 Z" fill="rgba(58,55,50,.05)" stroke="#736d64" strokeWidth="1.3" strokeLinejoin="round" />
        {/* 侧面排线（金属暗面） */}
        <path d="M26 30 L76 22 L76 46 L26 54 Z" fill="url(#gph-hatch4)" stroke="#736d64" strokeWidth="1.3" strokeLinejoin="round" />
        {/* 刀片 */}
        <path d="M16 24 L48 18 L54 26 L22 32 Z" fill="rgba(253,251,245,.95)" stroke="#4c4842" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M22 27 L46 22" stroke="#948d82" strokeWidth="1" />
        {/* 螺丝 */}
        <circle cx="35" cy="25" r="3.4" fill="none" stroke="#4c4842" strokeWidth="1.3" />
        <path d="M32.6 25 H37.4" stroke="#4c4842" strokeWidth="1.2" strokeLinecap="round" />
        {/* 铅笔孔 */}
        <ellipse cx="60" cy="16" rx="6" ry="3" fill="none" stroke="#736d64" strokeWidth="1.3" transform="rotate(-8 60 16)" />
        {/* 落在纸上的投影排线 */}
        <path d="M12 56 q22 5 48 -2" fill="none" stroke="#cdc5b7" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </g>
    </svg>
  )
}

/* 页面角落的静物槽：把静物钉在角落，不参与布局 */
export function CornerObj({ kind, className, style }) {
  const M = { eraser: Eraser, pencil: PencilTip, sharpener: Sharpener }
  const C = M[kind] || Eraser
  return (
    <span aria-hidden className={cn('pointer-events-none absolute select-none', className)} style={style}>
      <C className="h-full w-full" />
    </span>
  )
}