import React, { useMemo } from 'react'
import { cn } from '../lib/utils.js'

/* ------------------------------------------------------------------
   霜晶枝：6 重对称（侧枝固定 ±60°）的分形枝晶。
   主干 + 侧枝递归两层：depth 2 的主干出 3 对侧枝，每条侧枝再出 1 对。
   全部按 60° 生长 → 天然六方对称，和真实冰晶的晶格方向一致。
   ------------------------------------------------------------------ */

const D2R = Math.PI / 180
const r2 = (n) => Math.round(n * 100) / 100

function grow(x, y, ang, len, depth, out) {
  const a = ang * D2R
  const ca = Math.cos(a)
  const sa = Math.sin(a)
  out.push(`M${r2(x)} ${r2(y)}L${r2(x + len * ca)} ${r2(y + len * sa)}`)
  if (depth <= 0) return
  const spots = depth >= 2 ? [0.3, 0.55, 0.78] : [0.46]
  spots.forEach((t) => {
    const bx = x + len * t * ca
    const by = y + len * t * sa
    const bl = len * (depth >= 2 ? 0.44 : 0.5) * (1 - t * 0.42)
    grow(bx, by, ang - 60, bl, depth - 1, out)
    grow(bx, by, ang + 60, bl, depth - 1, out)
  })
}

/* 一条从 (x,y) 沿 ang 生长的枝：返回 { stem, twigs } */
function arm(x, y, ang, len, depth = 2) {
  const segs = []
  grow(x, y, ang, len, depth, segs)
  return { stem: segs[0], twigs: segs.slice(1).join('') }
}

/* 晶核：正六边形小片，尖端指向生长方向 */
function hexPlate(cx, cy, rad, rot = 0) {
  const pts = []
  for (let k = 0; k < 6; k++) {
    const a = (rot + k * 60) * D2R
    pts.push(`${r2(cx + rad * Math.cos(a))} ${r2(cy + rad * Math.sin(a))}`)
  }
  return `M${pts.join('L')}Z`
}

/* ------------------------------------------------------------------
   <Fern> 卡片四角的霜晶枝。100×100 局部坐标，从左上角向内生长，
   放在别的角时整组绕中心旋转，scale 的原点仍在卡片角上。
   ------------------------------------------------------------------ */
const ROT = { tl: 0, tr: 90, br: 180, bl: 270 }
const ORIGIN = { tl: '0 0', tr: '100% 0', br: '100% 100%', bl: '0 100%' }
const PLACE = {
  tl: 'left-[-7px] top-[-7px]',
  tr: 'right-[-7px] top-[-7px]',
  br: 'right-[-7px] bottom-[-7px]',
  bl: 'left-[-7px] bottom-[-7px]',
}

export const Fern = ({ corner = 'tl', seed = 0, size = 108, op = 0.28, className }) => {
  const { stem, twigs, plate, tilt } = useMemo(() => {
    const len = 74 + ((seed % 4) * 3)
    const a = arm(6, 6, 45, len, 2)
    return { stem: a.stem, twigs: a.twigs, plate: hexPlate(6, 6, 5.4, 45), tilt: ((seed % 3) - 1) * 4 }
  }, [seed])

  return (
    <svg
      className={cn('fern pointer-events-none absolute z-0', PLACE[corner], className)}
      style={{ width: size, height: size, '--o': ORIGIN[corner], '--fern-op': op }}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <g transform={`rotate(${ROT[corner]} 50 50)`}>
        <g transform={`rotate(${tilt} 6 6)`}>
          <path d={plate} stroke="currentColor" strokeWidth="1" opacity=".75" />
          <path d={stem} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d={twigs} stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity=".9" />
        </g>
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------
   冷玻璃卡片：极浅蓝白 + 边缘霜粒 + 四角霜晶枝
   ------------------------------------------------------------------ */
export const FrostCard = ({
  children, className, corners = 'tl br', interactive = false, seed = 0, op = 0.26, size = 108,
}) => (
  <div className={cn('frost-card relative flex flex-col', interactive && 'frost-hover', className)}>
    <span className="frost-grain pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
    {['tl', 'tr', 'br', 'bl'].filter((c) => corners.includes(c)).map((c, n) => (
      <Fern key={c} corner={c} seed={seed + n} op={op} size={size} />
    ))}
    <div className="relative z-10 flex flex-1 flex-col">{children}</div>
  </div>
)

/* ------------------------------------------------------------------
   侧栏顶部的大霜花：6 条主枝从中心晶核长出，纯装饰
   ------------------------------------------------------------------ */
export const Snowflake = ({ className, size = 168 }) => {
  const { arms, core } = useMemo(() => {
    const segs = []
    const stems = []
    for (let k = 0; k < 6; k++) {
      const ang = k * 60 - 90
      const a = ang * D2R
      const sx = 100 + 17 * Math.cos(a)
      const sy = 100 + 17 * Math.sin(a)
      const one = arm(sx, sy, ang, 72, 2)
      stems.push(one.stem)
      segs.push(one.twigs)
    }
    return { arms: { stems: stems.join(''), twigs: segs.join('') }, core: hexPlate(100, 100, 15, 30) }
  }, [])

  return (
    <svg
      className={cn('fern-hero pointer-events-none absolute', className)}
      style={{ width: size, height: size }}
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
    >
      <path d={core} stroke="currentColor" strokeWidth="1.3" />
      <path d={hexPlate(100, 100, 30, 0)} stroke="currentColor" strokeWidth="0.7" opacity=".45" />
      <path d={arms.stems} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d={arms.twigs} stroke="currentColor" strokeWidth="0.85" strokeLinecap="round" opacity=".85" />
    </svg>
  )
}

/* 小霜花：章节标题 / 空态的点缀 */
export const Flake = ({ className, size = 13 }) => (
  <svg className={cn('shrink-0', className)} style={{ width: size, height: size }} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M12 2.6v18.8M4 7.2l16 9.6M20 7.2L4 16.8" />
      <path d="M12 6.6 9.4 4.4M12 6.6l2.6-2.2M12 17.4l-2.6 2.2M12 17.4l2.6 2.2" />
      <path d="M6.5 9.1 3.3 9.4M6.5 9.1 5.6 6.1M17.5 14.9l3.2-.3M17.5 14.9l.9 3" />
      <path d="M17.5 9.1l3.2.3M17.5 9.1l.9-3M6.5 14.9l-3.2.3M6.5 14.9l-.9 3" />
    </g>
  </svg>
)
