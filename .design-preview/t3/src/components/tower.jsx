import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* 塔台色带：进程单卡槽的颜色 */
export const BAY = {
  sig: '#BE3A1B',
  ink: '#1B2226',
  slate: '#5A6A6F',
  steel: '#6F8287',
  ash: '#AFBCB8',
  paper: '#C9D2CF',
  ochre: '#9A8C6F',
}

export const PLAT = { bili: 'B站', dy: '抖音' }
export const pad = (n) => String(n).padStart(2, '0')

/* 条码：由 seed 决定，稳定且无随机 */
export function Barcode({ seed = 'x', bars = 15, className }) {
  let h = 7
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) % 9973
  const arr = []
  for (let i = 0; i < bars; i++) {
    h = (h * 37 + 13) % 99991
    arr.push(1 + (h % 3))
  }
  return (
    <span className={cn('flex h-[13px] items-stretch gap-[1.5px]', className)} aria-hidden="true">
      {arr.map((w, i) => (
        <i key={i} className="block bg-current" style={{ width: w, opacity: i % 5 === 4 ? 0.4 : 0.85 }} />
      ))}
    </span>
  )
}

/* 进程单卡：左侧 bay 色带 + 顶栏呼号/条码 + 右上切角 + 底部穿孔 */
export function Strip({
  as: Tag = 'div',
  className,
  bodyClass = 'px-4 py-3.5',
  blind = 'slate',
  tone = 'paper',
  code,
  right,
  stamp,
  stampTone = 'mute',
  perf = true,
  children,
  ...rest
}) {
  return (
    <Tag className={cn('stripwrap', className)} {...rest}>
      <div className={cn('strip h-full', tone === 'dark' && 'strip-dark', tone === 'tint' && 'strip-tint')}>
        <span aria-hidden="true" className="strip-bay" style={{ background: BAY[blind] || blind }} />
        {(code || right || stamp) && (
          <div className="strip-bar">
            <span className="mono-label truncate">{code}</span>
            <span className="ml-auto flex shrink-0 items-center gap-2 text-mute">
              {right}
              {stamp && <Stamp tone={stampTone}>{stamp}</Stamp>}
            </span>
          </div>
        )}
        <div className={cn('min-w-0 flex-1', bodyClass)}>{children}</div>
        {perf && <span aria-hidden="true" className="perf" />}
      </div>
    </Tag>
  )
}

export function Stamp({ children, tone = 'mute', className }) {
  return (
    <span className={cn('stamp', tone === 'sig' && 'stamp-sig', tone === 'ink' && 'stamp-ink', className)}>
      {children}
    </span>
  )
}

export function Meter({ v = 0, tone = 'ink', className }) {
  return (
    <span className={cn('meter', className)}>
      <span className={cn('meter-fill', tone === 'sig' && 'meter-fill-sig')} style={{ width: v + '%' }} />
    </span>
  )
}

export function Btn({ primary, small, ghost, className, children, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn('btn', primary && 'btn-pri', small && 'btn-sm', ghost && 'btn-ghost', className)}
    >
      {children}
    </button>
  )
}

export function Field({ className, ...rest }) {
  return <input className={cn('field', className)} {...rest} />
}

export function Chip({ children }) {
  return (
    <span className="inline-flex items-center border border-line bg-face2 px-1.5 py-[2px] text-[11px] leading-[1.6] text-soft transition-colors duration-150 hover:border-line2 hover:bg-face">
      {children}
    </span>
  )
}

/* 雷达视窗：全站的「画面」都用一个扫描仪代替照片 */
export function Scope({ seed = 'a', h = 160, label = 'SCOPE 01', right = 'AZ 042', read = 'ALT 0840 · SPD 220', className, children }) {
  const uid = useId().replace(/[:]/g, '')
  let hh = 11
  for (const ch of String(seed)) hh = (hh * 33 + ch.charCodeAt(0)) % 9973
  const blips = [0, 1, 2].map((i) => {
    hh = (hh * 41 + 17) % 99991
    const a = (hh % 360) * (Math.PI / 180)
    const r = 20 + ((hh >> 3) % 42)
    return { x: 120 + Math.cos(a) * r, y: 70 + Math.sin(a) * r * 0.74, d: i * 0.8 }
  })
  const trail = blips.map((b, i) => (i === 0 ? 'M' : 'L') + b.x.toFixed(1) + ' ' + b.y.toFixed(1)).join(' ')
  return (
    <div className={cn('scope', className)} style={{ height: h }}>
      <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={'sw' + uid} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#D8E8DD" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#D8E8DD" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={'v' + i} x1={i * 48} y1="0" x2={i * 48} y2="140" stroke="rgba(216,232,221,0.10)" strokeWidth="1" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={'h' + i} x1="0" y1={i * 35} x2="240" y2={i * 35} stroke="rgba(216,232,221,0.10)" strokeWidth="1" />
        ))}
        <circle cx="120" cy="70" r="24" fill="none" stroke="rgba(216,232,221,0.22)" strokeWidth="1" />
        <circle cx="120" cy="70" r="42" fill="none" stroke="rgba(216,232,221,0.18)" strokeWidth="1" />
        <circle cx="120" cy="70" r="60" fill="none" stroke="rgba(216,232,221,0.13)" strokeWidth="1" />
        <line x1="120" y1="6" x2="120" y2="134" stroke="rgba(216,232,221,0.18)" strokeWidth="1" />
        <line x1="52" y1="70" x2="188" y2="70" stroke="rgba(216,232,221,0.18)" strokeWidth="1" />
        <path d={trail} fill="none" stroke="rgba(232,217,207,0.28)" strokeWidth="1" strokeDasharray="3 4" />
        <g className="animate-sweep" style={{ transformOrigin: '120px 70px' }}>
          <path d="M120 70 L120 8 A62 62 0 0 1 176 46 Z" fill={'url(#sw' + uid + ')'} />
        </g>
        {blips.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r="2.1" fill="#E8D9CF" opacity="0.85" className="animate-blip" style={{ animationDelay: b.d + 's' }} />
            <circle cx={b.x} cy={b.y} r="6" fill="none" stroke="#E8D9CF" strokeWidth="0.7" opacity="0.32" />
          </g>
        ))}
      </svg>
      {/* 角标 / 刻度：用 DOM 画，避免被 SVG 裁切 */}
      <span aria-hidden="true" className="scope-bracket left-2 top-2 border-l border-t" />
      <span aria-hidden="true" className="scope-bracket right-2 top-2 border-r border-t" />
      <span aria-hidden="true" className="scope-bracket bottom-8 left-2 border-b border-l" />
      <span aria-hidden="true" className="scope-bracket bottom-8 right-3 border-b border-r" />
      <span aria-hidden="true" className="scope-tick top-[30%]" />
      <span aria-hidden="true" className="scope-tick top-[50%]" />
      <span aria-hidden="true" className="scope-tick top-[70%]" />
      <span className="scope-tag left-4 top-2">{label}</span>
      <span className="scope-tag right-4 top-2">{right}</span>
      <div className="scope-foot">
        <span>RNG 40 NM</span>
        <span>{read}</span>
      </div>
      {children}
    </div>
  )
}

export function Leader() {
  return <span className="leader" aria-hidden="true" />
}
