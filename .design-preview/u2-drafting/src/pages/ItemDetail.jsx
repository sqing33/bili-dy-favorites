import React from 'react'
import { AlertTriangle, ExternalLink, Quote } from 'lucide-react'
import { Card, Btn, PageHead, SecHead, Tag, KV, Empty, DimH, DimV, pad } from '../components/draft.jsx'
import { Cover } from '../components/art.jsx'
import { cn } from '../lib/utils.js'

const PLAT = { bili: 'B站', dy: '抖音' }

export default function ItemPage({ item, back }) {
  return (
    <div className="animate-rise">
      <PageHead
        kicker={'SHEET 02 / IT-' + pad(item.id)}
        title={item.title}
        small
        sub={item.summary}
        acts={<Btn onClick={back}>返回条目</Btn>}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0">
          <section className="mb-6">
            <SecHead no="01" t="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card tab="DWG-20" sub="要点清单 / POINTS" bodyClass="p-0">
              <ol>
                {item.points.map((pt, n) => (
                  <li
                    key={n}
                    className={cn(
                      'drow flex gap-3 px-3.5 py-3',
                      n < item.points.length - 1 && 'border-b border-line/20',
                    )}
                  >
                    <span className="mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center border border-line/50 bg-white/55 font-mono text-[10.5px] text-line-hi">
                      {pad(n + 1)}
                    </span>
                    <span className="text-[13px] leading-[1.85] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-6">
            <SecHead no="02" t="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card tab="DWG-21" sub="执行顺序 / STEPS" bodyClass="px-3.5 py-2">
              <ol className="relative">
                <span aria-hidden className="absolute bottom-4 left-[10px] top-4 w-px bg-line/30" />
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex items-center gap-3 py-2">
                    <span className="relative z-10 flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-line/55 bg-white font-mono text-[10.5px] text-line-hi">
                      {n + 1}
                    </span>
                    <span className="text-[13px] leading-[1.75] text-ink-soft">{s}</span>
                    <span aria-hidden className="ml-auto hidden h-px w-6 shrink-0 bg-line/30 sm:block" />
                    <span className="hidden shrink-0 font-mono text-[10px] text-ink-mute sm:block">
                      S-{pad(n + 1)}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-6">
            <SecHead no="03" t="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="relative flex items-start gap-2.5 border border-line/50 bg-white/45 py-2.5 pl-4 pr-3">
                  <span aria-hidden className="hatch-wide absolute inset-y-0 left-0 w-[7px] border-r border-line/35" />
                  <AlertTriangle size={13} strokeWidth={1.6} className="mt-[3px] shrink-0 text-line-hi" />
                  <span className="text-[12.5px] leading-[1.8] text-ink-soft">{p}</span>
                  <span className="ml-auto shrink-0 border border-line/40 px-1 py-[1px] font-mono text-[10px] text-ink-mute">
                    PIT-{pad(n + 1)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SecHead no="04" t="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <figure key={q.text} className="dcard relative mb-3 px-4 pb-3.5 pt-4 last:mb-0">
                  <span aria-hidden className="cmark cmark-tl" />
                  <span aria-hidden className="cmark cmark-br" />
                  <Quote size={20} strokeWidth={1.4} className="mb-1.5 text-line/70" />
                  <blockquote className="text-[13.5px] leading-[1.9] text-ink">{q.text}</blockquote>
                  <figcaption className="mt-2.5 flex items-center gap-2 font-mono text-[10.5px] tracking-[0.08em] text-ink-mute">
                    <span aria-hidden className="h-px w-6 bg-line/50" />
                    {q.t}
                  </figcaption>
                </figure>
              ))
            ) : (
              <Empty>无金句 / NO QUOTE</Empty>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card tab="DWG-22" sub="封面 / COVER" bodyClass="p-2.5">
            <Cover seed={item.id} platform={item.platform} duration={item.duration} className="h-[124px]" />
            <DimH label="248" className="mt-2" />
          </Card>

          <Card tab="DWG-23" sub="元数据 / META" bodyClass="px-3.5 py-1">
            <KV k="平台" v={PLAT[item.platform]} />
            <KV k="作者" v={item.author} />
            <KV k="时长" v={item.duration} />
            <KV k="收藏于" v={item.added} last />
          </Card>

          <Card tab="DWG-24" sub="标签 / TAGS" bodyClass="px-3.5 py-3">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
            <div className="mt-3 flex items-stretch gap-1.5">
              <DimV label="90" className="h-[46px] w-[14px]" />
              <div className="hatch-fine flex flex-1 items-center justify-center border border-line/35">
                <span className="bg-white/80 px-1.5 font-mono text-[10px] tracking-[0.1em] text-ink-mute">
                  剖面 A-A
                </span>
              </div>
            </div>
          </Card>

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="dbtn w-full no-underline"
          >
            在原站打开
            <ExternalLink size={13} />
          </a>
        </aside>
      </div>
    </div>
  )
}
