import React from 'react'
import { cn } from '../lib/utils.js'

/* 字面量材质映射：Tailwind 按源码扫类名，不能拼接 */
export const MAT = {
  foam: 'board-foam',
  wood: 'board-wood',
  kraft: 'board-kraft',
  mat: 'board-mat',
}

export function Board({ material = 'foam', lift = false, as: Comp = 'div', className = '', children, ...rest }) {
  return (
    <Comp className={cn('board', MAT[material], lift && 'board-lift', className)} {...rest}>
      {children}
    </Comp>
  )
}

export function Tape({ children, className = '' }) {
  return (
    <span className={cn('tape inline-flex items-center justify-center px-2 py-[3px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white', className)}>
      {children}
    </span>
  )
}

export function Mono({ children, className = '' }) {
  return (
    <span className={cn('font-mono text-[10px] uppercase leading-[1.6] tracking-[0.14em] text-ink-mute', className)}>
      {children}
    </span>
  )
}

const PLAT_STYLE = {
  bili: 'border-cut/40 bg-foam text-ink-soft',
  dy: 'border-kraft/60 bg-kraft/20 text-[#5c4224]',
}

export function PlatTag({ platform, label }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center border px-1.5 py-[1px] text-[10.5px] font-medium leading-[1.5]', PLAT_STYLE[platform] || 'border-cut/40 bg-foam text-ink-soft')}>
      {label}
    </span>
  )
}

export function Chip({ children, className = '' }) {
  return (
    <span className={cn('chip inline-flex items-center gap-1 bg-[#efeee8] px-1.5 py-[1px] text-[10.5px] leading-[1.6] text-ink-mute', className)}>
      {children}
    </span>
  )
}

export function Btn({ children, primary = false, small = false, className = '', ...rest }) {
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 border text-[13px] font-medium transition-all duration-150 active:translate-y-[1px]',
        small ? 'px-2.5 py-1 text-[12px]' : 'px-3.5 py-1.5',
        primary
          ? 'border-[#a84921] bg-mark text-white shadow-[0_3px_0_#a84921] hover:bg-[#e5764a] active:shadow-[0_1px_0_#a84921]'
          : 'border-cut/35 bg-foam text-ink-soft shadow-[0_3px_0_#d6d2c7] hover:border-cut/55 hover:bg-white/70 hover:text-ink active:shadow-[0_1px_0_#d6d2c7]',
        className
      )}
    >
      {children}
    </button>
  )
}

export function PageHead({ code, sheet, t, sub, acts }) {
  return (
    <header className="mb-7">
      <div className="mb-2 flex items-center gap-2">
        <Tape className="h-[7px] w-5 px-0" />
        <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-mark">{code}</span>
        <span className="font-mono text-[10px] tracking-[0.12em] text-ink-mute/80">{sheet}</span>
      </div>
      <div className="flex items-start justify-between gap-8">
        <div className="min-w-0">
          <h1 className="text-[25px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">{t}</h1>
          <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-mute">{sub}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
      </div>
      <div className="ruler mt-4 h-[6px]" />
    </header>
  )
}

export function Sec({ code, t, aside }) {
  return (
    <div className="mb-3.5 flex items-baseline gap-2.5">
      <span className="font-mono text-[10px] tracking-[0.14em] text-mark">{code}</span>
      <span className="text-[13px] font-semibold text-ink">{t}</span>
      <span className="h-px flex-1 bg-cut/20" />
      {aside ? <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute/80">{aside}</span> : null}
    </div>
  )
}

export function TitleBlock() {
  const rows = [
    ['项目', '收藏夹知识库'],
    ['图号', 'W3-ARCH'],
    ['比例', '1:100'],
    ['日期', '2026-11-26'],
  ]
  return (
    <div className="border border-cut/35 bg-foam/70">
      <div className="flex items-center justify-between border-b border-cut/25 px-2 py-1">
        <span className="font-mono text-[10px] tracking-[0.16em] text-ink-mute">图签</span>
        <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute/70">TITLE BLOCK</span>
      </div>
      <dl className="px-2 py-1">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 py-[3px] text-[10.5px] leading-[1.6]">
            <dt className="shrink-0 text-ink-mute/80">{k}</dt>
            <dd className="truncate font-mono text-[10px] text-ink-soft">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-between border-t border-cut/25 px-2 py-1">
        <span className="text-[10.5px] leading-[1.6] text-ink-mute">网关</span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-[#3f5a3e]">
          <span className="h-1.5 w-1.5 bg-[#5d7a58]" />
          在线
        </span>
      </div>
    </div>
  )
}

export function MaterialLegend() {
  const rows = [
    ['wood', '椴木', 'BASSWOOD'],
    ['kraft', '牛皮纸', 'KRAFT'],
    ['foam', '泡沫板', 'FOAM'],
    ['mat', '切割垫', 'CUT MAT'],
  ]
  return (
    <div className="mt-7 px-1">
      <div className="mb-2 flex items-center justify-between px-1.5">
        <Mono>材料</Mono>
        <Mono className="text-ink-mute/60">MATERIAL</Mono>
      </div>
      {rows.map(([m, name, en]) => (
        <div key={m} className="flex items-center gap-2 px-1.5 py-[3px]">
          <span className={cn('chip h-3.5 w-5', MAT[m])} />
          <span className="text-[10.5px] leading-[1.6] text-ink-soft">{name}</span>
          <span className="ml-auto font-mono text-[10px] tracking-[0.08em] text-ink-mute/60">{en}</span>
        </div>
      ))}
    </div>
  )
}

/* 总平面模型：实体体块的等轴测挤出 + 比例尺 + 指北针 */
export function PlanSheet() {
  return (
    <svg viewBox="0 0 420 292" role="img" aria-label="1:100 总平面模型" className="block h-auto w-full max-w-[420px]">
      <defs>
        <pattern id="w3grid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M8 0H0V8" fill="none" stroke="#8c8c88" strokeOpacity=".13" strokeWidth=".5" />
        </pattern>
        <pattern id="w3wood" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0V5" stroke="#9d794a" strokeOpacity=".3" strokeWidth=".5" />
        </pattern>
        <pattern id="w3hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V5" stroke="#9c3f1c" strokeOpacity=".45" strokeWidth=".7" />
        </pattern>
      </defs>

      <rect x="1" y="1" width="418" height="290" fill="#efece3" stroke="#cbc6b9" />
      <rect x="9" y="9" width="402" height="274" fill="url(#w3grid)" />
      <rect x="9" y="9" width="402" height="274" fill="none" stroke="#8c8c88" strokeOpacity=".3" strokeWidth=".6" />

      {/* 道路 */}
      <rect x="9" y="142" width="402" height="18" fill="#dedad0" />
      <rect x="170" y="9" width="18" height="274" fill="#dedad0" />
      <path d="M179 9V283" stroke="#b9b3a5" strokeWidth=".6" strokeDasharray="4 5" />
      <path d="M9 151H411" stroke="#b9b3a5" strokeWidth=".6" strokeDasharray="4 5" />

      {/* A-01 橙色体块 */}
      <g>
        <rect x="48" y="60" width="104" height="70" fill="#a6471f" />
        <rect x="45" y="57" width="104" height="70" fill="#c2562a" />
        <rect x="42" y="54" width="104" height="70" fill="#e06b3c" stroke="#a6471f" strokeWidth=".8" />
        <rect x="42" y="54" width="104" height="70" fill="url(#w3hatch)" />
        <text x="49" y="67" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".6" fill="#fff7f1">A-01</text>
      </g>

      {/* B-01 椴木体块 */}
      <g>
        <rect x="219" y="51" width="86" height="58" fill="#94703f" />
        <rect x="216" y="48" width="86" height="58" fill="#ab8655" />
        <rect x="213" y="45" width="86" height="58" fill="#d8c39a" stroke="#9f7a48" strokeWidth=".8" />
        <rect x="213" y="45" width="86" height="58" fill="url(#w3wood)" />
        <text x="219" y="57" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".6" fill="#58401f">B-01</text>
      </g>

      {/* D-01 小椴木体块 */}
      <g>
        <rect x="321" y="89" width="62" height="44" fill="#94703f" />
        <rect x="318" y="86" width="62" height="44" fill="#ab8655" />
        <rect x="315" y="83" width="62" height="44" fill="#d8c39a" stroke="#9f7a48" strokeWidth=".8" />
        <rect x="315" y="83" width="62" height="44" fill="url(#w3wood)" />
        <text x="321" y="94" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".6" fill="#58401f">D-01</text>
      </g>

      {/* E-01 泡沫体块 */}
      <g>
        <rect x="50" y="180" width="92" height="58" fill="#bdb7aa" />
        <rect x="47" y="177" width="92" height="58" fill="#cfcabe" />
        <rect x="44" y="174" width="92" height="58" fill="#f6f5f1" stroke="#b3ada0" strokeWidth=".8" />
        <text x="51" y="186" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".6" fill="#6e695f">E-01</text>
      </g>

      {/* C-01 主泡沫板 */}
      <g>
        <rect x="212" y="188" width="142" height="74" fill="#bdb7aa" />
        <rect x="209" y="185" width="142" height="74" fill="#cfcabe" />
        <rect x="206" y="182" width="142" height="74" fill="#f6f5f1" stroke="#b3ada0" strokeWidth=".8" />
        <path d="M206 219h142" stroke="#d9d4c8" strokeWidth=".6" />
        <rect x="215" y="191" width="124" height="55" fill="none" stroke="#c7c2b5" strokeWidth=".6" strokeDasharray="2 3" />
        <text x="213" y="195" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".6" fill="#6e695f">C-01</text>
      </g>

      {/* 绿植 / 树 */}
      {[[157, 44], [159, 120], [157, 206], [390, 66], [390, 248], [28, 252], [28, 112]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill="#a9bba4" stroke="#71856d" strokeWidth=".6" />
      ))}

      {/* 尺寸线 */}
      <g stroke="#8c8c88" strokeWidth=".6">
        <path d="M42 42h104" />
        <path d="M42 38v8M146 38v8" />
      </g>
      <text x="94" y="36" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" fill="#6e695f">24 m</text>

      {/* 指北针 */}
      <g>
        <circle cx="384" cy="44" r="13" fill="#efece3" stroke="#8c8c88" strokeWidth=".8" />
        <path d="M384 34l-5.5 15 5.5-4 5.5 4z" fill="#4f4a41" />
        <text x="384" y="25" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fontWeight="600" fill="#4f4a41">N</text>
      </g>

      {/* 比例尺 */}
      <g>
        <rect x="28" y="263" width="24" height="4" fill="#4f4a41" />
        <rect x="52" y="263" width="24" height="4" fill="#f6f5f1" stroke="#4f4a41" strokeWidth=".5" />
        <rect x="76" y="263" width="24" height="4" fill="#4f4a41" />
        <text x="28" y="276" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" fill="#6e695f">0</text>
        <text x="52" y="276" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" fill="#6e695f">5</text>
        <text x="100" y="276" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" fill="#6e695f">10 m</text>
        <text x="126" y="276" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".8" fill="#8c8c88">SCALE 1:100</text>
      </g>

      <text x="402" y="280" textAnchor="end" fontFamily="ui-monospace, Menlo, monospace" fontSize="7" letterSpacing=".8" fill="#6e695f">总平面 SITE PLAN · A-01</text>
    </svg>
  )
}
