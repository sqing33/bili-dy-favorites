import React from 'react'
import { cn } from '../lib/utils.js'

/* 影像变体：字面量映射表，避免拼接类名被 purge */
const VIEWS = { a: 'xray-a', b: 'xray-b', c: 'xray-c', d: 'xray-d' }
const VIEW_ORDER = ['a', 'b', 'c', 'd']
export const viewOf = (seed) => VIEW_ORDER[(Number(seed) || 0) % 4]

/* 金属夹子：小矩形 + 顶部高光 + 投影 + 下缘咬口 */
export const Clip = ({ className }) => (
  <span className={cn('clip absolute block h-[11px] w-[20px]', className)} aria-hidden="true">
    <span className="clip-bite absolute inset-x-[3px] bottom-0 block h-[3px]" />
  </span>
)

/* 灰阶标尺条：黑 → 白 8 级 */
export const GrayWedge = ({ className, label = true }) => (
  <div className={cn('flex items-center gap-2', className)}>
    <span className="wedge block h-[7px] w-full flex-1 rounded-[1px]" />
    {label && (
      <span className="shrink-0 font-mono text-[10.5px] tracking-[0.12em] text-film-mute">8-STEP</span>
    )}
  </div>
)

/* 影像区：灰阶胶片画面 + 取景刻线 + 齿孔带 */
export const Xray = ({ view = 'a', dur, plat, className, dense }) => (
  <div className={cn('relative overflow-hidden rounded-[2px] bg-[#080c0e]', className)}>
    <div className={cn('reticle absolute inset-0', VIEWS[view] || VIEWS.a)} />
    {/* 两侧齿孔 */}
    <span className="sprocket absolute inset-y-[6px] left-[3px] w-[4px]" aria-hidden="true" />
    <span className="sprocket absolute inset-y-[6px] right-[3px] w-[4px]" aria-hidden="true" />
    <span className="pointer-events-none absolute inset-0" style={{ boxShadow: 'inset 0 0 34px rgba(0,0,0,.62)' }} />
    {plat && (
      <span className="dicom absolute left-2 top-2 rounded-[2px] px-1.5 py-[2px] font-mono text-[10px] tracking-[0.08em] text-film-sub">
        {plat}
      </span>
    )}
    {dur && (
      <span className="dicom absolute bottom-2 right-2 rounded-[2px] px-1.5 py-[2px] font-mono text-[10.5px] text-film-sub">
        {dur}
      </span>
    )}
    {!dense && <GrayWedge className="absolute inset-x-2 bottom-2 mr-[52px]" label={false} />}
  </div>
)

/* 胶片外壳：近黑片基 + 白边 + 角上夹子 */
export const Film = ({ children, className, interactive, clips = 'tl', id }) => (
  <div className={cn('film relative', interactive && 'film-hover', className)}>
    <span className="film-edge pointer-events-none absolute inset-0 rounded-[3px]" aria-hidden="true" />
    {clips.includes('tl') && <Clip className="-top-[3px] left-[18px]" />}
    {clips.includes('tr') && <Clip className="-top-[3px] right-[18px]" />}
    {clips.includes('bl') && <Clip className="-bottom-[3px] left-[18px]" />}
    {clips.includes('br') && <Clip className="-bottom-[3px] right-[18px]" />}
    {id && (
      <span className="pointer-events-none absolute right-2 top-2 font-mono text-[10.5px] tracking-[0.1em] text-film-mute/80">
        {id}
      </span>
    )}
    <div className="relative">{children}</div>
  </div>
)
