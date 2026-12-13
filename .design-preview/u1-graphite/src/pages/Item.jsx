import React from 'react'
import {
  ArrowLeft, AlertTriangle, Quote, ListChecks, Footprints, Play,
  Calendar, User, Clock, Tag as TagIcon, Layers,
} from 'lucide-react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, SecHead, Tag, Plat, Hand, KeyNum, Cover,
  PencilCheck, CornerObj, Rule, pad,
} from '../components/graphite.jsx'

export default function ItemPage({ item, back }) {
  return (
    <div className="animate-draw-in">
      <PageHead
        kicker={'Sheet 03 / IT-' + pad(item.id)}
        title={item.title}
        small
        sub={item.summary}
        acts={
          <Btn onClick={back}>
            <ArrowLeft size={12} strokeWidth={1.9} />
            返回条目
          </Btn>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          {/* ---------- 核心要点 ---------- */}
          <section className="mb-6">
            <SecHead no="01" t="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card
              seed={21}
              tab="要点清单"
              icon={<ListChecks size={14} strokeWidth={1.8} />}
              no="P"
              bodyClass="p-0"
            >
              <ol>
                {item.points.map((pt, n) => (
                  <li
                    key={n}
                    className={cn(
                      'relative flex gap-3 px-3.5 py-3',
                      n < item.points.length - 1 && 'border-b border-graph-200',
                    )}
                  >
                    <span className="relative mt-[1px] flex h-[23px] w-[23px] shrink-0 items-center justify-center">
                      <Hand className="relative z-10 text-[14px] leading-none text-graph-700">
                        {pad(n + 1)}
                      </Hand>
                      <span aria-hidden className="gph-line gph-line-faint" />
                    </span>
                    <span className="text-[13px] leading-[1.85] text-graph-700">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* ---------- 可执行步骤 ---------- */}
          <section className="mb-6">
            <SecHead no="02" t="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card
              seed={22}
              shade="l"
              tab="执行顺序"
              icon={<Footprints size={14} strokeWidth={1.8} />}
              no="S"
              bodyClass="px-3.5 py-2"
            >
              <ol className="relative">
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3 py-2.5">
                    {n < item.steps.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute left-[11px] top-[32px] h-[calc(100%-26px)] w-px bg-graph-200"
                      />
                    ) : null}
                    <span className="relative z-10 flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full bg-paper">
                      <Hand className="relative z-10 text-[13px] leading-none text-graph-700">
                        {n + 1}
                      </Hand>
                      <span aria-hidden className="gph-line gph-line-faint" />
                    </span>
                    <span className="pt-[2px] text-[13px] leading-[1.8] text-graph-700">{s}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* ---------- 容易踩的坑 ---------- */}
          <section className="mb-6">
            <SecHead no="03" t="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="relative flex items-start gap-2.5 rounded-[4px] px-3 py-2.5">
                  <span aria-hidden className="absolute inset-0 rounded-[4px] hatch-b opacity-30" />
                  <span aria-hidden className="gph-line gph-line-soft" />
                  <span aria-hidden className="gph-line2" />
                  <AlertTriangle
                    size={14}
                    strokeWidth={1.8}
                    className="relative mt-[3px] shrink-0 text-graph-700"
                  />
                  <span className="relative text-[12.5px] leading-[1.8] text-graph-700">{p}</span>
                  <span className="relative ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.08em] text-graph-500">
                    PIT-{pad(n + 1)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* ---------- 原文金句 ---------- */}
          <section>
            <SecHead no="04" t="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <figure key={q.text} className="relative mb-3 rounded-[4px] px-4 pb-3.5 pt-4 last:mb-0">
                  <span aria-hidden className="absolute inset-0 rounded-[4px] bg-graph-100/40" />
                  <span aria-hidden className="gph-shade gph-shade-dense" />
                  <span aria-hidden className="gph-line" />
                  <span aria-hidden className="gph-line2" />
                  <Quote
                    size={20}
                    strokeWidth={1.7}
                    className="relative mb-1.5 text-graph-500"
                  />
                  <blockquote className="relative text-[13.5px] leading-[1.9] text-graph-800">
                    {q.text}
                  </blockquote>
                  <figcaption className="relative mt-2.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] text-graph-500">
                    <span aria-hidden className="h-px w-5 bg-graph-400" />
                    {q.t}
                  </figcaption>
                </figure>
              ))
            ) : (
              <div className="relative flex items-center justify-center rounded-[4px] px-4 py-10">
                <span aria-hidden className="absolute inset-0 rounded-[4px] hatch-a opacity-30" />
                <span aria-hidden className="gph-line gph-line-faint gph-line-dash" />
                <span className="relative bg-paper px-2.5 py-1 font-mono text-[10.5px] tracking-[0.14em] text-graph-500">
                  无金句 / NO QUOTE
                </span>
              </div>
            )}
          </section>
        </div>

        {/* ---------- 右栏 ---------- */}
        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card
            seed={23}
            tab="封面"
            icon={<Play size={14} strokeWidth={1.8} />}
            no="C"
            bodyClass="p-2.5"
          >
            <Cover seed={item.id} platform={item.platform} duration={item.duration} className="h-[124px]" />
          </Card>

          <Card
            seed={24}
            shade="l"
            tab="元信息"
            icon={<Layers size={14} strokeWidth={1.8} />}
            no="M"
            bodyClass="p-0"
          >
            <dl>
              {[
                [User, '作者', item.author],
                [Calendar, '收藏于', item.added],
                [Clock, '时长', item.duration],
                [ListChecks, '要点', item.points.length + ' 条'],
                [Footprints, '步骤', item.steps.length + ' 步'],
              ].map(([Icon, k, v], n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-center gap-2.5 px-3.5 py-2.5',
                    n < arr.length - 1 && 'border-b border-graph-200',
                  )}
                >
                  <Icon size={13} strokeWidth={1.8} className="shrink-0 text-graph-500" />
                  <dt className="shrink-0 text-[11.5px] text-graph-500">{k}</dt>
                  <dd className="ml-auto min-w-0 truncate text-[11.5px] font-medium text-graph-800">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card
            seed={25}
            shade="soft"
            tab="标签"
            icon={<TagIcon size={14} strokeWidth={1.8} />}
            no="T"
            bodyClass="p-3"
          >
            <div className="flex flex-wrap gap-1.5">
              <Plat p={item.platform} />
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
            <Rule className="mt-3" soft />
            <p className="mt-2.5 text-[11px] leading-[1.75] text-graph-500">
              标签由转写内容自动提取，可用于检索与分组。
            </p>
          </Card>

          <Card
            seed={26}
            tab="相关条目"
            icon={<Layers size={14} strokeWidth={1.8} />}
            no="R"
            bodyClass="p-0"
          >
            {ITEMS.filter((x) => x.id !== item.id)
              .slice(0, 3)
              .map((x, n, arr) => (
                <div
                  key={x.id}
                  className={cn(
                    'gph-row flex items-center gap-2 px-3 py-2.5',
                    n < arr.length - 1 && 'border-b border-graph-200',
                  )}
                >
                  <span className="shrink-0 font-mono text-[9.5px] text-graph-400">
                    IT-{pad(x.id)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11px] text-graph-600">
                    {x.title}
                  </span>
                  <Hand className="shrink-0 text-[12px] text-graph-500">{x.duration}</Hand>
                </div>
              ))}
          </Card>
        </aside>
      </div>

      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="sharpener" className="left-0 top-0 h-[44px] w-[58px] opacity-90" />
        <span className="absolute left-[70px] top-[16px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          IT-{pad(item.id)} · {item.added}
        </span>
      </div>
    </div>
  )
}
