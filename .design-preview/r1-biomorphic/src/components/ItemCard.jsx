import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Pebble, Thumb, Chip, Divider } from './pebble.jsx'

export default function ItemCard({ i, n = 0, onClick }) {
  return (
    <Pebble
      as="button"
      type="button"
      onClick={onClick}
      tone="cream"
      shape={n}
      className="lift group h-full w-full text-left"
      bodyClass="flex h-full flex-col gap-3 pb-4"
    >
      <div className="px-4 pt-4">
        <Thumb i={i} h={132} className="transition-transform duration-300 group-hover:scale-[1.015]" />
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold tracking-[0.18em] text-ink-mute">NO.{String(i.id).padStart(2, '0')}</span>
          <span className="h-px w-4 bg-forest/20" />
          <span className="text-[11px] tabular-nums text-ink-mute">{i.duration}</span>
          <ArrowUpRight
            size={13}
            className="ml-auto text-forest/45 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest"
          />
        </div>
        <div className="text-[14px] font-bold leading-[1.55] text-ink">{i.title}</div>
        <div className="text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</div>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {i.tags.map((t) => <Chip key={t}>{t}</Chip>)}
        </div>
        <Divider className="mt-1" />
        <div className="mt-auto flex items-center gap-2 text-[11px] text-ink-mute">
          <span>{i.author}</span>
          <span className="h-px w-3 bg-forest/20" />
          <span className="tabular-nums">{i.added}</span>
          <span className="ml-auto">{i.points.length} 要点</span>
        </div>
      </div>
    </Pebble>
  )
}
