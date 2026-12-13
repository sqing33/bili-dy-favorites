import React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils.js'
import { Forme, Sheet, SortText, SlugFill } from './type.jsx'

const SERIF = { fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }

/* 平台：两种不同的墨，只用一个 5px 色块区分，不抢朱墨 */
export const PLAT = {
  bili: { label: 'B站', ink: '#4a5a72' },
  dy: { label: '抖音', ink: '#6b4a5e' },
}

export const Pill = ({ tone, children }) => (
  <span className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#f2eee5] px-1.5 py-[2px] text-[11px] font-medium leading-none text-ink-soft shadow-[inset_0_0_0_1px_rgba(74,74,82,.20)]">
    <span className="h-[5px] w-[5px] shrink-0 rounded-[1px]" style={{ background: PLAT[tone]?.ink || '#4a4a52' }} />
    {children}
  </span>
)

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={cn(
    'inline-flex items-center justify-center gap-1.5 text-[13px] font-medium transition-all duration-150',
    small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
    primary ? 'btn-ink text-[#fbf3ef]' : 'btn-lead text-ink-soft hover:text-ink',
    className,
  )}>
    {children}
  </button>
)

export const Sec = ({ t, aside }) => (
  <div className="mb-3.5 flex items-center gap-3">
    <span className="shrink-0 text-[11px] font-semibold tracking-[0.2em] text-ink-mute">{t}</span>
    <span className="lead-rule h-px flex-1" />
    {aside && <span className="shrink-0 text-[11px] text-ink-mute">{aside}</span>}
  </div>
)

/* 标题：短标题逐字排成铅字粒装进版框；长标题排成版框里的一行字，行尾补空铅 */
export const Title = ({ t }) => {
  const n = Array.from(t).length
  if (n <= 6) {
    return (
      <Forme className="inline-block">
        <SortText text={t} size="lg" per={1} />
      </Forme>
    )
  }
  return (
    <Forme className="flex items-center gap-3 px-3 py-2.5">
      <span className="min-w-0 flex-1 text-[19px] font-semibold leading-[1.5] tracking-[0.02em] text-[#f2f0ea]" style={SERIF}>{t}</span>
      <SlugFill w="w-[52px]" h="h-[18px]" className="hidden shrink-0 sm:block" />
    </Forme>
  )
}

export const Head = ({ t, sub, acts }) => (
  <div className="mb-7 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <Title t={t} />
      <p className="mt-2.5 text-[13px] leading-[1.75] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 条目卡：印出来的纸 */
export const ItemCard = ({ i, onClick, large }) => (
  <Sheet className="group h-full transition-transform duration-200 hover:-translate-y-[2px]">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[11px] text-ink-mute">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-[#a9a7ae] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-verm group-hover:opacity-100" />
      </div>
      <div className={cn('font-medium leading-[1.55] text-ink', large ? 'text-[15.5px]' : 'text-[14px]')}>{i.title}</div>
      <div className={cn('leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-[2px] bg-[#f2eee5] px-1.5 py-[2px] text-[11px] leading-none text-ink-mute shadow-[inset_0_0_0_1px_rgba(74,74,82,.16)]">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-mute">
        <span>{i.author}</span><span className="text-ink-mute">·</span><span>{i.added}</span>
      </div>
    </button>
  </Sheet>
)

export { SERIF }
