import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   V2 · 水彩晕染 —— 材质组件
   ------------------------------------------------------------
   色块：feTurbulence → feDisplacementMap → feGaussianBlur
   颜料：wet-on-wet，light 叠 base，边缘再补一圈深色沉着
   纪律：滤镜只套在装饰层的 <g> 上；任何文字都不进滤镜
   ============================================================ */

export const TONE_ORDER = ['indigo', 'ochre', 'sage', 'rouge']

export const TONE = {
  indigo: { base: '#4a6fa5', light: '#8aa6c7', deep: '#355079', tint: 'rgba(74,111,165,.10)' },
  ochre: { base: '#c08a5a', light: '#dbb18c', deep: '#95623a', tint: 'rgba(192,138,90,.11)' },
  sage: { base: '#8fa383', light: '#b6c4aa', deep: '#66795c', tint: 'rgba(143,163,131,.12)' },
  rouge: { base: '#c98a8a', light: '#e0b6b6', deep: '#a35f5f', tint: 'rgba(201,138,138,.11)' },
}

export const TONE_TEXT = {
  indigo: 'text-indigo-ink',
  ochre: 'text-ochre-ink',
  sage: 'text-sage-ink',
  rouge: 'text-rouge-ink',
}

const PIGMENT_CLASS = {
  indigo: 'pigment-indigo',
  ochre: 'pigment-ochre',
  sage: 'pigment-sage',
  rouge: 'pigment-rouge',
}

const TAG_CLASS = {
  indigo: 'tag-indigo',
  ochre: 'tag-ochre',
  sage: 'tag-sage',
  rouge: 'tag-rouge',
}

const FILTER_ID = { a: 'wc-a', b: 'wc-b', c: 'wc-c' }

export const toneAt = (i) => TONE_ORDER[((i % 4) + 4) % 4]

/* ---------------- 全站滤镜定义：挂一次，不能 display:none ---------------- */
export const WatercolorDefs = () => (
  <svg
    aria-hidden
    focusable="false"
    width="0"
    height="0"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
  >
    <defs>
      <filter id="wc-a" x="-32%" y="-32%" width="164%" height="164%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves="4" seed="8" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="36" xChannelSelector="R" yChannelSelector="G" result="shape" />
        <feGaussianBlur in="shape" stdDeviation="1.9" />
      </filter>
      <filter id="wc-b" x="-36%" y="-36%" width="172%" height="172%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.014 0.021" numOctaves="3" seed="19" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="48" xChannelSelector="R" yChannelSelector="G" result="shape" />
        <feGaussianBlur in="shape" stdDeviation="2.3" />
      </filter>
      <filter id="wc-c" x="-32%" y="-32%" width="164%" height="164%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.019 0.027" numOctaves="3" seed="41" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="27" xChannelSelector="R" yChannelSelector="G" result="shape" />
        <feGaussianBlur in="shape" stdDeviation="1.1" />
      </filter>
      <filter id="wc-soft" x="-38%" y="-80%" width="176%" height="260%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.032 0.06" numOctaves="2" seed="13" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="shape" />
        <feGaussianBlur in="shape" stdDeviation="1.15" />
      </filter>
    </defs>
  </svg>
)

/* ---------------- 一团水彩 ----------------
   viewBox 280×220，形体外缘离画布留 30px 左右余量，
   滤镜与模糊的溢出不会再被 svg 边界硬切。 */
export const Wash = ({
  tone = 'indigo',
  variant = 'a',
  className = '',
  style,
  opacity = 1,
}) => {
  const t = TONE[tone] || TONE.indigo
  const filter = FILTER_ID[variant] || FILTER_ID.a

  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 280 220"
      preserveAspectRatio="none"
      className={cn('wc-wash pointer-events-none block select-none', className)}
      style={{ opacity, ...style }}
    >
      <g filter={`url(#${filter})`}>
        {variant === 'b' ? (
          <>
            <ellipse cx="144" cy="110" rx="104" ry="63" fill={t.base} opacity=".24" transform="rotate(-7 144 110)" />
            <ellipse cx="121" cy="120" rx="62" ry="46" fill={t.light} opacity=".23" />
            <ellipse cx="166" cy="94" rx="44" ry="33" fill={t.base} opacity=".12" />
            <ellipse cx="144" cy="110" rx="99" ry="58" fill="none" stroke={t.deep} strokeWidth="6" opacity=".19" transform="rotate(-7 144 110)" />
          </>
        ) : variant === 'c' ? (
          <>
            <ellipse cx="127" cy="100" rx="76" ry="66" fill={t.base} opacity=".23" />
            <ellipse cx="167" cy="126" rx="68" ry="51" fill={t.light} opacity=".24" />
            <ellipse cx="149" cy="116" rx="49" ry="39" fill={t.base} opacity=".13" />
            <ellipse cx="127" cy="100" rx="71" ry="61" fill="none" stroke={t.deep} strokeWidth="5.5" opacity=".2" />
            <ellipse cx="167" cy="126" rx="63" ry="46" fill="none" stroke={t.deep} strokeWidth="4" opacity=".14" />
          </>
        ) : (
          <>
            <ellipse cx="145" cy="112" rx="98" ry="72" fill={t.base} opacity=".23" />
            <ellipse cx="126" cy="104" rx="62" ry="50" fill={t.light} opacity=".24" />
            <ellipse cx="155" cy="94" rx="44" ry="32" fill={t.base} opacity=".12" />
            <ellipse cx="145" cy="112" rx="93" ry="67" fill="none" stroke={t.deep} strokeWidth="6" opacity=".19" />
          </>
        )}

        {/* 颜料在湿面上沉下来的深色斑 */}
        <ellipse cx="178" cy="138" rx="25" ry="17" fill={t.deep} opacity=".07" />
        <ellipse cx="112" cy="82" rx="18" ry="13" fill={t.deep} opacity=".06" />
      </g>

      {/* 纸上的飞点：不进滤镜，保持清楚 */}
      <ellipse cx="54" cy="72" rx="2.2" ry="1.6" fill={t.base} opacity=".33" transform="rotate(22 54 72)" />
      <ellipse cx="78" cy="52" rx="1.3" ry="1" fill={t.deep} opacity=".32" transform="rotate(-18 78 52)" />
      <ellipse cx="226" cy="58" rx="2.4" ry="1.7" fill={t.base} opacity=".28" transform="rotate(38 226 58)" />
      <ellipse cx="234" cy="148" rx="1.6" ry="1.2" fill={t.deep} opacity=".28" transform="rotate(-25 234 148)" />
      <ellipse cx="206" cy="176" rx="2" ry="1.4" fill={t.base} opacity=".22" transform="rotate(10 206 176)" />
    </svg>
  )
}

/* ---------------- 纸卡：晕染从角上/标题后面渗出来 ---------------- */
export const Card = ({
  tone = 'indigo',
  variant = 'a',
  wash = true,
  washClass = 'absolute -right-9 -top-12 h-[154px] w-[196px]',
  washOpacity = 0.95,
  hover = false,
  className = '',
  children,
  ...rest
}) => (
  <div
    {...rest}
    className={cn('wc-card relative isolate overflow-hidden', hover && 'wc-card-hover', className)}
  >
    {wash && <Wash tone={tone} variant={variant} opacity={washOpacity} className={washClass} />}
    <div className="relative z-[1] h-full">{children}</div>
  </div>
)

/* ---------------- 一条会渗开一点的细线（细线不用滤镜，用 SVG path） ---------------- */
const RULE_STROKE = {
  ink: '#d8d0c2',
  indigo: '#b3c3d8',
  ochre: '#dcc3ab',
  sage: '#c3ceb8',
  rouge: '#e0c1c1',
}

export const Rule = ({ tone = 'ink', className = '', w = 1.15 }) => (
  <svg
    aria-hidden
    focusable="false"
    viewBox="0 0 320 8"
    preserveAspectRatio="none"
    className={cn('block h-[8px] w-full min-w-0', className)}
  >
    <path
      d="M1 4.8 C 42 3.3, 82 5.9, 128 4.3 S 218 3.4, 258 5.0 S 302 3.9, 319 4.4"
      fill="none"
      stroke={RULE_STROKE[tone] || RULE_STROKE.ink}
      strokeWidth={w}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* ---------------- 标题下的一笔颜色（薄，走 path，不用滤镜） ---------------- */
export const Swash = ({ tone = 'ochre', className = '', opacity = 1 }) => {
  const t = TONE[tone] || TONE.ochre
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 160 14"
      preserveAspectRatio="none"
      className={cn('block h-[11px] w-full', className)}
      style={{ opacity }}
    >
      <path
        d="M2 7.4 C 28 4.5 47 8.8 71 6.4 C 99 3.8 126 8.0 158 5.0 L 157 9.2 C 128 11.8 98 8.1 73 10.6 C 47 13.0 24 10.0 3 11.4 Z"
        fill={t.base}
        opacity=".30"
      />
      <path
        d="M3 8.5 C 33 6.1 62 9.4 91 7.0 C 118 4.9 139 7.8 157 6.4"
        fill="none"
        stroke={t.deep}
        strokeWidth="1"
        opacity=".30"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* ---------------- 小颜料点 ---------------- */
export const Pigment = ({ tone = 'indigo', className = 'h-[7px] w-[7px]' }) => (
  <span
    aria-hidden
    className={cn('pigment inline-block shrink-0', PIGMENT_CLASS[tone] || PIGMENT_CLASS.indigo, className)}
  />
)

export const Cluster = ({ tones = ['indigo', 'ochre', 'sage'], className = '' }) => (
  <span aria-hidden className={cn('inline-flex items-center', className)}>
    {tones.map((tone, i) => (
      <Pigment
        key={`${tone}-${i}`}
        tone={tone}
        className={cn('h-[6px] w-[6px]', i > 0 && '-ml-[3px]', i % 2 === 0 ? 'rotate-[-14deg]' : 'rotate-[22deg]')}
      />
    ))}
  </span>
)

/* ---------------- 标签 / 平台 / 小按钮 ---------------- */
export const Tag = ({ tone = 'indigo', children, className = '' }) => (
  <span
    className={cn(
      'tag inline-flex items-center px-2 py-[1px] text-[11px] leading-[1.65]',
      TAG_CLASS[tone] || TAG_CLASS.indigo,
      className,
    )}
  >
    {children}
  </span>
)

export const Plat = ({ p }) => {
  const bili = p === 'bili'
  return (
    <span
      className={cn(
        'tag inline-flex items-center gap-1.5 px-2 py-[1px] text-[10.5px] font-medium leading-[1.6]',
        bili ? 'tag-indigo' : 'tag-rouge',
      )}
    >
      <Pigment tone={bili ? 'indigo' : 'rouge'} className="h-[4px] w-[4px]" />
      {bili ? 'B站' : '抖音'}
    </span>
  )
}

export const Btn = ({ primary = false, small = false, className = '', children, ...p }) => (
  <button
    {...p}
    className={cn(
      'relative isolate inline-flex items-center justify-center gap-1.5 whitespace-nowrap',
      small ? 'px-2.5 py-[4px] text-[12px]' : 'px-4 py-[8px] text-[13px]',
      primary ? 'btn-brush' : 'btn-quiet',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 输入框 ---------------- */
export const Field = ({ icon, className = '', inputClassName = '', ...p }) => (
  <div className={cn('relative min-w-0 flex-1', className)}>
    {icon && (
      <span className="pointer-events-none absolute left-3.5 top-1/2 z-[2] -translate-y-1/2 text-ink-faint">
        {icon}
      </span>
    )}
    <input
      {...p}
      className={cn(
        'wc-field w-full py-[11px] text-[13.5px] leading-[1.6]',
        icon ? 'pl-10 pr-4' : 'px-4',
        inputClassName,
      )}
    />
  </div>
)

/* ---------------- 小节标题 ---------------- */
export const Sec = ({ t, aside, tone = 'indigo', className = '' }) => (
  <div className={cn('mb-4 flex items-center gap-3', className)}>
    <span className="flex shrink-0 items-center gap-2">
      <Pigment tone={tone} className="h-[7px] w-[7px]" />
      <span className="text-[11.5px] font-semibold tracking-[0.09em] text-ink-soft">{t}</span>
    </span>
    <Rule tone={tone} className="flex-1" />
    {aside && <span className="serif shrink-0 text-[11px] italic text-ink-mute">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts, tone = 'indigo', eyebrow = 'WATERCOLOR NOTES', className = '' }) => (
  <header className={cn('relative mb-8', className)}>
    <div className="flex items-start justify-between gap-8">
      <div className="min-w-0">
        <div className="mb-2.5 flex items-center gap-2.5">
          <Cluster tones={[tone, 'ochre', 'sage']} />
          <span className="eyebrow">收藏夹知识库 · {eyebrow}</span>
        </div>
        <h1 className="serif text-[28px] font-medium leading-[1.3] tracking-[-0.015em] text-ink">{t}</h1>
        <p className="mt-2 max-w-[660px] text-[13px] leading-[1.9] text-ink-mute">{sub}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
    </div>
    <Rule tone={tone} className="mt-5 opacity-80" />
  </header>
)

/* ---------------- 任务进度：一条颜料痕 ---------------- */
export const Bar = ({ v = 0, tone = 'indigo', run = false, className = '' }) => {
  const t = TONE[tone] || TONE.indigo
  return (
    <div className={cn('paint-track relative h-[9px] w-full overflow-hidden', className)}>
      <span
        className={cn('paint-strip absolute inset-y-0 left-0 block', run && 'paint-run')}
        style={{
          width: `${Math.max(0, Math.min(100, v))}%`,
          background: `linear-gradient(90deg, ${t.base}, ${t.light})`,
        }}
      />
    </div>
  )
}

/* ---------------- 总览页那张「薄雾电车」代表帧 ----------------
   线稿是干的、颜色是湿的：线稿绝不套滤镜。 */
export const TramScene = ({ className = '' }) => (
  <div className={cn('relative h-full w-full overflow-hidden', className)}>
    <div
      className="absolute inset-0"
      style={{ background: 'linear-gradient(162deg, #fdfaf1 0%, #f8f2e6 54%, #f2ece0 100%)' }}
    />
    <Wash tone="indigo" variant="a" opacity={0.95} className="absolute -right-12 -top-16 h-[270px] w-[340px]" />
    <Wash tone="sage" variant="c" opacity={0.72} className="absolute -bottom-24 -left-16 h-[220px] w-[280px]" />
    <Wash tone="ochre" variant="b" opacity={0.82} className="absolute -bottom-[76px] left-[30%] h-[210px] w-[250px]" />
    <Wash tone="rouge" variant="a" opacity={0.55} className="absolute left-[20%] top-[10%] h-[96px] w-[120px]" />

    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 600 340"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="absolute inset-0 block h-full w-full"
    >
      <g stroke="#3a3a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity=".30">
        <path d="M0 244 C 88 239, 170 246, 248 242 S 406 238, 480 243 S 556 241, 600 239" vectorEffect="non-scaling-stroke" />
        <path d="M366 242 L366 146 L420 146 L420 132 L512 132 L512 242" opacity=".7" vectorEffect="non-scaling-stroke" />
        <path d="M380 164 L410 164 M380 182 L410 182 M380 200 L410 200 M438 156 L452 156 M470 156 L496 156 M438 180 L452 180 M470 180 L496 180" opacity=".55" vectorEffect="non-scaling-stroke" />
        <path d="M58 233 L58 191 Q58 181 70 181 L204 181 Q216 181 220 193 L224 233" vectorEffect="non-scaling-stroke" />
        <path d="M64 183 L216 183" opacity=".6" vectorEffect="non-scaling-stroke" />
        <path d="M80 191 L136 191 L136 214 L80 214 Z M150 191 L202 191 L202 214 L150 214 Z" opacity=".7" vectorEffect="non-scaling-stroke" />
        <path d="M59 233 L224 233" vectorEffect="non-scaling-stroke" />
        <circle cx="99" cy="235" r="8" opacity=".8" vectorEffect="non-scaling-stroke" />
        <circle cx="189" cy="235" r="8" opacity=".8" vectorEffect="non-scaling-stroke" />
        <path d="M110 181 L126 163 L168 163 L186 181" opacity=".65" vectorEffect="non-scaling-stroke" />
        <path d="M146 163 L146 150 M124 150 L169 150" opacity=".55" vectorEffect="non-scaling-stroke" />
        <path d="M0 92 C 132 79, 266 100, 384 86 S 548 78, 600 88" opacity=".45" vectorEffect="non-scaling-stroke" />
        <path d="M0 73 C 150 61, 292 80, 430 68 S 560 62, 600 70" opacity=".3" vectorEffect="non-scaling-stroke" />
        <path d="M484 242 L484 128 Q484 117 496 117" opacity=".65" vectorEffect="non-scaling-stroke" />
        <path d="M496 118 Q516 118 520 138" opacity=".6" vectorEffect="non-scaling-stroke" />
        <circle cx="521" cy="143" r="3.4" opacity=".8" vectorEffect="non-scaling-stroke" />
        <path d="M254 242 L250 207 M250 207 L238 207" opacity=".45" vectorEffect="non-scaling-stroke" />
      </g>
      <g stroke="#3a3a3a" strokeWidth="1.1" strokeLinecap="round" opacity=".20">
        <path d="M296 268 C 342 262, 390 270, 438 264" vectorEffect="non-scaling-stroke" />
        <path d="M92 265 C 136 259, 186 268, 228 263" vectorEffect="non-scaling-stroke" />
        <path d="M166 279 C 226 272, 292 281, 352 275" vectorEffect="non-scaling-stroke" />
      </g>
      <g fill="#3a3a3a" opacity=".24">
        <ellipse cx="92" cy="286" rx="2.2" ry="1.2" />
        <ellipse cx="334" cy="296" rx="2.8" ry="1.3" />
        <ellipse cx="478" cy="283" rx="1.8" ry="1.1" />
      </g>
    </svg>

    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(180deg, rgba(253,250,243,.14) 0%, transparent 46%, rgba(253,250,243,.24) 100%)',
      }}
    />
  </div>
)

/* ---------------- 通用抽象封面（非 1 号条目） ---------------- */
export const StudyCover = ({ tone = 'sage', label, className = '' }) => {
  const nextTone = TONE[tone] ? TONE_ORDER[(TONE_ORDER.indexOf(tone) + 2) % 4] : 'ochre'
  const t = TONE[tone] || TONE.sage
  return (
    <div className={cn('relative h-full w-full overflow-hidden', className)}>
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(158deg, #fdfbf4 0%, #f8f3e8 100%)' }}
      />
      <Wash tone={tone} variant="b" opacity={0.85} className="absolute -right-12 -top-12 h-[210px] w-[260px]" />
      <Wash tone={nextTone} variant="c" opacity={0.7} className="absolute -bottom-16 -left-12 h-[180px] w-[230px]" />
      <svg
        aria-hidden
        focusable="false"
        viewBox="0 0 300 200"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="absolute inset-0 block h-full w-full"
      >
        <g stroke="#3a3a3a" strokeWidth="1.2" strokeLinecap="round" opacity=".22">
          <path d="M28 46 C 82 34, 142 54, 196 42 S 262 34, 286 42" vectorEffect="non-scaling-stroke" />
          <path d="M28 154 C 92 146, 146 160, 208 150 S 266 144, 286 150" vectorEffect="non-scaling-stroke" />
          <path d="M54 132 L54 76 Q54 68 64 68 L94 68 Q104 68 104 78 L104 132" opacity=".6" vectorEffect="non-scaling-stroke" />
          <path d="M122 132 L122 96 L174 96 L174 132 M196 132 L196 60 L224 60 L224 132" opacity=".45" vectorEffect="non-scaling-stroke" />
          <path d="M70 86 L88 86 M70 100 L88 100 M138 108 L158 108 M210 74 L210 118" opacity=".5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <span
        className="serif absolute bottom-7 right-7 text-[42px] italic leading-none"
        style={{ color: t.deep, opacity: 0.22 }}
      >
        {label || 'wet'}
      </span>
    </div>
  )
}
