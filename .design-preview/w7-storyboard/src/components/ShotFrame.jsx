import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   铅笔场景：16:9 内联 SVG 构图
   tram 薄雾电车 / tower 塔防 / gpu 显存 / npc 对话 / street 街景 / desk 剧本台
   全部灰阶，红色运动标记由 MoveMark 叠在上面
   ============================================================ */

const P = {
  paper: '#f2efe4',
  sky: '#efebdf',
  light: '#f8f5eb',
  tone1: '#e3ded0',
  tone2: '#d8d2c2',
  tone3: '#cfc9b8',
  line: '#4a463e',
  ink: '#2f2c26',
}

export function Scene({ kind = 'street', className = '' }) {
  const s = {
    stroke: P.line,
    strokeWidth: 1.3,
    fill: 'none',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }

  let body = null

  if (kind === 'tram') {
    body = (
      <>
        <rect width="320" height="116" fill={P.sky} />
        <g fill={P.tone2} stroke={P.line} strokeWidth="0.9">
          <rect x="2" y="72" width="36" height="44" />
          <rect x="44" y="58" width="26" height="58" />
          <rect x="76" y="82" width="42" height="34" />
          <rect x="220" y="66" width="30" height="50" />
          <rect x="256" y="80" width="26" height="36" />
          <rect x="288" y="56" width="30" height="60" />
        </g>
        <g fill={P.line} opacity="0.55">
          <rect x="10" y="82" width="4" height="3" />
          <rect x="22" y="82" width="4" height="3" />
          <rect x="50" y="70" width="4" height="3" />
          <rect x="50" y="80" width="4" height="3" />
          <rect x="264" y="90" width="4" height="3" />
          <rect x="296" y="66" width="4" height="3" />
        </g>
        <line x1="0" y1="116" x2="320" y2="116" stroke={P.line} strokeWidth="1.1" />
        <rect x="0" y="116" width="320" height="64" fill={P.tone1} />
        <path d="M112 116 L68 180 M208 116 L252 180" {...s} strokeWidth="1" />
        <path d="M126 150 L104 180 M194 150 L216 180" {...s} strokeDasharray="3 5" />
        <g>
          <rect x="116" y="56" width="94" height="72" fill={P.light} stroke={P.ink} strokeWidth="2.2" />
          <path d="M116 74 H210" stroke={P.ink} strokeWidth="1.4" />
          <rect x="123" y="60" width="18" height="9" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <rect x="145" y="60" width="18" height="9" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <rect x="167" y="60" width="18" height="9" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <rect x="189" y="60" width="14" height="9" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <rect x="123" y="82" width="20" height="18" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <rect x="149" y="82" width="20" height="18" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <rect x="175" y="82" width="28" height="18" fill={P.tone3} stroke={P.line} strokeWidth="0.9" />
          <circle cx="132" cy="128" r="4.5" fill={P.ink} />
          <circle cx="194" cy="128" r="4.5" fill={P.ink} />
          <path d="M116 52 H210" stroke={P.ink} strokeWidth="1.8" />
          <path d="M160 52 L152 38 M160 52 L168 38 M148 38 H172" stroke={P.line} strokeWidth="1.1" />
          <circle cx="125" cy="86" r="1.6" fill={P.light} stroke={P.ink} strokeWidth="0.7" />
          <circle cx="201" cy="86" r="1.6" fill={P.light} stroke={P.ink} strokeWidth="0.7" />
        </g>
        <path d="M0 20 C 70 28, 150 12, 220 22 S 290 18, 320 24" {...s} strokeWidth="0.9" />
        <path d="M0 30 C 80 38, 160 22, 240 32 S 300 28, 320 34" {...s} strokeWidth="0.9" strokeDasharray="1 4" />
        <path d="M52 116 V52" stroke={P.ink} strokeWidth="1.8" />
        <path d="M52 52 H74 M52 58 H70" stroke={P.line} strokeWidth="0.9" />
        <path d="M272 116 V60" stroke={P.ink} strokeWidth="1.6" />
        <path d="M272 60 H286" stroke={P.line} strokeWidth="1" />
        <circle cx="288" cy="62" r="2.4" fill={P.ink} />
        <g fill={P.ink}>
          <circle cx="238" cy="106" r="3.4" />
          <path
            d="M238 110 L236 124 M238 114 L243 118 M238 114 L233 119 M236 124 L233 132 M236 124 L240 132"
            stroke={P.ink}
            strokeWidth="1.4"
            fill="none"
          />
        </g>
        <g stroke={P.line} strokeWidth="0.9" strokeDasharray="2 7" opacity="0.75">
          <line x1="6" y1="104" x2="104" y2="104" />
          <line x1="222" y1="96" x2="314" y2="96" />
          <line x1="30" y1="112" x2="96" y2="112" />
        </g>
      </>
    )
  } else if (kind === 'tower') {
    body = (
      <>
        <rect width="320" height="180" fill={P.paper} />
        <g stroke="#c9c3b3" strokeWidth="0.6" opacity="0.5">
          <path d="M64 0 V180 M128 0 V180 M192 0 V180 M256 0 V180" />
          <path d="M0 45 H320 M0 90 H320 M0 135 H320" />
        </g>
        <g stroke="#bdb6a5" strokeWidth="0.7" opacity="0.65">
          <path d="M0 138 H320 M0 152 H320 M0 167 H320" />
          <path d="M40 126 L20 180 M120 126 L100 180 M200 126 L180 180 M280 126 L260 180" />
        </g>
        <path
          d="M0 142 L72 142 Q96 142 96 118 L96 88 Q96 70 118 70 L206 70 Q228 70 228 48 L228 34"
          fill="none"
          stroke={P.tone2}
          strokeWidth="26"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M0 142 L72 142 Q96 142 96 118 L96 88 Q96 70 118 70 L206 70 Q228 70 228 48 L228 34"
          fill="none"
          stroke="#6f6a5e"
          strokeWidth="1"
          strokeDasharray="3 6"
          strokeLinejoin="round"
        />
        <g fill={P.ink}>
          <path d="M30 133 L36 142 L24 142 Z" />
          <path d="M112 138 L118 147 L106 147 Z" />
          <path d="M124 50 L130 59 L118 59 Z" />
          <path d="M188 56 L194 65 L182 65 Z" />
        </g>
        <g stroke={P.line} strokeWidth="0.9" strokeDasharray="2 4" opacity="0.7">
          <circle cx="76" cy="107" r="17" />
        </g>
        <g>
          <rect x="68" y="110" width="16" height="8" fill={P.tone1} stroke={P.ink} strokeWidth="1.2" />
          <circle cx="76" cy="103" r="6.5" fill={P.light} stroke={P.ink} strokeWidth="1.6" />
          <path d="M76 99 V107 M72 103 H80" stroke={P.ink} strokeWidth="1" />
          <rect x="162" y="82" width="16" height="8" fill={P.tone1} stroke={P.ink} strokeWidth="1.2" />
          <circle cx="170" cy="75" r="6.5" fill={P.light} stroke={P.ink} strokeWidth="1.6" />
          <path d="M170 71 V79 M166 75 H174" stroke={P.ink} strokeWidth="1" />
        </g>
        <g>
          <rect x="206" y="18" width="44" height="30" fill={P.light} stroke={P.ink} strokeWidth="1.8" />
          <path d="M206 26 H250 M214 18 V10 M242 18 V10" stroke={P.ink} strokeWidth="1.4" />
          <path d="M228 10 V2 L238 6 L228 8" fill={P.ink} stroke={P.ink} strokeWidth="0.8" />
        </g>
        <g fill={P.ink}>
          <rect x="12" y="12" width="38" height="4" />
          <rect x="12" y="20" width="26" height="3" />
        </g>
        <g fill="none" stroke={P.ink} strokeWidth="1">
          <rect x="272" y="11" width="7" height="7" />
          <rect x="284" y="11" width="7" height="7" />
          <rect x="296" y="11" width="7" height="7" />
        </g>
      </>
    )
  } else if (kind === 'gpu') {
    body = (
      <>
        <rect width="320" height="180" fill={P.paper} />
        <g stroke="#c9c3b3" strokeWidth="0.7" opacity="0.6">
          <path d="M16 150 H304 M16 160 H304 M16 170 H304" />
          <path d="M30 0 V150 M290 0 V150" />
        </g>
        <rect x="26" y="44" width="240" height="92" rx="4" fill={P.light} stroke={P.ink} strokeWidth="2" />
        <g fill={P.tone3} stroke={P.line} strokeWidth="0.8">
          <rect x="34" y="54" width="9" height="72" />
          <rect x="47" y="54" width="5" height="72" />
        </g>
        <g>
          <circle cx="112" cy="90" r="31" fill={P.tone1} stroke={P.ink} strokeWidth="1.6" />
          <circle cx="182" cy="90" r="31" fill={P.tone1} stroke={P.ink} strokeWidth="1.6" />
          <g stroke={P.ink} strokeWidth="1.2" fill="none">
            <path d="M112 90 C 104 76, 104 64, 112 59 M112 90 C 126 84, 138 86, 141 94 M112 90 C 116 104, 112 114, 104 118 M112 90 C 98 96, 90 92, 85 85" />
            <path d="M182 90 C 174 76, 174 64, 182 59 M182 90 C 196 84, 208 86, 211 94 M182 90 C 186 104, 182 114, 174 118 M182 90 C 168 96, 160 92, 155 85" />
          </g>
          <circle cx="112" cy="90" r="5" fill={P.ink} />
          <circle cx="182" cy="90" r="5" fill={P.ink} />
        </g>
        <g fill={P.tone1} stroke={P.line} strokeWidth="0.8">
          <rect x="220" y="92" width="12" height="26" />
          <rect x="236" y="58" width="18" height="10" />
          <rect x="236" y="74" width="18" height="7" />
        </g>
        <path d="M266 62 C 294 62, 300 88, 300 108" fill="none" stroke={P.ink} strokeWidth="1.1" />
        <g>
          <rect x="280" y="44" width="16" height="92" fill={P.tone1} stroke={P.ink} strokeWidth="1.2" />
          <g fill={P.ink} opacity="0.85">
            <rect x="283" y="112" width="10" height="19" />
            <rect x="283" y="88" width="10" height="18" />
            <rect x="283" y="64" width="10" height="17" />
          </g>
          <rect x="283" y="49" width="10" height="10" fill="none" stroke={P.ink} strokeWidth="1" strokeDasharray="2 2" />
        </g>
        <g fill={P.ink}>
          <rect x="42" y="164" width="8" height="10" />
          <rect x="56" y="158" width="8" height="16" />
          <rect x="70" y="150" width="8" height="24" />
          <rect x="84" y="156" width="8" height="18" />
          <rect x="98" y="144" width="8" height="30" />
        </g>
        <g stroke={P.line} strokeWidth="0.8" opacity="0.8">
          <path d="M132 166 H304" />
          <path d="M132 160 H220 M132 172 H180" strokeDasharray="2 4" />
        </g>
      </>
    )
  } else if (kind === 'npc') {
    body = (
      <>
        <rect width="320" height="180" fill={P.paper} />
        <path d="M0 166 H320" stroke={P.line} strokeWidth="1" opacity="0.6" />
        <g>
          <circle cx="98" cy="78" r="17" fill={P.light} stroke={P.ink} strokeWidth="1.8" />
          <path d="M78 124 C 80 106, 90 98, 98 98 C 106 98, 116 106, 118 124 Z" fill={P.light} stroke={P.ink} strokeWidth="1.8" />
          <circle cx="104" cy="76" r="1.5" fill={P.ink} />
          <path d="M102 85 Q 106 87 109 84" stroke={P.ink} strokeWidth="1" fill="none" />
          <path d="M84 99 Q 96 94 112 100" stroke={P.line} strokeWidth="0.9" fill="none" />
        </g>
        <g>
          <circle cx="222" cy="78" r="17" fill={P.light} stroke={P.ink} strokeWidth="1.8" />
          <path d="M202 124 C 204 106, 214 98, 222 98 C 230 98, 240 106, 242 124 Z" fill={P.light} stroke={P.ink} strokeWidth="1.8" />
          <circle cx="216" cy="76" r="1.5" fill={P.ink} />
          <path d="M211 85 Q 215 87 218 84" stroke={P.ink} strokeWidth="1" fill="none" />
          <path d="M208 99 Q 220 94 236 100" stroke={P.line} strokeWidth="0.9" fill="none" />
        </g>
        <g>
          <rect x="130" y="24" width="70" height="32" fill={P.light} stroke={P.ink} strokeWidth="1.4" />
          <path d="M148 56 L142 68 L164 56" fill={P.light} stroke={P.ink} strokeWidth="1.4" />
          <circle cx="148" cy="40" r="1.8" fill={P.ink} />
          <circle cx="162" cy="40" r="1.8" fill={P.ink} />
          <circle cx="176" cy="40" r="1.8" fill={P.ink} />
        </g>
        <path d="M120 92 H198" stroke={P.line} strokeWidth="0.8" strokeDasharray="2 5" />
        <g fill={P.light} stroke={P.ink} strokeWidth="1.2">
          <rect x="46" y="138" width="46" height="22" />
          <rect x="134" y="138" width="52" height="22" />
          <rect x="228" y="138" width="46" height="22" />
        </g>
        <g stroke={P.ink} strokeWidth="1" fill="none">
          <path d="M92 149 H130 M126 145 L131 149 L126 153" />
          <path d="M186 149 H224 M220 145 L225 149 L220 153" />
        </g>
        <g fill={P.ink}>
          <circle cx="69" cy="149" r="2.4" />
          <circle cx="160" cy="149" r="2.4" />
          <circle cx="251" cy="149" r="2.4" />
        </g>
        <g stroke={P.line} strokeWidth="0.8" strokeDasharray="2 5" opacity="0.8">
          <path d="M16 38 H54 M266 120 H304" />
        </g>
      </>
    )
  } else if (kind === 'desk') {
    body = (
      <>
        <rect width="320" height="180" fill={P.paper} />
        <path d="M0 128 H320" stroke={P.ink} strokeWidth="1.6" />
        <path d="M0 134 H320" stroke={P.line} strokeWidth="0.8" opacity="0.6" />
        <g>
          <path d="M88 66 L152 58 L152 122 L88 130 Z" fill={P.light} stroke={P.ink} strokeWidth="1.3" />
          <path d="M152 58 L214 66 L214 130 L152 122 Z" fill={P.light} stroke={P.ink} strokeWidth="1.3" />
          <path d="M152 58 V122" stroke={P.ink} strokeWidth="1" />
          <g stroke={P.line} strokeWidth="0.8" opacity="0.7">
            <path d="M98 74 L138 69 M98 84 L138 79 M98 94 L132 89 M98 104 L138 99 M98 114 L126 110" />
            <path d="M164 69 L204 74 M164 79 L204 84 M164 89 L198 93 M164 99 L204 103 M164 109 L192 112" />
          </g>
        </g>
        <g>
          <rect x="232" y="96" width="26" height="34" rx="2" fill={P.tone1} stroke={P.ink} strokeWidth="1.3" />
          <path d="M258 104 C 270 104, 270 122, 258 122" fill="none" stroke={P.ink} strokeWidth="1.3" />
          <path d="M236 90 Q 240 82 245 90 M246 90 Q 250 82 255 90" stroke={P.line} strokeWidth="0.8" fill="none" />
        </g>
        <g transform="rotate(-18 270 146)">
          <rect x="246" y="142" width="48" height="7" fill={P.tone2} stroke={P.ink} strokeWidth="1" />
          <path d="M294 142 L302 145.5 L294 149 Z" fill={P.ink} />
        </g>
        <g>
          <rect x="26" y="88" width="48" height="32" fill={P.light} stroke={P.ink} strokeWidth="1.4" />
          <path d="M26 98 H74 M34 88 V80 M58 88 V80" stroke={P.ink} strokeWidth="1.2" />
          <path d="M38 104 H50 M58 104 H62" stroke={P.line} strokeWidth="0.8" />
        </g>
        <g stroke={P.line} strokeWidth="0.8" strokeDasharray="2 5" opacity="0.7">
          <path d="M14 28 H74 M246 36 H306" />
        </g>
      </>
    )
  } else {
    /* street */
    body = (
      <>
        <rect width="320" height="118" fill={P.sky} />
        <path d="M0 180 V46 H56 V180 Z" fill={P.tone2} stroke={P.line} strokeWidth="1" />
        <path d="M320 180 V62 H264 V180 Z" fill={P.tone2} stroke={P.line} strokeWidth="1" />
        <g fill={P.tone1} stroke={P.line} strokeWidth="0.7">
          <rect x="10" y="62" width="12" height="16" />
          <rect x="30" y="62" width="12" height="16" />
          <rect x="10" y="92" width="12" height="16" />
          <rect x="30" y="92" width="12" height="16" />
          <rect x="278" y="78" width="12" height="16" />
          <rect x="298" y="78" width="12" height="16" />
          <rect x="278" y="108" width="12" height="16" />
        </g>
        <g fill={P.tone1} stroke={P.line} strokeWidth="0.9">
          <rect x="74" y="76" width="44" height="42" />
          <rect x="126" y="88" width="34" height="30" />
          <rect x="196" y="72" width="42" height="46" />
        </g>
        <line x1="0" y1="118" x2="320" y2="118" stroke={P.line} strokeWidth="1.1" />
        <rect x="0" y="118" width="320" height="62" fill={P.tone1} />
        <path d="M96 118 L40 180 M236 118 L292 180" stroke={P.line} strokeWidth="0.9" fill="none" />
        <path d="M0 162 H320" stroke={P.line} strokeWidth="0.7" strokeDasharray="5 5" opacity="0.7" />
        <g stroke={P.line} strokeWidth="0.8" opacity="0.8">
          <path d="M150 142 L180 142 M144 150 L186 150 M138 158 L194 158" />
        </g>
        <g>
          <path d="M84 118 V64" stroke={P.ink} strokeWidth="2" />
          <path d="M84 64 H98" stroke={P.ink} strokeWidth="1.6" />
          <circle cx="100" cy="66" r="2.8" fill={P.ink} />
          <circle cx="100" cy="66" r="7" fill="none" stroke={P.line} strokeWidth="0.7" strokeDasharray="2 3" opacity="0.8" />
          <path d="M248 118 V72" stroke={P.ink} strokeWidth="1.8" />
          <path d="M248 72 H236" stroke={P.ink} strokeWidth="1.4" />
          <circle cx="234" cy="74" r="2.4" fill={P.ink} />
        </g>
        <g fill={P.ink}>
          <circle cx="156" cy="128" r="3.6" />
          <path d="M156 132 L154 146 M156 136 L162 140 M156 136 L150 141 M154 146 L151 155 M154 146 L159 155" stroke={P.ink} strokeWidth="1.4" fill="none" />
        </g>
        <g fill={P.light} stroke={P.ink} strokeWidth="1.2">
          <rect x="172" y="122" width="26" height="16" />
          <circle cx="179" cy="140" r="2.6" fill={P.ink} />
          <circle cx="191" cy="140" r="2.6" fill={P.ink} />
        </g>
        <g stroke={P.line} strokeWidth="0.9" strokeDasharray="2 7" opacity="0.7">
          <line x1="4" y1="108" x2="84" y2="108" />
          <line x1="228" y1="112" x2="312" y2="112" />
        </g>
      </>
    )
  }

  return (
    <svg
      viewBox="0 0 320 180"
      className={cn('h-full w-full', className)}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="320" height="180" fill={P.paper} />
      {body}
    </svg>
  )
}

/* ============================================================
   镜头运动标记：红色马克笔线条
   PAN → / TILT ↑ / ZOOM IN / STATIC
   ============================================================ */

export function MoveMark({ move = 'pan', compact = false }) {
  const red = '#c94034'
  const label = `font-mono text-[7.5px] font-semibold uppercase tracking-[0.16em] text-marker-red ${compact ? 'hidden' : ''}`

  if (move === 'zoom') {
    return (
      <>
        <span className="pointer-events-none absolute inset-[5px] z-20">
          <span className="absolute left-0 top-0 h-[8px] w-[8px] border-l border-t border-marker-red" />
          <span className="absolute right-0 top-0 h-[8px] w-[8px] border-r border-t border-marker-red" />
          <span className="absolute bottom-0 left-0 h-[8px] w-[8px] border-b border-l border-marker-red" />
          <span className="absolute bottom-0 right-0 h-[8px] w-[8px] border-b border-r border-marker-red" />
        </span>
        <span className={`pointer-events-none absolute bottom-2 right-2 z-20 ${label}`}>ZOOM IN</span>
      </>
    )
  }

  if (move === 'tilt') {
    return (
      <span className="pointer-events-none absolute bottom-2 right-2 z-20 flex flex-col items-center gap-0.5 transition-transform duration-300 group-hover:-translate-y-[2px]">
        <span className={label}>TILT</span>
        <svg width="10" height="24" viewBox="0 0 10 24" fill="none" aria-hidden="true">
          <path d="M5 23 V3 M1 8 L5 2 L9 8" stroke={red} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }

  if (move === 'static') {
    return (
      <>
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2">
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-marker-red/70" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-marker-red/70" />
          <span className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 bg-marker-red" />
        </span>
        <span className={`pointer-events-none absolute bottom-2 right-2 z-20 ${label}`}>STATIC</span>
      </>
    )
  }

  return (
    <span className="pointer-events-none absolute bottom-2 right-2 z-20 flex items-center gap-1 transition-transform duration-300 group-hover:translate-x-[3px]">
      <span className={label}>PAN</span>
      <svg width="34" height="8" viewBox="0 0 34 8" fill="none" aria-hidden="true">
        <path d="M1 4 H32 M27 1 L32 4 L27 7" stroke={red} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

/* ============================================================
   ShotFrame：全站签名组件
   16:9 黑框 + 左上镜号 + 右上 TAKE + 运动箭头 + 画格外备注
   ============================================================ */

export function ShotFrame({
  scene = 'street',
  shot = '01',
  move = 'pan',
  take = '02',
  caption,
  lens,
  crop = true,
  hideTake = false,
  tagLg = false,
  className = '',
  frameClassName = '',
  children,
}) {
  return (
    <div className={cn('group relative', className)}>
      {crop && (
        <>
          <span aria-hidden className="pointer-events-none absolute -left-[3px] -top-[3px] z-10 h-[7px] w-[7px] border-l border-t border-ink-faint/60 transition-colors duration-200 group-hover:border-marker-red" />
          <span aria-hidden className="pointer-events-none absolute -right-[3px] -top-[3px] z-10 h-[7px] w-[7px] border-r border-t border-ink-faint/60 transition-colors duration-200 group-hover:border-marker-red" />
          <span aria-hidden className="pointer-events-none absolute -bottom-[3px] -left-[3px] z-10 h-[7px] w-[7px] border-b border-l border-ink-faint/60 transition-colors duration-200 group-hover:border-marker-red" />
          <span aria-hidden className="pointer-events-none absolute -bottom-[3px] -right-[3px] z-10 h-[7px] w-[7px] border-b border-r border-ink-faint/60 transition-colors duration-200 group-hover:border-marker-red" />
        </>
      )}
      <div className={cn('relative aspect-video overflow-hidden border-[1.5px] border-ink bg-paper-deep', frameClassName)}>
        <Scene kind={scene} />
        <span className={cn('shot-tag absolute left-0 top-0 z-20 px-1.5 py-[2px]', tagLg && 'shot-tag-lg px-2 py-[3px]')}>
          SC {shot}
        </span>
        {!hideTake && (
          <span className="absolute right-1.5 top-1.5 z-10 border border-ink/25 bg-paper-card/80 px-1 py-[1px] font-mono text-[7px] uppercase tracking-[0.1em] text-ink-soft">
            TAKE {take}
          </span>
        )}
        <MoveMark move={move} />
        {children}
      </div>
      {caption && (
        <div className="mt-1 flex items-baseline gap-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-mute">
          <span className="truncate">{caption}</span>
          {lens && <span className="ml-auto shrink-0 text-ink-faint">{lens}</span>}
        </div>
      )}
    </div>
  )
}
