import React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils.js'

export const PLATFORM = { bili: 'B站', dy: '抖音' }

const TONES = { a: 'bamboo-a', b: 'bamboo-b', c: 'bamboo-c' }

/* 平台小竹签 */
export const Pill = ({ children }) => (
  <span className="tag-slip inline-flex items-center gap-1 py-[1px] pl-2 pr-2.5 text-[11px] leading-[1.6]">
    <span aria-hidden="true" className="block h-[3px] w-[3px] rounded-full bg-ink/40" />
    {children}
  </span>
)

/* 按钮：主按钮是朱绳，次按钮是纸片 */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[4px] text-[13px] font-medium',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary ? 'btn-cord font-semibold' : 'btn-ghost',
      className
    )}
  >
    {children}
  </button>
)

/* 小节标题：一道朱绳横穿，标题压在纸片上，右侧收一个绳结 */
export const Sec = ({ t, aside }) => (
  <div className="relative mb-4 flex items-center">
    <span aria-hidden="true" className="cord-line absolute inset-x-0 top-1/2 block h-[2px] -translate-y-1/2" />
    <span className="relative z-10 flex items-center gap-2 bg-paper py-1 pr-3">
      <span aria-hidden="true" className="bamboo-knotchip block h-[15px] w-[5px] rounded-[1px]" />
      <span className="text-[12px] font-semibold tracking-[0.1em] text-inksoft">{t}</span>
    </span>
    <span className="flex-1" />
    <span aria-hidden="true" className="cord-knot relative z-10 mr-2 block h-[8px] w-[8px]" />
    {aside && <span className="relative z-10 bg-paper py-1 pl-3 text-[11.5px] text-inkmute">{aside}</span>}
  </div>
)

/* 页头：左侧一枚竖排竹签作为卷标，标题仍横排 */
export const Head = ({ t, sub, acts, code = '竹简' }) => (
  <div className="mb-8 flex items-start justify-between gap-6">
    <div className="flex min-w-0 items-start gap-3.5">
      <span className="bamboo-slip bamboo-mini relative block h-[58px] w-[21px] shrink-0 rounded-[3px]">
        <span aria-hidden="true" className="cord-line absolute inset-x-0 top-[7px] block h-[2px]" />
        <span className="vtitle absolute inset-0 grid place-items-center pt-[4px] text-[11.5px] font-semibold tracking-[0.24em] text-ink/65">
          {code}
        </span>
      </span>
      <div className="min-w-0">
        <h1 className="font-serif text-[26px] font-semibold leading-[1.32] tracking-[0.01em] text-ink">{t}</h1>
        <p className="mt-1.5 text-[13px] leading-[1.7] text-inkmute">{sub}</p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 纸卡 / 竹片卡 / 捆卡 */
export const Card = ({ bamboo = false, bundle = false, className = '', children, ...p }) => (
  <div
    {...p}
    className={cn(
      bamboo ? 'bamboo-slip' : bundle ? 'slip-bundle' : 'card-paper',
      'rounded-[7px]',
      className
    )}
  >
    {children}
  </div>
)

/*
 * 一捆竹简：高低不一的竖条，横向编两三道朱绳，绳结带下垂的绳头。
 * 用于 hero 右侧、封面、归纳缩略图与侧栏标记。
 */
export const SlipBundle = ({ slips, cords = [48, 76], mini = false, sway = false, className = '' }) => (
  <div className={cn('relative', sway && 'anim-sway', className)} aria-hidden="true">
    <div className={cn('flex items-end justify-center', mini ? 'gap-[3px]' : 'gap-[5px]')}>
      {slips.map((s, n) => (
        <span
          key={n}
          className={cn('bamboo-slip relative block rounded-t-[4px]', TONES[s.tone || 'a'], mini && 'bamboo-mini')}
          style={{ width: s.w, height: s.h }}
        >
          {s.chars && (
            <span className="vtitle absolute inset-0 grid place-items-center font-serif text-[11px] tracking-[0.14em] text-ink/40">
              {s.chars}
            </span>
          )}
        </span>
      ))}
    </div>
    {cords.map((pct, n) => (
      <React.Fragment key={n}>
        <span
          className="cord-line absolute -left-2 -right-2 block h-[3px] rounded-full"
          style={{ top: `${pct}%` }}
        />
        <span
          className="cord-knot absolute z-[2] block h-[9px] w-[9px]"
          style={{ top: `calc(${pct}% - 3px)`, left: n % 2 ? '30%' : '64%' }}
        />
        <span
          className="cord-v absolute z-[2] block h-[12px] w-[2px] rotate-[18deg] opacity-90"
          style={{ top: `calc(${pct}% + 5px)`, left: n % 2 ? '30%' : 'calc(64% + 5px)' }}
        />
      </React.Fragment>
    ))}
  </div>
)

/* 条目卡：一块竹片，左缘是一道带竹节的窄条，标签是小竹签 */
export const ItemCard = ({ i, onClick, large = false, className = '' }) => (
  <div className={cn('bamboo-slip card-lift group relative h-full overflow-hidden rounded-[7px]', className)}>
    <span aria-hidden="true" className="edge-bamboo absolute bottom-0 left-0 top-0 z-[1] block w-[7px]" />
    <button onClick={onClick} className="relative flex h-full w-full flex-col gap-2.5 py-3.5 pl-5 pr-4 text-left">
      <div className="flex items-center gap-2">
        <Pill>{PLATFORM[i.platform]}</Pill>
        <span className="font-mono text-[11.5px] text-ink/55">{i.duration}</span>
        <ArrowRight
          size={14}
          className="ml-auto -translate-x-1 text-ink/35 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-cord group-hover:opacity-100"
        />
      </div>
      <div className={cn('font-serif font-semibold leading-[1.5] text-ink transition-colors group-hover:text-corddeep', large ? 'text-[17px]' : 'text-[14.5px]')}>
        {i.title}
      </div>
      <p className={cn('leading-[1.75] text-inksoft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</p>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="tag-slip inline-block py-[1px] pl-2 pr-2.5 text-[11px] leading-[1.6]">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-1.5 text-[11.5px] text-ink/55">
        <span>{i.author}</span>
        <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-ink/25" />
        <span>{i.added}</span>
      </div>
    </button>
  </div>
)
