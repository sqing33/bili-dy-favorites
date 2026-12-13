import React from 'react'
import { RefreshCw, Download, Layers, Lightbulb } from 'lucide-react'
import { GROUPS, ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, Plat, Hand, KeyNum, CornerObj, Squiggle, pad,
} from '../components/graphite.jsx'

/* 重复度档位：用排线疏密表达高低，不引入第二种颜色 */
const TIERS = [
  { lv: '高', cls: 'hatch-dense', w: 3 },
  { lv: '中', cls: 'hatch-a', w: 2 },
  { lv: '低', cls: 'hatch-v', w: 1 },
]

export default function OverviewPage() {
  return (
    <div className="animate-draw-in">
      <PageHead
        kicker="Sheet 06 / Overview"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02 · 组内按收藏时间倒序"
        acts={
          <>
            <Btn>
              <RefreshCw size={12} strokeWidth={1.9} />
              重新生成
            </Btn>
            <Btn kind="red">
              <Download size={12} strokeWidth={1.9} />
              导出 Markdown
            </Btn>
          </>
        }
      />

      <Card
        seed={51}
        shade="soft"
        tab="重复度档位"
        icon={<Layers size={14} strokeWidth={1.8} />}
        no="01"
        className="mb-4"
        bodyClass="px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-mono text-[9.5px] tracking-[0.16em] text-graph-400">重复度</span>
          {TIERS.map((t) => (
            <span key={t.lv} className="flex items-center gap-1.5">
              <span className={cn('h-[13px] w-[18px] shrink-0 rounded-[2px]', t.cls)} />
              <span className="text-[11px] text-graph-600">{t.lv}</span>
            </span>
          ))}
          <span className="ml-auto font-mono text-[9.5px] tracking-[0.1em] text-graph-500">
            3 组 / 4 条
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-12 gap-4">
        {GROUPS.map((g, n) => {
          const wide = n === 2
          const span = n === 0 ? 'lg:col-span-7' : n === 1 ? 'lg:col-span-5' : 'lg:col-span-12'
          const tier = TIERS[n % 3]
          return (
            <Card
              key={g.name}
              seed={52 + n}
              shade={n === 1 ? 'l' : n === 2 ? 'soft' : 'r'}
              tab={'GROUP ' + pad(n + 1)}
              icon={<Layers size={14} strokeWidth={1.8} />}
              no={pad(n + 1)}
              sub={'重复度 ' + tier.lv}
              right={
                <span className="font-mono text-[9.5px] tracking-[0.08em] text-graph-500">
                  <KeyNum className="text-[15px] leading-none">{pad(g.ids.length)}</KeyNum> 条
                </span>
              }
              className={cn('col-span-12', span)}
              bodyClass="p-0"
            >
              <div className="relative flex items-start gap-3 px-3.5 py-3">
                <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, bottom: 0 }} />
                <span className="relative mt-[1px] flex h-[32px] w-[32px] shrink-0 items-center justify-center">
                  <Hand className="relative z-10 text-[17px] leading-none text-graph-700">
                    {n + 1}
                  </Hand>
                  <span aria-hidden className="gph-line gph-line-faint" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold leading-[1.45] text-graph-900">{g.name}</h3>
                  <p className="mt-1 text-[11.5px] leading-[1.75] text-graph-500">{g.one_line}</p>
                </div>
              </div>

              <div
                className={cn(
                  'flex flex-1 flex-col gap-3 px-3.5 py-3',
                  wide && 'lg:flex-row lg:items-center lg:gap-5',
                )}
              >
                <div
                  className={cn(
                    'relative flex items-start gap-2 rounded-[4px] px-2.5 py-2',
                    wide && 'lg:w-[38%] lg:shrink-0',
                  )}
                >
                  <span aria-hidden className="absolute inset-0 rounded-[4px] hatch-a opacity-35" />
                  <span aria-hidden className="gph-line gph-line-faint" />
                  <span className="relative mt-[1px] flex shrink-0 items-center gap-1 text-graph-600">
                    <Lightbulb size={12} strokeWidth={1.9} />
                    <span className="font-mono text-[9.5px] tracking-[0.1em]">建议</span>
                  </span>
                  <span className="relative text-[11.5px] leading-[1.8] text-graph-600">{g.why}</span>
                </div>

                <div className="flex flex-1 flex-col justify-center">
                  {g.ids.map((id, k) => {
                    const it = ITEMS.find((x) => x.id === id)
                    return (
                      <div
                        key={id}
                        className={cn(
                          'gph-row flex flex-1 items-center gap-2.5 rounded-[3px] py-2',
                          k < g.ids.length - 1 && 'border-b border-graph-200',
                        )}
                      >
                        <span className="w-4 shrink-0 font-mono text-[9.5px] text-graph-400">
                          {pad(k + 1)}
                        </span>
                        <Plat p={it.platform} />
                        <span className="min-w-0 flex-1 truncate text-[11.5px] text-graph-700">
                          {it.title}
                        </span>
                        <Hand className="shrink-0 text-[13px] text-graph-500">{it.duration}</Hand>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mb-3 mt-7 flex items-center gap-2.5">
        <Hand className="shrink-0 text-[15px] leading-none text-graph-400">05</Hand>
        <h2 className="shrink-0 text-[14px] font-semibold text-graph-800">分组依据</h2>
        <Squiggle className="min-w-[30px] flex-1" />
        <span className="shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-graph-400">
          自动生成 · 可重新归纳
        </span>
      </div>

      <Card
        seed={56}
        shade="l"
        tab="归纳说明"
        icon={<Lightbulb size={14} strokeWidth={1.8} />}
        no="06"
        bodyClass="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-3"
      >
        {[
          ['按主题聚类', '把标题与要点里的共同话题抽出来，话题相近的放进同一组。'],
          ['按重复度排序', '组内条目越多说明你反复收藏同一类内容，越值得先读。'],
          ['保留出处', '每组都指回原条目，随时点回去看要点、步骤与坑。'],
        ].map(([k, v]) => (
          <div key={k} className="relative rounded-[4px] px-3 py-2.5">
            <span aria-hidden className="absolute inset-0 rounded-[4px] bg-graph-100/35" />
            <span aria-hidden className="gph-line gph-line-faint" />
            <div className="relative text-[12px] font-semibold text-graph-800">{k}</div>
            <p className="relative mt-1.5 text-[11.5px] leading-[1.8] text-graph-500">{v}</p>
          </div>
        ))}
      </Card>

      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="sharpener" className="right-0 top-0 h-[42px] w-[56px] opacity-90" />
        <span className="absolute left-0 top-[14px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          OVERVIEW · 3 GROUPS
        </span>
      </div>
    </div>
  )
}
