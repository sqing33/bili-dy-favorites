import React from 'react'
import { RefreshCw, Download, ArrowRight } from 'lucide-react'
import { GROUPS, ITEMS } from '../data.js'
import { Card, Cap, Head, Btn, Plat, pad } from '../components/album.jsx'

const TIERS = [
  { lv: '高', hatch: 'repeating-linear-gradient(45deg, rgba(39,43,38,.75) 0 1px, transparent 1px 3px)' },
  { lv: '中', hatch: 'repeating-linear-gradient(45deg, rgba(39,43,38,.5) 0 1px, transparent 1px 5px)' },
  { lv: '低', hatch: 'repeating-linear-gradient(45deg, rgba(39,43,38,.28) 0 1px, transparent 1px 7px)' },
]

export default function OverviewPage({ go }) {
  return (
    <div className="animate-fadeup">
      <Head
        code="LEAF 05 · OVERVIEW"
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02。同一主题只留一册，重复度高的先看。"
        acts={(
          <React.Fragment>
            <Btn small><RefreshCw size={12} />重新生成</Btn>
            <Btn small primary><Download size={12} />导出 Markdown</Btn>
          </React.Fragment>
        )}
      />

      <Card className="mb-5" bodyClass="flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">重复度</span>
        {TIERS.map((t) => (
          <span key={t.lv} className="inline-flex items-center gap-2">
            <span className="h-[12px] w-[12px] border border-ink/30" style={{ backgroundImage: t.hatch }} />
            <span className="text-[11.5px] text-soft">{t.lv}</span>
          </span>
        ))}
        <span className="ml-auto font-mono text-[10px] tracking-[0.08em] text-mute">3 组 / 4 条</span>
      </Card>

      <div className="space-y-5">
        {GROUPS.map((g, n) => {
          const tier = TIERS[n % 3]
          return (
            <Card key={g.name} bodyClass="flex">
              <div className="flex w-[54px] shrink-0 flex-col items-center gap-3 border-r border-ink/15 bg-paper2/60 py-4">
                <span className="font-mono text-[9.5px] text-mute">0{n + 1}</span>
                <span className="[writing-mode:vertical-rl] font-serif text-[12px] tracking-[0.3em] text-ink/80">分册 {pad(n + 1)}</span>
                <span className="mt-auto h-6 w-px bg-ink/20" />
              </div>
              <div className="min-w-0 flex-1 p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-serif text-[19px] font-semibold leading-tight text-ink">{g.name}</h2>
                  <span className="inline-flex items-center gap-1.5 border border-ink/20 px-1.5 py-[3px] font-mono text-[9.5px] text-mute">
                    <span className="h-[10px] w-[10px] border border-ink/30" style={{ backgroundImage: tier.hatch }} />
                    重复度{tier.lv}
                  </span>
                  <span className="ml-auto font-mono text-[10px] text-mute">{pad(g.ids.length)} 条</span>
                </div>
                <p className="mt-2 text-[12.5px] leading-[1.85] text-soft">{g.one_line}</p>
                <div className="panel-soft mt-3.5 flex items-start gap-3 px-3.5 py-2.5">
                  <span className="shrink-0 border border-ink/30 px-1.5 py-[2px] font-mono text-[9px] tracking-[0.1em] text-ink">建议</span>
                  <span className="text-[12px] leading-[1.8] text-soft">{g.why}</span>
                </div>
                <div className="mt-3.5">
                  {g.ids.map((id, k) => {
                    const it = ITEMS.find((x) => x.id === id)
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => go('item', id)}
                        className="group flex w-full items-center gap-3 border-t border-ink/10 py-2.5 text-left transition-colors hover:bg-paper2/60"
                      >
                        <span className="w-5 shrink-0 font-mono text-[9.5px] text-mute">{pad(k + 1)}</span>
                        <Plat p={it.platform} />
                        <span className="min-w-0 flex-1 truncate text-[12.5px] text-soft group-hover:text-ink">{it.title}</span>
                        <span className="shrink-0 font-mono text-[10px] text-mute">{it.duration}</span>
                        <ArrowRight size={12} className="shrink-0 text-mute transition-transform duration-150 group-hover:translate-x-0.5" />
                      </button>
                    )
                  })}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="mt-5" bodyClass="flex flex-wrap items-center gap-3 p-4">
        <span className="h-[7px] w-[7px] shrink-0 border border-ink/50" />
        <span className="text-[12px] leading-[1.7] text-soft">分组只根据标题、要点与标签的重复度，不引用外部内容。</span>
        <span className="ml-auto font-mono text-[9px] tracking-[0.12em] text-mute">GROUPS GENERATED 2026-11-20 14:02</span>
      </Card>
    </div>
  )
}
