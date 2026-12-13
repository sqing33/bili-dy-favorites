import React from 'react'
import { cn } from '../lib/utils.js'

/* Aceternity spotlight，浅色版：暖色光锥 */
export const Spotlight = ({ className, fill = '#f97316' }) => (
  <svg
    className={cn('animate-spotlight pointer-events-none absolute z-[1] h-[169%] w-[138%] opacity-0 lg:w-[84%]', className)}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 3787 2842"
    fill="none"
  >
    <g filter="url(#spot-filter)">
      <ellipse
        cx="1924.71" cy="273.501" rx="1924.71" ry="273.501"
        transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
        fill={fill} fillOpacity="0.16"
      />
    </g>
    <defs>
      <filter id="spot-filter" x="0.86" y="0.84" width="3785" height="2840" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <feGaussianBlur stdDeviation="151" result="effect1_foregroundBlur" />
      </filter>
    </defs>
  </svg>
)

/* Cult UI texture-card 的嵌套边框结构 */
export const TextureCard = ({ children, className }) => (
  <div className={cn('tex', className)}>
    <div className="tex-1"><div className="tex-2"><div className="tex-3"><div className="tex-4">{children}</div></div></div></div>
  </div>
)
