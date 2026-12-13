import React from 'react'
import { Play } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* 六种卵石轮廓，按序号轮换 —— 全站每一张卡片都带一个 */
export const SHAPES = ['pebble-a', 'pebble-b', 'pebble-c', 'pebble-d', 'pebble-e', 'pebble-f']
export const sh = (n) => SHAPES[(((n | 0) % 6) + 6) % 6]

export const MAT = { cream: 'mat-cream', moss: 'mat-moss', clay: 'mat-clay', sand: 'mat-sand', forest: 'mat-forest', pale: 'mat-pale' }
export const BTNV = { primary: 'btnp-primary', ghost: 'btnp-ghost', cream: 'btnp-cream', quiet: 'btnp-quiet' }
export const BART = { ok: 'trackp-ok', run: 'trackp-run', fail: 'trackp-fail' }

/* S3 · 苔藓叶脉：每张卡片右上角一道有机弧线 */
export function Vein({ dark = false, className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      className={cn('pointer-events-none absolute right-1 top-1 h-[118px] w-[118px]', dark ? 'text-moss/25' : 'text-forest/10', className)}
    >
      <path d="M132 22c-13 32-33 50-60 59-23 8-37 25-44 49" />
      <path d="M116 42c-15 3-27 11-33 23" />
      <path d="M106 28c-6 13-8 25-6 38" />
      <path d="M90 64c-10 0-18 4-24 11" />
    </svg>
  )
}

/* 卵石卡片：材质 + 轮廓 + 叶脉 */
export function Pebble({ as: Tag = 'div', tone = 'cream', shape = 0, className, bodyClass, children, ...rest }) {
  return (
    <Tag className={cn('relative overflow-hidden', MAT[tone], sh(shape), className)} {...rest}>
      <Vein dark={tone === 'forest'} />
      <div className={cn('relative', bodyClass)}>{children}</div>
    </Tag>
  )
}

/* S4 · 双卵石标记：每个卡片标题、每个 eyebrow 前面那两颗重叠的卵石 */
export function Toes({ dark = false }) {
  return (
    <span aria-hidden="true" className="relative mt-[5px] block h-[14px] w-[20px] shrink-0">
      <span className={cn('absolute left-0 top-0 block h-[13px] w-[13px] rounded-full', dark ? 'bg-moss' : 'bg-moss-deep/85')} />
      <span className={cn('absolute left-[9px] top-[3px] block h-[10px] w-[10px] rounded-full', dark ? 'bg-clay' : 'bg-clay/85')} />
    </span>
  )
}

export function Eyebrow({ children, dark = false, className }) {
  return (
    <div className={cn('flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em]', dark ? 'text-moss-light/80' : 'text-ink-mute', className)}>
      <Toes dark={dark} />
      {children}
    </div>
  )
}

/* 带标题的卵石面板 */
export function Panel({ title, eyebrow, right, tone = 'cream', shape = 0, className, bodyClass = 'pb-5 pt-1', headClass, children }) {
  return (
    <Pebble tone={tone} shape={shape} className={className} bodyClass={cn('flex h-full flex-col', bodyClass)}>
      {(title || right) && (
        <div className={cn('flex items-start gap-2.5 px-5 pb-2 pt-4', headClass)}>
          <Toes dark={tone === 'forest'} />
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <div className={cn('mb-1 text-[9.5px] font-semibold uppercase tracking-[0.2em]', tone === 'forest' ? 'text-moss-light/70' : 'text-ink-mute')}>
                {eyebrow}
              </div>
            )}
            {title && <h3 className={cn('text-[14px] font-bold leading-[1.5]', tone === 'forest' ? 'text-cream' : 'text-ink')}>{title}</h3>}
          </div>
          {right && <div className="shrink-0 pt-1">{right}</div>}
        </div>
      )}
      <div className="min-h-0 flex-1">{children}</div>
    </Pebble>
  )
}

export function Btn({ variant = 'ghost', small = false, className, children, ...rest }) {
  return (
    <button type="button" className={cn('btnp', BTNV[variant], small && 'btnp-sm', className)} {...rest}>
      {children}
    </button>
  )
}

export function Chip({ children, on = false, onClick, className, title }) {
  if (onClick) {
    return (
      <button type="button" title={title} onClick={onClick} className={cn('chipp', on && 'chipp-on', className)}>
        {children}
      </button>
    )
  }
  return <span title={title} className={cn('chipp', on && 'chipp-on', className)}>{children}</span>
}

export function Divider({ className, tone = 'moss' }) {
  const dot = tone === 'clay' ? 'bg-clay/70' : tone === 'forest' ? 'bg-moss/70' : 'bg-moss-deep/60'
  return (
    <div aria-hidden="true" className={cn('flex h-[9px] items-center', className)}>
      <span className="h-px flex-1 bg-gradient-to-r from-forest/25 via-moss/40 to-transparent" />
      <span className={cn('ml-1.5 h-[5px] w-[5px] rounded-full', dot)} />
    </div>
  )
}

export function Bar({ v = 0, tone = 'ok', className }) {
  return (
    <div className={cn('trackp', BART[tone], className)}>
      <span style={{ width: Math.max(0, Math.min(100, v)) + '%' }} />
    </div>
  )
}

export function Blob({ tone = 'moss', className, style }) {
  const G = {
    moss: 'radial-gradient(circle at 38% 34%, rgba(203, 220, 190, 0.95) 0%, rgba(154, 180, 134, 0.72) 46%, rgba(154, 180, 134, 0) 72%)',
    clay: 'radial-gradient(circle at 40% 36%, rgba(240, 210, 192, 0.98) 0%, rgba(212, 148, 114, 0.82) 48%, rgba(212, 148, 114, 0) 74%)',
    sand: 'radial-gradient(circle at 40% 36%, rgba(248, 239, 219, 0.98) 0%, rgba(214, 194, 155, 0.75) 54%, rgba(214, 194, 155, 0) 76%)',
  }
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute block', className)}
      style={{ background: G[tone] || G.moss, borderRadius: '46% 54% 48% 52% / 52% 46% 54% 48%', ...style }}
    />
  )
}

export function Plat({ p }) {
  const isBili = p === 'bili'
  return <span className={cn('platp', isBili ? 'plat-bili' : 'plat-dy')}>{isBili ? 'B站' : '抖音'}</span>
}

const THUMBG = [
  'radial-gradient(120% 100% at 16% 6%, #E8F1DD 0%, #BBD1A9 38%, #7B976B 100%)',
  'radial-gradient(120% 100% at 84% 10%, #F7E6D7 0%, #DEAB88 40%, #B4744F 100%)',
  'radial-gradient(120% 100% at 48% 0%, #F8EFD9 0%, #DCC7A0 42%, #A9946C 100%)',
  'radial-gradient(120% 100% at 24% 92%, #EAF1E1 0%, #A9BE96 44%, #5C7753 100%)',
]

export function Thumb({ i, h = 128, showPlay, className }) {
  const raw = Number(i.id) - 1
  const n = ((raw % 4) + 4) % 4
  const large = h >= 96
  return (
    <div className={cn('pebble-s relative overflow-hidden', className)} style={{ height: h, backgroundImage: THUMBG[n] }}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 -top-10 block h-[132px] w-[132px] opacity-70"
        style={{ borderRadius: '50% 50% 46% 54% / 54% 46% 50% 50%', background: 'radial-gradient(circle at 42% 38%, rgba(255,255,255,.78), rgba(255,255,255,0) 68%)' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-6 block h-[112px] w-[122px] opacity-55"
        style={{ borderRadius: '52% 48% 44% 56% / 48% 52% 46% 54%', background: 'radial-gradient(circle at 50% 50%, rgba(46,70,52,.58), rgba(46,70,52,0) 70%)' }}
      />
      <svg aria-hidden="true" viewBox="0 0 200 120" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1" className="pointer-events-none absolute inset-0 h-full w-full text-white/35">
        <path d="M-10 92C30 74 62 86 92 66c26-18 52-10 118-30" />
        <path d="M-10 104C34 88 66 98 96 78c28-19 50-12 114-30" />
      </svg>
      {!large && showPlay !== false && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-cream-light/75 text-forest">
            <Play size={9} fill="currentColor" />
          </span>
        </span>
      )}
      {large && showPlay !== false && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="playp"><Play size={12} fill="currentColor" /></span>
        </span>
      )}
      {large && (
        <span className="absolute left-2.5 top-2.5"><Plat p={i.platform} /></span>
      )}
      {large && <span className="durchip">{i.duration}</span>}
    </div>
  )
}

export function PageHead({ t, code, sub, acts, small = false }) {
  return (
    <header className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1">
        <Eyebrow>{code}</Eyebrow>
        <h1 className={cn('mt-2.5 font-bold tracking-[-0.015em] text-ink', small ? 'text-[21px] leading-[1.45]' : 'text-[28px] leading-[1.3]')}>
          {t}
        </h1>
        {sub && <p className="mt-2 max-w-[640px] text-[12.5px] leading-[1.9] text-ink-soft">{sub}</p>}
      </div>
      {acts && <div className="flex flex-wrap items-center gap-2.5 pb-1">{acts}</div>}
    </header>
  )
}