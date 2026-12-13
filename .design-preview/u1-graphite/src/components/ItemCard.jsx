import React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils.js'
import { Card, Cover, Tag, Plat, Hand, pad } from './graphite.jsx'

/* 条目卡：总览页与条目页共用，保证两处完全同款 */
export default function ItemCard({ i, onClick, seedOffset = 3 }) {
  return (
    <Card
      as="button"
      type="button"
      lift
      onClick={onClick}
      seed={Number(i.id) + seedOffset}
      shade={Number(i.id) % 2 === 0 ? 'l' : 'r'}
      tab={'IT-' + pad(i.id)}
      sub={i.author}
      right={<Hand className="text-[13px] leading-none text-graph-600">{i.duration}</Hand>}
      className="group text-left"
      bodyClass="p-0"
    >
      <div className="px-3 pt-3">
        <Cover seed={i.id} platform={i.platform} duration={i.duration} className="h-[116px]" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-3">
        <div className="text-[13.5px] font-semibold leading-[1.62] text-graph-900">{i.title}</div>
        <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.8] text-graph-500">{i.summary}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {i.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>

      <div className="relative mt-3 flex items-center gap-2 px-3.5 py-2.5">
        <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, top: 0 }} />
        <span aria-hidden className="gph-guide" style={{ left: -5, right: -14, top: 3, opacity: 0.45 }} />
        <Plat p={i.platform} />
        <span className="truncate font-mono text-[10px] tracking-[0.06em] text-graph-500">{i.added}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 text-[11px] font-medium text-graph-600">
          {i.points.length} 要点
          <ArrowRight
            size={12}
            strokeWidth={1.8}
            className="transition-transform duration-150 group-hover:translate-x-1"
          />
        </span>
      </div>
    </Card>
  )
}
