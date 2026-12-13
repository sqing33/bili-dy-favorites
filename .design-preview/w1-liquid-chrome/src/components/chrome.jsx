import React from 'react'
import { cn } from '../lib/utils.js'

/* 金属倒角卡片：relative 必须在外层，光带伪元素才有定位参照 */
export const ChromeCard = ({ children, className = '', ...rest }) => (
  <div className={cn('lq-card relative', className)} {...rest}>
    {children}
  </div>
)

/* 液态铬球群：只有这层装饰进 goo 滤镜，任何文字都不进滤镜。
   id 用于多个实例同页时区分渐变/滤镜 ID。 */
export const LiquidChrome = ({ id = 'lq', className = '' }) => {
  const filterId = `${id}-goo`
  const ballId = `${id}-ball`
  const iridId = `${id}-irid`
  const rimId = `${id}-rim`
  return (
    <svg
      className={cn('pointer-events-none', className)}
      viewBox="0 0 700 380"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"
          />
        </filter>

        <radialGradient id={ballId} cx="34%" cy="26%" r="80%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="12%" stopColor="#f4f4f9" />
          <stop offset="34%" stopColor="#dad9e2" />
          <stop offset="55%" stopColor="#a3a3b0" />
          <stop offset="72%" stopColor="#62626e" />
          <stop offset="86%" stopColor="#24242c" />
          <stop offset="100%" stopColor="#b9b9c6" />
        </radialGradient>

        <radialGradient id={iridId} cx="32%" cy="24%" r="84%">
          <stop offset="0%" stopColor="#f2f2f8" />
          <stop offset="38%" stopColor="#b9a8e8" stopOpacity=".85" />
          <stop offset="64%" stopColor="#a8d8e8" stopOpacity=".45" />
          <stop offset="100%" stopColor="#1d1d24" />
        </radialGradient>

        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".7" />
          <stop offset="45%" stopColor="#e8b3c4" stopOpacity=".35" />
          <stop offset="100%" stopColor="#a8d8e8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 装饰层进 goo 滤镜：球体缓慢融合、分离 */}
      <g filter={`url(#${filterId})`}>
        <g className="lq-blob animate-flow-a">
          <ellipse cx="380" cy="222" rx="168" ry="118" fill={`url(#${ballId})`} />
          <ellipse cx="380" cy="256" rx="128" ry="15" fill="#0a0a0c" opacity=".42" transform="rotate(-5 380 256)" />
          <ellipse cx="380" cy="288" rx="108" ry="9" fill="#f7f7fb" opacity=".18" transform="rotate(-4 380 288)" />
          <ellipse cx="312" cy="176" rx="52" ry="16" fill="#ffffff" opacity=".5" transform="rotate(-18 312 176)" />
        </g>
        <g className="lq-blob animate-flow-b">
          <circle cx="548" cy="162" r="84" fill={`url(#${ballId})`} />
          <ellipse cx="566" cy="126" rx="24" ry="9" fill="#ffffff" opacity=".6" transform="rotate(-22 566 126)" />
        </g>
        <circle className="lq-blob animate-flow-c" cx="240" cy="162" r="62" fill={`url(#${iridId})`} opacity=".9" />
        <circle className="lq-blob animate-flow-d" cx="602" cy="288" r="34" fill={`url(#${iridId})`} opacity=".6" />
        <circle className="lq-blob animate-flow-c" cx="446" cy="82" r="17" fill="#e8b3c4" opacity=".45" />
        <circle className="lq-blob animate-flow-d" cx="318" cy="322" r="15" fill={`url(#${iridId})`} opacity=".5" />
      </g>

      {/* 高光不参与模糊：液体表面清晰的反射，让铬球不是一团灰 */}
      <ellipse cx="338" cy="178" rx="42" ry="11" fill="#ffffff" opacity=".78" transform="rotate(-18 338 178)" />
      <ellipse cx="552" cy="120" rx="17" ry="6" fill="#ffffff" opacity=".85" transform="rotate(-22 552 120)" />
      <circle cx="252" cy="136" r="5" fill="#ffffff" opacity=".7" />
      <ellipse cx="600" cy="268" rx="9" ry="3" fill="#ffffff" opacity=".5" transform="rotate(-30 600 268)" />

      {/* 铬边反光：一条极细的虹彩弧，制造「液体表面」的折射感 */}
      <ellipse
        cx="380" cy="222" rx="150" ry="100"
        fill="none" stroke={`url(#${rimId})`} strokeWidth="1.2" opacity=".35"
        transform="rotate(-12 380 222)"
      />

      {/* 失焦的小水珠，不参与融合 */}
      <circle cx="642" cy="96" r="5" fill="#f7f7fb" opacity=".55" />
      <circle cx="668" cy="128" r="3" fill="#d6d6df" opacity=".4" />
      <circle cx="196" cy="300" r="4" fill="#f7f7fb" opacity=".35" />
    </svg>
  )
}
