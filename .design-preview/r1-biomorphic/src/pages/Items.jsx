import React, { useState } from 'react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { PageHead, Pebble, Btn, Chip, Divider, Blob, Toes } from '../components/pebble.jsx'
import { Plus, ArrowRight } from 'lucide-react'
import ItemCard from '../components/ItemCard.jsx'

const FILTERS = [['all', '全部'], ['bili', 'B站'], ['dy', '抖音']]

function AddCard({ className }) {
  return (
    <Pebble
      as="button"
      type="button"
      tone="pale"
      shape={5}
      className={cn('lift w-full text-left', className)}
      bodyClass="relative flex h-full min-h-[210px] w-full flex-col justify-center gap-4 px-7 py-8"
    >
      <Blob tone="sand" className="-right-12 -top-14 h-[190px] w-[190px] opacity-80" />
      <span className="dot h-12 w-12 bg-moss/45 text-forest-deep">
        <Plus size={19} />
      </span>
      <span className="relative flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink-mute">
        <Toes /> NEW COLLECTION
      </span>
      <span className="relative max-w-[430px]">
        <span className="block text-[14px] font-bold leading-[1.5] text-ink">添加新收藏</span>
        <span className="mt-1.5 block text-[12px] leading-[1.9] text-ink-soft">
          粘贴 B站 / 抖音 链接，自动转写、抽要点、生成一颗新的知识卵石。
        </span>
      </span>
      <span className="linkp relative">
        粘贴链接 <ArrowRight size={11} />
      </span>
    </Pebble>
  )
}
const pad = (n) => String(n).padStart(2, '0')

export default function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)

  return (
    <>
      <PageHead
        code="PAGE 02 / ITEMS"
        t="条目"
        sub={`共 ${ITEMS.length} 条，按收藏时间倒序。每条都是一颗卵石：要点、步骤、坑，都封在里面。`}
        acts={<Btn variant="ghost" small onClick={() => setF('all')}>重置筛选</Btn>}
      />

      <Pebble
        tone="cream"
        shape={1}
        className="mb-5"
        bodyClass="flex flex-wrap items-center gap-x-2.5 gap-y-2 px-5 py-3.5"
      >
        <span className="mr-1 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink-mute">来源</span>
        {FILTERS.map(([k, label]) => (
          <Chip key={k} on={f === k} onClick={() => setF(k)}>{label}</Chip>
        ))}
        <span className="mx-2 hidden h-4 w-px bg-forest/15 sm:block" />
        <span className="hidden text-[11px] text-ink-mute sm:block">按收藏时间排序</span>
        <span className="ml-auto text-[11px] tabular-nums text-ink-mute">{pad(list.length)} / {pad(ITEMS.length)} 条</span>
      </Pebble>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />
        ))}
        {list.length % 3 === 1 && <AddCard className="sm:col-span-2 xl:col-span-2" />}
        {list.length % 3 === 2 && <AddCard />}
      </div>

      <Pebble tone="pale" shape={4} className="mt-5" bodyClass="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <span className="dot h-2 w-2 bg-moss-deep/70" />
        <span className="text-[11.5px] text-ink-soft">筛选只影响当前视图，不会改动收藏夹本身</span>
        <span className="ml-auto text-[10px] font-semibold tracking-[0.18em] text-ink-mute">BIOME · ITEMS</span>
      </Pebble>
    </>
  )
}