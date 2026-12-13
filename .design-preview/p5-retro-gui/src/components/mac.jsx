import React from 'react'
import { Play, Check, X } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ============================================================
   P5 · Bento × 早期 Macintosh GUI（System 1）—— 材质组件
   signature：
     1. 立体斜面 outset / inset（上左 2px 白 + 下右 2px 黑，按下反转）
     2. 标题栏条纹 + 12px 关闭方块（hover 时窗口「激活」）
     3. 1bit 抖动网点（桌面 / 占位图 / 进度条 / 空态）
     4. 零圆角 + 1px 纯黑边框
   ============================================================ */

export const pad = (n) => String(n).padStart(2, '0')

/* ---------------- 1bit 苹果标（菜单栏最左）---------------- */
const APPLE = [
  '......#....',
  '.....##....',
  '..#######..',
  '.#########.',
  '##########.',
  '#########..',
  '########...',
  '#########..',
  '.#########.',
  '.###...###.',
  '..##...##..',
]

export const AppleMark = ({ size = 13, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 11 11" shapeRendering="crispEdges" className={className} aria-hidden>
    {APPLE.map((row, y) => row.split('').map((c, x) => (
      c === '#' ? <rect key={x + '-' + y} x={x} y={y} width="1" height="1" fill="currentColor" /> : null
    )))}
  </svg>
)

/* ---------------- HERO 插图：1bit Macintosh，屏幕里是 bento 线框 ---------------- */
const BENTO = [
  [48, 32, 62, 48],
  [114, 32, 38, 22],
  [114, 58, 38, 22],
  [48, 86, 32, 24],
  [84, 86, 32, 24],
  [120, 86, 32, 24],
]

export const MacFace = ({ className = '' }) => (
  <svg viewBox="0 0 200 188" className={className} shapeRendering="crispEdges" aria-hidden>
    <defs>
      <pattern id="p5-dither" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#fff" />
        <rect width="2" height="2" fill="#000" />
        <rect x="2" y="2" width="2" height="2" fill="#000" />
      </pattern>
    </defs>

    {/* 底座阴影 */}
    <rect x="54" y="178" width="92" height="4" fill="url(#p5-dither)" />
    {/* 底座 */}
    <rect x="62" y="168" width="76" height="10" fill="#000" />
    <rect x="64" y="170" width="72" height="8" fill="#d4d0c8" />
    <rect x="64" y="170" width="72" height="1" fill="#fff" />

    {/* 机身 */}
    <rect x="24" y="2" width="152" height="166" fill="#000" />
    <rect x="26" y="4" width="148" height="162" fill="#d4d0c8" />
    <rect x="26" y="4" width="148" height="2" fill="#fff" />
    <rect x="26" y="4" width="2" height="162" fill="#fff" />
    <rect x="172" y="4" width="2" height="162" fill="#808080" />

    {/* 屏幕外框 */}
    <rect x="38" y="12" width="124" height="112" fill="#000" />
    <rect x="42" y="16" width="116" height="104" fill="#fff" />

    {/* 屏幕：菜单栏 */}
    <rect x="42" y="16" width="116" height="10" fill="#d4d0c8" />
    <rect x="42" y="25" width="116" height="1" fill="#000" />
    <rect x="46" y="19" width="5" height="5" fill="#000" />
    <rect x="56" y="20" width="14" height="3" fill="#000" />
    <rect x="75" y="20" width="10" height="3" fill="#000" />
    <rect x="90" y="20" width="10" height="3" fill="#000" />
    <rect x="140" y="20" width="14" height="3" fill="#000" />

    {/* 屏幕：bento 拼贴 */}
    {BENTO.map(([x, y, w, h], n) => (
      <g key={n}>
        <rect x={x} y={y} width={w} height={h} fill="#000" />
        <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill={n === 0 || n === 3 ? 'url(#p5-dither)' : '#d4d0c8'} />
        <rect x={x + 1} y={y + 1} width={w - 2} height={4} fill="#000" />
      </g>
    ))}

    {/* 屏幕：1bit 指针 */}
    <path d="M132 104 v13 l3.5 -3.5 l2.5 5.5 l2.5 -1 l-2.5 -5.5 h4.5 z" fill="#000" stroke="#fff" strokeWidth="1" />

    {/* 软驱口 + 电源灯 */}
    <rect x="66" y="134" width="68" height="9" fill="#000" />
    <rect x="68" y="136" width="64" height="5" fill="#d4d0c8" />
    <rect x="68" y="136" width="64" height="1" fill="#808080" />
    <rect x="142" y="136" width="7" height="7" fill="#000" />
    <rect x="143" y="137" width="5" height="5" fill="url(#p5-dither)" />
  </svg>
)

/* ---------------- 侧栏 1bit 文件夹图标 ---------------- */
export const FolderIcon = ({ size = 26, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 26 24" shapeRendering="crispEdges" className={className} aria-hidden>
    <path d="M1 2 h9 l3 3 h12 v18 h-24 z" fill="#000" />
    <path d="M2 6 h22 v15 h-22 z" fill="#d4d0c8" />
    <path d="M3 7 h20 v2 h-20 z" fill="#fff" />
    <rect x="4" y="11" width="18" height="8" fill="url(#p5-folder)" />
    <defs>
      <pattern id="p5-folder" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#fff" />
        <rect width="2" height="2" fill="#000" />
        <rect x="2" y="2" width="2" height="2" fill="#000" />
      </pattern>
    </defs>
  </svg>
)

/* ---------------- 标题栏 ---------------- */
export const TitleBar = ({ t, right = true, mono }) => (
  <div className="tbar">
    <span className="tbox" aria-hidden><span className="h-[4px] w-[4px] bg-ink" /></span>
    <span className="tstripes" aria-hidden />
    <span className={cn('tplate', mono && 'font-mono text-[10.5px] tracking-[0.08em]')}>{t}</span>
    <span className="tstripes" aria-hidden />
    {right && (
      <span className="tbox tbox-zoom" aria-hidden>
        <span className="h-[5px] w-[5px] border border-ink" />
      </span>
    )}
  </div>
)

/* ---------------- 窗口卡片外壳 ---------------- */
export const Win = ({
  as: Tag = 'div', t, right = true, mono, on, className = '', bodyClass = '', children, ...rest
}) => (
  <Tag {...rest} className={cn('win group/win flex flex-col', on && 'win-on', className)}>
    <TitleBar t={t} right={right} mono={mono} />
    <div className={cn('min-h-0 flex-1', bodyClass)}>{children}</div>
  </Tag>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn('bev btn', small ? 'btn-sm' : 'btn-md', primary && 'btn-default', className)}
  >
    <span className="btn-in">{children}</span>
  </button>
)

/* ---------------- 输入框 ---------------- */
export const Field = ({ className = '', ...p }) => (
  <input {...p} className={cn('field px-3 py-2 text-[12.5px] placeholder:text-ink-mute', className)} />
)

/* ---------------- 平台标记：实心方 = B站 / 抖动方 = 抖音 ---------------- */
export const Plat = ({ p, className = '' }) => (
  <span className={cn(
    'inline-flex items-center gap-1.5 border border-ink bg-face px-1.5 py-[1px] text-[10.5px] font-semibold leading-[1.5]',
    className,
  )}>
    <span className={cn('h-[7px] w-[7px] shrink-0 border border-ink', p === 'bili' ? 'bg-ink' : 'dither')} />
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

/* ---------------- 标签 ---------------- */
export const Tag = ({ children, className = '' }) => (
  <span className={cn(
    'inline-flex items-center border border-ink bg-white px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.5] text-ink-soft',
    className,
  )}>#{children}</span>
)

/* ---------------- 小节标题：黑底白字标签 + 1px 黑线 ---------------- */
export const Sec = ({ t, no, aside }) => (
  <div className="mb-3.5 flex items-center gap-3">
    {no && <span className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-ink-mute">{no}</span>}
    <span className="shrink-0 border border-ink bg-ink px-2 py-[2px] text-[11px] font-bold tracking-[0.14em] text-face">{t}</span>
    <span className="h-px flex-1 bg-ink" />
    {aside && <span className="shrink-0 font-mono text-[10px] text-ink-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts, code, size = 26 }) => (
  <div className="mb-6 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="dither h-[10px] w-[10px] shrink-0 border border-ink" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">{code}</span>
      </div>
      <h1 className="font-bold leading-[1.25] tracking-tight text-ink" style={{ fontSize: size }}>{t}</h1>
      <p className="mt-2 max-w-[640px] text-[13px] leading-[1.75] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-3 pt-1">{acts}</div>
  </div>
)

/* ---------------- 媒体占位：抖动底 + 凸起播放键 ---------------- */
export const MediaFrame = ({ platform, duration, h = 200, label = '封面 / 代表帧' }) => (
  <div className="bev-in relative overflow-hidden" style={{ height: h }}>
    <span className="dither absolute inset-0" aria-hidden />
    <span className="absolute inset-0 flex items-center justify-center">
      <span className="bev flex h-[44px] w-[44px] items-center justify-center transition-transform duration-150 group-hover/win:scale-105">
        <Play size={15} className="ml-[2px] text-ink" fill="currentColor" />
      </span>
    </span>
    {platform && <span className="absolute left-2.5 top-2.5"><Plat p={platform} /></span>}
    <span className="bev absolute right-2.5 top-2.5 px-1.5 py-[1px] font-mono text-[9.5px] tracking-[0.1em]">{label}</span>
    {duration && (
      <span className="bev absolute bottom-2.5 right-2.5 px-1.5 py-[1px] font-mono text-[10.5px]">{duration}</span>
    )}
  </div>
)

/* ---------------- 进度条 ---------------- */
export const Bar = ({ v, tone = 'ok' }) => (
  <div className="prog">
    {tone === 'fail'
      ? <span className="prog-void" />
      : <span className={cn('prog-fill', tone === 'run' && 'prog-march animate-march')} style={{ width: `${v}%` }} />}
  </div>
)

/* ---------------- 1bit 状态标记 ---------------- */
export const StatusMark = ({ s }) => (
  s === 'ok' ? <span className="mark-box"><Check size={9} strokeWidth={3.6} /></span>
    : s === 'run' ? <span className="mark-box mark-run" />
      : <span className="mark-box"><X size={9} strokeWidth={3.6} /></span>
)

/* ---------------- 经典滑杆 ---------------- */
export const Slider = ({ v = 62, label = '队列', className = '' }) => (
  <div className={cn('flex items-center gap-2', className)}>
    <span className="shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">{label}</span>
    <span className="sld">
      <span className="sld-thumb" style={{ left: `calc(${v}% - 6px)` }} />
    </span>
    <span className="shrink-0 font-mono text-[9.5px] tabular-nums text-ink-soft">{v}%</span>
  </div>
)

/* ---------------- 指标井：凸起小方块 + 数字 ---------------- */
export const StatWell = ({ k, v, sub }) => (
  <div className="bev flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2">
    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">{k}</span>
    <span className="font-mono text-[20px] font-bold leading-none tabular-nums text-ink">{v}</span>
    {sub && <span className="text-[10.5px] text-ink-mute">{sub}</span>}
  </div>
)

/* ---------------- 图例项 ---------------- */
export const LegendItem = ({ sym, children }) => (
  <span className="flex items-center gap-2">
    {sym}
    <span className="text-[11.5px] text-ink-soft">{children}</span>
  </span>
)
