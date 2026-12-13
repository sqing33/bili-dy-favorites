import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   Y4 · 气象自记纸 材质组件
   Rec      —— 自记纸卡片外壳（网格 + 滚筒孔洞 + 纸卷边）
   ChartCurve —— 笔尖红连续曲线（feTurbulence 手绘抖动）
   Spark    —— 小型走线（条目卡 / 详情页用）
   PenArm   —— 侧栏底部笔臂 + 墨水瓶
   ScaleRail—— 气压刻度数字尺
   ============================================================ */

/* 滚筒孔洞：左缘一列小圆孔 */
export const DrumHoles = ({ className }) => (
  <span aria-hidden className={cn('rec-holes pointer-events-none absolute inset-y-0 left-0 w-[13px]', className)} />
)

/* 自记纸卡片：外壳只做背景与内环，尺寸全交给工具类 */
export const Rec = ({ children, className, holes = true, grid = true, warm = true }) => (
  <div className={cn('rec relative isolate', className)}>
    {/* 纸底 */}
    <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-[3px] bg-paper-light" />
    {warm && <span aria-hidden className="rec-warm pointer-events-none absolute inset-0 -z-10 rounded-[3px]" />}
    {grid && (
      <>
        <span aria-hidden className="rec-grid pointer-events-none absolute inset-0 -z-10 rounded-[3px] opacity-[.55]" />
        <span aria-hidden className="rec-grid-major pointer-events-none absolute inset-0 -z-10 rounded-[3px] opacity-[.6]" />
        <span aria-hidden className="rec-grid-hour pointer-events-none absolute inset-0 -z-10 rounded-[3px] opacity-[.45]" />
      </>
    )}
    <span aria-hidden className="rec-fiber pointer-events-none absolute inset-0 -z-10 rounded-[3px]" />
    {holes && (
      <>
        <span aria-hidden className="rec-holes-gutter pointer-events-none absolute inset-y-0 left-0 w-[15px] rounded-l-[3px]" />
        <DrumHoles />
      </>
    )}
    {/* 纸卷边（右缘） */}
    <span aria-hidden className="rec-edge pointer-events-none absolute inset-y-0 right-0 w-[6px] rounded-r-[3px]" />
    <div className="relative">{children}</div>
  </div>
)

/* ---------------- 笔尖红曲线 ---------------- */

/* 一条 24 小时自记曲线：手绘感 path + 下方半透明填充 */
export const ChartCurve = ({ className, height = 200, showAxis = true }) => (
  <svg
    aria-hidden
    className={cn('pointer-events-none absolute inset-x-0 bottom-0 w-full', className)}
    height={height}
    viewBox="0 0 1000 200"
    preserveAspectRatio="none"
  >
    <defs>
      {/* 手绘抖动：低频 turbulence + displacement，只作用在曲线上 */}
      <filter id="y4-ink-wobble" x="-4%" y="-14%" width="108%" height="128%">
        <feTurbulence type="fractalNoise" baseFrequency="0.014 0.05" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <linearGradient id="y4-ink-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a8382c" stopOpacity="0.20" />
        <stop offset="62%" stopColor="#a8382c" stopOpacity="0.07" />
        <stop offset="100%" stopColor="#a8382c" stopOpacity="0" />
      </linearGradient>
    </defs>

    <g filter="url(#y4-ink-wobble)">
      {/* 曲线下方半透明填充 */}
      <path
        d="M0,128 C42,120 66,142 104,134 C142,126 160,96 198,92 C236,88 254,116 292,110
           C330,104 348,66 386,60 C424,54 442,84 480,80 C518,76 536,44 574,42
           C612,40 630,72 668,68 C706,64 724,34 762,32 C800,30 818,60 856,56
           C894,52 926,40 1000,36 L1000,200 L0,200 Z"
        fill="url(#y4-ink-fill)"
      />
      {/* 主曲线：笔尖红 */}
      <path
        d="M0,128 C42,120 66,142 104,134 C142,126 160,96 198,92 C236,88 254,116 292,110
           C330,104 348,66 386,60 C424,54 442,84 480,80 C518,76 536,44 574,42
           C612,40 630,72 668,68 C706,64 724,34 762,32 C800,30 818,60 856,56
           C894,52 926,40 1000,36"
        fill="none"
        stroke="#a8382c"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      {/* 第二支笔：湿度通道，墨水蓝虚线 */}
      <path
        d="M0,168 C60,160 92,178 150,170 C208,162 240,182 298,176 C356,170 388,150 446,152
           C504,154 536,174 594,168 C652,162 684,142 742,144 C800,146 860,158 1000,150"
        fill="none"
        stroke="#1d5c7a"
        strokeWidth="1.1"
        strokeDasharray="5 4"
        strokeOpacity="0.55"
        vectorEffect="non-scaling-stroke"
      />
    </g>

    {/* 笔尖当前位置 */}
    <circle cx="1000" cy="36" r="3.2" fill="#a8382c" />
    <circle className="animate-nib" cx="1000" cy="36" r="3.4" fill="none" stroke="#a8382c" strokeWidth="1" strokeOpacity="0.6" />
  </svg>
)

/* 小走线：条目卡右下角一截曲线 */
export const Spark = ({ seed = 0, className, tone = 'red' }) => {
  const paths = [
    'M0,20 C8,18 12,24 20,21 C28,18 32,10 40,11 C48,12 52,18 60,15 C68,12 72,6 80,7',
    'M0,14 C8,16 12,8 20,9 C28,10 32,18 40,17 C48,16 52,8 60,10 C68,12 72,18 80,14',
    'M0,22 C8,20 12,12 20,14 C28,16 32,22 40,18 C48,14 52,8 60,12 C68,16 72,20 80,10',
    'M0,10 C8,12 12,20 20,18 C28,16 32,8 40,12 C48,16 52,20 60,16 C68,12 72,8 80,12',
  ]
  const c = tone === 'red' ? '#a8382c' : '#1d5c7a'
  return (
    <svg aria-hidden className={cn('pointer-events-none', className)} width="80" height="26" viewBox="0 0 80 26" fill="none">
      <path d={paths[seed % 4]} fill="none" stroke={c} strokeWidth="1.3" strokeLinecap="round" strokeOpacity="0.75" />
    </svg>
  )
}

/* 笔臂：细线 + 笔尖三角 + 墨水瓶 */
export const PenArm = ({ className }) => (
  <svg aria-hidden className={cn('pointer-events-none', className)} width="176" height="66" viewBox="0 0 176 66" fill="none">
    {/* 支点 */}
    <circle cx="14" cy="12" r="3.4" fill="none" stroke="#1d5c7a" strokeWidth="1.2" />
    <circle cx="14" cy="12" r="1.1" fill="#1d5c7a" />
    {/* 笔臂：两根细线构成锥形臂 */}
    <path d="M14 12 L146 34" stroke="#1d5c7a" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M14 12 L146 37" stroke="#1d5c7a" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.6" />
    {/* 配重 */}
    <rect x="30" y="17" width="9" height="5" rx="1" fill="#1d5c7a" fillOpacity="0.75" />
    {/* 笔尖三角 */}
    <path d="M146 32 L162 35.5 L146 39 Z" fill="#a8382c" />
    <path d="M146 35.5 L162 35.5" stroke="#fff" strokeWidth="0.7" strokeOpacity="0.5" />
    {/* 墨水瓶 */}
    <path d="M20 46 h16 v14 a2 2 0 0 1 -2 2 h-12 a2 2 0 0 1 -2 -2 Z" fill="#1d5c7a" fillOpacity="0.14" stroke="#1d5c7a" strokeWidth="1.1" />
    <path d="M23 42 h10 v4 h-10 Z" fill="none" stroke="#1d5c7a" strokeWidth="1.1" />
    <path d="M21 53 h14" stroke="#1d5c7a" strokeWidth="1" strokeOpacity="0.45" />
    <path d="M22 58 h12" stroke="#1d5c7a" strokeWidth="1" strokeOpacity="0.3" />
    {/* 墨水滴 */}
    <path d="M148 44 c2.4 3 3.4 4.6 3.4 6 a3.4 3.4 0 0 1 -6.8 0 c0 -1.4 1 -3 3.4 -6 Z" fill="#a8382c" fillOpacity="0.8" />
  </svg>
)

/* 气压刻度尺：横线旁的刻度数字（自上而下每 5hPa 一格） */
export const ScaleRail = ({ className, from = 1030, step = 5, rows = 5 }) => (
  <div aria-hidden className={cn('pointer-events-none select-none', className)}>
    {Array.from({ length: rows }).map((_, n) => (
      <div key={n} className="flex h-[14px] items-center justify-end pr-1">
        <span className="num font-mono text-[10px] leading-none text-inkblue/50">{from - n * step}</span>
      </div>
    ))}
  </div>
)
