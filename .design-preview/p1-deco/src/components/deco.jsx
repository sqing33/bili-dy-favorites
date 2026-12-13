import React from 'react'
import { Play } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ============================================================
   P1 · Bento × 装饰艺术 Art Deco —— 材质组件
   signature：
     1 双金线边框 .plate      2 放射扇形 .fan / .fan-fill
     3 阶梯装饰角 <Corners/>  4 菱形分隔线 <Rule/>
     5 几何大写标题 <Head/> <Sec/>
   规格：直角 / 面 #16223a / 无阴影 / hover 金线提亮到 gold-hi
   ============================================================ */

/* ---------------- signature 3：阶梯装饰角 ---------------- */
/* 双层平行阶梯（外层实 + 内层半透），沿对角线镜像出四个角 */
const StepMark = () => (
  <svg viewBox="0 0 14 14" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
    <path d="M.5 13.5V8.5H4.5V4.5H8.5V.5H13.5" />
    <path d="M3.5 13.5V11.5H7.5V7.5H11.5V3.5H13.5" opacity=".5" />
  </svg>
)

export const Corners = ({ size }) => (
  <>
    <span aria-hidden className={cn('step step-tl', size === 'sm' && 'step-sm')}><StepMark /></span>
    <span aria-hidden className={cn('step step-tr', size === 'sm' && 'step-sm')}><StepMark /></span>
    <span aria-hidden className={cn('step step-bl', size === 'sm' && 'step-sm')}><StepMark /></span>
    <span aria-hidden className={cn('step step-br', size === 'sm' && 'step-sm')}><StepMark /></span>
  </>
)

/* ---------------- signature 2：放射扇形 ----------------
   大尺寸扇形用 CSS conic（.fan），小尺寸改用 SVG：
   conic 在 20px 级别会退化成噪点，SVG 可控制射线数量与线宽。 */

/* 小号半扇：章节标题 / 页头 / 图例的标记（24×12，7 条射线 + 双弧） */
export const FanMark = ({ className = '' }) => {
  const rays = []
  for (let i = -3; i <= 3; i++) {
    const a = (i * 24 * Math.PI) / 180
    rays.push(
      <line
        key={i} x1="12" y1="11.5"
        x2={(12 + Math.sin(a) * 11.4).toFixed(2)}
        y2={(11.5 - Math.cos(a) * 11.4).toFixed(2)}
      />,
    )
  }
  return (
    <svg viewBox="0 0 24 12" className={className} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      <g opacity=".9">{rays}</g>
      <path d="M.6 11.4A11.4 11.4 0 0 1 23.4 11.4" opacity=".5" />
      <path d="M0 11.5H24" opacity=".75" />
    </svg>
  )
}

/* 四分之一扇：卡片角落装饰（40×40，沿对角线对称） */
export const FanQuarter = ({ className = '' }) => {
  const rays = []
  for (let i = 0; i <= 5; i++) {
    const a = (i * 18 * Math.PI) / 180
    rays.push(
      <line
        key={i} x1="0" y1="40"
        x2={(Math.sin(a) * 38).toFixed(2)}
        y2={(40 - Math.cos(a) * 38).toFixed(2)}
      />,
    )
  }
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      <g opacity=".8">{rays}</g>
      <path d="M0 14A26 26 0 0 1 26 40" opacity=".45" />
      <path d="M0 2A38 38 0 0 1 38 40" opacity=".3" />
    </svg>
  )
}

/* 中号半扇：归纳页组号背后（58×46，13 条射线 + 双弧） */
export const FanBadge = ({ className = '', style }) => {
  const rays = []
  for (let i = -6; i <= 6; i++) {
    const a = (i * 10 * Math.PI) / 180
    rays.push(
      <line
        key={i} x1="29" y1="45"
        x2={(29 + Math.sin(a) * 33).toFixed(2)}
        y2={(45 - Math.cos(a) * 33).toFixed(2)}
      />,
    )
  }
  return (
    <svg viewBox="0 0 58 46" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
      <g opacity=".75">{rays}</g>
      <path d="M9 45A20 20 0 0 1 49 45" opacity=".45" />
      <path d="M0 45A29 29 0 0 1 58 45" opacity=".28" />
    </svg>
  )
}

/* ---------------- signature 1：铭牌卡片外壳 ---------------- */
export const Plate = ({
  as: Tag = 'div', className = '', bodyClass = '', corners = true,
  hi = false, staticPlate = false, children, ...rest
}) => (
  <Tag
    {...rest}
    className={cn(
      'plate group/plate flex flex-col',
      hi && 'plate-hi',
      staticPlate && 'plate-static',
      className,
    )}
  >
    {corners && <Corners size={corners === 'sm' ? 'sm' : undefined} />}
    <div className={cn('relative min-h-0 flex-1', bodyClass)}>{children}</div>
  </Tag>
)

/* ---------------- signature 4：菱形分隔线 ---------------- */
export const Rule = ({ className = '' }) => (
  <div className={cn('rule', className)} aria-hidden>
    <span className="rule-line l" />
    <span className="rule-dia tiny" />
    <span className="rule-dia hollow" />
    <span className="rule-dia big" />
    <span className="rule-dia hollow" />
    <span className="rule-dia tiny" />
    <span className="rule-line r" />
  </div>
)

/* ---------------- 平台标记：实心菱形=B站 / 空心菱形=抖音 ---------------- */
export const Plat = ({ p, className = '' }) => (
  <span className={cn(
    'inline-flex items-center gap-1.5 border px-1.5 py-[1px] text-[10.5px] leading-[1.7] tracking-[0.12em]',
    p === 'bili' ? 'bd-gold-hi text-gold-hi' : 'bd-gold text-cream-dim',
    className,
  )}>
    <span className={cn(
      'h-[5px] w-[5px] shrink-0 rotate-45',
      p === 'bili' ? 'bg-gold-hi' : 'dia-hollow',
    )} />
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

/* ---------------- 标签 ---------------- */
export const Tag = ({ children, className = '' }) => (
  <span className={cn(
    'inline-flex items-center border bd-gold px-1.5 py-[1px] text-[10.5px] leading-[1.7] tracking-[0.06em] text-cream-dim',
    className,
  )}>
    <span className="mr-1 text-gold">#</span>{children}
  </span>
)

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border tracking-[0.14em] transition-all duration-150 active:translate-y-px',
      small ? 'px-2.5 py-1 text-[11.5px]' : 'px-4 py-[7px] text-[12.5px]',
      primary
        ? 'border-gold-hi bg-gold-hi text-deep hover:bg-[#f3d98d] hover:border-[#f3d98d]'
        : 'bd-gold-hi bg-transparent text-cream-dim hover:bg-[rgba(201,162,39,.10)] hover:text-cream',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- signature 5：小节标题 ---------------- */
export const Sec = ({ t, cap, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <FanMark className="h-[12px] w-[24px] shrink-0 text-gold" />
    <span className="shrink-0 text-[12.5px] font-light tracking-[0.2em] text-cream">{t}</span>
    {cap && <span className="deco-cap shrink-0">{cap}</span>}
    <span className="rule-line r" />
    {aside && <span className="shrink-0 text-[11px] tracking-[0.08em] text-cream-mute">{aside}</span>}
  </div>
)

/* ---------------- signature 5：页头（上下双金线夹住标题） ---------------- */
export const Head = ({ t, sub, cap, acts, size = 30 }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-3 flex items-center gap-3">
        <FanMark className="h-[13px] w-[26px] shrink-0 text-gold" />
        <span className="deco-cap">{cap}</span>
        <span className="dbl h-[4px] w-[72px] shrink-0" />
      </div>
      <h1 className="deco-h leading-[1.32]" style={{ fontSize: size }}>{t}</h1>
      <div className="dbl mt-3.5 h-[4px] w-[240px]" />
      <p className="mt-3.5 max-w-[640px] text-[13px] leading-[1.85] text-cream-dim">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 媒体占位：扇形背景 + 菱形播放键 ---------------- */
export const MediaFrame = ({
  platform, duration, h = 206, label = '封面 / 代表帧', className = '',
}) => (
  <div className={cn('relative overflow-hidden border bd-gold bg-deep', className)} style={{ height: h }}>
    <span aria-hidden className="fan-fill pointer-events-none absolute inset-x-0 bottom-0 h-[86%]" />
    <span aria-hidden className="fan pointer-events-none absolute inset-x-0 bottom-0 h-[76%]" />
    <span aria-hidden className="pointer-events-none absolute inset-[5px] border bd-gold" />
    <span className="absolute inset-0 flex items-center justify-center">
      <span className="flex h-[44px] w-[44px] rotate-45 items-center justify-center border bd-gold-hi bg-deep/75 transition-colors duration-150 group-hover:bg-[rgba(201,162,39,.16)]">
        <Play size={13} className="-rotate-45 ml-[2px] text-gold-hi" fill="currentColor" />
      </span>
    </span>
    {platform && <span className="absolute left-3.5 top-3.5"><Plat p={platform} /></span>}
    <span className="absolute right-3.5 top-3.5 text-[9.5px] tracking-[0.18em] text-cream-mute">{label}</span>
    {duration && (
      <span className="absolute bottom-3.5 right-3.5 border bd-gold bg-deep/85 px-1.5 py-[1px] text-[10.5px] tracking-[0.1em] text-gold-hi">
        {duration}
      </span>
    )}
  </div>
)

/* ---------------- 进度条 ---------------- */
export const Bar = ({ v, tone = 'ok' }) => (
  <div className="bar">
    {tone === 'fail'
      ? <span className="bar-fail absolute inset-0" />
      : (
        <span
          className={cn('absolute inset-y-0 left-0', tone === 'run' ? 'bar-run' : 'bar-fill')}
          style={{ width: `${v}%` }}
        />
      )}
  </div>
)

/* ---------------- HERO 徽章：阶梯金字塔 + 放射扇形 + 顶菱 ---------------- */
export const Emblem = ({ className = '' }) => {
  const rays = []
  for (let i = 0; i <= 22; i++) {
    const a = ((-66 + i * 6) * Math.PI) / 180
    rays.push(
      <line
        key={i}
        x1="84" y1="190"
        x2={(84 + Math.sin(a) * 152).toFixed(2)}
        y2={(190 - Math.cos(a) * 152).toFixed(2)}
      />,
    )
  }
  return (
    <svg viewBox="0 0 168 200" className={className} fill="none" aria-hidden>
      <g stroke="#c9a227" strokeWidth="1" opacity=".26">{rays}</g>
      <path d="M8 190V162H28V134H48V106H68V78H100V106H120V134H140V162H160V190Z"
        stroke="#c9a227" strokeWidth="1" opacity=".8" />
      <path d="M28 190V166H44V142H60V118H76V94H92V118H108V142H124V166H140V190Z"
        stroke="#e8c766" strokeWidth="1" opacity=".9" />
      <path d="M84 34 96 56 84 78 72 56Z" stroke="#e8c766" strokeWidth="1" />
      <path d="M84 46 90 56 84 66 78 56Z" fill="#c9a227" opacity=".55" />
      <g stroke="#c9a227" strokeWidth="1" opacity=".55">
        <path d="M0 190H168" />
        <path d="M14 196H154" />
      </g>
    </svg>
  )
}

/* ---------------- 装饰带：菱形格纹 ---------------- */
export const Band = ({ className = '' }) => (
  <span aria-hidden className={cn('band block', className)} />
)

/* ---------------- 导航菱形标记 ---------------- */
export const NavMark = ({ on }) => (
  <span
    aria-hidden
    className={cn(
      'absolute left-[7px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rotate-45 transition-all duration-150',
      on ? 'bg-gold-hi' : 'dia-hollow',
    )}
  />
)
