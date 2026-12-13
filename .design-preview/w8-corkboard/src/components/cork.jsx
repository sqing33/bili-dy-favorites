import React from 'react'
import { cn } from '../lib/utils.js'

/* ---------------- 颜色字面量映射（不能拼接类名） ---------------- */

export const PLAT = {
  bili: {
    label: 'B站',
    cls: 'border-[#d3a9b7] bg-[#f6e7eb] text-[#8d3550]',
    dot: 'bg-[#9c4562]',
  },
  dy: {
    label: '抖音',
    cls: 'border-[#a8c3ba] bg-[#e9f2ee] text-[#2f6156]',
    dot: 'bg-[#3f7165]',
  },
}

export const PINS = {
  red: 'radial-gradient(circle at 34% 28%, #f6b3a4 0%, #cc4a38 38%, #95291a 74%, #5f150c 100%)',
  blue: 'radial-gradient(circle at 34% 28%, #a9cbe6 0%, #3d729b 40%, #274e6d 76%, #16324a 100%)',
  green: 'radial-gradient(circle at 34% 28%, #b5d8ae 0%, #4f8657 40%, #315c39 76%, #1d3c24 100%)',
  brass: 'radial-gradient(circle at 34% 28%, #f0dca2 0%, #ad8a45 40%, #7d612b 76%, #4c3a16 100%)',
}

/* ---------------- 基础材质件 ---------------- */

export const Pin = ({ color = 'red', size = 'md', className = '' }) => {
  const dim = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-[18px] w-[18px]' : 'h-3.5 w-3.5'
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute left-1/2 z-20 -translate-x-1/2',
        size === 'sm' ? '-top-1' : '-top-[7px]',
        className
      )}
    >
      <span
        className={cn('block rounded-full', dim)}
        style={{
          background: PINS[color] || PINS.red,
          boxShadow:
            'inset 0 1px 1px rgba(255,255,255,.6), inset 0 -1px 2px rgba(0,0,0,.35), 0 2px 3px rgba(52,30,8,.5)',
        }}
      />
      <span className="mx-auto mt-[1px] block h-[2px] w-[4px] rounded-full bg-black/30 blur-[1px]" />
    </span>
  )
}

export const Tape = ({ className = '', tone = 'warm' }) => (
  <span
    aria-hidden="true"
    className={cn(
      'tape pointer-events-none absolute h-[16px] w-[74px] opacity-90',
      tone === 'warm' ? 'tape-warm' : 'tape-cool',
      className
    )}
  />
)

export const Paper = ({ className = '', children, as: Tag = 'div', ...rest }) => (
  <Tag className={cn('paper relative rounded-[3px]', className)} {...rest}>
    {children}
  </Tag>
)

export const IndexCard = ({ pin = 'red', className = '', topBar = true, children }) => (
  <div className={cn('ruled relative rounded-[3px]', className)}>
    <Pin color={pin} />
    {topBar && <span aria-hidden="true" className="block h-[3px] w-full rounded-t-[2px] bg-[#b9482f]" />}
    {children}
  </div>
)

export const KraftCard = ({ pin, className = '', children }) => (
  <div className={cn('kraft relative rounded-[3px]', className)}>
    {pin && <Pin color={pin} />}
    {children}
  </div>
)

export const PlatTag = ({ tone }) => {
  const p = PLAT[tone] || PLAT.bili
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-[1px] text-[10px] font-medium',
        p.cls
      )}
    >
      <span className={cn('h-1 w-1 rounded-full', p.dot)} />
      {p.label}
    </span>
  )
}

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    type="button"
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[3px] border text-[13px] font-medium transition-all duration-200',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b23a2b]/40',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'border-[#7c2c1e] bg-[#a63b2c] text-[#fdf3e2] shadow-[0_2px_0_#7c2c1e,0_4px_8px_-2px_rgba(80,30,10,.45)] hover:-translate-y-0.5 hover:bg-[#b44534] hover:shadow-[0_3px_0_#7c2c1e,0_8px_12px_-4px_rgba(80,30,10,.5)] active:translate-y-px active:shadow-none'
        : 'border-[#c3ab80] bg-[#f8f1df] text-ink-soft shadow-[0_1px_0_rgba(120,90,50,.3)] hover:-translate-y-0.5 hover:border-[#b59a6b] hover:bg-paper hover:text-ink active:translate-y-px active:shadow-none',
      className
    )}
  >
    {children}
  </button>
)

export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="inline-flex rotate-[-.7deg] items-center gap-1.5 bg-kraft-light px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#5b4426] shadow-[0_1px_0_rgba(90,60,25,.35)]">
      <span className="h-1 w-1 rounded-full bg-pin-red" />
      {t}
    </span>
    <span className="h-px flex-1 bg-[#6b4a22]/30" />
    {aside && (
      <span className="shrink-0 rotate-[-.6deg] border border-[#d3bf99] bg-[#f7efdc] px-2 py-0.5 text-[10.5px] text-ink-mute shadow-[0_1px_0_rgba(90,60,25,.18)]">
        {aside}
      </span>
    )}
  </div>
)

export const PageHead = ({ t, sub, acts, meta, pin = 'red' }) => (
  <Paper className="mb-8 px-6 py-5 shadow-paper">
    <Pin color={pin} />
    <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
      <div className="min-w-0 flex-1">
        <h1 className="font-serif text-[26px] font-semibold leading-[1.32] tracking-[-0.01em] text-ink">{t}</h1>
        {sub && <p className="mt-1.5 text-[13px] leading-[1.8] text-ink-mute">{sub}</p>}
        {meta}
      </div>
      {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pt-1">{acts}</div>}
    </div>
  </Paper>
)

/* ---------------- 程序化“照片”（纯内联 SVG，无外部资源） ---------------- */

const SceneTram = () => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="w8Sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ecd3ad" />
        <stop offset="0.45" stopColor="#c79d8e" />
        <stop offset="0.72" stopColor="#867a8d" />
        <stop offset="1" stopColor="#4e4a5f" />
      </linearGradient>
      <radialGradient id="w8Glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffedb8" stopOpacity="0.9" />
        <stop offset="0.45" stopColor="#ffd98a" stopOpacity="0.3" />
        <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="w8Wet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8c6a4f" stopOpacity="0.4" />
        <stop offset="0.4" stopColor="#33303a" stopOpacity="0.08" />
        <stop offset="1" stopColor="#1c1b22" stopOpacity="0.85" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#w8Sky)" />
    <circle cx="296" cy="92" r="62" fill="url(#w8Glow)" />
    <circle cx="296" cy="92" r="14" fill="#f8e0b0" opacity="0.75" />
    <g fill="#6d6576" opacity="0.5">
      <rect x="0" y="126" width="30" height="76" />
      <rect x="32" y="138" width="22" height="64" />
      <rect x="58" y="118" width="18" height="84" />
      <rect x="300" y="130" width="26" height="72" />
      <rect x="330" y="120" width="18" height="82" />
      <rect x="352" y="136" width="22" height="66" />
      <rect x="378" y="124" width="22" height="78" />
    </g>
    <rect x="0" y="158" width="400" height="38" fill="#e7d9c6" opacity="0.24" />
    <rect x="0" y="176" width="400" height="26" fill="#e7d9c6" opacity="0.18" />
    <g>
      <rect x="-4" y="76" width="92" height="132" fill="#4a4552" />
      <rect x="-4" y="76" width="92" height="6" fill="#5d5766" />
      <g fill="#eccb8b">
        <rect x="12" y="94" width="9" height="7" opacity="0.55" />
        <rect x="30" y="94" width="9" height="7" opacity="0.3" />
        <rect x="48" y="94" width="9" height="7" opacity="0.62" />
        <rect x="66" y="94" width="9" height="7" opacity="0.22" />
        <rect x="12" y="112" width="9" height="7" opacity="0.28" />
        <rect x="30" y="112" width="9" height="7" opacity="0.6" />
        <rect x="48" y="112" width="9" height="7" opacity="0.32" />
        <rect x="66" y="112" width="9" height="7" opacity="0.5" />
        <rect x="12" y="130" width="9" height="7" opacity="0.5" />
        <rect x="30" y="130" width="9" height="7" opacity="0.22" />
        <rect x="48" y="130" width="9" height="7" opacity="0.58" />
        <rect x="66" y="130" width="9" height="7" opacity="0.28" />
      </g>
      <rect x="72" y="148" width="7" height="34" fill="#b23a2b" opacity="0.75" />
      <rect x="72" y="148" width="7" height="7" fill="#f1c6a2" opacity="0.7" />
    </g>
    <g>
      <rect x="312" y="58" width="92" height="150" fill="#3f3a48" />
      <rect x="312" y="58" width="92" height="6" fill="#514b5b" />
      <g fill="#eccb8b">
        <rect x="324" y="76" width="8" height="6" opacity="0.4" />
        <rect x="340" y="76" width="8" height="6" opacity="0.2" />
        <rect x="356" y="76" width="8" height="6" opacity="0.55" />
        <rect x="372" y="76" width="8" height="6" opacity="0.3" />
        <rect x="388" y="76" width="8" height="6" opacity="0.5" />
        <rect x="324" y="94" width="8" height="6" opacity="0.55" />
        <rect x="340" y="94" width="8" height="6" opacity="0.35" />
        <rect x="356" y="94" width="8" height="6" opacity="0.2" />
        <rect x="372" y="94" width="8" height="6" opacity="0.6" />
        <rect x="388" y="94" width="8" height="6" opacity="0.28" />
        <rect x="324" y="112" width="8" height="6" opacity="0.25" />
        <rect x="340" y="112" width="8" height="6" opacity="0.5" />
        <rect x="356" y="112" width="8" height="6" opacity="0.35" />
        <rect x="372" y="112" width="8" height="6" opacity="0.2" />
        <rect x="388" y="112" width="8" height="6" opacity="0.45" />
      </g>
    </g>
    <rect x="0" y="198" width="400" height="10" fill="#5a5360" />
    <rect x="0" y="208" width="400" height="92" fill="#2c2a30" />
    <rect x="0" y="208" width="400" height="92" fill="url(#w8Wet)" />
    <circle cx="80" cy="128" r="34" fill="url(#w8Glow)" />
    <circle cx="80" cy="128" r="3" fill="#fff0c8" />
    <path d="M80 130 L80 198" stroke="#514a56" strokeWidth="2.5" />
    <circle cx="338" cy="142" r="22" fill="url(#w8Glow)" opacity="0.8" />
    <circle cx="338" cy="142" r="2.4" fill="#fff0c8" />
    <path d="M338 144 L338 198" stroke="#514a56" strokeWidth="2" />
    <rect x="0" y="118" width="400" height="1" fill="#ded0c0" opacity="0.22" />
    <g>
      <path d="M206 150 L206 118 M190 118 L222 118" stroke="#4f4754" strokeWidth="1.5" fill="none" />
      <rect x="144" y="150" width="122" height="64" rx="6" fill="#b9772f" />
      <rect x="144" y="150" width="122" height="9" rx="4.5" fill="#d99b4c" />
      <rect x="150" y="163" width="110" height="21" fill="#f7d991" />
      <g fill="#8a5622">
        <rect x="176" y="163" width="3" height="21" />
        <rect x="203" y="163" width="3" height="21" />
        <rect x="230" y="163" width="3" height="21" />
        <rect x="240" y="163" width="2" height="21" opacity="0.5" />
      </g>
      <rect x="150" y="188" width="110" height="2" fill="#8a5622" opacity="0.6" />
      <rect x="144" y="194" width="122" height="10" fill="#8f5a24" />
      <rect x="258" y="170" width="6" height="10" fill="#f7d991" />
      <circle cx="266" cy="187" r="18" fill="url(#w8Glow)" />
      <circle cx="266" cy="187" r="3" fill="#ffedbf" />
      <circle cx="164" cy="216" r="4.5" fill="#1b1a1e" />
      <circle cx="246" cy="216" r="4.5" fill="#1b1a1e" />
      <circle cx="164" cy="216" r="1.6" fill="#6a6268" />
      <circle cx="246" cy="216" r="1.6" fill="#6a6268" />
    </g>
    <g>
      <rect x="168" y="212" width="3" height="34" fill="#f3c47e" opacity="0.2" />
      <rect x="192" y="212" width="2" height="42" fill="#f3c47e" opacity="0.14" />
      <rect x="224" y="212" width="3" height="28" fill="#f3c47e" opacity="0.18" />
      <rect x="256" y="212" width="2" height="38" fill="#f3c47e" opacity="0.12" />
      <rect x="76" y="210" width="4" height="46" fill="#ffdd96" opacity="0.2" />
      <rect x="334" y="210" width="3" height="32" fill="#ffdd96" opacity="0.16" />
      <ellipse cx="196" cy="262" rx="86" ry="9" fill="#e9b86c" opacity="0.09" />
    </g>
    <rect x="0" y="240" width="400" height="60" fill="#d8cbb8" opacity="0.08" />
    <rect x="0" y="268" width="400" height="32" fill="#e6dacb" opacity="0.06" />
  </svg>
)

const SceneTD = () => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="w8tdSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#15231c" />
        <stop offset="0.6" stopColor="#22382d" />
        <stop offset="1" stopColor="#2d473a" />
      </linearGradient>
      <radialGradient id="w8tdGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe4a1" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ffe4a1" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="300" fill="url(#w8tdSky)" />
    <g stroke="#8db79a" strokeOpacity="0.13" strokeWidth="1">
      {[40, 80, 120, 160, 200, 240, 280, 320, 360].map(x => (
        <line key={'v' + x} x1={x} y1="0" x2={x} y2="300" />
      ))}
      {[30, 60, 90, 120, 150, 180, 210, 240, 270].map(y => (
        <line key={'h' + y} x1="0" y1={y} x2="400" y2={y} />
      ))}
    </g>
    <path
      d="M-10 252 L74 252 L74 204 L172 204 L172 152 L296 152 L296 92 L410 92"
      fill="none"
      stroke="#c99a52"
      strokeWidth="12"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.5"
    />
    <path
      d="M-10 252 L74 252 L74 204 L172 204 L172 152 L296 152 L296 92 L410 92"
      fill="none"
      stroke="#f0cd88"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.65"
      strokeDasharray="8 10"
    />
    {[
      { x: 62, y: 224, c: '#4f8662' },
      { x: 160, y: 176, c: '#578f6a' },
      { x: 284, y: 124, c: '#c99a52' },
      { x: 214, y: 234, c: '#4f8662' },
    ].map((t, k) => (
      <g key={k}>
        <circle cx={t.x} cy={t.y} r="24" fill="url(#w8tdGlow)" opacity="0.55" />
        <rect x={t.x - 11} y={t.y - 11} width="22" height="22" rx="3" fill={t.c} stroke="#cfe2d2" strokeWidth="1.2" />
        <circle cx={t.x} cy={t.y} r="5.5" fill="#f7e6bb" opacity="0.9" />
        <path d={'M' + t.x + ' ' + (t.y - 16) + ' L' + t.x + ' ' + (t.y - 11)} stroke="#cfe2d2" strokeWidth="2" />
      </g>
    ))}
    <g>
      <circle cx="112" cy="252" r="4" fill="#e4b56c" />
      <circle cx="128" cy="252" r="4" fill="#e4b56c" opacity="0.85" />
      <circle cx="74" cy="216" r="4" fill="#d97a5f" />
      <circle cx="172" cy="182" r="4.5" fill="#e4b56c" />
      <circle cx="296" cy="120" r="4.5" fill="#d97a5f" />
    </g>
    <g>
      <rect x="18" y="18" width="118" height="9" rx="4.5" fill="#0d1913" opacity="0.75" />
      <rect x="18" y="18" width="78" height="9" rx="4.5" fill="#7fae8a" />
      <rect x="18" y="34" width="74" height="5" rx="2.5" fill="#0d1913" opacity="0.6" />
      <rect x="18" y="34" width="46" height="5" rx="2.5" fill="#d9a95a" />
      <circle cx="358" cy="24" r="7" fill="none" stroke="#d9a95a" strokeWidth="1.5" opacity="0.8" />
      <circle cx="358" cy="24" r="2.5" fill="#d9a95a" opacity="0.8" />
    </g>
    <rect x="0" y="0" width="400" height="300" fill="#0b1510" opacity="0.1" />
  </svg>
)

const SceneGPU = () => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="w8gpuSky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#191731" />
        <stop offset="1" stopColor="#2b2a4d" />
      </linearGradient>
      <linearGradient id="w8gpuDie" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3f446c" />
        <stop offset="1" stopColor="#23243c" />
      </linearGradient>
      <radialGradient id="w8gpuGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#8fd2f0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#8fd2f0" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="300" fill="url(#w8gpuSky)" />
    <circle cx="200" cy="158" r="132" fill="url(#w8gpuGlow)" opacity="0.4" />
    <g stroke="#7fb6d8" strokeOpacity="0.25" fill="none" strokeWidth="1.2">
      <path d="M18 58 H68 V96 H105" />
      <path d="M382 84 H332 V120 H295" />
      <path d="M28 246 H86 V208 H105" />
      <path d="M374 252 H318 V214 H295" />
      <path d="M150 18 V52 H170 V69" />
      <path d="M252 282 V248 H240 V231" />
      <path d="M18 160 H60 V150" />
      <path d="M382 170 H344 V150" />
    </g>
    <g>
      {[0, 1, 2, 3, 4, 5, 6, 7].map(n => (
        <g key={n} fill="#9c854a">
          <rect x="96" y={94 + n * 16} width="9" height="5" rx="1" />
          <rect x="295" y={94 + n * 16} width="9" height="5" rx="1" />
          <rect x={122 + n * 18} y="69" width="5" height="9" rx="1" />
          <rect x={122 + n * 18} y="222" width="5" height="9" rx="1" />
        </g>
      ))}
    </g>
    <rect x="105" y="78" width="190" height="144" rx="10" fill="#24253d" stroke="#8b7a4a" strokeWidth="2" />
    <rect x="119" y="92" width="162" height="116" rx="5" fill="url(#w8gpuDie)" stroke="#5d6b93" strokeWidth="1.2" />
    <g stroke="#7c8bb5" strokeOpacity="0.26" strokeWidth="1">
      <line x1="160" y1="92" x2="160" y2="208" />
      <line x1="200" y1="92" x2="200" y2="208" />
      <line x1="240" y1="92" x2="240" y2="208" />
      <line x1="119" y1="130" x2="281" y2="130" />
      <line x1="119" y1="168" x2="281" y2="168" />
    </g>
    <rect x="134" y="104" width="132" height="38" rx="3" fill="#2f3355" stroke="#7c8bb5" strokeWidth="1" />
    <g fill="#8fd2f0" opacity="0.65">
      <rect x="144" y="114" width="30" height="5" rx="2.5" />
      <rect x="144" y="125" width="52" height="5" rx="2.5" />
      <rect x="206" y="114" width="46" height="5" rx="2.5" opacity="0.6" />
      <rect x="206" y="125" width="24" height="5" rx="2.5" opacity="0.6" />
    </g>
    <g fill="#8fd2f0" opacity="0.4">
      <rect x="138" y="156" width="18" height="38" rx="2" />
      <rect x="161" y="164" width="18" height="30" rx="2" />
      <rect x="184" y="150" width="18" height="44" rx="2" />
      <rect x="207" y="172" width="18" height="22" rx="2" />
      <rect x="230" y="158" width="18" height="36" rx="2" />
      <rect x="253" y="166" width="18" height="28" rx="2" />
    </g>
    <circle cx="200" cy="150" r="3" fill="#a9e2f7" />
    <path d="M200 150 V196" stroke="#8fd2f0" strokeWidth="1.5" opacity="0.6" />
    <g>
      <rect x="300" y="40" width="68" height="8" rx="4" fill="#131228" opacity="0.8" />
      <rect x="300" y="40" width="44" height="8" rx="4" fill="#8fd2f0" opacity="0.75" />
      <rect x="300" y="53" width="68" height="4" rx="2" fill="#131228" opacity="0.6" />
      <rect x="300" y="53" width="56" height="4" rx="2" fill="#d9a95a" opacity="0.6" />
    </g>
    <rect x="0" y="0" width="400" height="300" fill="#080714" opacity="0.12" />
  </svg>
)

const SceneNPC = () => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="w8npcSky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#251c16" />
        <stop offset="1" stopColor="#3a2a1c" />
      </linearGradient>
      <radialGradient id="w8npcGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd08a" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffd08a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="400" height="300" fill="url(#w8npcSky)" />
    <circle cx="66" cy="54" r="92" fill="url(#w8npcGlow)" opacity="0.55" />
    <path d="M40 34 L62 34 L70 58 L32 58 Z" fill="#b9772f" opacity="0.85" />
    <rect x="49" y="12" width="4" height="22" fill="#6d4a2a" />
    <circle cx="51" cy="64" r="3" fill="#ffe1a4" opacity="0.8" />
    <rect x="250" y="34" width="110" height="92" rx="3" fill="#1a2430" opacity="0.65" />
    <rect x="250" y="34" width="110" height="92" rx="3" fill="none" stroke="#6a5539" strokeWidth="3" />
    <line x1="305" y1="34" x2="305" y2="126" stroke="#6a5539" strokeWidth="2" />
    <line x1="250" y1="80" x2="360" y2="80" stroke="#6a5539" strokeWidth="2" />
    <circle cx="292" cy="60" r="10" fill="#e8d9b8" opacity="0.18" />
    <g>
      <rect x="36" y="92" width="176" height="60" rx="12" fill="#f4e8cf" />
      <path d="M150 150 L164 170 L176 150 Z" fill="#f4e8cf" />
      <rect x="54" y="110" width="120" height="5" rx="2.5" fill="#b3966c" />
      <rect x="54" y="124" width="86" height="5" rx="2.5" fill="#c5ab84" />
    </g>
    <g>
      <rect x="198" y="174" width="168" height="60" rx="12" fill="#efe0c2" opacity="0.95" />
      <path d="M242 232 L232 252 L254 234 Z" fill="#efe0c2" />
      <rect x="216" y="192" width="126" height="5" rx="2.5" fill="#b3966c" />
      <rect x="216" y="206" width="92" height="5" rx="2.5" fill="#c5ab84" />
    </g>
    <g>
      <circle cx="322" cy="226" r="27" fill="#17110d" />
      <path d="M278 300 C280 264 300 250 322 250 C344 250 364 264 366 300 Z" fill="#17110d" />
      <circle cx="313" cy="222" r="2" fill="#f0b96a" opacity="0.8" />
      <circle cx="331" cy="222" r="2" fill="#f0b96a" opacity="0.8" />
    </g>
    <rect x="0" y="276" width="400" height="24" fill="#1c1410" opacity="0.8" />
    <circle cx="120" cy="88" r="2" fill="#f0c98a" opacity="0.5" />
    <circle cx="210" cy="72" r="1.5" fill="#f0c98a" opacity="0.4" />
    <rect x="0" y="0" width="400" height="300" fill="#0e0905" opacity="0.08" />
  </svg>
)

const SCENES = {
  1: SceneTram,
  2: SceneTD,
  3: SceneGPU,
  4: SceneNPC,
}

export const PhotoScene = ({ id, className = '', children }) => {
  const Scene = SCENES[id] || SceneTram
  return (
    <div className={cn('relative overflow-hidden rounded-[2px] bg-[#4a3f35]', className)}>
      <Scene />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 30px rgba(38,24,10,.4)',
          background: 'linear-gradient(180deg, rgba(255,246,224,.05), rgba(30,18,6,.14))',
        }}
      />
      {children}
    </div>
  )
}
