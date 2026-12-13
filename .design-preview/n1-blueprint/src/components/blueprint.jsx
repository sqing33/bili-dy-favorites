import React from 'react'
import { Play } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ============================================================
   N1 · Bento × 蓝图工程制图 —— 材质组件
   signature：图框标题栏 + 角尺标记 + 尺寸标注线 + 剖面线
   规格：1px #3f74ab 边框 / 零圆角 / 无阴影
        hover：边框提亮到 #7fb2e0，四角角标转橙
   ============================================================ */

/* ---------------- 角尺标记 ---------------- */
export const Corners = () => (
  <>
    <span className="tick tick-tl" aria-hidden />
    <span className="tick tick-tr" aria-hidden />
    <span className="tick tick-bl" aria-hidden />
    <span className="tick tick-br" aria-hidden />
  </>
)

/* ---------------- 图框标题栏：全站最强识别符号 ---------------- */
export const TitleBlock = ({ cells }) => (
  <div className="tblock">
    {cells.map(([k, v], n) => (
      <div key={k + n} className="tcell">
        <span className="tk">{k}</span>
        <span className="tv">{v}</span>
      </div>
    ))}
  </div>
)

/* ---------------- 图纸卡片外壳 ---------------- */
export const Sheet = ({
  as: Tag = 'div', cells, className = '', bodyClass = '', children, ...rest
}) => (
  <Tag {...rest} className={cn('sheet group/sheet flex flex-col', className)}>
    <Corners />
    <div className={cn('relative min-h-0 flex-1', bodyClass)}>{children}</div>
    {cells ? <TitleBlock cells={cells} /> : null}
  </Tag>
)

/* ---------------- 尺寸标注线：1px 线 + 两端 9px 竖线 + 居中数字 ---------------- */
export const Dim = ({ v, className = '', plate = 'bg-sheet' }) => (
  <div className={cn('dim', className)}>
    <span className="dim-end" />
    <span className="dim-line"><span className={cn('dim-v', plate)}>{v}</span></span>
    <span className="dim-end" />
  </div>
)

/* ---------------- 剖面线块（未填充区域）---------------- */
export const Hatch = ({ className = '' }) => <span aria-hidden className={cn('hatch block', className)} />

/* ---------------- 平台标记：实心方=已核（B站）/ 虚线框=待核（抖音）---------------- */
export const Plat = ({ p, className = '' }) => (
  <span className={cn(
    'inline-flex items-center gap-1.5 border px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.5] tracking-[0.06em]',
    p === 'bili' ? 'border-line-hi/70 text-ink-soft' : 'border-dashed border-line text-ink-mute',
    className,
  )}>
    <span className={cn('h-[6px] w-[6px] shrink-0', p === 'bili' ? 'bg-line-hi' : 'border border-line-hi')} />
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

/* ---------------- 标签 ---------------- */
export const Tag = ({ children, className = '' }) => (
  <span className={cn(
    'inline-flex items-center border border-line-soft px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.5] text-ink-mute',
    className,
  )}>#{children}</span>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border font-mono tracking-[0.1em] transition-colors duration-150 active:translate-y-px',
      small ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-[12px]',
      primary
        ? 'border-mark bg-mark text-draft hover:border-[#ffc633] hover:bg-[#ffc633]'
        : 'border-line bg-transparent text-ink-soft hover:border-line-hi hover:bg-sheet-hi hover:text-ink',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 小节标题：图号式编号 + 细线 ---------------- */
export const Sec = ({ t, no, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    {no && <span className="shrink-0 font-mono text-[10.5px] tracking-[0.12em] text-line-hi">{no}</span>}
    <span className="shrink-0 text-[12px] font-semibold tracking-[0.16em] text-ink">{t}</span>
    <span className="h-px flex-1 bg-line-soft" />
    {aside && <span className="shrink-0 font-mono text-[10.5px] text-ink-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts, size = 28, code = 'DWG-KB-001' }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-2.5 flex items-center gap-2.5">
        <span className="h-px w-7 bg-line-hi" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">{code}</span>
      </div>
      <h1 className="font-semibold leading-[1.25] tracking-tight text-ink" style={{ fontSize: size }}>{t}</h1>
      <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 媒体占位：剖面线 + 中心十字 + 播放圆 + 时长尺寸线 ---------------- */
export const MediaFrame = ({
  platform, duration, h = 210, label = '封面 / 代表帧', className = '',
}) => (
  <div className={cn('hatch relative overflow-hidden border border-line-soft bg-sheet', className)} style={{ height: h }}>
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-line-soft/70" />
    <span aria-hidden className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-line-soft/70" />
    <span className="absolute inset-0 flex items-center justify-center">
      <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-line-hi bg-draft/70 transition-colors duration-150 group-hover:border-mark">
        <Play size={15} className="ml-[2px] text-line-hi transition-colors duration-150 group-hover:text-mark" fill="currentColor" />
      </span>
    </span>
    {platform && <span className="absolute left-2.5 top-2.5"><Plat p={platform} /></span>}
    <span className="absolute right-2.5 top-2.5 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">{label}</span>
    {duration && (
      <span className="absolute bottom-2.5 left-3 right-3">
        <Dim v={duration} plate="bg-sheet" />
      </span>
    )}
  </div>
)

/* ---------------- 进度条：刻度槽 ---------------- */
export const Bar = ({ v, tone = 'ok' }) => (
  <div className="relative h-[10px] w-full border border-line-soft bg-draft/70">
    {tone === 'fail'
      ? <span className="hatch absolute inset-0 opacity-80" />
      : <span
          className={cn('absolute inset-y-0 left-0', tone === 'run' ? 'bar-run' : 'bg-aqua/80')}
          style={{ width: `${v}%` }}
        />}
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {[25, 50, 75].map(p => (
        <span key={p} className="absolute top-0 h-full w-px bg-draft/80" style={{ left: `${p}%` }} />
      ))}
    </span>
  </div>
)

/* ---------------- 比例尺 ---------------- */
export const ScaleBar = ({ className = '' }) => (
  <div className={cn('flex items-center gap-2', className)}>
    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">比例</span>
    <span className="flex h-[7px] border border-line-hi">
      {[0, 1, 2, 3, 4, 5].map(n => (
        <span key={n} className={cn('w-[14px]', n % 2 ? 'bg-line-hi/75' : 'bg-transparent')} />
      ))}
    </span>
    <span className="font-mono text-[9px] tracking-[0.1em] text-ink-mute">1:2</span>
  </div>
)

/* ---------------- 图例项 ---------------- */
export const LegendItem = ({ sym, children }) => (
  <span className="flex items-center gap-2">
    {sym}
    <span className="font-mono text-[10.5px] tracking-[0.06em] text-ink-soft">{children}</span>
  </span>
)

/* ---------------- HERO 示意图：本套 bento 布局的线框小图 + 尺寸标注 ---------------- */
export const Schematic = ({ className = '' }) => (
  <svg viewBox="0 0 232 158" className={className} aria-hidden>
    <g fill="none" stroke="#3f74ab" strokeWidth="1">
      <rect x="0.5" y="0.5" width="231" height="157" />
      <path d="M0 20.5 H232" />
    </g>
    <g fill="rgba(255,255,255,.04)" stroke="#7fb2e0" strokeWidth="1" strokeOpacity=".55">
      <rect x="12.5" y="32.5" width="128" height="78" />
      <rect x="148.5" y="32.5" width="71" height="36" />
      <rect x="148.5" y="74.5" width="71" height="36" />
      <rect x="12.5" y="118.5" width="64" height="22" />
      <rect x="82.5" y="118.5" width="64" height="22" />
      <rect x="152.5" y="118.5" width="67" height="22" />
    </g>
    <g stroke="#3f74ab" strokeWidth="1">
      <path d="M70 66 h12 M76 60 v12" />
    </g>
    <text x="10" y="14" fontSize="8.5" fill="#6d95bb" letterSpacing="1.6"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">BENTO / A3</text>
    <g stroke="#7fb2e0" strokeWidth="1">
      <path d="M12 149 h207 M12 145 v8 M219 145 v8" />
    </g>
    <rect x="99" y="143" width="42" height="12" fill="#12325a" />
    <text x="120" y="152" textAnchor="middle" fontSize="9" fill="#ffb703" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">1120</text>
  </svg>
)
