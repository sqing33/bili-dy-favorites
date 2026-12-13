import React from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   V3 · 霓虹手写招牌 —— 装饰插画
   深夜街角 / 电车 / 路灯：全部由手抖的灯管线条组成
   只作装饰，aria-hidden；辉光只在描边组上。
   ============================================================ */

const CYAN_GLOW = {
  filter: 'drop-shadow(0 0 2px rgba(77,225,255,.75)) drop-shadow(0 0 7px rgba(77,225,255,.30))',
}
const PINK_GLOW = {
  filter: 'drop-shadow(0 0 2px rgba(255,95,162,.8)) drop-shadow(0 0 8px rgba(255,95,162,.32))',
}
const AMBER_GLOW = {
  filter: 'drop-shadow(0 0 2px rgba(255,207,92,.8)) drop-shadow(0 0 7px rgba(255,207,92,.28))',
}

export const HeroTram = ({ className = '' }) => (
  <svg
    aria-hidden focusable="false" viewBox="0 0 280 210" fill="none"
    className={cn('block h-auto w-[280px] select-none', className)}
  >
    {/* 夜色里的一点天光 */}
    <g style={CYAN_GLOW} stroke="#defaff" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" opacity=".9">
      {/* 架空线 */}
      <path d="M 4 40 C 46 36, 92 45, 134 40 S 210 35, 246 42 S 270 40, 276 41" opacity=".5" />
      {/* 受电弓 */}
      <path d="M 150 74 L 138 46 M 150 74 L 162 47 M 136 49 L 165 48" opacity=".8" />
      {/* 车体 */}
      <path d="M 64 150 C 61 136, 62 120, 66 109 C 70 101, 80 98, 96 97 L 198 93 C 212 93, 221 100, 224 109 C 228 121, 229 137, 228 150" />
      <path d="M 64 150 L 228 150" opacity=".75" />
      {/* 车窗 */}
      <path d="M 80 106 C 84 103, 92 102, 100 102 L 112 102 L 112 123 L 80 123 Z" opacity=".55" />
      <path d="M 124 102 L 156 101 L 156 123 L 124 123 Z" opacity=".55" />
      <path d="M 168 101 L 196 100 C 202 100, 206 102, 208 105 L 208 123 L 168 123 Z" opacity=".55" />
      {/* 车门 */}
      <path d="M 216 108 L 216 150 M 222 112 L 222 150" opacity=".4" />
      {/* 轮子 */}
      <circle cx="94" cy="158" r="9" opacity=".85" />
      <circle cx="200" cy="158" r="9" opacity=".85" />
      <circle cx="94" cy="158" r="2.4" opacity=".55" />
      <circle cx="200" cy="158" r="2.4" opacity=".55" />
      {/* 地面与枕木 */}
      <path d="M 18 172 C 58 169, 106 175, 148 172 S 224 168, 264 173" opacity=".55" />
      <path d="M 70 178 L 78 178 M 116 179 L 124 179 M 172 178 L 180 178" opacity=".28" />
      {/* 星点 */}
      <path d="M 246 76 L 246 82 M 243 79 L 249 79" opacity=".5" />
      <circle cx="264" cy="58" r="1.1" fill="#defaff" opacity=".7" />
    </g>

    {/* 粉灯：车头灯与街灯 */}
    <g style={PINK_GLOW} opacity=".95">
      <circle cx="220" cy="137" r="3.4" fill="#ffdcea" />
      <circle cx="220" cy="137" r="9" fill="rgba(255,95,162,.16)" className="lamp-flicker" />
      <g stroke="#ffdcea" strokeWidth="1.2" strokeLinecap="round" fill="none">
        <path d="M 34 172 L 34 66 C 34 58, 40 54, 50 54" />
        <path d="M 50 54 C 55 54, 58 57, 58 61" opacity=".8" />
      </g>
      <circle cx="58" cy="62" r="4.2" fill="#ffdcea" />
      <circle cx="58" cy="62" r="10" fill="rgba(255,95,162,.15)" className="lamp-flicker" />
    </g>

    {/* 琥珀小灯 */}
    <g style={AMBER_GLOW} opacity=".9">
      <circle cx="252" cy="112" r="1.7" fill="#fff1c9" />
      <circle cx="270" cy="94" r="1.2" fill="#fff1c9" opacity=".65" />
    </g>
  </svg>
)

/* 侧栏 Logo：一块小手写霓虹招牌 */
export const SignGlyph = ({ className = '' }) => (
  <svg
    aria-hidden focusable="false" viewBox="0 0 28 28" fill="none"
    className={cn('block h-7 w-7 shrink-0', className)} style={PINK_GLOW}
  >
    <path
      d="M 3.4 5.2 C 3 11, 3.6 18, 3.2 23 C 9.5 23.5, 17 22.9, 24.4 23.4 C 24.9 17, 24.3 10, 24.6 4.6 C 17.5 4.2, 10 4.9, 3.4 5.2 Z"
      stroke="#ffdcea" strokeWidth="1.3" strokeLinejoin="round"
    />
    <path
      d="M 8 16.5 C 11 12, 14.5 17, 17 12.5"
      stroke="#ffdcea" strokeWidth="1.2" strokeLinecap="round"
    />
  </svg>
)
