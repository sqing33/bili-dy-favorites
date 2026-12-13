import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   洛可可的三种语言
   ① 卷草 + 贝壳（Rocaille / ShellMark）
   ② 椭圆浮雕（OvalSeal / CameoArt）
   ③ 极细双金线（Paper / DoubleRules / Flourish）
   ============================================================ */

export const Rocaille = ({ className = '', width = 96, height = 72 }) => (
  <svg
    viewBox="0 0 96 72"
    width={width}
    height={height}
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M6 59c13 1 21-6 23-17 2-10-6-19-16-17-8 2-11 11-6 16 4 3 10 1 10-4 0-3-3-5-6-4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M90 12c-12-1-20 7-23 17-2 10 5 17 13 17 7 0 11-6 9-11-2-5-8-6-11-2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M48 5c-7 9-11 20-11 32M48 5c7 9 11 20 11 32M48 5v32" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M30 37c5 4 11 6 18 6s13-2 18-6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M27 44c6 5 13 8 21 8s15-3 21-8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".62" />
    <path d="M48 52c-3 5-6 8-11 12M48 52c3 5 6 8 11 12" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".72" />
    <circle cx="48" cy="3" r="1.7" fill="currentColor" opacity=".72" />
  </svg>
)

export const ShellMark = ({ className = '', width = 48, height = 32 }) => (
  <svg
    viewBox="0 0 48 32"
    width={width}
    height={height}
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M24 29C22 21 19 12 13 4M24 29C23 18 23 10 24 2M24 29C26 21 29 12 35 4M24 29C28 22 34 16 42 11M24 29C20 22 14 16 6 11" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M14 29c3 2 6 3 10 3s7-1 10-3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".72" />
    <path d="M5 11c5-6 12-9 19-9s14 3 19 9" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".48" />
  </svg>
)

export const Acanthus = ({ className = '', size = 17 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path d="M12 21c0-5 1-9 4-13 1.3 3 1.2 5.9-.2 8.3 2.3-1.4 4.2-3.8 4.9-7.1" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 21c0-4.2-1.3-7.8-4.1-11.1-1.2 2.9-.9 5.7.8 8-1.7-.8-3.2-2.3-4.1-4.4" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.8 21c1.5-2.2 4-3 8.4 0" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" opacity=".7" />
  </svg>
)

export const Flourish = ({ className = '' }) => (
  <svg viewBox="0 0 176 20" width="176" height="20" fill="none" aria-hidden="true" className={className}>
    <path d="M1 10h48c6 0 8-5 13-7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M175 10h-48c-6 0-8-5-13-7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M58 10c4-6 9-8 13-8 4 0 6 2 6 5 0 2-2 4-5 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M118 10c-4-6-9-8-13-8-4 0-6 2-6 5 0 2 2 4 5 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <ellipse cx="88" cy="10" rx="9" ry="3.4" stroke="currentColor" strokeWidth="1" />
    <path d="M88 2v4M88 14v4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".65" />
  </svg>
)

/* ---------- 纸面卡片：双线内框 / 贝壳角 ---------- */
export const Paper = ({
  children,
  className = '',
  frame = true,
  shell = false,
  frameClass = '',
  frameSoftClass = '',
  ...rest
}) => (
  <div className={cn('ro-card relative', className)} {...rest}>
    {frame && (
      <>
        <span aria-hidden className={cn('ro-innerline pointer-events-none absolute inset-[7px]', frameClass)} />
        <span aria-hidden className={cn('ro-innerline-soft pointer-events-none absolute inset-[10px]', frameSoftClass)} />
      </>
    )}
    {shell && (
      <Rocaille className="pointer-events-none absolute bottom-1 right-2 h-10 w-10 text-gold/35" />
    )}
    {children}
  </div>
)

/* ---------- 双金线：一条略亮，一条退远 ---------- */
export const DoubleLine = ({ className = '' }) => (
  <span aria-hidden className={cn('block', className)}>
    <span className="block h-px w-full bg-gold/30" />
    <span className="mt-[3px] block h-px w-full bg-gold/15" />
  </span>
)

/* ---------- 按钮 ---------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...rest }) => (
  <button
    type="button"
    {...rest}
    className={cn(
      'ro-soft-focus inline-flex items-center justify-center gap-1.5 font-medium transition-all duration-200',
      small ? 'px-3 py-1 text-[12px]' : 'px-[15px] py-[7px] text-[13px]',
      primary ? 'ro-btn-primary' : 'ro-btn-ghost',
      className
    )}
  >
    {children}
  </button>
)

/* ---------- 页头 ---------- */
export const Head = ({ t, sub, kicker, acts, className = '' }) => (
  <header className={cn('relative mb-8', className)}>
    <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
      <div className="min-w-0">
        <div className="mb-3 flex items-center gap-2.5">
          <ShellMark className="h-[12px] w-[18px] shrink-0 text-gold/80" width={18} height={12} />
          <span className="text-[12px] uppercase tracking-[0.22em] text-gold-dim">{kicker}</span>
        </div>
        <h1 className="font-serif text-[27px] font-medium leading-[1.38] tracking-[0.01em] text-ink sm:text-[30px]">
          {t}
        </h1>
        {sub && <p className="mt-2 max-w-[640px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>}
      </div>
      {acts && <div className="flex shrink-0 flex-wrap items-center gap-2 pt-1">{acts}</div>}
    </div>
    <div className="mt-6 flex items-center gap-2.5" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/30 to-gold/25" />
      <span className="h-px w-9 bg-gold/15" />
      <Rocaille className="h-[22px] w-[30px] shrink-0 text-gold/55" width={30} height={22} />
      <span className="h-px w-9 bg-gold/15" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/30 to-gold/25" />
    </div>
  </header>
)

/* ---------- 小节标题 ---------- */
export const Sec = ({ t, aside, className = '' }) => (
  <div className={cn('mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5', className)}>
    <ShellMark className="h-[11px] w-[17px] shrink-0 text-gold/75" width={17} height={11} />
    <span className="text-[12.5px] font-medium tracking-[0.15em] text-ink-soft">{t}</span>
    <span className="h-px min-w-[22px] flex-1 bg-gradient-to-r from-gold/35 via-gold/15 to-transparent" />
    {aside && <span className="shrink-0 text-[12px] text-ink-mute">{aside}</span>}
  </div>
)

/* ---------- 椭圆小章 ---------- */
export const OvalSeal = ({ children, className = '' }) => (
  <span className={cn('ro-oval-seal inline-flex items-center justify-center', className)}>
    {children}
  </span>
)

/* ============================================================
   hero 的椭圆 cameo：园亭 / 贝壳 / 卷草，全部线条与浅色洗
   ============================================================ */
export const CameoArt = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '')
  const sky = `cameo-sky-${uid}`
  const glow = `cameo-glow-${uid}`
  const clip = `cameo-clip-${uid}`

  return (
    <svg viewBox="0 0 320 404" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={sky} x1="160" y1="26" x2="160" y2="366" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d7e3ea" stopOpacity=".82" />
          <stop offset=".55" stopColor="#eef1e8" />
          <stop offset="1" stopColor="#f7eee2" />
        </linearGradient>
        <radialGradient id={glow} cx="0" cy="0" r="1" gradientTransform="translate(222 120) rotate(90) scale(66)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f2d9d4" stopOpacity=".9" />
          <stop offset="1" stopColor="#f2d9d4" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <ellipse cx="160" cy="198" rx="127" ry="170" />
        </clipPath>
      </defs>

      {/* 双层椭圆浮雕 */}
      <ellipse cx="160" cy="198" rx="144" ry="188" fill="#fffaf3" fillOpacity=".52" stroke="#b08d4f" strokeOpacity=".30" />
      <ellipse cx="160" cy="198" rx="137" ry="181" stroke="#b08d4f" strokeOpacity=".42" strokeWidth="1" />
      <ellipse cx="160" cy="198" rx="127" ry="170" stroke="#c9a96a" strokeOpacity=".52" strokeWidth="1" />
      <ellipse cx="160" cy="198" rx="120" ry="162" stroke="#b08d4f" strokeOpacity=".16" strokeWidth="1" />

      <g clipPath={`url(#${clip})`}>
        <rect x="33" y="28" width="254" height="340" fill={`url(#${sky})`} />
        <rect x="33" y="28" width="254" height="340" fill={`url(#${glow})`} />
        <ellipse cx="222" cy="120" rx="42" ry="49" fill="#f2d9d4" fillOpacity=".48" />
        <ellipse cx="222" cy="120" rx="53" ry="60" stroke="#b08d4f" strokeOpacity=".16" />

        {/* 远景山丘与地面 */}
        <path d="M33 232c39-35 87-41 128-23 42 18 82 10 126-20v179H33V232Z" fill="#e7ede1" />
        <path d="M33 276c43-28 82-21 125-3 39 16 86 13 129-15v110H33V276Z" fill="#cdd8c8" fillOpacity=".6" />
        <path d="M33 315c55-18 99-6 148 1 36 5 70 0 106-13v65H33v-53Z" fill="#f2d9d4" fillOpacity=".38" />
        <path d="M33 288c53-22 101-9 145 0 37 8 72 3 109-14" stroke="#b08d4f" strokeOpacity=".24" />

        {/* 中央园亭 */}
        <path d="M93 266v-58c0-38 30-68 67-68s67 30 67 68v58" stroke="#b08d4f" strokeOpacity=".62" />
        <path d="M108 266v-53c0-29 23-53 52-53s52 24 52 53v53" stroke="#b08d4f" strokeOpacity=".28" strokeDasharray="2 6" />
        <path d="M83 267h154M99 272h122" stroke="#b08d4f" strokeOpacity=".34" />
        <ellipse cx="160" cy="216" rx="35" ry="46" fill="#fffaf3" fillOpacity=".22" stroke="#b08d4f" strokeOpacity=".28" />
        <path d="M160 178v75M138 219h44" stroke="#b08d4f" strokeOpacity=".2" />

        {/* 两侧卷草：细茎与叶 */}
        <path d="M75 267c-8-37 1-78 25-109M245 267c8-37-1-78-25-109" stroke="#8d6f3e" strokeOpacity=".46" />
        <path d="M92 194c-8-7-15-8-24-5M80 225c-10-2-18 1-24 7M93 161c2-10-1-18-8-25M228 194c8-7 15-8 24-5M240 225c10-2 18 1 24 7M227 161c-2-10 1-18 8-25" stroke="#8d6f3e" strokeOpacity=".40" strokeLinecap="round" />
        <path d="M70 250c-10 1-17-2-22-8M250 250c10 1 17-2 22-8" stroke="#8d6f3e" strokeOpacity=".28" strokeLinecap="round" />
        <circle cx="257" cy="78" r="3" fill="#c9a96a" fillOpacity=".45" />
        <circle cx="73" cy="111" r="2" fill="#b08d4f" fillOpacity=".32" />

        {/* 顶部垂花与帷幔 */}
        <path d="M38 58c22 9 29 25 22 44 17-2 27 7 32 22 12-12 25-10 35 4" stroke="#b08d4f" strokeOpacity=".23" />
        <path d="M282 58c-22 9-29 25-22 44-17-2-27 7-32 22-12-12-25-10-35 4" stroke="#b08d4f" strokeOpacity=".23" />
        <path d="M160 44v30M137 52c4-10 12-16 23-17 11 1 19 7 23 17" stroke="#b08d4f" strokeOpacity=".48" />
        <path d="M143 52c4 7 10 11 17 11s13-4 17-11" stroke="#b08d4f" strokeOpacity=".34" />

        {/* 底部贝壳 */}
        <g transform="translate(160 330)" stroke="#b08d4f" fill="none">
          <path d="M-75 33C-55 11-28-3 0-7c28 4 55 18 75 40" strokeOpacity=".66" />
          <path d="M-62 33C-45 18-23 8 0 6c23 2 45 12 62 27" strokeOpacity=".42" />
          <path d="M0 34V-4M-27 34-10 3M27 34 10 3M-48 34-29 12M48 34 29 12" strokeOpacity=".46" />
          <path d="M-72 35c21 8 47 11 72 11s51-3 72-11M-64 26c18 6 41 9 64 9s46-3 64-9" strokeOpacity=".34" />
        </g>
        <path d="M55 358c25 10 66 15 105 15s80-5 105-15" stroke="#b08d4f" strokeOpacity=".18" />
      </g>

      {/* 外圈小卷草 */}
      <path d="M8 198c9-4 14-13 12-23-1-8-7-12-13-11-5 1-8 6-5 10 2 3 6 2 7-1M312 198c-9-4-14-13-12-23 1-8 7-12 13-11 5 1 8 6 5 10-2 3-6 2-7-1" stroke="#b08d4f" strokeOpacity=".4" strokeLinecap="round" />
      <path d="M118 11c11-8 24-11 42-11 18 0 31 3 42 11" stroke="#b08d4f" strokeOpacity=".35" strokeLinecap="round" />
      <circle cx="160" cy="200" r="132" stroke="#b08d4f" strokeOpacity=".08" strokeDasharray="1 7" />
    </svg>
  )
}

/* ============================================================
   横向小舞台：最近入库的视觉位，避免复制 hero 的 cameo
   ============================================================ */
export const StageArt = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '')
  const sky = `stage-sky-${uid}`
  const shade = `stage-shade-${uid}`

  return (
    <svg viewBox="0 0 900 300" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={sky} x1="450" y1="0" x2="450" y2="300" gradientUnits="userSpaceOnUse">
          <stop stopColor="#eaf0f1" />
          <stop offset=".62" stopColor="#f5efe4" />
          <stop offset="1" stopColor="#f2d9d4" />
        </linearGradient>
        <radialGradient id={shade} cx="0" cy="0" r="1" gradientTransform="translate(666 106) rotate(90) scale(100)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d7e3ea" stopOpacity=".8" />
          <stop offset="1" stopColor="#d7e3ea" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="900" height="300" fill={`url(#${sky})`} />
      <rect width="900" height="300" fill={`url(#${shade})`} />
      <ellipse cx="666" cy="104" rx="68" ry="68" fill="#f2d9d4" fillOpacity=".45" />
      <path d="M0 220c122-58 248-48 378-6 156 51 281 35 522-37v123H0V220Z" fill="#dfe8db" />
      <path d="M0 252c171-42 329-5 469 11 143 17 275-5 431-35v72H0v-48Z" fill="#cdd8c8" fillOpacity=".56" />
      <path d="M0 231c133-51 260-43 390-1 154 50 300 26 510-39" stroke="#b08d4f" strokeOpacity=".23" />

      {/* 中央拱门与帷幕 */}
      <path d="M332 251V178c0-79 46-133 118-133s118 54 118 133v73" stroke="#b08d4f" strokeOpacity=".46" />
      <path d="M352 251V181c0-65 39-111 98-111s98 46 98 111v70" stroke="#b08d4f" strokeOpacity=".22" strokeDasharray="2 7" />
      <path d="M29 17c47 5 77 38 83 88 17-16 35-12 50 7 20-27 45-25 66-2 35-32 68-27 94 14" stroke="#b08d4f" strokeOpacity=".22" />
      <path d="M871 17c-47 5-77 38-83 88-17-16-35-12-50 7-20-27-45-25-66-2-35-32-68-27-94 14" stroke="#b08d4f" strokeOpacity=".22" />
      <path d="M88 188c-20-40-17-81 10-118M812 188c20-40 17-81-10-118" stroke="#8d6f3e" strokeOpacity=".35" />
      <path d="M78 121c-14-5-23-2-30 8M100 154c-15 0-25 6-30 17M822 121c14-5 23-2 30 8M800 154c15 0 25 6 30 17" stroke="#8d6f3e" strokeOpacity=".32" strokeLinecap="round" />

      {/* 楣头小贝壳 */}
      <g transform="translate(450 26)" stroke="#b08d4f" strokeOpacity=".42" fill="none">
        <path d="M-30 10C-21-5-10-11 0-12c10 1 21 7 30 22" />
        <path d="M0 12V-12M-15 11-6-7M15 11 6-7" />
        <path d="M-26 14c8 4 17 6 26 6s18-2 26-6" />
      </g>

      {/* 几何化远景线条 */}
      <path d="M482 251v-60M420 251v-48M540 251v-48" stroke="#b08d4f" strokeOpacity=".17" />
      <circle cx="199" cy="104" r="2.5" fill="#b08d4f" fillOpacity=".4" />
      <circle cx="725" cy="72" r="2" fill="#b08d4f" fillOpacity=".3" />
      <path d="M0 258h900" stroke="#b08d4f" strokeOpacity=".18" />
      <path d="M90 276c64 7 121 10 168 10M642 286c81-2 153-9 213-20" stroke="#b08d4f" strokeOpacity=".16" />
    </svg>
  )
}
