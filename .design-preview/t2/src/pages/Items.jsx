import React, { useState } from 'react'
import { Check, ArrowRight, ArrowUpRight, ExternalLink, AlertTriangle, Quote } from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import { Card, Cap, Sec, Head, Btn, Tag, Plat, Bar, Postmark, Vignette, PLAT, pad } from '../components/album.jsx'

const SPAN = {
  1: ['lg:col-span-12'],
  2: ['lg:col-span-7', 'lg:col-span-5'],
  3: ['lg:col-span-6', 'lg:col-span-3', 'lg:col-span-3'],
  4: ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'],
}

function Entry({ i, wide, onClick }) {
  return (
    <Card on as="button" onClick={onClick} className="group h-full text-left" bodyClass="flex h-full flex-col p-5">
      <div className="mb-3 flex items-center gap-2">
        <Plat p={i.platform} />
        <span className="font-mono text-[10px] text-mute">{i.duration}</span>
        <span className="ml-auto font-mono text-[9px] tracking-[0.1em] text-mute">NO.{pad(i.id)}</span>
      </div>
      <div className={'font-serif font-semibold leading-[1.55] text-ink ' + (wide ? 'text-[19px]' : 'text-[15px]')}>{i.title}</div>
      <p className={'mt-2 leading-[1.8] text-soft ' + (wide ? 'text-[12.5px]' : 'text-[12px]')}>{i.summary}</p>
      {wide ? (
        <ul className="mt-3.5 space-y-1.5">
          {i.points.slice(0, 2).map((p) => (
            <li key={p} className="flex gap-2 text-[12px] leading-[1.75] text-soft">
              <span className="mt-[8px] h-px w-3 shrink-0 bg-ink/40" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-3 flex items-center gap-2.5 border-t border-ink/15 pt-2.5 font-mono text-[9.5px] text-mute">
        <span>要点 {pad(i.points.length)}</span>
        <span className="h-2.5 w-px bg-ink/20" />
        <span>步骤 {pad(i.steps.length)}</span>
        <span className="h-2.5 w-px bg-ink/20" />
        <span>坑 {pad(i.pitfalls.length)}</span>
      </div>
      <div className="mt-auto flex items-center gap-2 pt-4 font-mono text-[9.5px] text-mute">
        <span className="truncate">{i.author}</span>
        <span className="h-px w-3 shrink-0 bg-ink/30" />
        <span>{i.added}</span>
        <ArrowUpRight size={13} className="ml-auto shrink-0 text-ink/70 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Card>
  )
}

export function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const spans = SPAN[Math.min(list.length, 4)] || SPAN[4]
  const tabs = [
    ['all', '全部', ITEMS.length],
    ['bili', 'B站', ITEMS.filter((i) => i.platform === 'bili').length],
    ['dy', '抖音', ITEMS.filter((i) => i.platform === 'dy').length],
  ]
  return (
    <div className="animate-fadeup">
      <Head
        code="LEAF 02 · ITEMS"
        t="条目"
        sub="共 4 条，按收藏时间倒序。每条一张票面，点开是完整的要点、步骤与坑。"
        acts={<Btn small onClick={() => setF('all')}>重置筛选</Btn>}
      />

      <Card className="mb-6" bodyClass="flex flex-wrap items-center gap-x-7 gap-y-3 px-5 py-3.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">来源</span>
        <div className="flex flex-wrap items-center gap-1">
          {tabs.map(([k, label, n]) => (
            <button
              key={k}
              type="button"
              onClick={() => setF(k)}
              className={
                'group inline-flex items-center gap-2 border px-2.5 py-1.5 text-[12px] transition-colors ' +
                (f === k
                  ? 'border-ink/35 bg-paper2 text-ink'
                  : 'border-transparent text-soft hover:border-ink/25 hover:bg-paper2/60 hover:text-ink')
              }
            >
              <span className={'h-[7px] w-[7px] border ' + (f === k ? 'border-ink bg-ink' : 'border-ink/40 bg-transparent')} />
              {label}
              <span className="font-mono text-[9.5px] text-mute">{pad(n)}</span>
            </button>
          ))}
        </div>
        <span className="ml-auto font-mono text-[10px] tabular-nums tracking-[0.08em] text-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
      </Card>

      <Sec t="本册条目" no="B-01" aside="按收藏时间排列" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {list.map((i, n) => {
          const span = spans[n % spans.length]
          return (
            <div key={i.id} className={span + " flex flex-col"}>
              <Entry i={i} wide={span !== 'lg:col-span-3' && list.length > 1} onClick={() => go('item', i.id)} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ItemDetail({ item, back, go }) {
  const group = GROUPS.find((g) => g.ids.includes(item.id))
  const related = ITEMS.filter((i) => i.id !== item.id)
  return (
    <div className="animate-fadeup">
      <Head
        code={'LEAF ' + pad(item.id) + ' / DETAIL'}
        t={item.title}
        size={27}
        sub={item.summary}
        acts={<Btn onClick={back}>返回条目</Btn>}
      />

      <Card className="mb-6" bodyClass="grid gap-6 p-5 lg:grid-cols-[228px_minmax(0,1fr)]">
        <div>
          <div className="relative border border-ink/20 bg-paper2 p-2">
            <Vignette className="h-[124px] w-full text-ink/70" />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[9px] tracking-[0.1em] text-mute">
            <span>票面 NO.{pad(item.id)}</span>
            <span>{item.duration}</span>
          </div>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Plat p={item.platform} />
            <span className="font-mono text-[10px] text-mute">{item.author}</span>
            <span className="ml-auto font-mono text-[10px] text-mute">收藏于 {item.added}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-4">
            {[
              ['平台', PLAT[item.platform]],
              ['时长', item.duration],
              ['要点', item.points.length + ' 条'],
              ['步骤', item.steps.length + ' 步'],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-ink/15 pt-1.5">
                <div className="font-mono text-[9px] tracking-[0.12em] text-mute">{k}</div>
                <div className="mt-1 font-mono text-[12px] text-ink">{v}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            {group ? <span className="ml-auto font-mono text-[9.5px] text-mute">分册 · {group.name}</span> : null}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0 space-y-6">
          <section>
            <Card bodyClass="p-5">
              <Cap right={pad(item.points.length) + ' 条'}>核心要点 / NOTES</Cap>
              <ol>
                {item.points.map((p, n) => (
                  <li key={n} className={'flex gap-3.5 py-3 ' + (n < item.points.length - 1 ? 'border-b border-ink/15' : '')}>
                    <span className="mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-ink/25 font-mono text-[10px] text-ink">{pad(n + 1)}</span>
                    <span className="text-[13px] leading-[1.85] text-soft">{p}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section>
            <Card bodyClass="p-5">
              <Cap right={pad(item.steps.length) + ' 步'}>可执行步骤 / STEPS</Cap>
              <ol>
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3.5 py-2.5">
                    {n < item.steps.length - 1 ? (
                      <span aria-hidden="true" className="absolute left-[10px] top-[31px] h-[calc(100%-24px)] w-px bg-ink/20" />
                    ) : null}
                    <span className="relative z-[1] mt-[2px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full border border-ink/30 bg-paper font-mono text-[10px] text-ink">{n + 1}</span>
                    <span className="pt-[1px] text-[13px] leading-[1.8] text-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section>
            <Card bodyClass="p-5">
              <Cap right={pad(item.pitfalls.length) + ' 条'}>容易踩的坑 / PITFALLS</Cap>
              <div className="space-y-2.5">
                {item.pitfalls.map((p, n) => (
                  <div key={n} className="panel-soft flex items-start gap-3 px-3.5 py-3">
                    <AlertTriangle size={14} className="mt-[3px] shrink-0 text-ink" />
                    <span className="text-[12.5px] leading-[1.8] text-soft">{p}</span>
                    <span className="ml-auto shrink-0 font-mono text-[9px] tracking-[0.1em] text-mute">PIT-{pad(n + 1)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <section>
            <Card bodyClass="relative p-5">
              <Quote size={24} className="pointer-events-none absolute bottom-5 right-4 text-verm/50" />
              <Cap right={pad(item.quotes.length) + ' 条'}>原文金句 / QUOTE</Cap>
              {item.quotes.length ? (
                item.quotes.map((q) => (
                  <figure key={q.text}>
                    <blockquote className="pr-8 font-serif text-[17px] leading-[1.9] text-ink">{q.text}</blockquote>
                    <figcaption className="mt-3 flex items-center gap-2 font-mono text-[10px] text-mute">
                      <span className="h-px w-6 bg-ink/40" />
                      {q.t}
                    </figcaption>
                  </figure>
                ))
              ) : (
                <div className="panel-soft px-4 py-8 text-center font-mono text-[11px] tracking-[0.1em] text-mute">无金句 / NO QUOTE</div>
              )}
            </Card>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <Card bodyClass="p-4">
            <Cap>藏品档案 / RECORD</Cap>
            {[
              ['平台', PLAT[item.platform]],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div key={k} className={'flex items-baseline justify-between gap-3 py-2 ' + (n < arr.length - 1 ? 'border-b border-ink/15' : '')}>
                <span className="text-[11.5px] text-mute">{k}</span>
                <span className="text-right font-mono text-[11.5px] text-ink">{v}</span>
              </div>
            ))}
          </Card>

          <Card bodyClass="p-4">
            <Cap>同册条目 / MORE</Cap>
            <div className="space-y-1">
              {related.slice(0, 3).map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => go('item', i.id)}
                    className="group flex w-full items-center gap-2 border-b border-ink/10 py-2 text-left transition-colors last:border-0 hover:bg-paper2/70"
                  >
                    <span className="w-5 shrink-0 font-mono text-[9px] text-mute">{pad(i.id)}</span>
                    <span className="min-w-0 flex-1 truncate text-[11.5px] text-soft group-hover:text-ink">{i.title}</span>
                    <ArrowRight size={11} className="shrink-0 text-mute transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
              ))}
            </div>
          </Card>

          <Btn primary className="w-full">
            在原站打开
            <ExternalLink size={12} />
          </Btn>
          <p className="px-1 font-mono text-[9px] leading-[1.7] tracking-[0.08em] text-mute">
            票面信息来自收藏夹同步，2026-11-20 14:02 更新。
          </p>
        </aside>
      </div>
    </div>
  )
}
