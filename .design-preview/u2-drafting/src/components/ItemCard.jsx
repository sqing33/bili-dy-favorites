import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Card, Plat, Tag, pad } from './draft.jsx'
import { Cover } from './art.jsx'

const PLAT = { bili: 'B站', dy: '抖音' }

export default function ItemCard({ i, onClick, className }) {
  return (
    <Card
      as="button"
      type="button"
      lift
      onClick={onClick}
      tab={'IT-' + pad(i.id)}
      sub={PLAT[i.platform]}
      right={<span className="font-mono text-[10px] tracking-[0.06em] text-line-hi">{i.duration}</span>}
      className={'group text-left ' + (className || '')}
      bodyClass="p-0"
    >
      <div className="px-2.5 pt-2.5">
        <Cover seed={i.id} platform={i.platform} duration={i.duration} className="h-[122px]" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-3 pt-3">
        <div className="text-[13.5px] font-semibold leading-[1.55] text-ink">{i.title}</div>
        <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.75] text-ink-soft">{i.summary}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {i.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 border-t border-line/25 px-3 py-2">
        <Plat p={i.platform} />
        <span className="truncate text-[11px] text-ink-mute">{i.author}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-[10.5px] text-line-hi">
          {pad(i.points.length)} 要点
          <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
        </span>
      </div>
    </Card>
  )
}
