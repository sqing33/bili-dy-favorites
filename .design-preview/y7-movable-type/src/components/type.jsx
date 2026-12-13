import React from 'react'
import { cn } from '../lib/utils.js'

/* ==================== 铅字粒 ====================
   一粒字 = 一个金属小方块。size 控制方块边长与字号。
   tone: 'lead' 铅灰（默认） | 'verm' 朱墨（当前导航 / 主按钮 / 序号） | 'blank' 空铅 */

const SIZE = {
  xs: 'h-[19px] w-[19px] text-[12px]',
  sm: 'h-[23px] w-[23px] text-[13.5px]',
  md: 'h-[27px] w-[27px] text-[16px]',
  lg: 'h-[36px] w-[36px] text-[21px]',
  xl: 'h-[46px] w-[46px] text-[27px]',
  hero: 'h-[54px] w-[54px] text-[31px]',
}

const TONE = {
  lead: 'sort',
  verm: 'sort sort-verm',
  blank: 'sort sort-blank',
}

/** 单粒字 */
export function Sort({ ch, size = 'sm', tone = 'lead', className = '' }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center leading-none', SIZE[size], TONE[tone], className)}>
      {ch}
    </span>
  )
}

/** 把一串汉字拆成字粒（每 1 字一粒，或 per=2 两字一粒） */
export function SortText({ text, size = 'sm', tone = 'lead', per = 1, gap = 'gap-[2px]', className = '' }) {
  const chars = Array.from(text)
  const groups = []
  if (per === 1) {
    chars.forEach((c, i) => groups.push({ k: i, s: c }))
  } else {
    for (let i = 0; i < chars.length; i += per) {
      groups.push({ k: i, s: chars.slice(i, i + per).join('') })
    }
  }
  const box = {
    xs: 'h-[19px] text-[11px] px-[3px]',
    sm: 'h-[23px] text-[13px] px-[4px]',
    md: 'h-[27px] text-[15px] px-[5px]',
    lg: 'h-[36px] text-[19px] px-[7px]',
    xl: 'h-[46px] text-[24px] px-[9px]',
    hero: 'h-[54px] text-[28px] px-[11px]',
  }[size]
  return (
    <span className={cn('inline-flex flex-wrap items-center', gap, className)}>
      {groups.map(g => (
        <span key={g.k} className={cn('inline-flex shrink-0 items-center justify-center leading-none', box, TONE[tone])}>
          {g.s}
        </span>
      ))}
    </span>
  )
}

/* ==================== 版框 ====================
   深色铅底 + 内嵌字粒。字粒间露出 2px 深底 = 排在版里的缝隙。 */

export function Forme({ children, className = '', pad = 'p-[6px]', tight = false }) {
  return (
    <div className={cn('forme', tight ? 'p-[3px]' : pad, className)}>{children}</div>
  )
}

/* ==================== 字盘格位 ==================== */

export function Cell({ children, on, className = '', ...p }) {
  return (
    <button {...p} className={cn('cell w-full text-left', on && 'cell-on', className)}>
      {children}
    </button>
  )
}

/* ==================== 印品（纸） ====================
   暖白纸。默认不加 display / padding / position，交给工具类。 */

export function Sheet({ children, className = '', as: Tag = 'div', ...p }) {
  return (
    <Tag {...p} className={cn('sheet', className)}>{children}</Tag>
  )
}

/* ==================== 空铅填充条 ====================
   行尾用空铅把一行排满到版框末端（活字排版的 signature）。 */

export function SlugFill({ w = 'w-full', h = 'h-[23px]', className = '' }) {
  return <span className={cn('slug-fill block', w, h, className)} aria-hidden="true" />
}

/* ==================== 横排版框行 ====================
   逐字排版：左右对齐 + 行间细线 + 行尾空铅。 */

export function TypeRow({ label, value, last = false, mono = false, className = '' }) {
  return (
    <div className={cn('flex items-baseline gap-2 py-[7px]', !last && 'rule-row', className)}>
      <span className="shrink-0 text-[12px] text-ink-mute">{label}</span>
      <span className="leader mb-[3px] h-[5px] min-w-[12px] flex-1" aria-hidden="true" />
      <span className={cn('shrink-0 text-right text-[12.5px] text-ink-soft', mono && 'font-mono text-[12px]')}>{value}</span>
    </div>
  )
}
