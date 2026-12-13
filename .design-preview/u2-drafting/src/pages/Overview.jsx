import React from 'react'
import { RefreshCw, ChevronRight } from 'lucide-react'
import { GROUPS, ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { Card, Btn, PageHead, Plat, DimRow, Leader, pad } from '../components/draft.jsx'
import { Ring, FolderGlyph } from '../components/art.jsx'

const TIERS = [
  { lv: '高', cls: 'hatch', n: 0 },
  { lv: '中', cls: 'hatch-fine', n: 1 },
  { lv: '低', cls: 'hatch-wide', n: 2 },
]

export default function OverviewPage({ go }) {
  return (
    <div className="animate-rise">
      <PageHead
        kicker="SHEET 05 / OVERVIEW"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02 · 组内按收藏时间倒序"
        acts={
          <>
            <Btn>
              <RefreshCw size={12} strokeWidth={1.6} />
              重新生成
            </Btn>
            <Btn kind="mark">导出 Markdown</Btn>
          </>
        }
      />

      <Card tab="DWG-40" sub="重复度档位 / TIERS" className="mb-4" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-mono text-[10px] tracking-[0.16em] text-ink-mute">重复度</span>
          {TIERS.map((t) => (
            <span key={t.lv} className="flex items-center gap-1.5">
              <span aria-hidden className={cn('h-[13px] w-[13px] border border-line/45', t.cls)} />
              <span className="text-[11.5px] text-ink-soft">{t.lv}</span>
            </span>
          ))}
          <span className="ml-auto font-mono text-[10px] tracking-[0.1em] text-ink-mute">3 组 / 4 条</span>
        </div>
      </Card>

      <div className="grid grid-cols-12 gap-4">
        <Card
          tab="DWG-41"
          sub="分组总览 / SUMMARY"
          className="col-span-12 sm:col-span-5 lg:col-span-4"
          bodyClass="p-3.5"
        >
          <div className="flex flex-1 flex-col items-center gap-3">
            <Ring segments={[2, 1, 1]} total={4} center="3" label="个分组" size={136} />
            <div className="w-full space-y-1.5">
              {GROUPS.map((g, n) => (
                <div key={g.name} className="flex items-center gap-2">
                  <span aria-hidden className={cn('h-[12px] w-[12px] shrink-0 border border-line/45', TIERS[n].cls)} />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink-soft">{g.name}</span>
                  <span className="shrink-0 font-mono text-[10px] text-ink-mute">
                    {pad(g.ids.length)} · {Math.round((g.ids.length / 4) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <GroupCard g={GROUPS[0]} n={0} go={go} className="col-span-12 sm:col-span-7 lg:col-span-8" />
      </div>

      <DimRow parts={[{ label: '340', span: 4 }, { label: '760', span: 8 }]} className="my-3.5" />

      <div className="grid grid-cols-12 gap-4">
        <GroupCard g={GROUPS[1]} n={1} go={go} className="col-span-12 lg:col-span-5" />
        <GroupCard g={GROUPS[2]} n={2} go={go} className="col-span-12 lg:col-span-7" />
      </div>
    </div>
  )
}

function GroupCard({ g, n, go, className }) {
  const tier = TIERS[n % 3]
  return (
    <Card
      tab={'GRP-' + pad(n + 1)}
      sub={'重复度 ' + tier.lv}
      right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">{pad(g.ids.length)} ITEMS</span>}
      className={className}
      bodyClass="p-0"
    >
      <div className="flex items-start gap-3 border-b border-line/25 px-3.5 py-3">
        <span className="relative mt-[2px] flex h-[32px] w-[32px] shrink-0 items-center justify-center border border-line/55 bg-white/55 font-mono text-[14px] text-line-hi">
          <span aria-hidden className="absolute inset-[3px] border border-line/25" />
          <span className="relative">{n + 1}</span>
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold leading-[1.45] text-ink">{g.name}</h3>
          <p className="mt-1 text-[11.5px] leading-[1.75] text-ink-mute">{g.one_line}</p>
        </div>
        <span aria-hidden className={cn('ml-auto mt-[2px] h-[26px] w-[26px] shrink-0 border border-line/40', tier.cls)} />
      </div>

      <div className="flex flex-1 flex-col gap-3 px-3.5 py-3">
        <Leader>
          <span className="mr-1.5 border border-line/45 px-1 py-[1px] font-mono text-[10px] text-line-hi">建议</span>
          {g.why}
        </Leader>

        <div className="flex flex-1 flex-col justify-center">
          {g.ids.map((id, k) => {
            const it = ITEMS.find((x) => x.id === id)
            return (
              <button
                key={id}
                type="button"
                onClick={() => go('item', id)}
                className={cn(
                  'drow-btn group flex items-center gap-2.5 border-l-2 border-l-transparent py-2 pl-1 pr-1',
                  k < g.ids.length - 1 && 'border-b border-b-line/20',
                )}
              >
                <span className="w-4 shrink-0 font-mono text-[10px] text-ink-mute">{pad(k + 1)}</span>
                <FolderGlyph className="shrink-0 text-line/70" />
                <Plat p={it.platform} />
                <span className="min-w-0 flex-1 truncate text-left text-[11.5px] text-ink">{it.title}</span>
                <span className="shrink-0 font-mono text-[10px] text-ink-mute">{it.duration}</span>
                <ChevronRight
                  size={12}
                  className="shrink-0 text-line/55 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
