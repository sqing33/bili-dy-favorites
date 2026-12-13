import React from 'react'
import { ArrowRight, Play } from 'lucide-react'
import { cn } from '../lib/utils'

/* 全网线路色板：线路色只用于线路、站点与编号，不铺正文底色 */
export const LINES = {
  red: { hex: '#e4572e', soft: '#fbeee9', ink: '#a63a1b', code: 'L1', name: '收藏干线' },
  blue: { hex: '#2f6fd0', soft: '#eef4fc', ink: '#245aa8', code: 'B2', name: 'B站支线' },
  green: { hex: '#2a9d8f', soft: '#ecf7f5', ink: '#1f7a6f', code: 'L3', name: '归纳线' },
  yellow: { hex: '#e9c46a', soft: '#fcf6e6', ink: '#6f5514', code: 'L4', name: '任务线' },
  purple: { hex: '#7b5ea7', soft: '#f3f0f9', ink: '#5d4680', code: 'L5', name: '问答线' },
}

export const PLAT = {
  bili: { label: 'B站', code: 'B2', tone: 'blue' },
  dy: { label: '抖音', code: 'D1', tone: 'red' },
}

export const lineOf = (tone) => LINES[tone] || LINES.red

/* 等宽线路编号牌 */
export function LineBadge({ code, tone = 'red', size = 'md', className = '' }) {
  const l = lineOf(tone)
  const dark = tone === 'yellow'
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[3px] font-mono font-semibold leading-none tracking-[0.03em]',
        size === 'sm'
          ? 'h-[17px] min-w-[24px] px-1 text-[10px]'
          : 'h-[20px] min-w-[27px] px-1.5 text-[10.5px]',
        className,
      )}
      style={{ background: l.hex, color: dark ? '#2b220d' : '#ffffff' }}
    >
      {code || l.code}
    </span>
  )
}

/* 三种站点标记：普通站、换乘站、终点站 */
export function StationDot({ tone = 'red', kind = 'stop', size, className = '' }) {
  const l = lineOf(tone)
  if (kind === 'interchange') {
    const s = size || 16
    return (
      <span
        aria-hidden="true"
        className={cn('inline-flex shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-white', className)}
        style={{ width: s, height: s }}
      >
        <span className="h-[3px] w-[3px] rounded-full" style={{ background: l.hex }} />
      </span>
    )
  }
  if (kind === 'terminus') {
    const s = size || 12
    return (
      <span
        aria-hidden="true"
        className={cn('inline-flex shrink-0 items-center justify-center rounded-full', className)}
        style={{ width: s, height: s, background: l.hex }}
      >
        <span className="h-[3px] w-[3px] rounded-full bg-white" />
      </span>
    )
  }
  const s = size || 9
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 rounded-full border-[2.5px] bg-white', className)}
      style={{ width: s, height: s, borderColor: l.hex }}
    />
  )
}

/* 圆头线路：默认全宽，用于装饰与标题 */
export function LineRule({ tone = 'red', className = '', arrow = false, ticks = 0 }) {
  const l = lineOf(tone)
  return (
    <div aria-hidden="true" className={cn('relative h-[6px] rounded-full', className)} style={{ background: l.hex }}>
      {Array.from({ length: ticks }).map((_, i) => (
        <span
          key={i}
          className="absolute top-1/2 h-[10px] w-[2px] -translate-y-1/2 bg-white/70"
          style={{ left: `${((i + 1) * 100) / (ticks + 1)}%` }}
        />
      ))}
      {arrow && (
        <ArrowRight size={14} strokeWidth={3} className="absolute -top-[4px] right-1 text-white" />
      )}
    </div>
  )
}

/* 站台边线：固定在卡片底边，左右各伸出 8px，与相邻卡片接成一条线路 */
export function PlatformEdge({ tone = 'red', train = true, arrow = false, className = '' }) {
  const l = lineOf(tone)
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute -left-2 -right-2 bottom-0 h-[6px]', className)}
      style={{ background: l.hex }}
    >
      {[18, 34, 52, 68, 84].map((p) => (
        <span
          key={p}
          className="absolute top-1/2 h-[9px] w-[2px] -translate-y-1/2 bg-white/60"
          style={{ left: `${p}%` }}
        />
      ))}
      <span className="absolute -top-[4px] left-[10%] h-[14px] w-[14px] -translate-x-1/2 rounded-full border-[3px] border-ink bg-white transition-transform duration-300 group-hover:scale-125">
        <span className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: l.hex }} />
      </span>
      {train && (
        <span className="absolute -top-[5px] left-[17%] h-[16px] w-[26px] rounded-[2px] bg-white shadow-[0_1px_3px_rgba(23,23,23,.25)] transition-[left] duration-700 ease-out group-hover:left-[calc(100%-48px)]">
          <span className="absolute inset-x-[4px] top-[4px] h-[3px] rounded-[1px]" style={{ background: l.hex }} />
          <span className="absolute inset-x-[4px] top-[9px] h-[3px] rounded-[1px]" style={{ background: l.hex, opacity: .4 }} />
        </span>
      )}
      {arrow && (
        <ArrowRight size={14} strokeWidth={3} className="absolute -top-[4px] right-1 text-white" />
      )}
    </div>
  )
}

/* 按钮：solid 墨黑 / line 线路色 / ghost 白底描边 */
export function Btn({ children, variant = 'ghost', tone = 'red', size = 'md', className = '', ...rest }) {
  const l = lineOf(tone)
  const h = size === 'sm' ? 'h-7 px-2.5' : size === 'lg' ? 'h-11 px-5' : 'h-8 px-3.5'
  const kind =
    variant === 'solid'
      ? 'border-ink bg-ink text-white hover:bg-black'
      : variant === 'line'
        ? 'border-transparent text-white shadow-[inset_0_-2px_0_rgba(0,0,0,.12)] hover:brightness-95'
        : 'border-hair bg-white text-ink-soft hover:border-[#c9c5bb] hover:bg-[#fbfaf7] hover:text-ink'
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'inline-flex select-none items-center justify-center gap-1.5 rounded-[3px] border text-[12.5px] font-medium transition-all duration-200 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        h,
        kind,
        className,
      )}
      style={variant === 'line' ? { background: l.hex, color: tone === 'yellow' ? '#2b220d' : '#ffffff' } : undefined}
    >
      {children}
    </button>
  )
}

/* 页头：线路牌 + 页名 + 终点方向 */
export function PageHead({ title, sub, tone = 'red', code, en = '', acts, titleSize = 'text-[27px]' }) {
  const l = lineOf(tone)
  return (
    <header className="mb-7">
      <div className="mb-4 flex items-center gap-2.5">
        <LineBadge code={code} tone={tone} />
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">{en}</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        <span className="hidden shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute sm:flex">
          开往 <span className="text-ink-soft">下一站</span> <ArrowRight size={11} />
        </span>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[30px] w-[6px] shrink-0 rounded-full" style={{ background: l.hex }} />
            <h1 className={cn('font-bold leading-[1.3] tracking-[-0.02em] text-ink', titleSize)}>{title}</h1>
          </div>
          {sub && <p className="mt-2 max-w-[650px] pl-[18px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>}
        </div>
        {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pb-0.5">{acts}</div>}
      </div>
    </header>
  )
}

/* 章节标题：编号 + 短线路 + 站名 */
export function SectionHead({ n, title, tone = 'red', aside, className = '' }) {
  const l = lineOf(tone)
  return (
    <div className={cn('mb-3 flex items-center gap-2.5', className)}>
      <span className="font-mono text-[10px] font-semibold tracking-[0.08em]" style={{ color: l.ink }}>{n}</span>
      <span aria-hidden="true" className="h-[5px] w-7 rounded-full" style={{ background: l.hex }} />
      <h2 className="text-[13px] font-bold text-ink">{title}</h2>
      <span aria-hidden="true" className="h-px flex-1 bg-hair" />
      {aside && <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">{aside}</span>}
    </div>
  )
}

/* 站徽：黑环 + 45° 线路色短棒 */
export function Roundel({ size = 27, tone = 'red' }) {
  const l = lineOf(tone)
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-white"
      style={{ width: size, height: size }}
    >
      <span className="h-[3px] w-[11px] -rotate-45 rounded-full" style={{ background: l.hex }} />
    </span>
  )
}

export function Tag({ children }) {
  return (
    <span className="inline-flex items-center rounded-[2px] border border-hair bg-[#fbfaf7] px-1.5 py-[2px] text-[10.5px] leading-none text-ink-mute">
      {children}
    </span>
  )
}

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif'

/* 总览 hero 线路图：L1 红 + B2 蓝 + L5 紫，含 45° 折弯与换乘环 */
export function MiniNetwork() {
  const red = LINES.red.hex
  const blue = LINES.blue.hex
  const purple = LINES.purple.hex
  const Stop = ({ x, y, tone }) => (
    <circle cx={x} cy={y} r="4.5" fill="#ffffff" stroke={tone} strokeWidth="2.8" />
  )
  return (
    <svg viewBox="0 0 420 260" className="h-auto w-full overflow-visible" role="img" aria-label="收藏线路示意图：L1 收藏干线、B2 B站线与 L5 问答支线">
      <path d="M -8 64 H 98 L 144 110 H 252 L 288 74 H 392" fill="none" stroke={red} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 392 66 L 408 74 L 392 82 Z" fill={red} />
      <path d="M 290 18 V 40 L 228 102 V 206" fill="none" stroke={blue} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 282 20 L 290 6 L 298 20 Z" fill={blue} />
      <path d="M 228 110 L 198 140 V 206" fill="none" stroke={purple} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 190 204 L 198 218 L 206 204 Z" fill={purple} />

      <Stop x="52" y="64" tone={red} />
      <Stop x="112" y="64" tone={red} />
      <Stop x="174" y="110" tone={red} />
      <Stop x="336" y="74" tone={red} />
      <Stop x="290" y="40" tone={blue} />
      <Stop x="228" y="186" tone={blue} />
      <Stop x="198" y="168" tone={purple} />

      <circle cx="228" cy="110" r="9.5" fill="#ffffff" stroke="#171717" strokeWidth="3.2" />
      <circle cx="228" cy="110" r="2.2" fill={red} />

      <text x="52" y="88" textAnchor="middle" fontSize="10" fontFamily={SANS} fill="#77736b">01 街角</text>
      <text x="112" y="50" textAnchor="middle" fontSize="10" fontFamily={SANS} fill="#77736b">02 塔防</text>
      <text x="174" y="132" textAnchor="middle" fontSize="10" fontFamily={SANS} fill="#77736b">03 显存</text>
      <text x="346" y="56" textAnchor="middle" fontSize="10" fontFamily={SANS} fill="#77736b">04 对话</text>
      <text x="210" y="172" textAnchor="start" fontSize="10" fontFamily={SANS} fill="#77736b">问答</text>

      <g>
        <rect x="248" y="122" width="46" height="17" rx="2" fill="#171717" />
        <text x="271" y="134" textAnchor="middle" fontSize="10" fontFamily={MONO} fill="#ffffff">HUB</text>
      </g>
      <g>
        <rect x="10" y="34" width="26" height="17" rx="2" fill={red} />
        <text x="23" y="46" textAnchor="middle" fontSize="10" fontFamily={MONO} fill="#ffffff">L1</text>
      </g>
      <g>
        <rect x="304" y="22" width="26" height="17" rx="2" fill={blue} />
        <text x="317" y="34" textAnchor="middle" fontSize="10" fontFamily={MONO} fill="#ffffff">B2</text>
      </g>
      <g>
        <rect x="212" y="214" width="26" height="17" rx="2" fill={purple} />
        <text x="225" y="226" textAnchor="middle" fontSize="10" fontFamily={MONO} fill="#ffffff">L5</text>
      </g>
    </svg>
  )
}

/* 详情页侧栏：站点示意图 */
export function StationMap({ tone = 'blue', code = 'B2' }) {
  const l = lineOf(tone)
  const plate = tone === 'yellow' ? '#2b220d' : '#171717'
  return (
    <div className="relative aspect-[268/150] overflow-hidden rounded-[3px] border border-hair bg-[#f7f6f2] map-grid">
      <svg viewBox="0 0 268 150" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M -10 118 H 68 L 104 82 H 194 L 228 48 H 280" fill="none" stroke={l.hex} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 228 40 L 244 48 L 228 56 Z" fill={l.hex} />
        <circle cx="38" cy="118" r="4" fill="#ffffff" stroke={l.hex} strokeWidth="2.6" />
        <circle cx="150" cy="82" r="4" fill="#ffffff" stroke={l.hex} strokeWidth="2.6" />
        <circle cx="194" cy="82" r="4" fill="#ffffff" stroke={l.hex} strokeWidth="2.6" />
        <circle cx="104" cy="82" r="10" fill="#ffffff" stroke={plate} strokeWidth="3.2" />
        <circle cx="104" cy="82" r="2.4" fill={l.hex} />
        <text x="256" y="141" textAnchor="end" fontSize="10" fontFamily={SANS} fill="#77736b">本条目 · 站台示意</text>
      </svg>
      <span className="absolute left-[38.8%] top-[54.7%] flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] bg-white" style={{ borderColor: '#171717' }}>
        <Play size={10} className="ml-0.5 text-ink" fill="currentColor" />
      </span>
      <span className="absolute left-3 top-3"><LineBadge code={code} tone={tone} size="sm" /></span>
      <span className="absolute bottom-2 right-2 rounded-[2px] border border-hair bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">REP. FRAME</span>
    </div>
  )
}
