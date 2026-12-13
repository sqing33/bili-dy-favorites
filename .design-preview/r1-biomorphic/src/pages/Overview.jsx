import React from 'react'
import { ChevronRight, Leaf, RefreshCw, Download } from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import { cn } from '../lib/utils.js'
import { PageHead, Pebble, Panel, Btn, Chip, Plat, Eyebrow, Divider } from '../components/pebble.jsx'

const pad = (n) => String(n).padStart(2, '0')
const TONES = ['moss', 'clay', 'sand']
const TIER = ['高', '中', '低']
const TIER_DOT = ['bg-moss-deep', 'bg-clay-deep', 'bg-sand-deep']

export default function OverviewPage({ go }) {
  return (
    <>
      <PageHead
        code="PAGE 05 / OVERVIEW"
        t="归纳"
        sub="读完 4 条卡片后自动分组，重复度越高越建议先看。最后更新于 2026-11-20 14:02。"
        acts={<>
          <Btn variant="ghost" small><RefreshCw size={12} /> 重新生成</Btn>
          <Btn variant="primary" small><Download size={12} /> 导出 Markdown</Btn>
        </>}
      />

      <Pebble tone="pale" shape={1} className="mb-5" bodyClass="flex flex-wrap items-center gap-x-5 gap-y-2.5 px-5 py-3.5">
        <Eyebrow>REPETITION</Eyebrow>
        {TIER.map((t, n) => (
          <span key={t} className="flex items-center gap-2 text-[11.5px] text-ink-soft">
            <span className={cn('dot h-[11px] w-[11px]', TIER_DOT[n])} />
            重复度 {t}
          </span>
        ))}
        <span className="ml-auto text-[10.5px] tabular-nums text-ink-mute">3 组 / 4 条</span>
      </Pebble>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {GROUPS.map((g, n) => (
          <Pebble key={g.name} tone={TONES[n]} shape={n} className="flex" bodyClass="flex h-full w-full flex-col p-5">
            <div className="flex items-start gap-3">
              <span className="dot h-9 w-9 shrink-0 bg-forest/85 text-[13px] font-bold tabular-nums text-cream">{n + 1}</span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold leading-[1.5] text-ink">{g.name}</h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.85] text-ink-soft">{g.one_line}</p>
              </div>
            </div>

            <div className="mt-4 rounded-[20px_15px_22px_16px] bg-white/45 px-3.5 py-3">
              <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">
                <Leaf size={10} /> 建议
              </span>
              <p className="mt-1 text-[12px] leading-[1.8] text-ink-soft">{g.why}</p>
            </div>

            <Divider className="mt-4" />

            <div className="mt-1.5 space-y-0.5">
              {g.ids.map((id, k) => {
                const i = ITEMS.find((x) => x.id === id)
                if (!i) return null
                return (
                  <button key={id} type="button" onClick={() => go('item', id)} className="rowp group">
                    <span className="w-4 shrink-0 text-[10.5px] tabular-nums text-ink-mute">{pad(k + 1)}</span>
                    <Plat p={i.platform} />
                    <span className="min-w-0 flex-1 truncate text-[12px] text-ink">{i.title}</span>
                    <span className="shrink-0 text-[10.5px] tabular-nums text-ink-mute">{i.duration}</span>
                    <ChevronRight size={12} className="shrink-0 text-ink-mute/60 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                )
              })}
            </div>

            <div className="mt-auto flex items-center gap-2 pt-4">
              <Chip on={false}>重复度 {TIER[n]}</Chip>
              <span className="text-[10.5px] tabular-nums text-ink-mute">{pad(g.ids.length)} 条</span>
            </div>
          </Pebble>
        ))}
      </div>

      <Panel
        title="归纳备注"
        eyebrow="NOTES"
        tone="cream"
        shape={3}
        className="mt-5"
        bodyClass="px-5 pb-5 pt-1"
      >
        <p className="text-[12.5px] leading-[1.9] text-ink-soft">
          第 2 组只有一条，说明「程序化场景」这个方向收藏还不够；等补到 2–3 条后会重新合并。重复度只统计要点重合，不评价内容质量。
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold tracking-[0.16em] text-ink-mute">SOURCE</span>
          <span className="text-[10.5px] text-ink-mute">4 条 · 2 收藏夹 · 3 组</span>
        </div>
      </Panel>
    </>
  )
}
