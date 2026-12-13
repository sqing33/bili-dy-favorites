import React from 'react'
import { Sparkles, ChevronRight, Hash, Check, Clock, ArrowRight } from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import { IsoShelf, IsoTram, ITEM_ART } from './iso.jsx'
import { Panel, Btn, Num, Qty, PartTag, PlatTag, TinyArrow, Sec, ItemCard } from './flat.jsx'

function Hero({ go }) {
  return (
    <Panel className="mb-6 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="p-7">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
            <span className="h-[7px] w-[7px] border border-ink bg-sun" />
            开箱说明 · KIT 01
          </div>
          <h1 className="mt-3 text-[31px] font-bold leading-[1.2] tracking-[-0.02em] text-ink">四段收藏，一页读完</h1>
          <p className="mt-3 max-w-[520px] text-[13px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳<TinyArrow className="h-3 w-[18px]" /></Btn>
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-mute">最近同步 2h 前</span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-dashed border-ink-faint pt-3 font-mono text-[10px] text-ink-mute">
            <span className="flex items-center gap-1.5">
              <PartTag code="A" /><span className="text-ink-faint">—</span><PartTag code="D" />
            </span>
            <span>内含 4 件</span>
            <span className="ml-auto">无需工具 · 5 分钟</span>
          </div>
        </div>
        <div className="fp-grid-blue relative flex flex-col items-center justify-center border-t-2 border-ink p-3 lg:border-l-2 lg:border-t-0">
          <span className="absolute left-3 top-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">FIG. 00 · 开箱图</span>
          <span className="absolute right-3 top-2"><Qty n={4} /></span>
          <IsoShelf />
          <div className="mt-1 flex w-full items-center justify-between border-t border-dashed border-ink-faint px-2 pt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
            <span>按编号取用</span>
            <span>ISO 30°</span>
          </div>
        </div>
      </div>
    </Panel>
  )
}

export default function IndexPage({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      <Hero go={go} />

      <div className="mb-7 flex flex-col gap-3 lg:flex-row">
        <Panel className="lg:flex-[2]">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b-2 border-ink px-3.5 py-2">
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
                <span className="bg-ink px-1.5 py-[1px] text-white">01</span>
                最近入库 / LATEST
              </span>
              <span className="font-mono text-[9.5px] text-ink-mute">01 / 04</span>
            </div>
            <button
              onClick={() => go('item', first.id)}
              className="group flex flex-1 flex-col p-3.5 text-left transition-transform active:translate-y-[1px]"
            >
              <div className="fp-grid relative flex h-[214px] items-center justify-center overflow-hidden border-2 border-ink transition-colors duration-150 group-hover:border-brand">
                <IsoTram />
                <span className="absolute left-2 top-2"><Qty n={1} /></span>
                <span className="absolute bottom-2 right-2 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">FIG. 01 · 街角总成</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <PlatTag p={first.platform} />
                <span className="font-mono text-[10px] text-ink-mute">{first.duration}</span>
                <ArrowRight size={13} className="ml-auto text-ink-faint transition-all duration-150 group-hover:translate-x-[3px] group-hover:text-brand" />
              </div>
              <div className="mt-1.5 text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-brand">{first.title}</div>
              <p className="mt-1 text-[12.5px] leading-[1.7] text-ink-soft">{first.summary}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2.5">
                {first.tags.map(t => (
                  <span key={t} className="border border-ink-faint px-1.5 py-[1px] font-mono text-[10px] leading-[1.5] text-ink-mute">{t}</span>
                ))}
                <span className="ml-auto flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
                  {first.points.length} 要点 <Qty n={first.points.length} />
                </span>
              </div>
            </button>
          </div>
        </Panel>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <Panel>
            <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink">计量 / COUNTS</span>
              <Qty n={4} />
            </div>
            <div className="px-3">
              {[
                { k: '条目', v: 4, Icon: Hash, accent: false },
                { k: '已生成卡片', v: 4, Icon: Check, accent: true },
                { k: '待处理', v: 0, Icon: Clock, accent: false },
              ].map(({ k, v, Icon, accent }) => (
                <div key={k} className="flex items-center gap-2 border-b border-dashed border-ink-faint py-2.5 last:border-0">
                  <Icon size={12} className="text-ink-mute" />
                  <span className="text-[11.5px] text-ink-mute">{k}</span>
                  <span className={`ml-auto font-mono text-[23px] font-bold leading-none tabular-nums ${accent ? 'text-brand' : 'text-ink'}`}>{v}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col p-3.5 text-left">
              <div className="flex items-center justify-between border-b-2 border-ink pb-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink">归纳 / GROUPS</span>
                <ChevronRight size={13} className="text-ink-faint transition-all group-hover:translate-x-[2px] group-hover:text-brand" />
              </div>
              <div className="mt-2.5 space-y-2">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2">
                    <Num n={n + 1} size="xs" />
                    <span className="truncate text-[11.5px] leading-snug text-ink-soft">{g.name}</span>
                    <Qty n={g.ids.length} className="ml-auto shrink-0" />
                  </div>
                ))}
              </div>
              <div className="mt-auto border-t border-dashed border-ink-faint pt-2.5 text-[11px] leading-[1.65] text-ink-mute">
                重复度最高：组 01，建议先看第 2 条。
              </div>
            </button>
          </Panel>
        </div>
      </div>

      <Sec n="02" title="其余条目 / PARTS 02–04" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rest.map(i => (
          <ItemCard key={i.id} i={i} Art={ITEM_ART[i.id]} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}
