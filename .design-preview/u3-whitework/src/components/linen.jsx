import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   U3 · 白绣亚麻 Whitework Embroidery —— 材质构件
   全站只有一个米白（三个曝光：底布 / 补钉 / 凹槽），没有任何彩色填充。
   结构全部由白色绣线表达：
     ① .ww-hem    扇贝形 eyelet 镂空边   —— 每张卡片抬头下沿
     ② .ww-band   缎面绣抬头带           —— 每张卡片抬头底
     ③ .ww-draw   抽纱镂空分隔           —— 每张卡片抬头与正文之间
     ④ .ww-knot   法式结                 —— 全站项目符号 / 角饰 / 状态点
     ⑤ .ww-satin  缎面绣短棒             —— 规尺 / 进度 / 导航指示
   层级只靠凸起质感 + 针脚密度 + 柔和阴影。
   ============================================================ */

export function pad(n) {
  return String(n).padStart(2, '0')
}

/* ---------- ① 扇贝镂空边 ---------- */
export function Hem({ sm, className }) {
  return <span aria-hidden className={cn('block', sm ? 'ww-hem-sm' : 'ww-hem', className)} />
}

/* ---------- ③ 抽纱镂空 ---------- */
export function Draw({ className }) {
  return <span aria-hidden className={cn('ww-draw block', className)} />
}

/* ---------- ④ 法式结 ---------- */
export function Knot({ open, className }) {
  return (
    <span
      aria-hidden
      className={cn('block h-[7px] w-[7px] shrink-0', open ? 'ww-knot-open' : 'ww-knot', className)}
    />
  )
}

/* ---------- ⑤ 缎面绣短棒 ---------- */
export function Satin({ className }) {
  return <span aria-hidden className={cn('ww-satin block h-[5px] self-center rounded-full', className)} />
}

/* ---------- 卡片外壳：白绣补钉 ---------- */
export function Card({
  tab, sub, right, children, className, bodyClass = 'p-4',
  as: As = 'div', lift, hem = true, ...rest
}) {
  return (
    <As className={cn('ww-card flex flex-col', lift && 'ww-lift', className)} {...rest}>
      {tab ? (
        <div className="relative shrink-0">
          {hem ? <Hem className="absolute left-4 right-4 top-0" /> : null}
          <div className="ww-band flex items-center gap-2.5 rounded-t-[15px] px-3.5 pb-[9px] pt-[16px]">
            <Knot />
            <span className="ww-raise-sm shrink-0 text-[10.5px] font-semibold tracking-[0.2em] text-ink">
              {tab}
            </span>
            {sub ? <span className="min-w-0 truncate text-[11.5px] leading-[1.6] text-ink-3">{sub}</span> : null}
            <span className="ml-auto flex shrink-0 items-center gap-2 text-[11px] text-ink-3">{right}</span>
          </div>
          <Draw className="mx-3.5" />
        </div>
      ) : null}
      <div className={cn('flex min-h-0 flex-1 flex-col', bodyClass)}>{children}</div>
    </As>
  )
}

/* ---------- 按钮 ---------- */
export function Btn({ kind = 'plain', children, className, ...rest }) {
  return (
    <button
      type="button"
      className={cn(
        'ww-btn inline-flex items-center justify-center gap-1.5 self-start px-4 py-[9px] text-[12.5px] font-semibold leading-[1.5] tracking-[0.02em]',
        kind === 'sage' ? 'ww-btn-sage ww-raise-sm text-thread' : 'ww-raise-sm text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ---------- 标签 ---------- */
export function Tag({ children, className }) {
  return (
    <span
      className={cn(
        'ww-chip inline-flex items-center px-2.5 py-[3px] text-[11px] leading-[1.6] text-ink-2 transition-colors duration-150 hover:bg-[#fbf7ef]',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* ---------- 平台章：B站=缎面填充，抖音=平针虚线轮廓（不靠颜色区分） ---------- */
function PlatGlyph({ p }) {
  return p === 'bili' ? (
    <svg viewBox="0 0 14 12" aria-hidden className="h-[10px] w-[12px] shrink-0">
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.4 1.6 L5.2 3.5" />
        <path d="M10.6 1.6 L8.8 3.5" />
        <rect x="1.5" y="3.5" width="11" height="7" rx="2.2" />
        <path d="M5 6.4 L5 7.8" />
        <path d="M9 6.4 L9 7.8" />
      </g>
    </svg>
  ) : (
    <svg viewBox="0 0 12 12" aria-hidden className="h-[10px] w-[10px] shrink-0">
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.6 9.2 L4.6 2.4 L9.8 1.4 L9.8 8" />
        <circle cx="3" cy="9.4" r="1.7" />
        <circle cx="8.2" cy="8.2" r="1.7" />
      </g>
    </svg>
  )
}

export function Plat({ p, className }) {
  const bili = p === 'bili'
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 px-2.5 py-[2px] text-[10.5px] font-semibold leading-[1.6] tracking-[0.06em] text-ink-2',
        bili ? 'ww-chip-fill' : 'ww-chip-dash',
        className,
      )}
    >
      <PlatGlyph p={p} />
      {bili ? 'B站' : '抖音'}
    </span>
  )
}

/* ---------- 进度：凹槽 + 缎面绣填充 ---------- */
export function Bar({ v, className, fillClass }) {
  return (
    <div
      className={cn('ww-well h-[10px] w-full overflow-hidden rounded-full', className)}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span
        className={cn('ww-satin block h-full rounded-full transition-[width] duration-500 ease-out', fillClass)}
        style={{ width: v + '%' }}
      />
    </div>
  )
}

/* ---------- 页头 ---------- */
export function PageHead({ kicker, title, sub, acts, small }) {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1">
          <div className="mb-2.5 flex items-center gap-2.5">
            <Knot />
            <span className="text-[10.5px] font-semibold tracking-[0.24em] text-ink-3">{kicker}</span>
            <Satin className="w-12" />
          </div>
          <h1
            className={cn(
              'ww-raise ww-serif font-semibold leading-[1.26] tracking-[0.01em] text-ink',
              small ? 'text-[22px]' : 'text-[31px]',
            )}
          >
            {title}
          </h1>
        </div>
        {acts ? <div className="flex flex-wrap items-center gap-2.5 pb-1">{acts}</div> : null}
      </div>
      {sub ? <p className="mt-3.5 max-w-[700px] text-[13px] leading-[1.85] text-ink-2">{sub}</p> : null}
      <Draw className="mt-5" />
    </header>
  )
}

/* ---------- 小节标题 ---------- */
export function SecHead({ no, t, aside }) {
  return (
    <div className="mb-3.5 flex items-center gap-3">
      <span className="ww-chip ww-serif flex h-[26px] w-[26px] shrink-0 items-center justify-center text-[11px] font-semibold text-ink-2">
        {no}
      </span>
      <h2 className="ww-raise ww-serif shrink-0 text-[16px] font-semibold tracking-[0.02em] text-ink">{t}</h2>
      <Satin className="min-w-[16px] flex-1" />
      {aside ? <span className="shrink-0 text-[11px] tracking-[0.1em] text-ink-3">{aside}</span> : null}
    </div>
  )
}

/* ============================================================
   绣品封面：纯白绣线几何，无位图无外链
   ============================================================ */
const THREAD = '#fffdf7'
const SHADE = 'rgba(146,134,108,.50)'

function Stitch({ d, w = 5, fill, cap = 'round' }) {
  return (
    <g>
      <path
        d={d}
        fill={fill ? SHADE : 'none'}
        stroke={SHADE}
        strokeWidth={w}
        strokeLinecap={cap}
        strokeLinejoin="round"
        transform="translate(0,2)"
      />
      <path
        d={d}
        fill={fill || 'none'}
        stroke={THREAD}
        strokeWidth={w}
        strokeLinecap={cap}
        strokeLinejoin="round"
      />
    </g>
  )
}

function KnotSvg({ cx, cy, r = 5 }) {
  return (
    <g>
      <circle cx={cx} cy={cy + 2} r={r} fill={SHADE} />
      <circle cx={cx} cy={cy} r={r} fill="#f6f0e2" stroke={THREAD} strokeWidth="2.4" />
      <circle cx={cx - r * 0.3} cy={cy - r * 0.34} r={r * 0.3} fill="#ffffff" />
    </g>
  )
}

export function Cover({ seed = '1', platform = 'bili', duration, className }) {
  const raw = useId()
  const uid = 'w' + raw.replace(/[^a-zA-Z0-9]/g, '')
  const v = Math.abs(Number(seed) || 0) % 3

  return (
    <div className={cn('ww-well relative overflow-hidden rounded-[12px]', className)}>
      <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>
        <defs>
          <pattern id={uid + 'v'} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="6" height="6" fill="#e9e1cf" />
            <rect width="6" height="1" fill="rgba(146,134,108,.20)" />
            <rect width="1" height="6" fill="rgba(146,134,108,.15)" />
          </pattern>
          <pattern id={uid + 's'} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="#f2ebdb" />
            <rect width="2" height="4" fill="#fffdf7" />
          </pattern>
        </defs>

        <rect width="400" height="220" fill={'url(#' + uid + 'v)'} />

        {v === 0 ? (
          <g>
            {/* 三张叠放的视频卡：白线轮廓 */}
            <Stitch d="M56 40 h176 a14 14 0 0 1 14 14 v96 a14 14 0 0 1 -14 14 h-176 a14 14 0 0 1 -14 -14 v-96 a14 14 0 0 1 14 -14 z" />
            <Stitch d="M92 58 h176 a14 14 0 0 1 14 14 v96 a14 14 0 0 1 -14 14 h-176 a14 14 0 0 1 -14 -14 v-96 a14 14 0 0 1 14 -14 z" />
            <Stitch d="M128 76 h176 a14 14 0 0 1 14 14 v96 a14 14 0 0 1 -14 14 h-176 a14 14 0 0 1 -14 -14 v-96 a14 14 0 0 1 14 -14 z" />
            {/* 缎面绣播放三角 */}
            <Stitch d="M198 112 L198 158 L240 135 Z" fill={'url(#' + uid + 's)'} w={4} />
            {/* 针脚短线 */}
            <g>
              <Stitch d="M22 30 L52 22" w={3.4} />
              <Stitch d="M14 52 L44 48" w={3.4} />
              <Stitch d="M28 74 L56 66" w={3.4} />
              <Stitch d="M330 176 L368 170" w={3.4} />
              <Stitch d="M338 196 L376 194" w={3.4} />
            </g>
            <KnotSvg cx={356} cy={44} r={5.5} />
            <KnotSvg cx={378} cy={64} r={4} />
          </g>
        ) : null}

        {v === 1 ? (
          <g>
            {/* 白绣枝叶：茎用平针（虚线），叶用缎面绣 */}
            <path
              d="M200 204 C194 168 208 128 200 74"
              fill="none"
              stroke={SHADE}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="11 8"
              transform="translate(0,2)"
            />
            <path
              d="M200 204 C194 168 208 128 200 74"
              fill="none"
              stroke={THREAD}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="11 8"
            />
            <Stitch d="M200 168 C170 160 150 140 146 112 C176 114 196 138 200 168 Z" fill={'url(#' + uid + 's)'} w={4} />
            <Stitch d="M202 140 C232 132 252 112 256 84 C226 86 206 110 202 140 Z" fill={'url(#' + uid + 's)'} w={4} />
            <Stitch d="M199 110 C176 100 164 82 164 62 C186 68 198 86 199 110 Z" fill={'url(#' + uid + 's)'} w={4} />
            <Stitch d="M201 88 C222 80 234 64 236 46 C216 52 204 68 201 88 Z" fill={'url(#' + uid + 's)'} w={4} />
            <KnotSvg cx={200} cy={62} r={6} />
            <KnotSvg cx={120} cy={92} r={4.6} />
            <KnotSvg cx={286} cy={72} r={4.6} />
            <KnotSvg cx={96} cy={150} r={4} />
            <KnotSvg cx={306} cy={146} r={4} />
            {/* 底部扇贝边 */}
            <g>
              {Array.from({ length: 15 }).map((_, k) => (
                <g key={k}>
                  <circle cx={16 + k * 27} cy={214} r={11} fill={SHADE} />
                  <circle cx={16 + k * 27} cy={212} r={11} fill="#f6f0e2" stroke={THREAD} strokeWidth="3" />
                </g>
              ))}
            </g>
          </g>
        ) : null}

        {v === 2 ? (
          <g>
            {/* 抽纱镂空带 + 十字绣格 + 扇贝边 */}
            <rect x="0" y="92" width="400" height="44" fill="rgba(146,134,108,.10)" />
            {Array.from({ length: 34 }).map((_, k) => (
              <g key={k}>
                <rect x={4 + k * 12} y={94} width="3" height="40" fill={SHADE} />
                <rect x={4 + k * 12} y={92} width="3" height="40" fill={THREAD} />
              </g>
            ))}
            <rect x="0" y="88" width="400" height="5" fill={SHADE} />
            <rect x="0" y="86" width="400" height="5" fill={THREAD} />
            <rect x="0" y="138" width="400" height="5" fill={SHADE} />
            <rect x="0" y="136" width="400" height="5" fill={THREAD} />
            {/* 十字绣 lattice */}
            <g>
              {Array.from({ length: 4 }).map((_, r) =>
                Array.from({ length: 8 }).map((_, c) => (
                  <g key={r + '-' + c}>
                    <path
                      d={'M' + (30 + c * 46) + ' ' + (18 + r * 15) + ' l10 9 m0 -9 l-10 9'}
                      stroke={SHADE}
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      transform="translate(0,1.6)"
                    />
                    <path
                      d={'M' + (30 + c * 46) + ' ' + (18 + r * 15) + ' l10 9 m0 -9 l-10 9'}
                      stroke={THREAD}
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </g>
                )),
              )}
            </g>
            <KnotSvg cx={26} cy={172} r={5} />
            <KnotSvg cx={200} cy={176} r={5} />
            <KnotSvg cx={374} cy={172} r={5} />
            {/* 底部扇贝边 */}
            <g>
              {Array.from({ length: 15 }).map((_, k) => (
                <g key={k}>
                  <circle cx={16 + k * 27} cy={216} r={11} fill={SHADE} />
                  <circle cx={16 + k * 27} cy={214} r={11} fill="#f6f0e2" stroke={THREAD} strokeWidth="3" />
                </g>
              ))}
            </g>
          </g>
        ) : null}
      </svg>

      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5">
        <Plat p={platform} />
      </span>
      {duration ? (
        <span className="ww-chip ww-raise-sm absolute bottom-2.5 right-2.5 px-2 py-[2px] text-[10.5px] font-semibold tracking-[0.06em] text-ink-2">
          {duration}
        </span>
      ) : null}
    </div>
  )
}

/* ============================================================
   侧栏绣样：一枚穿了白线的针 + 一块抽纱亚麻
   ============================================================ */
export function Motif({ className }) {
  return (
    <svg viewBox="0 0 176 128" aria-hidden className={cn('block w-full', className)}>
      <defs>
        <pattern id="motivev" width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill="#eee7d6" />
          <rect width="5" height="1" fill="rgba(146,134,108,.20)" />
          <rect width="1" height="5" fill="rgba(146,134,108,.14)" />
        </pattern>
      </defs>

      {/* 亚麻样布 */}
      <rect x="18" y="26" width="140" height="80" rx="8" fill="rgba(146,134,108,.30)" />
      <rect x="18" y="24" width="140" height="80" rx="8" fill="url(#motivev)" stroke="#fffdf7" strokeWidth="3" />

      {/* 抽纱镂空带 */}
      <g>
        <rect x="18" y="58" width="140" height="18" fill="rgba(146,134,108,.12)" />
        {Array.from({ length: 15 }).map((_, k) => (
          <rect key={k} x={22 + k * 9.4} y="58" width="2.4" height="18" fill="#fffdf7" />
        ))}
        <rect x="18" y="55" width="140" height="3" fill="#fffdf7" />
        <rect x="18" y="76" width="140" height="3" fill="#fffdf7" />
      </g>

      {/* 扇贝镂空下摆 */}
      <g>
        {Array.from({ length: 11 }).map((_, k) => (
          <g key={k}>
            <circle cx={24 + k * 13.6} cy={107} r={7} fill="rgba(146,134,108,.34)" />
            <circle cx={24 + k * 13.6} cy={105.5} r={7} fill="#f4eee0" stroke="#fffdf7" strokeWidth="2.4" />
            <circle cx={24 + k * 13.6} cy={105.5} r={2} fill="rgba(146,134,108,.34)" />
          </g>
        ))}
      </g>

      {/* 针 */}
      <g transform="rotate(-32 96 40)">
        <rect x="60" y="35" width="86" height="7" rx="3.5" fill="rgba(146,134,108,.42)" />
        <rect x="60" y="33" width="86" height="7" rx="3.5" fill="#fdfaf2" stroke="#fffdf7" strokeWidth="2" />
        <ellipse cx="70" cy="36.5" rx="4.6" ry="2.2" fill="rgba(146,134,108,.40)" />
        <path d="M146 33 L156 36.5 L146 40 Z" fill="#fdfaf2" stroke="#fffdf7" strokeWidth="2" strokeLinejoin="round" />
      </g>

      {/* 线：从针眼 (72,51) 绕出，末端打一个法式结 */}
      <path
        d="M72 51 C58 38 34 33 25 43 C18 51 29 59 42 52"
        fill="none"
        stroke="rgba(146,134,108,.44)"
        strokeWidth="3.2"
        strokeLinecap="round"
        transform="translate(0,2)"
      />
      <path
        d="M72 51 C58 38 34 33 25 43 C18 51 29 59 42 52"
        fill="none"
        stroke="#fffdf7"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="42" cy="54" r="3.4" fill="rgba(146,134,108,.44)" />
      <circle cx="42" cy="52.6" r="3.4" fill="#f6f0e2" stroke="#fffdf7" strokeWidth="2" />

      {/* 法式结 */}
      <g>
        <circle cx="150" cy="22" r="5" fill="rgba(146,134,108,.42)" />
        <circle cx="150" cy="20.5" r="5" fill="#f6f0e2" stroke="#fffdf7" strokeWidth="2.2" />
        <circle cx="148.6" cy="19" r="1.6" fill="#ffffff" />
        <circle cx="164" cy="36" r="3.6" fill="rgba(146,134,108,.42)" />
        <circle cx="164" cy="34.8" r="3.6" fill="#f6f0e2" stroke="#fffdf7" strokeWidth="2" />
      </g>
    </svg>
  )
}

/* 侧栏 logo：绣出来的书签 */
export function Mark({ className }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden className={cn('block', className)}>
      <g>
        <path
          d="M6 4 h18 v22 l-9 -6.2 l-9 6.2 z"
          fill="rgba(146,134,108,.48)"
          transform="translate(0,1.8)"
        />
        <path
          d="M6 4 h18 v22 l-9 -6.2 l-9 6.2 z"
          fill="#eee7d6"
          stroke="#fffdf7"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <g strokeLinecap="round" strokeWidth="2.1">
          <path d="M10.5 10 h9" stroke="rgba(146,134,108,.46)" transform="translate(0,1.5)" />
          <path d="M10.5 10 h9" stroke="#fffdf7" />
          <path d="M10.5 14 h9" stroke="rgba(146,134,108,.46)" transform="translate(0,1.5)" />
          <path d="M10.5 14 h9" stroke="#fffdf7" />
          <path d="M10.5 18 h5.5" stroke="rgba(146,134,108,.46)" transform="translate(0,1.5)" />
          <path d="M10.5 18 h5.5" stroke="#fffdf7" />
        </g>
      </g>
    </svg>
  )
}
