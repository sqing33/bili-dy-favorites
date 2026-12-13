import React from 'react'
import { cn } from '../lib/utils.js'

/* ================= 机身外壳 ================= */

/* 磁带盒 / 卡座面壳：塑料-铝面，内环用 inset shadow 避免圆角接缝 */
export const Case = ({ className, children, ...p }) => (
  <div className={cn('shell', className)} {...p}>{children}</div>
)

export const Screw = ({ className }) => (
  <span className={cn('screw block h-[5px] w-[5px] shrink-0 rounded-full', className)} />
)

/* 指示灯：on=琥珀（走带/当前），green=网关状态 */
export const Lamp = ({ on = true, green = false, className }) => (
  <span
    className={cn(
      'block h-[6px] w-[6px] shrink-0 rounded-full',
      green ? 'lamp-green' : on ? 'lamp-on' : 'lamp-off',
      className,
    )}
  />
)

/* ================= 计数轮 ================= */

/* 计数轮：圆形 + 内部刻度环 + 中央轴孔 + 顶部走带索引（琥珀） */
export const CounterWheel = ({ size = 18, angle = 0, className }) => (
  <span
    className={cn('relative block shrink-0 rounded-full counter-wheel', className)}
    style={{ width: size, height: size }}
  >
    <span className="counter-tick absolute inset-[2px] rounded-full opacity-80" />
    <span
      className="counter-hub absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{ width: Math.max(4, Math.round(size * 0.32)), height: Math.max(4, Math.round(size * 0.32)) }}
    />
    <span className="absolute inset-0 block" style={{ transform: `rotate(${angle}deg)` }}>
      <span className="absolute left-1/2 top-[2px] block h-[3px] w-[1.5px] -translate-x-1/2 rounded-full bg-amber" />
    </span>
  </span>
)

/* ================= 卷盘 ================= */

const Reel = ({ r, spin, fast }) => (
  <span
    className={cn('reel relative block shrink-0 rounded-full', spin && (fast ? 'animate-reel-fast' : 'animate-reel-slow'))}
    style={{ width: r * 2, height: r * 2 }}
  >
    <span className="reel-spoke absolute inset-0 rounded-full" />
    <span
      className="reel-hub absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{ width: Math.max(5, Math.round(r * 0.72)), height: Math.max(5, Math.round(r * 0.72)) }}
    />
  </span>
)

/* 磁带窗内的走带机构：一条带基 + 左右两个卷盘，半径随进度此消彼长 */
export const TapeReels = ({ progress = 0.5, rMin = 4, rMax = 11, spin = false, className }) => {
  const p = Math.min(1, Math.max(0, progress))
  const rL = rMin + (rMax - rMin) * (1 - p)
  const rR = rMin + (rMax - rMin) * p
  return (
    <div
      className={cn('relative flex items-center justify-between', className)}
      style={{ height: rMax * 2 + 4 }}
    >
      <span className="tape-band absolute inset-x-0 top-1/2 block h-[3px] -translate-y-1/2" />
      <Reel r={rL} spin={spin} />
      <Reel r={rR} spin={spin} fast />
    </div>
  )
}

/* 卡片顶部的磁带窗：左计数轮 + 中间磁带窗 + 右计数轮 */
export const CassetteWindow = ({ progress = 0.5, big = false, spin = false, className, children }) => (
  <div
    className={cn(
      'tape-window relative flex items-center overflow-hidden',
      big ? 'gap-3 px-3 py-2.5' : 'gap-2.5 px-2 py-[7px]',
      className,
    )}
  >
    <span className="window-glare pointer-events-none absolute inset-0 block" />
    <CounterWheel size={big ? 26 : 18} angle={-32} />
    <TapeReels
      progress={progress}
      rMin={big ? 6 : 4}
      rMax={big ? 17 : 11}
      spin={spin}
      className="min-w-0 flex-1"
    />
    <CounterWheel size={big ? 26 : 18} angle={26} />
    {children}
  </div>
)

/* 任务页：磁带走带进度条（左盘变小、右盘变大） */
export const TapeProgress = ({ p = 0, className }) => (
  <div className={cn('tape-window relative flex items-center gap-2 overflow-hidden px-2 py-1.5', className)}>
    <span className="window-glare pointer-events-none absolute inset-0 block" />
    <TapeReels
      progress={p / 100}
      rMin={3}
      rMax={8}
      spin={p > 0 && p < 100}
      className="min-w-0 flex-1"
    />
    <span className="relative shrink-0 font-mono text-[10px] tabular-nums text-[#c9ccd1]">{p}%</span>
  </div>
)

/* ================= 电平表 ================= */

const segOf = (k, total) => {
  if (k < Math.round(total * 0.57)) return 'vu-green'
  if (k < Math.round(total * 0.79)) return 'vu-yellow'
  return 'vu-red'
}

/* 12–16 格竖条电平表：点亮数量由条目序号决定，绿→黄→红三段 */
export const VuMeter = ({ lit = 8, total = 14, height = 16, className }) => (
  <div className={cn('flex items-end gap-[2px]', className)} style={{ height }}>
    {Array.from({ length: total }, (_, k) => {
      const on = k < lit
      return (
        <span
          key={k}
          className={cn('vu-cell block flex-1', on ? segOf(k, total) : 'vu-off')}
          style={{ height: on ? height : Math.round(height * 0.5) }}
        />
      )
    })}
  </div>
)

/* ================= 卡座面板零件 ================= */

/* 旋钮：三层同心圆（滚花环 / 旋钮体 / 内圈）+ 指针 */
export const Knob = ({ size = 40, angle = -34, label }) => (
  <div className="flex flex-col items-center gap-1.5">
    <span className="knob-scale relative block rounded-full" style={{ width: size, height: size }}>
      <span className="knob absolute inset-[4px] block rounded-full">
        <span
          className="absolute inset-[5px] block rounded-full"
          style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.10)' }}
        >
          <span className="absolute inset-0 block" style={{ transform: `rotate(${angle}deg)` }}>
            <span className="absolute left-1/2 top-[2px] block h-[40%] w-[2px] -translate-x-1/2 rounded-full bg-[#eceae4]" />
          </span>
        </span>
      </span>
    </span>
    {label && <span className="cap text-[#a2a5ab]">{label}</span>}
  </div>
)

const KEYS = [
  { k: 'play', g: '▶' },
  { k: 'stop', g: '■' },
  { k: 'rec', g: '●' },
  { k: 'rew', g: '◀◀' },
]

/* 走带按键排：▶ ■ ● ◀◀，被按下的那个内凹 + 琥珀指示 */
export const TransportKeys = ({ pressed = 'play' }) => (
  <div className="flex items-center gap-1.5">
    {KEYS.map(({ k, g }) => (
      <span
        key={k}
        className={cn(
          'flex h-[22px] flex-1 items-center justify-center text-[10px] leading-none',
          pressed === k ? 'deck-key-down text-amber-hi' : 'deck-key text-[#c9ccd1]',
        )}
      >
        {g}
      </span>
    ))}
  </div>
)

/* 走带轨：磁带经过的浅槽（分隔线用） */
export const Slot = ({ className }) => (
  <span className={cn('tape-slot block h-[3px] w-full', className)} />
)
