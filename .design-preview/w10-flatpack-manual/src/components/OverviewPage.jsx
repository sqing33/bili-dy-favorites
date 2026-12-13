import React from 'react'
import { RefreshCw, Download, ArrowRight } from 'lucide-react'
import { GROUPS, ITEMS } from '../data.js'
import { IsoKit } from './iso.jsx'
import { PageHead, Panel, Btn, Num, Qty, PartTag, PlatTag } from './flat.jsx'

export default function OverviewPage({ go }) {
  return (
    <>
      <PageHead
        num="06"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        fig="06"
        acts={(
          <>
            <Btn primary><RefreshCw size={12} />重新生成</Btn>
            <Btn><Download size={12} />导出 Markdown</Btn>
          </>
        )}
      />

      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-2 border-ink px-3.5 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink">
          <span className="bg-ink px-1.5 py-[1px] text-white">Σ</span>
          4 件 → 3 组
        </span>
        <span className="hidden h-5 w-[2px] bg-ink sm:block" />
        <div className="flex flex-wrap items-center gap-2">
          {GROUPS.map((g, n) => (
            <span key={g.name} className="flex items-center gap-1.5 font-mono text-[9.5px] text-ink-mute">
              <Num n={n + 1} size="xs" />
              {g.name.split('：')[0]}
            </span>
          ))}
        </div>
        <span className="ml-auto flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
          重复最高 组 01 <Qty n={2} />
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="space-y-3">
          {GROUPS.map((g, n) => (
            <Panel key={g.name}>
              <div className="flex items-center gap-2.5 border-b-2 border-ink px-4 py-2.5">
                <Num n={n + 1} size="md" />
                <div className="min-w-0">
                  <h3 className="truncate text-[14px] font-semibold leading-snug text-ink">{g.name}</h3>
                  <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">GROUP {String(n + 1).padStart(2, '0')} · {g.ids.length} PARTS</div>
                </div>
                <div className="ml-auto flex shrink-0 items-center gap-2">
                  {n === 0 && <span className="h-2.5 w-2.5 border border-ink bg-sun" />}
                  <Qty n={g.ids.length} />
                </div>
              </div>
              <div className="p-4">
                <p className="text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <div className="mt-3 flex items-start gap-2.5 border-2 border-ink px-3 py-2">
                  <span className="mt-[3px] h-3 w-3 shrink-0 border-2 border-ink bg-sun" />
                  <p className="text-[12.5px] leading-[1.7] text-ink-soft"><span className="font-semibold text-ink">建议 </span>{g.why}</p>
                </div>
                <div className="mt-3 border-t-2 border-ink">
                  {g.ids.map((id, k) => {
                    const it = ITEMS.find(x => x.id === id)
                    return (
                      <button
                        key={id}
                        onClick={() => go('item', id)}
                        className="group flex w-full items-center gap-2.5 border-b border-ink/15 py-2 text-left transition-colors last:border-0 hover:bg-brand-soft"
                      >
                        <span className="w-4 shrink-0 font-mono text-[10px] tabular-nums text-ink-mute">{String(k + 1).padStart(2, '0')}</span>
                        <PartTag code={String.fromCharCode(64 + Number(it.id))} />
                        <PlatTag p={it.platform} />
                        <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink transition-colors group-hover:text-brand">{it.title}</span>
                        <span className="shrink-0 font-mono text-[9.5px] text-ink-mute">{it.duration}</span>
                        <ArrowRight size={12} className="shrink-0 text-ink-faint transition-all group-hover:translate-x-[2px] group-hover:text-brand" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </Panel>
          ))}
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Panel>
            <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              <span>装配概览 / KIT</span>
              <Qty n={4} />
            </div>
            <div className="fp-grid flex items-center justify-center p-2">
              <IsoKit className="h-auto w-full max-w-[226px]" />
            </div>
            <div className="px-3 py-1">
              {[
                ['总条目', 4],
                ['已分组', 3],
                ['重复最高', 2],
              ].map(([k, v], n, arr) => (
                <div key={k} className={`flex items-center justify-between py-[7px] text-[11.5px] ${n < arr.length - 1 ? 'border-b border-dashed border-ink-faint' : ''}`}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="flex items-center gap-2 font-mono text-[12px] font-bold text-ink">{v}<Qty n={1} /></span>
                </div>
              ))}
            </div>
            <div className="border-t-2 border-ink px-3 py-2 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-mute">
              组 01 含 2 件 · 优先装配
            </div>
          </Panel>

          <Panel>
            <div className="border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              注意 / CAUTION
            </div>
            <div className="flex items-start gap-2.5 p-3">
              <span className="mt-[3px] h-3 w-3 shrink-0 border-2 border-ink bg-sun" />
              <p className="text-[12.5px] leading-[1.75] text-ink-soft">
                组 01 的两条互为补充：先看第 2 条（NPC 对话），再回看第 1 条（塔防），能少走一遍弯路。
              </p>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
