import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   Y10 · 电话交换机 —— 材质组件
   塞孔 / 塞绳 / 插头 / 指示灯 / 烤漆面板
   ============================================================ */

/* ---------------- 塞孔 ---------------- */

/* 单个塞孔：外铜环 + 孔内暗影。live = 有塞绳插着（孔口透暖光） */
export const Jack = ({ live = false, size = 15, className }) => (
  <span
    aria-hidden="true"
    className={cn('sb-jack inline-flex shrink-0 items-center justify-center', className)}
    style={{ width: size, height: size }}
  >
    <span
      className={cn('sb-jack-hole block', live && 'sb-jack-live')}
      style={{ width: size - 6, height: size - 6 }}
    />
  </span>
)

/* 卡片顶部一排塞孔 + 编号小牌 */
export const JackStrip = ({ jacks, className, size = 15 }) => (
  <div className={cn('flex items-start gap-3', className)}>
    {jacks.map((j) => (
      <span key={j.n} className="flex flex-col items-center gap-[3px]">
        <Jack live={j.live} size={size} />
        <span
          className={cn(
            'sb-tag min-w-[23px] px-[3px] py-[2px] text-center font-mono text-[10px] leading-none tracking-[0.03em]',
            j.live && 'sb-tag-live'
          )}
        >
          {j.n}
        </span>
      </span>
    ))}
  </div>
)

/* ---------------- 插头 ---------------- */

/* 卡片左缘的塞绳插头：黄铜圆柱 + 绝缘环。塞绳从插头尾端出来，
   沿卡片左侧留白上行，从侧面插进塞孔排的第一个塞孔（不压任何文字/编号牌） */
const PLUG_CORD = 'M 18 48 C 22 50, 20 42, 16 36 C 12 28, 11 14, 20 8 C 25 6.5, 29 6.5, 33.5 6.5'

export const Plug = ({ className }) => (
  <span
    aria-hidden="true"
    className={cn('pointer-events-none absolute left-0 top-[17px] z-0 block h-[52px] w-[55px]', className)}
  >
    <svg viewBox="0 0 55 52" className="absolute inset-0 h-full w-full overflow-visible">
      <path d={PLUG_CORD} className="sb-cord-line sb-cord-a" strokeWidth="4.5" vectorEffect="non-scaling-stroke" />
      <path
        d={PLUG_CORD}
        className="sb-cord-line sb-cord-b"
        strokeWidth="1.7"
        strokeDasharray="3.5 4.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <span className="sb-plug absolute left-0 top-[43px] h-[10px] w-[13px]" />
    <span className="sb-plug-shoulder absolute left-[13px] top-[41px] h-[14px] w-[5px]" />
  </span>
)

/* ---------------- 塞绳 ---------------- */

/* 归纳页组与组之间的连接塞绳：一条下垂曲线，两端各一个塞孔。
   整段包在 .sb-swing 里，悬停时一起下垂摆动 */
export const CordLink = ({ from = 7, to = 21, className, label }) => (
  <div className={cn('sb-swing relative h-[56px] w-full', className)} aria-hidden="true">
    <svg
      viewBox="0 0 100 56"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
    >
      <path
        d={`M ${from} 2 C ${from - 3} 30, ${to + 20} 22, ${to} 54`}
        className="sb-cord-line sb-cord-a"
        strokeWidth="5"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M ${from} 2 C ${from - 3} 30, ${to + 20} 22, ${to} 54`}
        className="sb-cord-line sb-cord-b"
        strokeWidth="2"
        strokeDasharray="5 6"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M ${from} 2 C ${from - 3} 30, ${to + 20} 22, ${to} 54`}
        className="sb-cord-line sb-cord-gloss"
        strokeWidth="0.9"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <span className="absolute top-0 -translate-x-1/2 -translate-y-1/2" style={{ left: `${from}%` }}>
      <Jack size={13} />
    </span>
    <span className="absolute bottom-0 -translate-x-1/2 translate-y-1/2" style={{ left: `${to}%` }}>
      <Jack size={13} live />
    </span>
    {label && (
      <span className="absolute right-1 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-[0.1em] text-ink-faint">
        {label}
      </span>
    )}
  </div>
)

/* 侧栏：当前项的塞绳从塞孔里引出，沿塞孔柱与图标柱之间的缝隙垂下，
   最后搭在下方的铜质塞绳架上（不经过任何文字） */
export const NavCord = ({ jackTop, navH }) => {
  const tailY = navH + 17
  const y1 = jackTop + 30
  const d =
    y1 <= navH - 20
      ? `M 12 ${jackTop} C 20 ${jackTop + 9}, 22.5 ${jackTop + 18}, 22.5 ${y1} ` +
        `C 22.5 ${navH - 6}, 27 ${tailY}, 46 ${tailY} C 52 ${tailY}, 58 ${tailY}, 66 ${tailY}`
      : `M 12 ${jackTop} C 22 ${jackTop + 14}, 26 ${tailY - 6}, 46 ${tailY} ` +
        `C 52 ${tailY}, 58 ${tailY}, 66 ${tailY}`
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 w-full overflow-visible"
      style={{ height: navH + 30 }}
      viewBox={`0 0 192 ${navH + 30}`}
      preserveAspectRatio="none"
    >
      <path d={d} className="sb-cord-line sb-cord-a" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      <path d={d} className="sb-cord-line sb-cord-b" strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
      <path d={d} className="sb-cord-line sb-cord-gloss" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/* ---------------- 指示灯 ---------------- */

export const Lamp = ({ on = true, size = 9, className }) => (
  <span
    aria-hidden="true"
    className={cn('sb-lamp-bezel inline-flex shrink-0 items-center justify-center', className)}
    style={{ width: size + 5, height: size + 5 }}
  >
    <span className={on ? 'sb-lamp-on' : 'sb-lamp-off'} style={{ width: size, height: size }} />
  </span>
)

/* ---------------- 面板 ---------------- */

export const Panel = ({ children, className, hover = false, plug = false, ...rest }) => (
  <div {...rest} className={cn('sb-plate relative', hover && 'sb-plate-hover', className)}>
    {plug && <Plug />}
    {children}
  </div>
)

/* ---------------- 平台小牌 ---------------- */

export const PLAT = {
  bili: { label: 'B站', cls: 'sb-plat-bili' },
  dy: { label: '抖音', cls: 'sb-plat-dy' },
}

export const Pill = ({ children, tone }) => (
  <span
    className={cn(
      'inline-flex items-center px-1.5 py-[2px] text-[11px] font-medium leading-none',
      PLAT[tone]?.cls || 'sb-chip'
    )}
  >
    {children}
  </span>
)

/* ---------------- 按钮 ---------------- */

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 text-[13px] font-medium',
      small ? 'px-2.5 py-1' : 'px-3.5 py-[7px]',
      primary ? 'sb-btn-copper' : 'sb-btn-ghost',
      className
    )}
  >
    {children}
  </button>
)

/* ---------------- 小标题 / 页头 ---------------- */

export const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-copper-text">
      {t}
    </span>
    <span className="sb-rule h-px flex-1" />
    {aside && <span className="shrink-0 text-[11px] text-ink-faint">{aside}</span>}
  </div>
)

export const Head = ({ t, sub, acts, code }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center gap-2.5">
        <Jack size={13} live />
        <h1 className="sb-copper-text text-[24px] font-semibold leading-tight tracking-tight">{t}</h1>
        {code && (
          <span className="sb-tag mt-1 px-1.5 py-[2px] font-mono text-[10px] leading-none tracking-[0.1em]">
            {code}
          </span>
        )}
      </div>
      <p className="text-[13px] leading-[1.75] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)
