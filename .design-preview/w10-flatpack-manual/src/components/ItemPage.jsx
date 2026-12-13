import React from 'react'
import { ExternalLink, Quote } from 'lucide-react'
import { IsoExploded, ITEM_ART, ITEM_KIND, ITEM_LEGEND } from './iso.jsx'
import { PageHead, Sec, Panel, Num, Qty, Btn, Warn, InsertArrow, TinyArrow, PLAT } from './flat.jsx'

export default function ItemPage({ item, go }) {
  const kind = ITEM_KIND[item.id] || 'tram'
  const legend = ITEM_LEGEND[item.id] || ITEM_LEGEND[1]
  const Art = ITEM_ART[item.id] || ITEM_ART[1]
  const part = String.fromCharCode(64 + Number(item.id))
  const p = PLAT[item.platform] || PLAT.bili

  return (
    <>
      <PageHead
        num="03"
        title={item.title}
        sub={item.summary}
        fig={`03-${item.id}`}
        acts={<Btn onClick={() => go('items')}>返回列表</Btn>}
      />

      <Panel className="mb-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink px-3.5 py-2">
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
            <span className="bg-ink px-1.5 py-[1px] text-white">爆炸图</span>
            FIG. 03-{item.id} · EXPLODED VIEW
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">比例 1:10 · 等轴测 30°</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_252px]">
          <div className="fp-grid flex items-center justify-center border-b-2 border-ink p-3 lg:border-b-0 lg:border-r-2">
            <IsoExploded kind={kind} />
          </div>
          <div className="p-3.5">
            <div className="mb-1 flex items-center justify-between border-b-2 border-ink pb-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
              <span>零件表 / BOM</span><span>数量</span>
            </div>
            {legend.map((label, n) => (
              <div key={label} className={`flex items-center gap-2.5 py-2 ${n < legend.length - 1 ? 'border-b border-dashed border-ink-faint' : ''}`}>
                <Num n={n + 1} size="sm" />
                <span className="min-w-0 flex-1 text-[11.5px] leading-snug text-ink-soft">{label}</span>
                <Qty n={1} />
              </div>
            ))}
            <div className="mt-2.5 flex items-center gap-2 border-2 border-ink px-2 py-2">
              <InsertArrow className="h-8 w-4 shrink-0" />
              <p className="text-[11px] leading-[1.65] text-ink-mute">按 1 → 2 → 3 装配；虚线为插入方向。</p>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-mute">
              <span className="h-2.5 w-2.5 border border-ink bg-sun" />
              黄标为易错件
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-7">
            <Sec n="01" title="核心要点 / PARTS" aside={`×1 / 条 · ${item.points.length} 件`} />
            <ol className="border-t-2 border-ink">
              {item.points.map((pt, n) => (
                <li key={n} className="flex items-start gap-3 border-b-2 border-ink/10 py-2.5">
                  <Num n={n + 1} size="sm" />
                  <p className="min-w-0 flex-1 text-[13px] leading-[1.75] text-ink-soft">{pt}</p>
                  <Qty n={1} className="mt-[5px] shrink-0" />
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-7">
            <Sec n="02" title="可执行步骤 / STEPS" aside={`1 → ${item.steps.length}`} />
            <ol>
              {item.steps.map((s, n) => (
                <li key={n} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <Num n={n + 1} size="md" />
                    {n < item.steps.length - 1 && <span className="my-1 w-[2px] flex-1 bg-ink" />}
                  </div>
                  <div className={`min-w-0 flex-1 ${n < item.steps.length - 1 ? 'pb-4' : ''}`}>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">STEP {String(n + 1).padStart(2, '0')}</span>
                      <TinyArrow className="h-2.5 w-4 text-brand" />
                    </div>
                    <p className="mt-0.5 text-[13px] leading-[1.75] text-ink-soft">{s}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-7">
            <Sec n="03" title="容易踩的坑 / CAUTION" aside="逐条核对" />
            <div className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <Warn key={n}><span className="mr-1.5 font-mono text-[9.5px] text-ink-mute">!{String(n + 1).padStart(2, '0')}</span>{pt}</Warn>
              ))}
            </div>
          </section>

          <section>
            <Sec n="04" title="原文金句 / QUOTE" aside="可直接引用" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="border-2 border-ink bg-white">
                <div className="flex items-center justify-between border-b-2 border-ink px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                  <span className="flex items-center gap-1.5"><Quote size={11} className="text-brand" />摘录 / EXCERPT</span>
                  <span>{q.t}</span>
                </div>
                <blockquote className="px-4 py-3 text-[14px] leading-[1.85] text-ink-soft">“{q.text}”</blockquote>
              </figure>
            )) : (
              <div className="border-2 border-dashed border-ink-faint px-3 py-4 text-[12.5px] text-ink-mute">这条没有提取到金句</div>
            )}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Panel>
            <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
              <span className="text-ink">成品图 / ASSEMBLED</span>
              <span>FIG. 03-{item.id}</span>
            </div>
            <div className="fp-grid flex items-center justify-center p-2">
              <Art className="h-auto w-full max-w-[232px]" />
            </div>
            <div className="flex items-center justify-between border-t-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
              <span>{item.duration}</span>
              <Qty n={1} />
            </div>
          </Panel>

          <Panel>
            <div className="border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              技术参数 / SPEC
            </div>
            <div className="px-3 py-1">
              {[
                ['平台', p.label],
                ['作者', item.author],
                ['时长', item.duration],
                ['收藏于', item.added],
                ['零件号', `${part}-01`],
              ].map(([k, v], n, arr) => (
                <div key={k} className={`flex items-center justify-between gap-3 py-[7px] text-[11.5px] ${n < arr.length - 1 ? 'border-b border-dashed border-ink-faint' : ''}`}>
                  <span className="shrink-0 text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <div className="border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              标签 / TAGS
            </div>
            <div className="flex flex-wrap gap-1.5 p-3">
              {item.tags.map(t => (
                <span key={t} className="border border-ink-faint px-1.5 py-[2px] font-mono text-[10px] leading-[1.5] text-ink-mute">{t}</span>
              ))}
            </div>
          </Panel>

          <a href="#" className="flex items-center justify-center gap-1.5 border-2 border-brand bg-brand px-3 py-2 text-[12.5px] font-medium text-white transition-colors hover:border-brand-dark hover:bg-brand-dark">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}
