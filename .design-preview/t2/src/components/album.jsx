import React from 'react'
import { cn } from '../lib/utils.js'

export const PLAT = { bili: 'B站', dy: '抖音' }
export const pad = (n) => String(n).padStart(2, '0')

/* signature 3 · 邮戳：双圈日戳 + 波纹销印，全站每张卡片右上角一枚 */
export function Postmark({ className, upper = '已入册', date = '2026·11·20', lower = 'ARCHIVE', simple = false }) {
  return (
    <svg viewBox="0 0 150 92" className={className} aria-hidden="true" fill="none">
      <g stroke="currentColor" strokeWidth="1.3">
        <circle cx="42" cy="46" r="31" />
        <circle cx="42" cy="46" r="26" strokeWidth=".65" />
        <path d="M12 46h60M42 15v8M42 69v8" strokeWidth=".65" />
      </g>
      {simple ? null : (
        <g fill="currentColor" fontFamily="ui-monospace, Menlo, monospace" textAnchor="middle">
          <text x="42" y="37" fontSize="9" letterSpacing="1">{upper}</text>
          <text x="42" y="49" fontSize="7" letterSpacing=".4">{date}</text>
          <text x="42" y="60" fontSize="5.6" letterSpacing="1.1" opacity=".85">{lower}</text>
        </g>
      )}
      <g stroke="currentColor" strokeWidth="1.1">
        <path d="M84 24c7-6 13-6 20 0s13 6 20 0" />
        <path d="M84 37c7-6 13-6 20 0s13 6 20 0" />
        <path d="M84 50c7-6 13-6 20 0s13 6 20 0" />
        <path d="M84 63c7-6 13-6 20 0s13 6 20 0" />
      </g>
    </svg>
  )
}

/* 册徽 */
export function ArchiveMark({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <rect x="4" y="4" width="40" height="40" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="9" width="30" height="30" stroke="currentColor" strokeWidth=".7" opacity=".65" />
      <circle cx="24" cy="21" r="5.5" stroke="currentColor" strokeWidth="1" />
      <path d="M13 31c3.5-5 7.5-5 11 0s7.5 5 11 0" stroke="currentColor" strokeWidth=".9" opacity=".85" />
      <path d="M24 9v3M24 36v3M9 24h3M36 24h3" stroke="currentColor" strokeWidth=".7" opacity=".6" />
    </svg>
  )
}

/* ============================================================
   Card：邮票纸面 + 齿孔 + 雕版横纹 + 内框 + 角部邮戳
   材质全部由 .stamp 承担，布局用工具类传入
   ============================================================ */
export function Card({ as = 'div', className = '', bodyClass = '', children, on = false, pm = true, pmClass = '', ...rest }) {
  const A = as
  return (
    <A className={cn('stamp relative', on && 'stamp-act', className)} {...rest}>
      {pm ? (
        <Postmark
          simple
          className={cn(
            'pointer-events-none absolute z-0 text-post/30',
            pmClass || '-right-4 -top-6 h-[92px] w-[150px] rotate-[-7deg]',
          )}
        />
      ) : null}
      <div className={cn('relative z-[1]', bodyClass)}>{children}</div>
    </A>
  )
}

/* 卡片抬头：等宽小字 + 细分隔线（每张卡片都有） */
export function Cap({ children, right }) {
  return (
    <div className="mb-3 flex items-center gap-2.5 border-b border-ink/15 pb-2">
      <span className="h-[6px] w-[6px] shrink-0 bg-ink/70" />
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">{children}</span>
      {right ? <span className="ml-auto shrink-0 font-mono text-[10px] tracking-[0.08em] text-mute">{right}</span> : null}
    </div>
  )
}

/* 章节标题 */
export function Sec({ t, no, aside }) {
  return (
    <div className="mb-3.5 flex items-end gap-3 border-b border-ink/20 pb-2">
      <span className="mb-[2px] font-mono text-[9.5px] tracking-[0.2em] text-mute">{no}</span>
      <h2 className="font-serif text-[17px] font-semibold leading-none tracking-[0.04em] text-ink">{t}</h2>
      {aside ? <span className="mb-[1px] ml-auto font-mono text-[10px] tracking-[0.1em] text-mute">{aside}</span> : null}
    </div>
  )
}

/* 页面刊头 */
export function Head({ code, t, sub, acts, size = 30 }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="h-px w-6 bg-ink/45" />
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-mute">{code}</span>
        </div>
        <h1 className="font-serif font-semibold leading-[1.22] tracking-[0.02em] text-ink" style={{ fontSize: size + 'px' }}>{t}</h1>
        {sub ? <p className="mt-2.5 max-w-[640px] text-[12.5px] leading-[1.8] text-soft">{sub}</p> : null}
      </div>
      {acts ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{acts}</div> : null}
    </div>
  )
}

export function Btn({ primary = false, small = false, as = 'button', className = '', children, ...rest }) {
  const A = as
  const props = A === 'button' ? { type: 'button', ...rest } : rest
  return (
    <A className={cn('btn', primary && 'btn-primary', small && 'btn-sm', className)} {...props}>
      {children}
    </A>
  )
}

export function Tag({ children, on = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center border px-1.5 py-[3px] font-mono text-[10.5px] leading-none text-soft transition-colors',
        on ? 'border-ink/30 hover:border-ink/60 hover:text-ink' : 'border-ink/20',
      )}
    >
      {children}
    </span>
  )
}

export function Plat({ p }) {
  return (
    <span className="inline-flex items-center gap-1 border border-ink/25 px-1.5 py-[3px] font-mono text-[10px] leading-none tracking-[0.08em] text-soft">
      <span className="h-[5px] w-[5px] bg-ink/55" />
      {PLAT[p]}
    </span>
  )
}

/* 齿条进度 */
export function Bar({ v, seg = 26, className = '' }) {
  return (
    <div className={cn('flex h-[6px] items-stretch gap-[2px]', className)} aria-hidden="true">
      {Array.from({ length: seg }).map((_, i) => (
        <span key={i} className={cn('flex-1', (i + 1) * (100 / seg) <= v + 0.01 ? 'bg-ink/80' : 'bg-ink/15')} />
      ))}
    </div>
  )
}

export function Empty({ label = '无匹配 / NO MATCH' }) {
  return (
    <div className="panel-soft flex flex-col items-center justify-center gap-3 py-14">
      <ArchiveMark className="h-9 w-9 text-mute" />
      <span className="bg-paper px-2.5 py-1 font-mono text-[10.5px] tracking-[0.16em] text-mute">{label}</span>
    </div>
  )
}

export function Seal({ s, className = '' }) {
  const label = s === 'ok' ? '完成' : s === 'run' ? '进行' : '作废'
  const code = s === 'ok' ? 'OK' : s === 'run' ? 'RUN' : 'ERR'
  return (
    <span
      className={cn(
        'flex h-[40px] w-[40px] shrink-0 flex-col items-center justify-center rounded-full border-[1.5px] border-current font-mono leading-none',
        s === 'fail' ? 'text-verm' : s === 'run' ? 'text-post' : 'text-ink/70',
        className,
      )}
    >
      <span className="text-[9px] tracking-[0.08em]">{code}</span>
      <span className="mt-[3px] text-[8.5px] tracking-[0.06em] opacity-80">{label}</span>
    </span>
  )
}

/* 票面插图：薄雾电车街角（线刻风，纯内联 SVG） */
export function Vignette({ className }) {
  const hatch = Array.from({ length: 10 }).map((_, i) => (
    <path key={'h' + i} d={'M4 ' + (20 + i * 10) + 'H256'} opacity=".28" />
  ))
  return (
    <svg viewBox="0 0 260 160" className={className} aria-hidden="true" fill="none" stroke="currentColor">
      <g strokeWidth=".6" opacity=".55">{hatch}</g>
      <g strokeWidth="1.1">
        <path d="M16 120V52h42v68" />
        <path d="M24 62h9v10h-9zM39 62h9v10h-9zM24 80h9v10h-9zM39 80h9v10h-9z" strokeWidth=".8" />
        <path d="M62 120V70h28v50" />
        <path d="M69 78h14v8H69zM69 94h14v8H69z" strokeWidth=".8" />
        <path d="M118 52h84v56h-84z" />
        <path d="M126 62h68M126 76h68M126 90h68" strokeWidth=".7" opacity=".8" />
        <path d="M132 108v9M190 108v9" strokeWidth=".9" />
        <path d="M136 42l16-10M136 42h46" strokeWidth=".9" />
        <circle cx="146" cy="116" r="5" /><circle cx="176" cy="116" r="5" />
        <path d="M4 128h252M4 134h252" strokeWidth=".8" opacity=".7" />
        <path d="M110 128 44 156M202 128l60 28" opacity=".38" strokeWidth=".8" />
        <circle cx="236" cy="58" r="7" />
        <path d="M236 65v55" strokeWidth=".8" />
      </g>
      <g strokeWidth=".7" strokeDasharray="2 7" opacity=".35">
        <path d="M0 100h260M0 112h260" />
      </g>
    </svg>
  )
}

/* 扭索底纹（防伪纹样的抽象） */
export function Guilloche({ className }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" fill="none" stroke="currentColor">
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse
          key={i}
          cx="100"
          cy="100"
          rx={88 - i * 7}
          ry={42 - i * 3.2}
          transform={'rotate(' + i * 20 + ' 100 100)'}
          strokeWidth=".55"
        />
      ))}
      <circle cx="100" cy="100" r="88" strokeWidth=".7" />
      <circle cx="100" cy="100" r="84" strokeWidth=".45" />
    </svg>
  )
}
