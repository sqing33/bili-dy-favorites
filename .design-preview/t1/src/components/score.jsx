import React from 'react'
import { cn } from '../lib/utils.js'

export const PLAT = { bili: 'B站', dy: '抖音' }

/* ───────────────── 谱号 / 记号 SVG（全部内联） ───────────────── */

export function Clef({ className, size = 20, sw = 1.5 }) {
  return (
    <svg
      viewBox="0 0 26 44"
      width={Math.round(size * 0.6)}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M8.6 41.4c-2.3-.7-3.2-3-2.1-4.9 1.1-1.9 3.7-2.4 5.5-1 1.8 1.4 1.7 4-.2 5.4" />
      <path d="M11.8 33.6c0-9 .3-17.6 1.5-22.6 1-4.3 4.6-6.6 6.7-3.9 1.7 2.2.3 5.5-3.5 6.5-4.4 1.2-9.2 3.1-10 7.9-.8 4.6 3 7.4 7 6 3.8-1.3 4.6-5.6 4.6-5.6" />
    </svg>
  )
}

export function Flat({ size = 13, className }) {
  return (
    <svg viewBox="0 0 20 24" width={size * 0.83} height={size} className={className} aria-hidden>
      <path d="M5.4 1.6v20.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path
        d="M5.4 20.6c0-4.4 1.6-8.2 4.9-8.2 2.3 0 3.7 1.7 3.7 3.8 0 2.7-2.5 4.9-8.6 4.4z"
        fill="currentColor"
      />
    </svg>
  )
}

export function Sharp({ size = 13, className }) {
  return (
    <svg viewBox="0 0 20 24" width={size * 0.83} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
      <path d="M7 2.5v19M13 1.5v19M3.6 8.6l13-3.4M3.6 15l13-3.4" />
    </svg>
  )
}

export function Fermata({ size = 16, className }) {
  return (
    <svg viewBox="0 0 24 20" width={size * 1.2} height={size} className={className} aria-hidden>
      <path d="M2 17c0-6.4 4.4-11.2 10-11.2S22 10.6 22 17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="12" cy="3.4" r="2.1" fill="currentColor" />
    </svg>
  )
}

export function DoubleBar({ className }) {
  return (
    <svg viewBox="0 0 10 20" width="6" height="12" className={className} aria-hidden>
      <rect x="0.5" y="0" width="1.4" height="20" fill="currentColor" />
      <rect x="5" y="0" width="3" height="20" fill="currentColor" />
    </svg>
  )
}

export function RestMark({ size = 14, className }) {
  return (
    <svg viewBox="0 0 20 16" width={size} height={size * 0.8} className={className} aria-hidden>
      <rect x="3" y="6" width="14" height="3" fill="currentColor" />
      <rect x="3" y="2" width="3" height="14" fill="currentColor" opacity="0.35" />
      <rect x="14" y="2" width="3" height="14" fill="currentColor" opacity="0.35" />
    </svg>
  )
}

export function NoteGlyph({ className, w = 7, h = 5 }) {
  return (
    <span
      className={cn('inline-block shrink-0 -rotate-[18deg] rounded-[50%] bg-current', className)}
      style={{ width: w, height: h }}
    />
  )
}

/* ───────────────── 卡片 ───────────────── */

export function Card({
  label,
  title,
  meta,
  right,
  children,
  className,
  bodyClass,
  bodyFlex = 'flex flex-col',
  band = 'h-[21px]',
  onClick,
  plate,
  as,
}) {
  const Tag = onClick ? 'button' : as || 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'paper relative flex flex-col overflow-hidden rounded-[2px] text-left',
        onClick &&
          'group cursor-pointer transition duration-200 ease-out hover:-translate-y-[2px] hover:border-ink/30 hover:shadow-lift active:translate-y-0 active:shadow-none',
        plate && 'plate',
        className
      )}
    >
      <div className={cn('staff relative shrink-0 border-b border-ink/15', band)} aria-hidden>
        <Clef size={13} sw={1.3} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink/40" />
        {right ? (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2">{right}</span>
        ) : null}
      </div>

      {(label || title || meta) && (
        <header className="flex items-center gap-2 px-3.5 pt-2.5">
          {label ? <Rehearsal>{label}</Rehearsal> : null}
          {title ? (
            <span className="font-serif text-[13.5px] font-semibold leading-tight tracking-[0.01em] text-ink">
              {title}
            </span>
          ) : null}
          {meta ? (
            <span className="ml-auto shrink-0 font-serif text-[11px] italic leading-tight text-ink-mute">
              {meta}
            </span>
          ) : null}
        </header>
      )}

      <div className={cn('min-h-0 flex-1', bodyFlex, bodyClass)}>{children}</div>
    </Tag>
  )
}

export function Rehearsal({ children, tone, className }) {
  return (
    <span
      className={cn(
        'inline-flex h-[16px] min-w-[16px] shrink-0 items-center justify-center border px-1 font-serif text-[10px] font-bold leading-none tracking-[0.06em]',
        tone === 'accent' ? 'border-accent/50 text-accent' : 'border-ink/35 text-ink-soft',
        className
      )}
    >
      {children}
    </span>
  )
}

/* 小节句头：编号 + 标题 + 延展细线 + 终止双线 */
export function Sec({ no, title, aside, className }) {
  return (
    <div className={cn('mb-3 flex items-end gap-2.5', className)}>
      <span className="font-serif text-[10.5px] font-bold leading-none tracking-[0.16em] text-accent">
        {no}
      </span>
      <span className="font-serif text-[14.5px] font-semibold leading-none text-ink">{title}</span>
      <span className="mb-[2px] h-px flex-1 bg-ink/15" aria-hidden />
      {aside ? (
        <span className="font-serif text-[11px] italic leading-none text-ink-mute">{aside}</span>
      ) : null}
      <span className="flex items-end gap-[2px] pb-[1px]" aria-hidden>
        <span className="h-[9px] w-[1.5px] bg-ink/45" />
        <span className="h-[9px] w-[1px] bg-ink/25" />
      </span>
    </div>
  )
}

/* 行：左侧一条小小节线刻度，右侧细分隔线 */
export function Row({ children, className, last }) {
  return (
    <div
      className={cn(
        'relative flex items-center gap-3 py-2.5 pl-4 pr-1 transition-colors duration-150',
        !last && 'border-b border-ink/10',
        className
      )}
    >
      <span aria-hidden className="absolute left-0 top-1/2 h-[12px] w-px -translate-y-1/2 bg-ink/25" />
      {children}
    </div>
  )
}

export function Bullet({ tone, stem, className }) {
  return (
    <span className={cn('relative mt-[8px] flex h-[8px] w-[9px] shrink-0 justify-start', className)} aria-hidden>
      <span
        className={cn(
          'h-[5px] w-[7px] -rotate-[18deg] rounded-[50%]',
          tone === 'accent' ? 'bg-accent' : tone === 'soft' ? 'bg-ink/35' : 'bg-ink/75'
        )}
      />
      {stem ? <span className="absolute -top-[7px] left-[5px] h-[12px] w-px bg-ink/45" /> : null}
    </span>
  )
}

export function Plat({ p, className }) {
  return (
    <span
      className={cn(
        'inline-flex h-[17px] shrink-0 items-center border border-ink/25 px-1.5 font-serif text-[10.5px] leading-none tracking-[0.04em] text-ink-soft',
        className
      )}
    >
      {PLAT[p] || p}
    </span>
  )
}

export function Tag({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border-b border-dotted border-ink/35 pb-[2px] font-serif text-[11.5px] leading-none text-ink-soft',
        className
      )}
    >
      <span className="h-[3px] w-[3px] rounded-full bg-ink/40" aria-hidden />
      {children}
    </span>
  )
}

export function Meter({ v, tone = 'ink', className }) {
  const w = Math.max(0, Math.min(100, v))
  return (
    <span
      className={cn('relative flex h-[6px] w-full items-center overflow-hidden border border-ink/15 bg-ink/5', className)}
      role="presentation"
    >
      {tone === 'fail' ? (
        <span className="h-full w-full bg-[repeating-linear-gradient(90deg,rgba(26,23,18,0.22)_0_2px,transparent_2px_5px)]" />
      ) : (
        <span
          className={cn('h-full transition-[width] duration-500', tone === 'run' ? 'bg-ink/70' : 'bg-ink/45')}
          style={{ width: w + '%' }}
        />
      )}
    </span>
  )
}

export function Tempo({ v = 120, label, className }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-serif text-[11px] italic leading-none text-ink-mute', className)}>
      <svg viewBox="0 0 12 20" width="7" height="12" className="text-ink/60" fill="currentColor" aria-hidden>
        <ellipse cx="3.6" cy="16.2" rx="3.2" ry="2.4" transform="rotate(-20 3.6 16.2)" />
        <rect x="6.2" y="2.5" width="1.2" height="13.7" />
      </svg>
      <span>= {v}</span>
      {label ? <span className="not-italic tracking-[0.06em]">{label}</span> : null}
    </span>
  )
}

export function Dynamics({ v, className }) {
  return (
    <span className={cn('font-serif text-[15px] font-bold italic leading-none tracking-[0.02em] text-ink/80', className)}>
      {v}
    </span>
  )
}

export function Btn({ primary, className, children, ...rest }) {
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-[1px] px-3 py-[6px] text-[12px] leading-none transition duration-150 active:translate-y-[1px]',
        primary ? 'btn-accent' : 'btn-line',
        className
      )}
    >
      {children}
    </button>
  )
}

/* ───────────────── 封面：纯 CSS / SVG 的「谱页」缩略 ───────────────── */

export function Cover({ h = 176, platform, duration, className, dense }) {
  return (
    <div
      className={cn(
        'group/cover relative overflow-hidden rounded-[1px] border border-ink/15 bg-paper-deep',
        className
      )}
      style={h ? { height: h } : undefined}
    >
      {/* 一叠五线谱表：每行 5 条线，行间留白 */}
      <div aria-hidden className="absolute inset-x-0 top-[30px] space-y-[15px] opacity-90">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <div key={n} className={cn('h-[21px]', dense ? 'staff-dense' : 'staff')} />
        ))}
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-paper-deep via-transparent to-paper-deep/60" />

      {/* 内部装帧线 */}
      <span aria-hidden className="absolute inset-[7px] border border-ink/10" />

      {/* 第二行谱表上的符头与小节线 */}
      <svg viewBox="0 0 220 52" width="220" height="52" className="absolute left-[26px] top-[22px] text-ink" aria-hidden>
        <g fill="currentColor" fillOpacity="0.3">
          {[128, 196].map((x) => (
            <rect key={x} x={x} y="8" width="1" height="21" />
          ))}
          <rect x="214" y="8" width="2.2" height="21" fillOpacity="0.45" />
        </g>
        <g fill="currentColor" fillOpacity="0.52">
          {[
            [16, 25],
            [36, 20],
            [56, 28],
            [94, 20],
            [114, 25],
            [150, 28],
            [170, 20],
          ].map(([x, y], k) => (
            <g key={k}>
              <ellipse cx={x} cy={y} rx="4.4" ry="3.1" transform={'rotate(-18 ' + x + ' ' + y + ')'} />
              <rect x={x + 3.6} y={y - 18} width="1.4" height="18" fillOpacity="0.55" />
            </g>
          ))}
        </g>
      </svg>
      <span className="absolute left-3 top-2.5 font-serif text-[10px] italic tracking-[0.18em] text-ink-mute">
        {PLAT[platform]} · 谱页
      </span>
      <span className="absolute right-3 top-1.5 font-serif text-[15px] font-semibold leading-none text-ink/70">
        4/4
      </span>

      {/* 中央播放记号 */}
      <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink/25 bg-paper-card/85 transition duration-200 group-hover/cover:scale-105 group-hover/cover:border-ink/45">
        <svg viewBox="0 0 10 12" width="9" height="11" className="ml-[1px] text-ink/75" fill="currentColor" aria-hidden>
          <path d="M0.5 0.6 9.4 6 0.5 11.4z" />
        </svg>
      </span>

      <span className="absolute bottom-2.5 left-3 font-serif text-[11px] italic text-ink-soft">
        {duration}
      </span>
      <span className="absolute bottom-2.5 right-3 flex items-end gap-[2px]" aria-hidden>
        <span className="h-[7px] w-[1.4px] bg-ink/50" />
        <span className="h-[7px] w-[1px] bg-ink/30" />
      </span>
    </div>
  )
}

/* ───────────────── 侧栏装饰：两行短谱 ───────────────── */

export function SideScore({ className }) {
  return (
    <svg viewBox="0 0 184 96" className={className} aria-hidden>
      <g stroke="#1A1712" strokeOpacity="0.2" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={'s' + i} x1="8" x2="176" y1={10 + i * 5.2} y2={10 + i * 5.2} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={'t' + i} x1="8" x2="176" y1={58 + i * 5.2} y2={58 + i * 5.2} />
        ))}
      </g>
      <g stroke="#1A1712" strokeOpacity="0.5" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d="M13 27.6c-1.5-.4-2-1.9-1.3-3.1.7-1.2 2.4-1.5 3.5-.6 1.1.9 1 2.5-.2 3.4" />
        <path d="M15 22.8c0-5.8.2-11.3 1-14.5.6-2.7 2.9-4.2 4.3-2.5 1 1.4.2 3.5-2.3 4.2-2.8.8-5.9 2-6.4 5.1-.5 3 1.9 4.7 4.5 3.9 2.5-.9 3-3.6 3-3.6" />
      </g>
      <g fill="#1A1712" fillOpacity="0.32">
        <rect x="86" y="58" width="1" height="21" />
        <rect x="172" y="58" width="2" height="21" />
      </g>
      <g fill="#1A1712" fillOpacity="0.5">
        {[
          [30, 74],
          [48, 68],
          [66, 72],
          [100, 64],
          [118, 70],
          [142, 74],
        ].map(([x, y], k) => (
          <g key={k}>
            <ellipse cx={x} cy={y} rx="3.6" ry="2.6" transform={'rotate(-18 ' + x + ' ' + y + ')'} />
            <rect x={x + 3} y={y - 15} width="1.1" height="15" fillOpacity="0.55" />
          </g>
        ))}
      </g>
      <g stroke="#B23B2A" strokeOpacity="0.7" fill="none" strokeWidth="1.2" strokeLinecap="round">
        <path d="M138 53.5c0-3 2.2-5.4 5-5.4s5 2.4 5 5.4" />
      </g>
      <circle cx="143" cy="46.6" r="1.5" fill="#B23B2A" fillOpacity="0.75" />
    </svg>
  )
}

/* ───────────────── 主视觉：谱面片段 ───────────────── */

export function ScoreFragment({ className }) {
  const notes = [
    { x: 46, y: 62, stem: 1 },
    { x: 64, y: 54, stem: 1 },
    { x: 82, y: 58, stem: 1 },
    { x: 106, y: 47, stem: -1 },
    { x: 124, y: 52, stem: -1 },
    { x: 52, y: 120, stem: 1 },
    { x: 74, y: 128, stem: 1 },
    { x: 96, y: 122, stem: 1 },
    { x: 130, y: 134, stem: -1 },
  ]
  return (
    <svg viewBox="0 0 214 158" className={className} aria-hidden>
      {/* 两行谱表 */}
      <g stroke="#1A1712" strokeOpacity="0.2" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={'a' + i} x1="26" x2="206" y1={40 + i * 5.2} y2={40 + i * 5.2} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={'b' + i} x1="26" x2="206" y1={112 + i * 5.2} y2={112 + i * 5.2} />
        ))}
      </g>
      {/* 起始谱号 + 拍号 */}
      <g stroke="#1A1712" strokeOpacity="0.55" strokeWidth="1.3" fill="none" strokeLinecap="round">
        <path d="M31.6 58.6c-1.7-.5-2.3-2.2-1.5-3.5.8-1.4 2.7-1.7 4-.7 1.3 1 1.2 2.9-.2 3.9" />
        <path d="M33.9 52.9c0-6.6.2-12.9 1.1-16.6.7-3.1 3.3-4.8 4.9-2.9 1.2 1.6.2 4-2.6 4.8-3.2.9-6.7 2.3-7.3 5.8-.6 3.4 2.2 5.4 5.1 4.4 2.8-1 3.4-4.1 3.4-4.1" />
      </g>
      <text x="42" y="46" fontSize="9" fill="#1A1712" fillOpacity="0.6" fontFamily="Georgia, serif">
        4
      </text>
      <text x="42" y="54" fontSize="9" fill="#1A1712" fillOpacity="0.6" fontFamily="Georgia, serif">
        4
      </text>

      {/* 小节线 */}
      <g stroke="#1A1712" strokeOpacity="0.28" strokeWidth="1">
        <line x1="88" y1="40" x2="88" y2="61" />
        <line x1="150" y1="40" x2="150" y2="61" />
        <line x1="88" y1="112" x2="88" y2="133" />
        <line x1="168" y1="112" x2="168" y2="133" />
      </g>
      {/* 终止双线 */}
      <g fill="#1A1712" fillOpacity="0.34">
        <rect x="204" y="40" width="1" height="21" />
        <rect x="207" y="40" width="2.4" height="21" />
      </g>

      {/* 音符 */}
      {notes.map((n, k) => (
        <g key={k}>
          <ellipse
            cx={n.x}
            cy={n.y}
            rx="3.6"
            ry="2.6"
            transform={'rotate(-18 ' + n.x + ' ' + n.y + ')'}
            fill="#1A1712"
            fillOpacity="0.72"
          />
          <rect
            x={n.stem > 0 ? n.x + 3 : n.x - 3.8}
            y={n.stem > 0 ? n.y - 21 : n.y}
            width="1.2"
            height="21"
            fill="#1A1712"
            fillOpacity="0.6"
          />
        </g>
      ))}
      {/* 符杠 */}
      <rect x="46" y="41" width="38" height="2.4" fill="#1A1712" fillOpacity="0.45" />
      <rect x="106" y="27" width="20" height="2.4" fill="#1A1712" fillOpacity="0.45" />

      {/* 渐强 haipin */}
      <path d="M98 92 128 82 M98 92 128 102" stroke="#1A1712" strokeOpacity="0.4" strokeWidth="1.1" fill="none" />
      <text x="132" y="95" fontSize="8.5" fill="#1A1712" fillOpacity="0.45" fontFamily="Georgia, serif" fontStyle="italic">
        cresc.
      </text>

      {/* 延长记号 */}
      <g stroke="#B23B2A" strokeOpacity="0.85" fill="none" strokeWidth="1.3" strokeLinecap="round">
        <path d="M139 71c0-4 3-7 7-7s7 3 7 7" />
      </g>
      <circle cx="146" cy="61.4" r="1.4" fill="#B23B2A" fillOpacity="0.9" />

      {/* 力度记号 */}
      <text x="28" y="104" fontSize="11" fill="#1A1712" fillOpacity="0.55" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="bold">
        mf
      </text>
      <text x="192" y="104" fontSize="10" fill="#1A1712" fillOpacity="0.5" fontFamily="Georgia, serif" fontStyle="italic">
        p
      </text>
    </svg>
  )
}
