import React, { useId } from 'react'
import { cn } from '../lib/utils.js'
import { pad } from './draft.jsx'

/* ============================================================
   U2 · 纯线稿图形（零填充色块，全部 stroke 画出来）
   ============================================================ */

/* ---------------- 徽标：三张叠起的图纸 ---------------- */
export function LogoMark({ className }) {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden className={cn('shrink-0', className)}>
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">
        <path d="M3 8.5 L13 4 L23 8.5 L13 13 Z" />
        <path d="M3 13 L13 17.5 L23 13" />
        <path d="M3 17.5 L13 22 L23 17.5" />
      </g>
    </svg>
  )
}

/* ---------------- 封面缩略图：图框 + 播放三角 + 剖面楔 ---------------- */
export function Cover({ seed, platform, duration, className }) {
  const n = Number(seed) || 1
  const flip = n % 2 === 0
  return (
    <div className={cn('relative overflow-hidden border border-line/45', className)}>
      <span aria-hidden className="grid-fine absolute inset-0 opacity-70" />
      <span aria-hidden className="hatch-fine absolute bottom-0 left-0 h-[36%] w-[32%]" />
      <svg
        viewBox="0 0 240 120"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 h-full w-full"
      >
        <path
          d={flip ? 'M240 0 L0 120' : 'M0 0 L240 120'}
          stroke="rgba(47,109,158,.16)"
          strokeWidth="1"
          fill="none"
        />
        <path
          d={flip ? 'M0 0 L240 120' : 'M240 0 L0 120'}
          stroke="rgba(47,109,158,.1)"
          strokeWidth="1"
          fill="none"
        />
      </svg>
      {/* 四角刻度 */}
      <svg width="240" height="120" viewBox="0 0 240 120" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
        <g stroke="rgba(47,109,158,.55)" strokeWidth="1" fill="none">
          <path d="M8 8 L8 18 M8 8 L18 8" />
          <path d="M232 8 L232 18 M232 8 L222 8" />
          <path d="M8 112 L8 102 M8 112 L18 112" />
          <path d="M232 112 L232 102 M232 112 L222 112" />
        </g>
      </svg>
      <span className="absolute left-2.5 top-2 font-mono text-[9.5px] tracking-[0.14em] text-line/80">
        FR-{pad(n)}
      </span>
      <span className="absolute right-2.5 top-2 font-mono text-[9.5px] tracking-[0.14em] text-line/75">
        {platform === 'bili' ? 'BILI' : 'DOUYIN'}
      </span>
      {/* 播放键：双圆 + 三角，纯线 */}
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
          <circle cx="22" cy="22" r="20.5" fill="none" stroke="rgba(47,109,158,.35)" strokeWidth="1" />
          <circle cx="22" cy="22" r="15" fill="rgba(255,255,255,.72)" stroke="#2f6d9e" strokeWidth="1.2" />
          <path d="M18.5 15 L29 22 L18.5 29 Z" fill="none" stroke="#1d4f77" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="absolute bottom-2 right-2 border border-line/50 bg-white/75 px-1.5 py-[1px] font-mono text-[10px] tracking-[0.06em] text-line-hi">
        {duration}
      </span>
    </div>
  )
}

/* ---------------- HERO：三张叠起的卡片 + 播放三角 ---------------- */
export function StackArt({ className }) {
  return (
    <svg width="164" height="112" viewBox="0 0 164 112" aria-hidden className={cn('shrink-0', className)}>
      <g fill="none" stroke="rgba(47,109,158,.45)" strokeWidth="1">
        <rect x="52.5" y="2.5" width="108" height="66" />
        <rect x="34.5" y="16.5" width="108" height="66" />
      </g>
      <rect x="16.5" y="30.5" width="108" height="66" fill="rgba(255,255,255,.7)" stroke="#2f6d9e" strokeWidth="1.2" />
      <rect x="22.5" y="36.5" width="96" height="54" fill="none" stroke="rgba(47,109,158,.25)" strokeWidth="1" />
      <path d="M62 51 L82 63.5 L62 76 Z" fill="none" stroke="#1d4f77" strokeWidth="1.4" strokeLinejoin="round" />
      <g stroke="rgba(47,109,158,.5)" strokeWidth="1">
        <path d="M16.5 40 L16.5 34 M16.5 30.5 L22 30.5" />
        <path d="M124.5 90 L124.5 96 M124.5 96.5 L119 96.5" />
      </g>
    </svg>
  )
}

/* ---------------- 环形图：剖面线填充的圈 ---------------- */
export function Ring({ segments, total, center, label, size = 132 }) {
  const pid = useId().replace(/[:]/g, '')
  const R = 46
  const C = 2 * Math.PI * R
  let acc = 0
  const arcs = segments.map((s, i) => {
    const len = (s / total) * C
    const off = acc
    acc += len
    return { i, len, off }
  })
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden className="shrink-0">
      <defs>
        <pattern id={'h' + pid} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(47,109,158,.5)" strokeWidth="1.1" />
        </pattern>
        <pattern id={'g' + pid} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(47,109,158,.26)" strokeWidth="1" />
        </pattern>
      </defs>
      <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(47,109,158,.2)" strokeWidth="1" />
      {arcs.map((a) => (
        <circle
          key={a.i}
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke={a.i === 0 ? 'url(#h' + pid + ')' : 'url(#g' + pid + ')'}
          strokeWidth="17"
          strokeDasharray={Math.max(0, a.len - 1.5) + ' ' + (C - a.len + 1.5)}
          strokeDashoffset={-a.off}
          transform="rotate(-90 60 60)"
        />
      ))}
      <circle cx="60" cy="60" r={R + 8.5} fill="none" stroke="rgba(47,109,158,.35)" strokeWidth="1" />
      <circle cx="60" cy="60" r={R - 8.5} fill="rgba(255,255,255,.72)" stroke="rgba(47,109,158,.35)" strokeWidth="1" />
      <text
        x="60"
        y="58"
        textAnchor="middle"
        fontSize="22"
        fontWeight="600"
        fill="#e07a1f"
        fontFamily="ui-monospace, monospace"
      >
        {center}
      </text>
      <text x="60" y="72" textAnchor="middle" fontSize="9" fill="#4b6f8e" fontFamily="ui-monospace, monospace">
        {label}
      </text>
    </svg>
  )
}

/* ---------------- 45° 三角板 ---------------- */
export function SetSquare({ className }) {
  return (
    <svg width="96" height="66" viewBox="0 0 96 66" aria-hidden className={cn('shrink-0', className)}>
      <defs>
        <pattern id="sq-h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(47,109,158,.28)" strokeWidth="1" />
        </pattern>
      </defs>
      <path d="M2.5 63.5 L2.5 6.5 L74 63.5 Z" fill="url(#sq-h)" stroke="#2f6d9e" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M2.5 63.5 L2.5 18 L58 63.5 Z" fill="rgba(255,255,255,.75)" stroke="rgba(47,109,158,.4)" strokeWidth="1" strokeLinejoin="round" />
      <g stroke="rgba(47,109,158,.55)" strokeWidth="1">
        <path d="M2.5 58.5 L7.5 58.5 M2.5 53.5 L5.5 53.5 M2.5 48.5 L5.5 48.5 M2.5 43.5 L7.5 43.5" />
      </g>
      <text x="24" y="60" fontSize="8" fill="#4b6f8e" fontFamily="ui-monospace, monospace">45°</text>
      <g stroke="rgba(47,109,158,.5)" strokeWidth="1" fill="none">
        <path d="M2.5 63.5 L2.5 68 M74 63.5 L74 68 M2.5 66 L74 66" />
      </g>
    </svg>
  )
}

/* ---------------- 文件夹线稿 ---------------- */
export function FolderGlyph({ className, open }) {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden className={cn('shrink-0', className)}>
      <path
        d={open ? 'M1 13 L1 3.2 L6 3.2 L7.4 5 L15 5 L15 13 Z' : 'M1 13 L1 1.6 L6 1.6 L7.4 3.4 L15 3.4 L15 13 Z'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ---------------- 比例尺 ---------------- */
export function ScaleRuler({ className }) {
  const ticks = [0, 200, 400, 600, 800, 1000, 1120]
  return (
    <div className={cn('flex items-end gap-0', className)}>
      <div className="relative h-[14px] flex-1 border-b border-line/50">
        {ticks.map((t, i) => (
          <span
            key={t}
            className="absolute bottom-0 flex flex-col items-center"
            style={{ left: (t / 1120) * 100 + '%', transform: i === 0 ? 'translateX(0)' : i === ticks.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}
          >
            <span className="font-mono text-[9px] leading-none text-ink-mute">{t}</span>
            <span className="mt-[2px] h-[5px] w-px bg-line/60" />
          </span>
        ))}
      </div>
    </div>
  )
}
