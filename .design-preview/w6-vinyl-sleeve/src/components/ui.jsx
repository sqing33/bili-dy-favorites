import React from 'react'
import { cn } from '../lib/utils'
import { TONES, CoverArt, artFor, catalogFor, toneFor } from './record.jsx'

export const PAGE_META = {
  index: { code: 'KOL–000', label: '总览', side: 'SIDE A', tone: 'orange' },
  items: { code: 'KOL–100', label: '条目', side: 'SIDE A', tone: 'blue' },
  item: { code: 'KOL–001', label: '详情', side: 'SIDE A/B', tone: 'green' },
  search: { code: 'KOL–200', label: '检索', side: 'SIDE B', tone: 'mustard' },
  ask: { code: 'KOL–300', label: '问答', side: 'SIDE B', tone: 'blue' },
  overview: { code: 'KOL–400', label: '归纳', side: 'SIDE B', tone: 'green' },
  tasks: { code: 'KOL–500', label: '任务', side: 'SIDE B', tone: 'orange' },
}

export function Btn({ children, primary, small, className = '', ...p }) {
  return (
    <button
      {...p}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-[2px] border text-[12.5px] font-medium transition-all duration-200 active:translate-y-px',
        small ? 'px-2.5 py-1' : 'px-3.5 py-[7px]',
        primary
          ? 'border-ink bg-sleeve-orange text-ink shadow-[0_1px_0_rgba(27,23,18,.4)] hover:bg-[#c2501f]'
          : 'border-ink/30 bg-transparent text-ink-soft hover:border-ink/70 hover:bg-paper-cream hover:text-ink',
        className
      )}
    >
      {children}
    </button>
  )
}

export function PlatformPill({ platform }) {
  const meta =
    platform === 'bili'
      ? { label: 'B站', hint: 'BILI', tone: TONES.blue }
      : { label: '抖音', hint: 'DY', tone: TONES.orange }
  return (
    <span
      className="inline-flex items-center gap-1.5 border px-1.5 py-[1px] text-[9.5px] leading-[1.6] tracking-[0.06em]"
      style={{ borderColor: meta.tone.hex + '66', color: meta.tone.deep, background: '#f7f2e6' }}
    >
      <span className="h-1.5 w-1.5 shrink-0" style={{ background: meta.tone.hex }} />
      {meta.label}
      <span className="font-mono text-[8px] opacity-60">{meta.hint}</span>
    </span>
  )
}

export function Tag({ children }) {
  return (
    <span className="border border-ink/20 px-1.5 py-[1px] text-[10px] leading-[1.6] text-ink-mute transition-colors hover:border-ink/50 hover:text-ink">
      {children}
    </span>
  )
}

/* 全站目录条：期刊号 / 面号 / 转速 */
export function CatalogBar({ page, item }) {
  const meta = PAGE_META[page] || PAGE_META.index
  const toneKey = page === 'item' && item ? undefined : meta.tone
  const tone = toneKey ? TONES[toneKey] : toneFor(item)
  const code = page === 'item' && item ? catalogFor(item) : meta.code
  const label = page === 'item' && item ? '详情' : meta.label
  return (
    <div className="mb-6 flex items-center gap-2 border-b border-ink/20 pb-2 text-[9.5px] uppercase tracking-[0.2em] text-ink-mute">
      <span className="h-2 w-2 shrink-0" style={{ background: tone.hex }} />
      <span className="font-mono tracking-[0.12em]">{code}</span>
      <span className="text-ink/25">/</span>
      <span>{label}</span>
      <span className="hidden font-mono tracking-[0.12em] text-ink/25 sm:inline">/</span>
      <span className="hidden font-mono tracking-[0.12em] sm:inline">{meta.side}</span>
      <span className="ml-auto hidden items-center gap-2 font-mono text-[9px] tracking-[0.12em] md:flex">
        <span>33⅓ RPM</span>
        <span className="text-ink/25">·</span>
        <span>STEREO</span>
        <span className="text-ink/25">·</span>
        <span>℗ 2026</span>
      </span>
    </div>
  )
}

export function PageHead({ t, sub, kicker, tone = 'orange', acts, className = '' }) {
  const t2 = TONES[tone] || TONES.orange
  return (
    <header className={cn('mb-7 flex items-end justify-between gap-6 border-b border-ink/20 pb-4', className)}>
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2 text-[9.5px] uppercase tracking-[0.22em] text-ink-mute">
          <span className="h-[3px] w-6 shrink-0" style={{ background: t2.hex }} />
          {kicker}
        </div>
        <h1 className="text-[26px] font-bold leading-[1.25] tracking-[-0.015em] text-ink">{t}</h1>
        {sub && <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">{sub}</p>}
      </div>
      {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pb-1">{acts}</div>}
    </header>
  )
}

export function SectionRule({ t, aside, tone = 'blue', className = '' }) {
  const t2 = TONES[tone] || TONES.blue
  return (
    <div className={cn('mb-3 flex items-center gap-3', className)}>
      <span className="h-[7px] w-[7px] shrink-0" style={{ background: t2.hex }} />
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-mute">{t}</span>
      <span className="h-px flex-1 bg-ink/20" />
      {aside && <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute/80">{aside}</span>}
    </div>
  )
}

/* A1/A2 + 时长 + 右对齐，贯穿全站的曲目表 */
export function TrackList({ rows, tone = '#d95f2b', dense = false, wrap = false, className = '' }) {
  return (
    <ol className={cn('w-full', className)}>
      {rows.map((r, i) => (
        <li
          key={i}
          className={cn(
            'flex items-baseline gap-2.5 border-b border-ink/15 last:border-0',
            dense ? 'py-[5px]' : 'py-[7px]'
          )}
        >
          <span className="w-[22px] shrink-0 font-mono text-[9.5px] tracking-[0.04em]" style={{ color: tone }}>
            {r.no}
          </span>
          <span
            className={cn(
              'min-w-0 text-ink-soft',
              dense ? 'text-[11.5px] leading-[1.6]' : 'text-[12.5px] leading-[1.7]',
              wrap ? 'flex-1' : 'truncate'
            )}
          >
            {r.title}
          </span>
          {!wrap && <span className="mx-1 min-w-[14px] flex-1 translate-y-[-3px] border-b border-dotted border-ink/25" />}
          <span className="shrink-0 font-mono text-[9.5px] tabular-nums text-ink-mute">{r.time}</span>
        </li>
      ))}
    </ol>
  )
}

/* 把总时长按条数切成可信的单轨时长 */
export function splitDuration(duration, count) {
  const [m = 0, s = 0] = String(duration || '00:00')
    .split(':')
    .map(Number)
  const total = m * 60 + s
  if (!count) return []
  const weights = Array.from({ length: count }, (_, i) => 1 + ((i * 7) % 5) / 10)
  const sum = weights.reduce((a, b) => a + b, 0)
  let used = 0
  return weights.map((w, i) => {
    const sec = i === count - 1 ? Math.max(8, total - used) : Math.max(8, Math.round((total * w) / sum))
    used += sec
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
  })
}

export function MiniCover({ item, tone, size = 34 }) {
  const t = (tone && TONES[tone]) || toneFor(item) || TONES.orange
  return (
    <span
      className="cover-inner relative inline-block shrink-0 overflow-hidden align-middle"
      style={{ width: size, height: size, background: t.hex }}
      aria-hidden="true"
    >
      <CoverArt variant={artFor(item)} hex={t.hex} />
    </span>
  )
}

export function Highlight({ text, q }) {
  if (!q) return <>{text}</>
  const parts = String(text).split(q)
  return (
    <>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p}
          {i < parts.length - 1 && <mark className="bg-sleeve-mustard px-0.5 text-ink">{q}</mark>}
        </React.Fragment>
      ))}
    </>
  )
}
