import React from 'react'
import { Play } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ============================================================
   V1 · 黑板粉笔 —— 材质组件
   signature：粉笔抖动框（feTurbulence + feDisplacementMap）
             + 错位第二道框（擦掉重描）+ 木槽粉笔
   约定：方框 → 绝对定位覆盖层 + filter（元素高宽 ≥14px 才够）
        细线 → 短虚线 SVG path（分隔线 / 下划线 / 时间轴）
   ============================================================ */

/* 全站只挂一次。不能 display:none，否则 filter 引用失效。 */
export const ChalkDefs = () => (
  <svg
    aria-hidden focusable="false" width="0" height="0"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
  >
    <defs>
      <filter id="chalk-a" x="-20%" y="-40%" width="140%" height="180%">
        <feTurbulence type="fractalNoise" baseFrequency="0.052" numOctaves="3" seed="5" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="chalk-b" x="-20%" y="-40%" width="140%" height="180%">
        <feTurbulence type="fractalNoise" baseFrequency="0.074" numOctaves="2" seed="19" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="chalk-c" x="-20%" y="-40%" width="140%" height="180%">
        <feTurbulence type="fractalNoise" baseFrequency="0.036" numOctaves="3" seed="37" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.1" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
)

/* ---------------- 黑板底色 + 粉笔灰 / 擦痕（在内容之后） ---------------- */
export const BoardTexture = () => (
  <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 70% 48% at 15% 4%, rgba(255,255,255,.045), transparent 62%),' +
          'radial-gradient(ellipse 52% 36% at 90% 74%, rgba(243,239,228,.03), transparent 66%),' +
          'linear-gradient(158deg, #263831 0%, #20302a 48%, #1c2a24 100%)',
      }}
    />
    {/* 大角度擦痕：两条宽窄不一的斜带 */}
    <div className="eraser-wipe absolute inset-0" />
    <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" focusable="false">
      <defs>
        <filter id="board-grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="9" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <filter id="board-smudge" x="-20%" y="-40%" width="140%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.007 0.019" numOctaves="2" seed="23" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g">
            <feFuncA type="table" tableValues="0 0.7" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width="100%" height="100%" filter="url(#board-grain)" opacity="0.075" />
      <g transform="rotate(-9 720 500)">
        <rect x="-260" y="300" width="2050" height="330" filter="url(#board-smudge)" opacity="0.055" />
      </g>
    </svg>
  </div>
)

const SEED = { a: '', b: 'f-b', c: 'f-c' }
const TONE = { '': '', y: 'tone-y', b: 'tone-b', r: 'tone-r', soft: 'tone-soft' }

/* ---------------- 粉笔框：两层（抖动框 + 错位细框） ---------------- */
export const ChalkFrame = ({ tone = '', seed = 'a', ghost = true, className = '' }) => (
  <>
    <span aria-hidden className={cn('chalk-frame', SEED[seed] ?? '', TONE[tone] ?? '', className)} />
    {ghost && <span aria-hidden className={cn('chalk-frame-ghost', TONE[tone] ?? '')} />}
  </>
)

/* ---------------- 卡片外壳 ---------------- */
export const Card = ({
  as: Tag = 'div', tone = '', seed = 'a', ghost = true,
  className = '', children, ...rest
}) => (
  <Tag {...rest} className={cn('chalk-card', className)}>
    <ChalkFrame tone={tone} seed={seed} ghost={ghost} />
    {children}
  </Tag>
)

/* ---------------- 粉笔画分隔线：短虚 + 轻微抖动 ---------------- */
export const Rule = ({
  className = '', color = 'rgba(243,239,228,.3)', w = 1.2,
  dash = '9 4 3 5 12 4', style,
}) => (
  <svg
    aria-hidden viewBox="0 0 300 6" preserveAspectRatio="none"
    style={style}
    className={cn('block h-[5px] w-full min-w-0', className)}
  >
    <path
      d="M0 3 C 44 2.2, 86 4.1, 130 2.9 S 208 2 250 3.5 S 284 2.5, 300 3.1"
      fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
      strokeDasharray={dash} vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* ---------------- 粉笔竖线：时间轴 / 侧栏边 / hero 分栏 ---------------- */
export const VRule = ({
  className = '', color = 'rgba(243,239,228,.22)', w = 1.2,
  dash = '8 4 3 5', style,
}) => (
  <svg
    aria-hidden viewBox="0 0 6 300" preserveAspectRatio="none"
    style={style}
    className={cn('block h-full w-[6px]', className)}
  >
    <path
      d="M3.1 0 C 2.1 46, 4.2 92, 3 150 S 2 240, 3.2 300"
      fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
      strokeDasharray={dash} vectorEffect="non-scaling-stroke"
    />
  </svg>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary = false, small = false, className = '', ...p }) => (
  <button
    type="button"
    {...p}
    className={cn('chalk-btn', small ? 'btn-sm' : 'btn-md', primary && 'btn-primary', className)}
  >
    {children}
  </button>
)

/* ---------------- 小节标题：粉笔小字 + 短虚横线 ---------------- */
export const Sec = ({ t, aside, className = '' }) => (
  <div className={cn('mb-4 flex items-center gap-3', className)}>
    <span className="shrink-0 text-[11.5px] font-semibold tracking-[0.16em] text-chalk-mute">{t}</span>
    <Rule className="flex-1" color="rgba(243,239,228,.18)" />
    {aside && <span className="shrink-0 text-[11px] text-chalk-faint">{aside}</span>}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="font-kai text-[26px] font-semibold leading-[1.35] text-chalk">{t}</h1>
      {sub && <p className="mt-2 max-w-[620px] text-[13px] leading-[1.85] text-chalk-mute">{sub}</p>}
    </div>
    {acts && <div className="flex shrink-0 items-center gap-2 pt-1.5">{acts}</div>}
  </div>
)

/* ---------------- 平台标签 ---------------- */
const CHIP = { bili: 'chip-bili', dy: 'chip-dy' }

export const Chip = ({ p }) => (
  <span className={cn('chip', CHIP[p] || CHIP.bili)}>{p === 'bili' ? 'B站' : '抖音'}</span>
)

/* ---------------- 普通标签 ---------------- */
export const Tag = ({ children }) => <span className="tag">{children}</span>

/* ---------------- 输入框：粉笔框层在 input 之上 ---------------- */
export const Field = ({ icon, className = '', inputClassName = '', ...p }) => (
  <div className={cn('relative min-w-0 flex-1', className)}>
    {icon && (
      <span className="pointer-events-none absolute left-3.5 top-1/2 z-[3] -translate-y-1/2 text-chalk-faint">
        {icon}
      </span>
    )}
    <input
      {...p}
      className={cn(
        'w-full rounded-[5px] bg-white/5 py-2.5 text-[13px] text-chalk outline-none',
        'placeholder:text-chalk-faint',
        icon ? 'pl-9 pr-3' : 'px-3.5',
        inputClassName,
      )}
    />
    <ChalkFrame tone="soft" seed="b" ghost={false} />
  </div>
)

/* ---------------- 进度条 ---------------- */
const BAR = { chalk: 'bar-chalk', y: 'bar-y', b: 'bar-b', r: 'bar-r' }

export const Bar = ({ v, tone = 'b', className = '' }) => (
  <div
    className={cn('relative h-[10px] w-full overflow-hidden rounded-full bg-white/5', className)}
    style={{ boxShadow: 'inset 0 0 0 1px rgba(243,239,228,.14)' }}
  >
    <span
      className={cn('bar-fill block h-full rounded-full transition-[width] duration-500', BAR[tone] || BAR.b)}
      style={{ width: `${Math.max(0, Math.min(100, v))}%` }}
    />
  </div>
)

/* ---------------- 占位封面：粉笔排线 + 播放点 ---------------- */
export const Cover = ({ item, height = 200 }) => (
  <div className="relative">
    <div className="relative overflow-hidden rounded-[5px] hatch" style={{ height }}>
      <span className="cover-wash absolute inset-0" />
      <span className="absolute inset-x-0 bottom-0 h-16" style={{ background: 'linear-gradient(to top, rgba(27,39,34,.5), transparent)' }} />
      <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-chalk/25 bg-board/70 transition-colors group-hover:border-chalk/45">
        <Play size={15} className="ml-0.5 text-chalk" fill="currentColor" />
      </span>
      <span className="absolute bottom-2 right-2 rounded-[3px] border border-chalk/15 bg-board-deep/80 px-1.5 py-0.5 font-mono text-[11px] text-chalk-soft">
        {item.duration}
      </span>
      <span className="absolute left-2 top-2"><Chip p={item.platform} /></span>
    </div>
    <ChalkFrame tone="soft" seed="b" ghost={false} />
  </div>
)

/* ---------------- 木槽 + 粉笔（全站 signature） ---------------- */
export const ChalkTray = ({ className = '' }) => (
  <div aria-hidden className={cn('chalk-tray', className)}>
    <span className="chalk-stick" style={{ left: 18, width: 36, transform: 'rotate(-1.2deg)' }} />
    <span className="chalk-stick stick-y" style={{ left: 62, width: 27, transform: 'rotate(.8deg)' }} />
    <span className="chalk-stick stick-b" style={{ left: 97, width: 42, transform: 'rotate(-.5deg)' }} />
    <span className="chalk-stick" style={{ left: 148, width: 23, transform: 'rotate(1.6deg)' }} />
  </div>
)
