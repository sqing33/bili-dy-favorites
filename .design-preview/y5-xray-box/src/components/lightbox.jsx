import React from 'react'
import { cn } from '../lib/utils.js'
import { Film } from './film.jsx'

/* 铝框固定螺丝 */
export const Screw = ({ className }) => (
  <span className={cn('screw absolute block h-[9px] w-[9px]', className)} aria-hidden="true" />
)

/* 灯箱面板：均匀冷白背光 + 四周铝框；材质全部走 box-shadow，不碰 layout/padding */
export const Lightbox = ({ children, className }) => (
  <main className="min-w-0 flex-1 px-5 py-5 sm:px-7 sm:py-6">
    <div className={cn('lightbox relative min-h-[calc(100vh-48px)] px-9 py-9 sm:px-12 sm:py-11', className)}>
      <Screw className="left-[3px] top-[3px]" />
      <Screw className="right-[3px] top-[3px]" />
      <Screw className="bottom-[3px] left-[3px]" />
      <Screw className="right-[3px] bottom-[3px]" />
      {/* 面板上极淡的漫射扫描带 */}
      <span
        className="animate-sweep pointer-events-none absolute inset-y-0 left-0 w-[16%]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.26), transparent)' }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1120px]">{children}</div>
    </div>
  </main>
)

/* 胶片卡：近黑片基 + 白边 + 角夹，内容自组 */
export const FilmCard = ({ children, className, hover, id, clips }) => (
  <Film className={cn('h-full', className)} interactive={hover} id={id} clips={clips}>
    {children}
  </Film>
)
