import React, { useState } from 'react'
import { Plus, Filter } from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { Card, Btn, Chip, PageHead, DimRow, pad } from '../components/draft.jsx'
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
    <div className="animate-rise">
      <PageHead
        kicker="SHEET 01 / ITEMS"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都拆成要点、步骤、坑与金句，点开即读。'}
        acts={<Btn onClick={() => setF('all')}>重置筛选</Btn>}
      />

      <Card
        tab="DWG-10"
        sub="来源筛选 / FILTER"
        right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">PLATFORM</span>}
        className="mb-4"
        bodyClass="px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={13} strokeWidth={1.6} className="shrink-0 text-line-hi" />
          {OPTS.map(([k, label]) => (
            <Chip key={k} on={f === k} onClick={() => setF(k)}>
              {label}
            </Chip>
          ))}
          <span className="ml-auto flex items-center gap-2 font-mono text-[10.5px] tracking-[0.08em] text-ink-mute">
            <span aria-hidden className="hatch h-[10px] w-[18px] border border-line/40" />
            {pad(list.length)} / {pad(ITEMS.length)} 条
          </span>
        </div>
      </Card>

      <DimRow
        parts={[{ label: '360', span: 1 }, { label: '360', span: 1 }, { label: '360', span: 1 }]}
        className="mb-3"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
        <button
          type="button"
          className={cn(
            'group flex min-h-[250px] flex-col items-center justify-center gap-3 border border-dashed border-line/50 px-4',
            'transition-colors duration-150 hover:border-line-hi hover:bg-white/60 active:bg-line/10',
          )}
        >
          <span className="relative flex h-[52px] w-[52px] items-center justify-center border border-line/50 bg-white/50">
            <span aria-hidden className="absolute inset-[4px] border border-line/25" />
            <Plus size={18} strokeWidth={1.5} className="relative text-line-hi" />
          </span>
          <span className="text-[12px] font-semibold text-ink">添加收藏</span>
          <span className="max-w-[160px] text-center text-[11px] leading-[1.75] text-ink-mute">
            粘贴链接，自动转写并生成卡片
          </span>
        </button>
      </div>
    </div>
  )
}
