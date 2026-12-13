import React, { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { ITEMS } from '../data.js'
import { Btn, ItemCard, PageHead, RoomCard } from './film.jsx'

const FILTERS = [
  { k: 'all', label: '全部' },
  { k: 'bili', label: 'B站' },
  { k: 'dy', label: '抖音' },
]

export default function Items({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)

  return (
    <div className="page-in">
      <PageHead
        roll="SHEET 002 · 条目 / CONTACT PRINTS"
        t="条目"
        sub={`共 ${list.length} 条 · 全部已冲印，点击任意画幅查看放大样张`}
        acts={<Btn dark small><RefreshCw size={11} />同步收藏夹</Btn>}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {FILTERS.map((o) => {
            const on = f === o.k
            return (
              <button
                key={o.k}
                type="button"
                onClick={() => setF(o.k)}
                className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-all active:translate-y-px
                  ${on
                    ? 'border-safelight bg-safelight/15 text-safelight-bright'
                    : 'border-white/10 bg-white/5 text-ash hover:border-white/25 hover:text-bone'}`}
              >
                <span className={`h-[4px] w-[4px] rounded-full ${on ? 'bg-safelight-bright' : 'bg-ash/50'}`} />
                {o.label}
              </button>
            )
          })}
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ash">ROLL 001 / 4 FRAMES / 35MM</span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((it) => (
          <ItemCard key={it.id} i={it} idx={ITEMS.indexOf(it)} onClick={() => go('item', it.id)} />
        ))}
      </div>

      {!list.length && (
        <RoomCard className="px-6 py-14 text-center">
          <div className="font-hand text-[16px] text-bone">这一卷没有曝光</div>
          <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ash">NO MATCH ON THIS ROLL</div>
        </RoomCard>
      )}

      <div className="mt-8 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.2em] text-ash/60">
        <span>FRAMES 12 — 13A · ALL PRINTED</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-[5px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
          <span className="h-[5px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
          <span className="h-[5px] w-[10px] rounded-[1px] border border-white/15 bg-room" />
        </span>
      </div>
    </div>
  )
}
