import React from 'react'
import { cn } from '../lib/utils.js'

/* 靛蓝布片卡片：圆角与材质在 .bt-card 里，position 交给工具类 */
export const BatikCard = ({ children, className = '', ...rest }) => (
  <div className={cn('bt-card relative', className)} {...rest}>{children}</div>
)

/* 手绘蜡线：全站的分隔线 / 当前导航 / 小节标题 */
export const WaxRule = ({ className = '' }) => (
  <svg className={cn('block', className)} viewBox="0 0 160 8" preserveAspectRatio="none" aria-hidden="true">
    <path
      d="M0 4.2C12 2.6 22 5.4 34 4.1S56 2.2 68 4.4 90 6.1 102 3.9 126 2.5 138 4.6 152 5.2 160 3.8"
      fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"
    />
  </svg>
)

/* 侧栏顶部的白色母题印 */
export const FlowerStamp = ({ className = '' }) => (
  <svg className={cn('block', className)} viewBox="0 0 40 40" aria-hidden="true">
    <g transform="translate(20 20)">
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}>
          <path d="M0-6C3.2-8 3.2-13 0-16C-3.2-13-3.2-8 0-6Z"
            fill="#f2ede0" fillOpacity={i % 2 ? 0.35 : 0.92} stroke="#f2ede0" strokeWidth=".7" />
        </g>
      ))}
      <circle r="3" fill="#14213d" stroke="#f2ede0" strokeWidth="1" />
      <circle cx="15" cy="-15" r="1.3" fill="#c8952f" />
      <circle cx="-16" cy="14" r="1" fill="#f2ede0" opacity=".55" />
    </g>
  </svg>
)

/* 八瓣白花：hero 里的大母题 */
const Flower = ({ cx, cy, r, ring = true, glow = 0.92 }) => (
  <g transform={`translate(${cx} ${cy})`}>
    {ring && (
      <>
        <circle r={r * 1.22} fill="none" stroke="#f2ede0" strokeWidth="1" strokeDasharray="2 8" opacity=".45" />
        <circle r={r * 1.37} fill="none" stroke="#f2ede0" strokeWidth=".8" strokeDasharray="1 14" opacity=".28" />
      </>
    )}
    {Array.from({ length: 8 }).map((_, i) => (
      <g key={i} transform={`rotate(${i * 45})`}>
        <path
          d={`M0 ${-r * 0.16}C${r * 0.26} ${-r * 0.44} ${r * 0.24} ${-r * 0.82} 0 ${-r}C${-r * 0.24} ${-r * 0.82} ${-r * 0.26} ${-r * 0.44} 0 ${-r * 0.16}Z`}
          fill="#f2ede0" fillOpacity={i % 2 ? 0.22 : glow}
          stroke="#f2ede0" strokeOpacity=".8" strokeWidth="1"
        />
        <path d={`M0 ${-r * 0.3}V${-r * 0.76}`} stroke="#14213d" strokeWidth=".9" opacity=".4" />
        <circle cy={-r * 0.66} r={Math.max(1.2, r * 0.035)} fill="#14213d" opacity=".5" />
      </g>
    ))}
    <circle r={r * 0.22} fill="#14213d" stroke="#f2ede0" strokeWidth="1.4" />
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2
      return (
        <circle key={i} cx={Math.cos(a) * r * 0.12} cy={Math.sin(a) * r * 0.12}
          r={Math.max(1, r * 0.022)} fill="#f2ede0" opacity=".9" />
      )
    })}
  </g>
)

/* 白鸟母题：站在枝头，朝右看向花 */
const Bird = ({ x = 0, y = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* 长尾羽 */}
    <path d="M4 26C-14 68-42 102-80 124" fill="none" stroke="#f2ede0" strokeWidth="5" strokeLinecap="round" opacity=".9" />
    <path d="M14 30C4 76-16 112-46 138" fill="none" stroke="#f2ede0" strokeWidth="3.5" strokeLinecap="round" opacity=".7" />
    <path d="M24 34C22 80 8 116-18 142" fill="none" stroke="#f2ede0" strokeWidth="2.5" strokeLinecap="round" opacity=".55" />
    <path d="M2 38C-16 74-42 102-74 120" fill="none" stroke="#14213d" strokeWidth="1" opacity=".5" />
    {/* 腿与爪 */}
    <path d="M18 36L24 70M42 32L54 70" fill="none" stroke="#f2ede0" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M24 70H34M54 70H64" fill="none" stroke="#f2ede0" strokeWidth="2.2" strokeLinecap="round" />
    {/* 身体 */}
    <path d="M-28 2C-22-20 2-34 30-30C52-26 64-10 60 8C56 30 34 44 8 42C-16 40-34 24-28 2Z"
      fill="#f2ede0" fillOpacity=".96" stroke="#f2ede0" strokeWidth="1" />
    {/* 头与冠 */}
    <path d="M40-24C40-46 54-60 74-58C90-56 100-44 98-30C88-34 80-32 74-26C64-14 48-10 40-24Z"
      fill="#f2ede0" />
    <path d="M64-58C58-74 66-88 82-94" fill="none" stroke="#f2ede0" strokeWidth="3" strokeLinecap="round" />
    <path d="M74-56C74-72 84-82 98-84" fill="none" stroke="#f2ede0" strokeWidth="2" strokeLinecap="round" opacity=".55" />
    {/* 喙 */}
    <path d="M96-40L120-32L96-24Z" fill="#f2ede0" />
    <path d="M97-32H116" stroke="#14213d" strokeWidth=".9" opacity=".55" />
    {/* 眼 */}
    <circle cx="80" cy="-40" r="2.4" fill="#14213d" />
    <circle cx="79" cy="-41" r=".7" fill="#f2ede0" />
    {/* 翅：靛蓝底 + 白羽线 */}
    <path d="M-18 4C-8-14 14-22 34-16C34 0 20 16 0 18C-14 20-24 14-18 4Z"
      fill="#14213d" stroke="#f2ede0" strokeWidth="1.3" />
    <path d="M-8 6C2-6 16-12 28-10" fill="none" stroke="#f2ede0" strokeWidth=".9" opacity=".85" />
    <path d="M-4 12C6 2 18-4 30-4" fill="none" stroke="#f2ede0" strokeWidth=".7" opacity=".65" />
    <path d="M0 16C10 8 20 4 30 4" fill="none" stroke="#f2ede0" strokeWidth=".6" opacity=".45" />
    {/* 颈侧点阵 */}
    <circle cx="48" cy="-14" r="1.4" fill="#14213d" opacity=".5" />
    <circle cx="54" cy="-8" r="1.2" fill="#14213d" opacity=".45" />
    <circle cx="56" cy="-1" r="1" fill="#14213d" opacity=".4" />
  </g>
)

/* hero 右侧大幅蜡染纹样：白花 + 白鸟 + 枝与散点 */
export const HeroArt = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 620 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {/* 远处点线圆 */}
    <g fill="none" stroke="#f2ede0" opacity=".32">
      <circle cx="486" cy="136" r="176" strokeWidth="1" strokeDasharray="2 9" />
      <circle cx="486" cy="136" r="198" strokeWidth=".8" strokeDasharray="1 15" opacity=".55" />
    </g>

    {/* 枝与叶 */}
    <path d="M96 322C190 296 288 292 386 306C448 315 500 318 548 306"
      fill="none" stroke="#f2ede0" strokeWidth="3" strokeLinecap="round" opacity=".62" />
    <g fill="none" stroke="#f2ede0" strokeWidth="1.2" opacity=".5">
      <path d="M150 310C140 288 146 270 162 258C170 278 166 298 154 310Z" />
      <path d="M198 302C214 286 232 282 246 290C234 304 214 308 198 302Z" />
      <path d="M330 304C326 284 334 268 350 258C354 278 346 296 330 304Z" />
      <path d="M402 310C416 296 434 292 448 300C436 312 416 316 402 310Z" />
    </g>

    {/* 花与鸟 */}
    <Flower cx={486} cy={136} r={112} />
    <Flower cx={600} cy={318} r={58} ring={false} glow={0.3} />
    <Bird x={250} y={228} />

    {/* 散点与十字星 */}
    {[[368, 58], [412, 332], [214, 150], [326, 108], [560, 62], [602, 208], [130, 186], [300, 354]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`} fill="#f2ede0" opacity=".5">
        <circle r="1.6" />
        <path d="M0-7v3.4M0 3.6V7M-7 0h3.4M3.6 0H7" stroke="#f2ede0" strokeWidth="1" />
      </g>
    ))}
    <g fill="#f2ede0" opacity=".42">
      <circle cx="388" cy="190" r="2" />
      <circle cx="430" cy="240" r="1.5" />
      <circle cx="544" cy="250" r="1.8" />
      <circle cx="588" cy="128" r="1.5" />
      <circle cx="226" cy="256" r="1.6" />
      <circle cx="178" cy="232" r="1.2" />
    </g>
  </svg>
)
