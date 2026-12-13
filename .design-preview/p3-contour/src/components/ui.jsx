import React from 'react'
import { Play, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils.js'
import { Contour, Coord, SLOPE } from './contour.jsx'

/* ============================================================
   P3 · 等高线地形图 —— 图幅外壳与通用件
   ============================================================ */

/* 四角图幅角标 */
export const Ticks = () => (
  <>
    <span className="tick tick-tl" aria-hidden />
    <span className="tick tick-tr" aria-hidden />
    <span className="tick tick-bl" aria-hidden />
    <span className="tick tick-br" aria-hidden />
  </>
)

/* 图幅底栏：测绘元数据 */
export const Strip = ({ cells }) => (
  <div className="strip">
    {cells.map(([k, v], n) => (
      <div key={k + n} className="scell">
        <span className="sk">{k}</span>
        <span className="sv">{v}</span>
      </div>
    ))}
  </div>
)

/* ---------------- 图幅卡片 ---------------- */
export const Sheet = ({
  as: Tag = 'div', coord, code, cells, className = '', bodyClass = '', children, ...rest
}) => (
  <Tag {...rest} className={cn('sheet group/sheet flex flex-col', className)}>
    <Ticks />
    {(coord || code) && (
      <div className="flex items-center justify-between gap-3 border-b border-contour/20 px-3.5 py-[5px]">
        <span className="coord truncate">{coord || ''}</span>
        {code ? <span className="coord shrink-0 opacity-70">{code}</span> : null}
      </div>
    )}
    <div className={cn('relative min-h-0 flex-1', bodyClass)}>{children}</div>
    {cells ? <Strip cells={cells} /> : null}
  </Tag>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border font-mono tracking-[0.1em] transition-colors duration-150 active:translate-y-px',
      small ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-[12px]',
      primary
        ? 'border-mark bg-mark text-[#fdfbf4] hover:border-mark-deep hover:bg-mark-deep'
        : 'border-contour/40 bg-transparent text-ink-soft hover:border-mark hover:text-mark',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 小节标题：高程编号 + 细线 ---------------- */
export const Sec = ({ t, no, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    {no && <span className="shrink-0 font-mono text-[10.5px] tracking-[0.12em] text-contour">{no}</span>}
    <span className="shrink-0 text-[12px] font-semibold tracking-[0.16em] text-ink">{t}</span>
    <span className="h-px flex-1 bg-contour/25" />
    {aside && <span className="shrink-0 font-mono text-[10.5px] text-ink-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts, size = 28, coord, elev }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="h-px w-8 bg-contour/50" />
        <span className="coord">{coord}</span>
        {elev && <span className="elev elev-mark">{elev}</span>}
      </div>
      <h1 className="font-semibold leading-[1.25] tracking-tight text-ink" style={{ fontSize: size }}>{t}</h1>
      <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 平台标记：B站=实心方（已测）/ 抖音=空心方（待测） ---------------- */
export const Plat = ({ p, className = '' }) => (
  <span className={cn(
    'inline-flex items-center gap-1.5 border px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.5] tracking-[0.06em]',
    p === 'bili' ? 'border-water/70 bg-water/10 text-[#3f7a91]' : 'border-dashed border-peak/70 text-[#8a6c3f]',
    className,
  )}>
    <span className={cn('h-[6px] w-[6px] shrink-0', p === 'bili' ? 'bg-water' : 'border border-peak')} />
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

/* ---------------- 标签 ---------------- */
export const Tag = ({ children, className = '' }) => (
  <span className={cn(
    'inline-flex items-center border border-contour/30 px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.5] text-ink-mute',
    className,
  )}>{children}</span>
)

/* ---------------- 媒体占位：等高线场 + 网格 + 播放 + 时长 + 坐标 ---------------- */
export const MediaFrame = ({
  seed = 1, platform, duration, h = 200, label = '封面 / 代表帧', className = '',
}) => (
  <div className={cn('group relative overflow-hidden border border-contour/30', className)}
    style={{ height: h, background: '#f6f2e6' }}>
    <Contour seed={seed} fit="slice" base={9} gaps={SLOPE.mixed}
      tint={['#d9c48f', '#a8c9a0', '#cfe3c9']} tintOp={0.45}
      sw={0.6} op={0.5} indexEvery={2} indexSw={1} indexOp={0.75}
      className="absolute inset-0 h-full w-full" />
    <span aria-hidden className="mapgrid absolute inset-0 opacity-70" />
    <span className="absolute inset-0 flex items-center justify-center">
      <span className="flex h-[44px] w-[44px] items-center justify-center border border-contour/60 bg-paper/85 transition-colors duration-150 group-hover:border-mark">
        <Play size={14} className="ml-[2px] text-contour transition-colors duration-150 group-hover:text-mark" fill="currentColor" />
      </span>
    </span>
    {platform && <span className="absolute left-2.5 top-2.5"><Plat p={platform} /></span>}
    <span className="coord absolute right-2.5 top-2.5">{label}</span>
    <span className="absolute bottom-2.5 left-2.5"><Coord seed={seed + 2} /></span>
    {duration && (
      <span className="absolute bottom-2.5 right-2.5 border border-contour/40 bg-paper/85 px-1.5 py-[1px] font-mono text-[10.5px] text-ink-soft">
        {duration}
      </span>
    )}
  </div>
)

/* ---------------- 进度条：刻度槽 ---------------- */
export const Bar = ({ v, tone = 'ok' }) => (
  <div className="relative h-[10px] w-full border border-contour/35 bg-paper">
    {tone === 'fail'
      ? <span className="hatch absolute inset-0" />
      : <span className={cn('absolute inset-y-0 left-0', tone === 'run' ? 'bar-run' : 'bg-contour/70')}
          style={{ width: v + '%' }} />}
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {[25, 50, 75].map(p => (
        <span key={p} className="absolute top-0 h-full w-px bg-paper/80" style={{ left: p + '%' }} />
      ))}
    </span>
  </div>
)

/* ---------------- 图例项 ---------------- */
export const LegendItem = ({ sym, children }) => (
  <span className="flex items-center gap-2">
    {sym}
    <span className="font-mono text-[10.5px] tracking-[0.04em] text-ink-soft">{children}</span>
  </span>
)

/* ---------------- 侧栏等高线徽标 ---------------- */
export const Mark = ({ className = '' }) => (
  <span className={cn('relative flex h-[26px] w-[26px] shrink-0 items-center justify-center border border-contour/60', className)}>
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden focusable="false">
      <path d="M12 4.6c4 0 6.8 2.6 6.8 6.2S16 17.8 12 17.8 5.2 15 5.2 10.8 8 4.6 12 4.6Z"
        fill="none" stroke="#6b7f5e" strokeWidth="1" strokeOpacity=".8" />
      <path d="M12 7.4c2.4 0 4.1 1.5 4.1 3.5S14.4 14.6 12 14.6 7.9 13 7.9 10.9 9.6 7.4 12 7.4Z"
        fill="none" stroke="#6b7f5e" strokeWidth="1" strokeOpacity=".6" />
      <path d="M12 9.6c1.1 0 1.9.7 1.9 1.6S13.1 12.8 12 12.8s-1.9-.7-1.9-1.6S10.9 9.6 12 9.6Z"
        fill="#c1440e" />
    </svg>
  </span>
)

/* ---------------- 引用跳转行 ---------------- */
export const GoRow = ({ children, className = '' }) => (
  <span className={cn('flex items-center gap-2', className)}>
    {children}
    <ChevronRight size={12} className="-mr-1 shrink-0 text-contour/60 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-mark" />
  </span>
)
