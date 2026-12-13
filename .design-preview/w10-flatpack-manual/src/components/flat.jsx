import React from 'react'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import { cn } from '../lib/utils.js'

export const PLAT = {
  bili: { label: 'B站', code: 'B' },
  dy: { label: '抖音', code: 'D' },
}

const NUM_SIZE = {
  xs: 'h-[17px] w-[17px] text-[9px]',
  sm: 'h-[20px] w-[20px] text-[10px]',
  md: 'h-[25px] w-[25px] text-[11px]',
  lg: 'h-[34px] w-[34px] text-[13px]',
  xl: 'h-[44px] w-[44px] text-[15px]',
}

/* 说明书的核心符号：编号黑圆 */
export const Num = ({ n, size = 'md', blue = false, className = '' }) => (
  <span className={cn(
    'inline-flex shrink-0 items-center justify-center rounded-full font-mono font-bold leading-none tabular-nums',
    NUM_SIZE[size],
    blue ? 'bg-brand text-white' : 'bg-ink text-white',
    className,
  )}>{n}</span>
)

/* ×N 数量标注 */
export const Qty = ({ n, className = '' }) => (
  <span className={cn('font-mono text-[10px] tracking-[0.08em] text-ink-mute whitespace-nowrap', className)}>×{n}</span>
)

/* 零件字母标 */
export const PartTag = ({ code, className = '' }) => (
  <span className={cn('inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center border-2 border-ink bg-white font-mono text-[10px] font-bold leading-none text-ink', className)}>{code}</span>
)

export const PlatTag = ({ p, className = '' }) => (
  <span className={cn(
    'inline-flex items-center px-1.5 py-[1px] font-mono text-[10px] leading-[1.5] tracking-[0.06em]',
    p === 'bili' ? 'bg-ink text-white' : 'border border-brand bg-white text-brand',
    className,
  )}>{PLAT[p]?.label || p}</span>
)

export const Btn = ({ children, primary = false, small = false, className = '', ...props }) => (
  <button
    {...props}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border-2 font-medium leading-none transition-all active:translate-y-[1px]',
      small ? 'px-2.5 py-[4px] text-[11.5px]' : 'px-3.5 py-[7px] text-[12.5px]',
      primary
        ? 'border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark'
        : 'border-ink bg-white text-ink hover:bg-ink hover:text-white',
      className,
    )}
  >{children}</button>
)

export const Panel = ({ children, blue = false, className = '' }) => (
  <div className={cn('fp-panel', blue && 'fp-panel-blue', className)}>{children}</div>
)

export const TinyArrow = ({ className = '' }) => (
  <svg width="22" height="14" viewBox="0 0 22 14" className={className} aria-hidden="true">
    <g stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="square">
      <line x1="0" y1="7" x2="18" y2="7" />
      <polyline points="12,1 19,7 12,13" />
    </g>
  </svg>
)

/* 垂直插入箭头（装配方向） */
export const InsertArrow = ({ className = '' }) => (
  <svg width="16" height="34" viewBox="0 0 16 34" className={className} aria-hidden="true">
    <g stroke="#0058a3" strokeWidth="2" fill="none" strokeLinecap="square">
      <line x1="8" y1="0" x2="8" y2="27" />
      <polyline points="2,21 8,28 14,21" />
    </g>
  </svg>
)

export const Warn = ({ children, className = '' }) => (
  <div className={cn('flex gap-2.5 border-2 border-ink bg-white px-3 py-2.5', className)}>
    <span className="mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center">
      <AlertTriangle size={19} strokeWidth={2} className="text-ink" fill="#ffdb00" />
    </span>
    <span className="text-[12.5px] leading-[1.75] text-ink-soft">{children}</span>
  </div>
)

export const Barcode = ({ className = '' }) => (
  <span className={cn('flex h-[15px] items-stretch gap-[2px]', className)} aria-hidden="true">
    {[2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2].map((w, n) => (
      <span key={n} style={{ width: `${w}px` }} className="bg-ink" />
    ))}
  </span>
)

export const PageHead = ({ num, title, sub, acts, fig }) => (
  <header className="mb-7 border-b-2 border-ink pb-3.5">
    <div className="flex items-end justify-between gap-6">
      <div className="flex min-w-0 items-start gap-3.5">
        <span className="mt-[3px]"><Num n={num} size="lg" /></span>
        <div className="min-w-0">
          <h1 className="text-[25px] font-bold leading-[1.25] tracking-[-0.01em] text-ink">{title}</h1>
          <p className="mt-1 text-[12.5px] leading-[1.7] text-ink-mute">{sub}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-0.5">{acts}</div>
    </div>
    <div className="mt-3 flex items-center justify-between gap-4 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute">
      <span>FLAT-PACK KNOWLEDGE / 组装说明</span>
      <span className="shrink-0">FIG. {fig} · SHEET {num}/07</span>
    </div>
  </header>
)

export const Sec = ({ n, title, aside }) => (
  <div className="mb-3.5 flex items-center gap-2.5 border-b-2 border-ink pb-2">
    <Num n={n} size="sm" />
    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink">{title}</span>
    <span className="ml-auto font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">{aside}</span>
  </div>
)

/* 条目卡：零件标头 + 等轴测插图 + 物料信息 */
export const ItemCard = ({ i, Art, onClick, large = false }) => (
  <Panel className="group flex h-full flex-col transition-colors duration-150 hover:border-brand">
    <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5 transition-colors group-hover:border-brand">
      <span className="flex items-center gap-2">
        <PartTag code={String.fromCharCode(64 + Number(i.id))} />
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">PART {String.fromCharCode(64 + Number(i.id))}-0{i.id}</span>
      </span>
      <Qty n={1} />
    </div>
    <button onClick={onClick} className="flex flex-1 flex-col text-left transition-transform active:translate-y-[1px]">
      <div className="fp-grid relative flex h-[184px] items-center justify-center overflow-hidden border-b-2 border-ink transition-colors group-hover:border-brand">
        <Art />
        <span className="absolute left-2 top-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">FIG. 0{i.id}</span>
        <span className="absolute bottom-1.5 left-2"><Num n={i.id} size="xs" /></span>
        <span className="absolute bottom-1.5 right-2 font-mono text-[9px] tracking-[0.08em] text-ink-faint">ISO 30°</span>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-1.5 flex items-center gap-2">
          <PlatTag p={i.platform} />
          <span className="font-mono text-[10px] text-ink-mute">{i.duration}</span>
          <ArrowRight size={13} className="ml-auto text-ink-faint transition-all duration-150 group-hover:translate-x-[3px] group-hover:text-brand" />
        </div>
        <div className={cn(
          'font-semibold leading-[1.55] text-ink transition-colors group-hover:text-brand',
          large ? 'text-[16px]' : 'text-[13.5px]',
        )}>{i.title}</div>
        <p className="mt-1 text-[12.5px] leading-[1.7] text-ink-soft">{i.summary}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {i.tags.map(t => (
            <span key={t} className="border border-ink-faint px-1.5 py-[1px] font-mono text-[10px] leading-[1.5] text-ink-mute">{t}</span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-dashed border-ink-faint pt-2 text-[10px] text-ink-mute">
          <span className="truncate">{i.author}</span>
          <span className="ml-2 shrink-0 font-mono">{i.added}</span>
        </div>
      </div>
    </button>
  </Panel>
)
