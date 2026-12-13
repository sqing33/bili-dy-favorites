import React, { useState } from 'react'
import { Plus, RotateCcw, Filter } from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, Hand, KeyNum, PencilCheck, CornerObj, pad,
} from '../components/graphite.jsx'
import ItemCard from '../components/ItemCard.jsx'

const OPTS = [
  ['all', '全部'],
  ['bili', 'B站'],
  ['dy', '抖音'],
]

export default function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)

  return (
    <div className="animate-draw-in">
      <PageHead
        kicker="Sheet 02 / Items"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都拆成要点、步骤、坑与金句，点开即读。'}
        acts={
          <Btn onClick={() => setF('all')}>
            <RotateCcw size={12} strokeWidth={1.9} />
            重置筛选
          </Btn>
        }
      />

      <Card
        seed={11}
        shade="soft"
        tab="来源筛选"
        icon={<Filter size={14} strokeWidth={1.8} />}
        no="01"
        className="mb-5"
        bodyClass="px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          {OPTS.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setF(k)}
              className={cn(
                'gph-btn gph-btn-sm',
                f === k && 'bg-graph-100/70 text-graph-900',
              )}
            >
              {f === k ? <PencilCheck size={13} className="text-graph-700" /> : null}
              {label}
              <span
                aria-hidden
                className={cn('gph-line', f === k ? 'gph-line-soft' : 'gph-line-faint')}
              />
              <span aria-hidden className="gph-line2" />
            </button>
          ))}
          <span className="ml-auto flex shrink-0 items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-graph-500">
            <span className="h-[6px] w-[6px] rounded-full bg-graph-500" />
            <KeyNum className="text-[15px] leading-none">{pad(list.length)}</KeyNum>
            <span>/ {pad(ITEMS.length)} 条</span>
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} seedOffset={3} />
        ))}

        {/* 添加位：虚线勾边 + 排线底 */}
        <button
          type="button"
          className="gph-lift group relative flex min-h-[268px] flex-col items-center justify-center gap-3 rounded-[5px] px-4"
        >
          <span aria-hidden className="absolute inset-0 rounded-[5px] hatch-a opacity-25" />
          <span aria-hidden className="gph-line gph-line-faint gph-line-dash" />
          <span aria-hidden className="gph-line2 gph-line-dash" />
          <span className="relative flex h-[46px] w-[46px] items-center justify-center rounded-[4px] text-graph-600 transition-colors group-hover:text-graph-900">
            <Plus size={20} strokeWidth={1.8} />
            <span aria-hidden className="gph-line gph-line-soft" />
          </span>
          <span className="relative text-[12.5px] font-semibold text-graph-800">添加收藏</span>
          <span className="relative max-w-[170px] text-center text-[11px] leading-[1.75] text-graph-500">
            粘贴链接，自动转写并生成卡片
          </span>
        </button>
      </div>

      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="pencil" className="right-2 top-0 h-[34px] w-[120px] opacity-90" />
        <span className="absolute left-0 top-[14px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          ITEMS · {pad(list.length)} OF {pad(ITEMS.length)}
        </span>
      </div>
    </div>
  )
}
