import React, { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { ITEMS } from '../data.js'
import { ITEM_ART } from './iso.jsx'
import { PageHead, Btn, ItemCard, Panel } from './flat.jsx'

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'bili', label: 'B站' },
  { key: 'dy', label: '抖音' },
]

export default function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const list = filter === 'all' ? ITEMS : ITEMS.filter(i => i.platform === filter)

  return (
    <>
      <PageHead
        num="02"
        title="条目"
        sub="共 4 件 · 每件对应一条收藏，按零件编号排列"
        fig="02"
        acts={FILTERS.map(f => (
          <Btn key={f.key} small primary={filter === f.key} onClick={() => setFilter(f.key)}>{f.label}</Btn>
        ))}
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-white px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 border border-ink bg-sun" />
          零件清单 / PARTS LIST
        </span>
        <span>{list.length} 件 · 版本 2026.11 · 全部带等轴测图</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map(i => (
          <ItemCard key={i.id} i={i} Art={ITEM_ART[i.id]} onClick={() => go('item', i.id)} />
        ))}
      </div>

      <Panel className="mt-3 flex items-start gap-3 px-3.5 py-3">
        <span className="mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center">
          <AlertTriangle size={19} strokeWidth={2} className="text-ink" fill="#ffdb00" />
        </span>
        <p className="text-[12.5px] leading-[1.75] text-ink-soft">
          <span className="font-semibold text-ink">装配提示 </span>
          先按 A → D 通读一遍，再进入详情看爆炸图；每件都附有坑位清单与原文金句。缺少零件时先检查平台筛选。
        </p>
      </Panel>
    </>
  )
}
