import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw, BookOpen,
  ArrowRight, ChevronRight, ExternalLink, AlertTriangle, Quote, Sparkles,
  Check, Clock, Play, Send, Hash, X, Plus,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Card, Btn, PageHead, SecHead, Burst, Slash, Tag, Plat, Bar, Cover, pad,
} from './components/pop.jsx'

const NAV = [
  { key: 'index', label: '总览', En: 'INDEX', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', En: 'ITEMS', Icon: List, no: '02' },
  { key: 'search', label: '检索', En: 'SEARCH', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', En: 'ASK', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', En: 'OVERVIEW', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', En: 'TASKS', Icon: RefreshCw, no: '06' },
]

const PLAT = { bili: 'B站', dy: '抖音' }

/* 提问序号（只数 user 消息） */
const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

const TASK_STATUS = {
  ok: { bg: 'bg-ink', fg: 'text-paper', label: '完成', Icon: Check },
  run: { bg: 'bg-sun', fg: 'text-ink', label: '运行中', Icon: RefreshCw },
  fail: { bg: 'bg-red', fg: 'text-paper', label: '失败', Icon: X },
}

/* 命中词高亮 */
function Hit({ text, q }) {
  if (!q) return <>{text}</>
  const i = text.indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[2px] bg-sun px-[2px] text-ink">{q}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

/* ============================ 条目卡 ============================ */

function ItemCard({ i, onClick }) {
  return (
    <Card
      as="button"
      type="button"
      lift
      onClick={onClick}
      tone={i.platform === 'bili' ? 'sky' : 'ink'}
      tab={'IT-' + pad(i.id)}
      sub={PLAT[i.platform]}
      right={<span className="font-mono text-[10px] font-black">{i.duration}</span>}
      className="group text-left"
      bodyClass="p-0"
    >
      <div className="p-2.5 pb-0">
        <Cover seed={i.id} platform={i.platform} duration={i.duration} className="h-[124px]" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-3 pb-0 pt-3">
        <div className="text-[13.5px] font-black leading-[1.55] text-ink">{i.title}</div>
        <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.75] text-soft">{i.summary}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {i.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 border-t-[3px] border-ink px-3 py-2">
        <span className="truncate text-[10.5px] font-bold text-ink/60">{i.author}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-[10px] font-black text-ink">
          {i.points.length} 要点
          <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
        </span>
      </div>
    </Card>
  )
}

/* ============================ 总览 ============================ */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)

  return (
    <div className="animate-pop-in">
      <div className="grid grid-cols-12 gap-4">
        {/* HERO —— 红底网点主视觉 */}
        <section className="pop-card dots-w relative col-span-12 flex flex-col justify-between overflow-hidden rounded-[10px] bg-red p-5 lg:col-span-8 lg:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[3px] border-[2px] border-ink bg-sun px-1.5 py-[2px] font-mono text-[9px] font-black tracking-[0.18em] text-ink">
                  VOL.06
                </span>
                <span className="font-mono text-[9.5px] font-black tracking-[0.16em] text-paper/90">
                  收藏夹知识库 · POP ART
                </span>
              </div>
              <h1 className="ts-ink-3 mt-4 font-display text-[34px] font-black leading-[1.08] tracking-tight text-paper sm:text-[38px]">
                四段收藏
                <br />
                一页读完
              </h1>
            </div>
            <Burst tone="sun" className="mt-1 hidden h-[74px] w-[74px] shrink-0 sm:inline-flex" textClass="text-[25px]">
              04
            </Burst>
          </div>

          <div className="mt-4 max-w-[430px] rounded-[4px] border-[3px] border-ink bg-paper px-2.5 py-2 shadow-[3px_3px_0_#141414]">
            <p className="text-[12px] leading-[1.8] text-ink">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Btn kind="ink" onClick={() => go('ask')}>
              直接提问
              <ArrowRight size={13} />
            </Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="font-mono text-[9.5px] font-bold tracking-[0.1em] text-paper/80">
              最近同步 2 小时前
            </span>
          </div>

          <div className="pointer-events-none absolute -bottom-6 -right-6 h-[120px] w-[120px] rounded-full border-[3px] border-paper/25" />
        </section>

        {/* 指标卡 */}
        <Card
          tab="STATS"
          tone="sun"
          sub="收藏概览"
          className="col-span-12 sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="grid grid-cols-3 divide-x-[3px] divide-ink border-b-[3px] border-ink">
            {[
              ['04', '已收藏', true],
              ['04', '已整理', true],
              ['00', '待处理', false],
            ].map(([n, l, hot]) => (
              <div key={l} className="px-1 py-3 text-center">
                <div
                  className={cn(
                    'font-display text-[27px] font-black leading-none',
                    hot ? 'text-red' : 'text-ink/30',
                  )}
                >
                  {n}
                </div>
                <div className="mt-1.5 text-[11px] font-bold text-soft">{l}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] font-black tracking-[0.12em] text-ink/55">
                <span>索引进度</span>
                <span>100%</span>
              </div>
              <Bar v={100} tone="ink" />
            </div>
            <div className="rounded-[5px] border-[2px] border-ink bg-cream px-2 py-1.5">
              <span className="text-[11.5px] leading-[1.7] text-soft">
                4 条收藏已全部转成结构化卡片
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[9px] font-black tracking-[0.1em] text-ink/55">
              <span className="h-[7px] w-[7px] rounded-full bg-red" />
              网关在线 · 2 个收藏夹
            </div>
          </div>
        </Card>

        {/* 最近入库 */}
        <Card
          as="button"
          type="button"
          onClick={() => go('item', first.id)}
          lift
          tab="LATEST"
          tone="sky"
          sub="最近入库"
          right={<span className="font-mono text-[9.5px] font-black">01 / 04</span>}
          className="group col-span-12 text-left lg:col-span-7"
          bodyClass="p-0"
        >
          <div className="p-3.5 pb-0">
            <Cover seed={first.id} platform={first.platform} duration={first.duration} className="h-[176px]" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-3.5">
            <div className="text-[16px] font-black leading-[1.45] text-ink">{first.title}</div>
            <p className="mt-2 text-[12.5px] leading-[1.8] text-soft">{first.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {first.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
              <span className="ml-auto flex items-center gap-1 font-mono text-[10px] font-black text-ink">
                进入详情
                <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
              </span>
            </div>
          </div>
          <div className="mt-3.5 flex items-center gap-2 border-t-[3px] border-ink px-3.5 py-2">
            <Plat p={first.platform} />
            <span className="truncate text-[10.5px] font-bold text-ink/60">
              {first.author} · {first.added}
            </span>
          </div>
        </Card>

        {/* 分组汇总 */}
        <Card
          tab="GROUPS"
          tone="cream"
          sub="分组汇总"
          className="col-span-12 sm:col-span-6 lg:col-span-5"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            {GROUPS.map((g, n) => (
              <button
                key={g.name}
                type="button"
                onClick={() => go('overview')}
                className={cn(
                  'group flex w-full items-center gap-2.5 px-3.5 py-3 text-left transition-colors hover:bg-sun/40',
                  n < GROUPS.length - 1 && 'border-b-[2px] border-ink/20',
                )}
              >
                <Burst tone={n === 0 ? 'red' : 'sun'} className="h-[26px] w-[26px]" textClass="text-[11px]">
                  {n + 1}
                </Burst>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-black leading-[1.5] text-ink">{g.name}</span>
                  <span className="mt-0.5 block truncate text-[11px] leading-[1.6] text-ink/60">{g.one_line}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] font-black text-ink/45">{pad(g.ids.length)}</span>
                <ChevronRight size={13} className="shrink-0 text-ink/45 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            ))}
            <div className="mt-auto flex items-center gap-2 border-t-[3px] border-ink bg-cream px-3.5 py-2">
              <Sparkles size={12} className="shrink-0 text-ink" />
              <span className="truncate text-[11px] font-bold text-ink/70">重复度最高的一组：建议先看第 2 条</span>
            </div>
          </div>
        </Card>

        {/* 图例 */}
        <Card tab="LEGEND" tone="paper" sub="版面图例" className="col-span-12 sm:col-span-6 lg:col-span-3" bodyClass="p-3">
          <div className="flex flex-1 flex-col justify-between gap-2">
            {[
              ['ink', '黑墨框 + 硬投影'],
              ['dots', '网点只铺装饰区'],
              ['burst', '星爆标记关键数字'],
              ['bubble', '气泡取引文'],
            ].map(([k, l]) => (
              <div key={k} className="flex items-center gap-2">
                {k === 'ink' ? (
                  <span className="h-[18px] w-[18px] shrink-0 rounded-[3px] border-[3px] border-ink bg-paper shadow-[2px_2px_0_#141414]" />
                ) : null}
                {k === 'dots' ? (
                  <span className="dots-k-tight h-[18px] w-[18px] shrink-0 rounded-[3px] border-[2px] border-ink bg-paper" />
                ) : null}
                {k === 'burst' ? (
                  <Burst tone="red" className="h-[20px] w-[20px]" textClass="text-[9px]" />
                ) : null}
                {k === 'bubble' ? (
                  <span className="bubble-l h-[18px] w-[18px] shrink-0 rounded-[18px_18px_18px_4px] border-[2px] border-ink bg-sun" />
                ) : null}
                <span className="text-[11px] font-bold leading-[1.5] text-ink/70">{l}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* 问答速览 */}
        <Card
          as="button"
          type="button"
          onClick={() => go('ask')}
          lift
          tab="ASK"
          tone="sky"
          sub="问答速览"
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-5"
          bodyClass="p-3.5"
        >
          <div className="flex flex-1 flex-col justify-between gap-2.5">
            <div className="bubble-l max-w-[92%] rounded-[18px_18px_18px_4px] border-[3px] border-ink bg-sun px-3 py-2 shadow-[4px_4px_0_#141414]">
              <span className="text-[11.5px] font-bold leading-[1.7] text-ink">碰撞检测一般怎么写比较省事？</span>
            </div>
            <p className="text-[12px] leading-[1.8] text-soft">
              用圆形距离判定，代码量比 AABB 少一半
              <span className="ml-1 inline-flex items-center gap-1 align-middle font-mono text-[9px] font-black text-red">
                [1]
              </span>
            </p>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-black text-ink">
              去问答
              <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </div>
        </Card>

        {/* 队列 */}
        <Card
          as="button"
          type="button"
          onClick={() => go('tasks')}
          lift
          tab="QUEUE"
          tone="sun"
          sub="任务队列"
          right={<span className="font-mono text-[9px] font-black">{pad(TASKS.length)}</span>}
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            {TASKS.map((t, n) => {
              const S = TASK_STATUS[t.s]
              return (
                <div
                  key={n}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2',
                    n < TASKS.length - 1 && 'border-b-[2px] border-ink/20',
                  )}
                >
                  <span className={cn('flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[3px] border-[2px] border-ink', S.bg, S.fg)}>
                    <S.Icon size={9} strokeWidth={3.4} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-ink/80">{t.n}</span>
                  <span className="shrink-0 font-mono text-[9.5px] font-black text-ink/50">{t.m}</span>
                </div>
              )
            })}
          </div>
          <div className="mt-auto flex items-center gap-1.5 border-t-[3px] border-ink px-3 py-2 font-mono text-[9.5px] font-black text-ink">
            查看任务
            <ArrowRight size={11} className="transition-transform duration-150 group-hover:translate-x-1" />
          </div>
        </Card>
      </div>

      <div className="mb-3 mt-6 flex items-center gap-2.5">
        <span className="rounded-[3px] bg-ink px-1.5 py-[2px] font-mono text-[9px] font-black tracking-[0.16em] text-paper">MORE</span>
        <h2 className="text-[14px] font-black text-ink">其余条目</h2>
        <span aria-hidden className="dots-k h-[9px] flex-1 rounded-full border-[2px] border-ink" />
        <span className="font-mono text-[9.5px] font-black text-ink/50">点击进入详情</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </div>
  )
}

/* ============================ 条目 ============================ */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const opts = [
    ['all', '全部'],
    ['bili', 'B站'],
    ['dy', '抖音'],
  ]

  return (
    <div className="animate-pop-in">
      <PageHead
        kicker="SHEET 02 / ITEMS"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都拆成要点、步骤、坑与金句，点开即读。'}
        acts={<Btn kind="red" onClick={() => setF('all')}>重置筛选</Btn>}
      />

      <Card tab="FILTER" tone="sun" sub="来源筛选" className="mb-5" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {opts.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setF(k)}
              className={cn(
                'rounded-[5px] border-[3px] border-ink px-2.5 py-[5px] text-[11.5px] font-black transition-all duration-100',
                f === k
                  ? 'bg-red text-paper shadow-[3px_3px_0_#141414]'
                  : 'bg-paper text-ink hover:-translate-y-[1px] hover:bg-sun hover:shadow-[3px_3px_0_#141414]',
              )}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 font-mono text-[10px] font-black text-ink/55">
            <span className="h-[7px] w-[7px] rounded-full bg-red" />
            {pad(list.length)} / {pad(ITEMS.length)} 条
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
        <button
          type="button"
          className="group flex min-h-[250px] flex-col items-center justify-center gap-3 rounded-[10px] border-[3px] border-dashed border-ink/55 bg-paper px-4 transition-colors hover:border-ink hover:bg-cream"
        >
          <Burst tone="red" className="h-[54px] w-[54px]" textClass="text-[22px]">
            <Plus size={20} strokeWidth={3.6} />
          </Burst>
          <span className="text-[12px] font-black text-ink">添加收藏</span>
          <span className="max-w-[150px] text-center text-[11px] leading-[1.7] text-ink/55">
            粘贴链接，自动转写并生成卡片
          </span>
        </button>
      </div>
    </div>
  )
}

/* ============================ 详情 ============================ */

function ItemPage({ item, back }) {
  return (
    <div className="animate-pop-in">
      <PageHead
        kicker={'SHEET 03 / IT-' + pad(item.id)}
        title={item.title}
        small
        sub={item.summary}
        acts={<Btn onClick={back}>返回条目</Btn>}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0">
          <section className="mb-6">
            <SecHead no="01" t="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card tab="POINTS" tone="cream" sub="要点清单" bodyClass="p-0">
              <ol>
                {item.points.map((pt, n) => (
                  <li
                    key={n}
                    className={cn(
                      'flex gap-3 px-3.5 py-3',
                      n < item.points.length - 1 && 'border-b-[2px] border-ink/20',
                    )}
                  >
                    <span className="mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[3px] border-[2px] border-ink bg-sun font-mono text-[10.5px] font-black text-ink shadow-[2px_2px_0_#141414]">
                      {pad(n + 1)}
                    </span>
                    <span className="text-[13px] leading-[1.8] text-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-6">
            <SecHead no="02" t="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card tab="STEPS" tone="sun" sub="执行顺序" bodyClass="px-3.5 py-2">
              <ol className="relative">
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3 py-2.5">
                    {n < item.steps.length - 1 ? (
                      <span aria-hidden className="absolute left-[10px] top-[30px] h-[calc(100%-24px)] w-[3px] bg-ink/25" />
                    ) : null}
                    <span className="relative z-10 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-paper font-mono text-[10px] font-black text-ink">
                      {n + 1}
                    </span>
                    <span className="pt-[1px] text-[13px] leading-[1.75] text-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-6">
            <SecHead no="03" t="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((p, n) => (
                <li
                  key={n}
                  className="flex items-start gap-2.5 rounded-[6px] border-[3px] border-ink bg-cream px-3 py-2.5 shadow-[3px_3px_0_#141414]"
                >
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-ink" strokeWidth={2.8} />
                  <span className="text-[12.5px] leading-[1.75] text-soft">{p}</span>
                  <span className="ml-auto shrink-0 border-[2px] border-ink px-1 py-[1px] font-mono text-[9px] font-black text-ink/60">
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
                <figure
                  key={q.text}
                  className="bubble-l relative mb-3 rounded-[18px_18px_18px_4px] border-[3px] border-ink bg-paper px-4 pb-3.5 pt-4 shadow-[5px_5px_0_#141414] last:mb-0"
                >
                  <Quote size={22} className="mb-1.5 text-red" strokeWidth={3} />
                  <blockquote className="text-[13.5px] leading-[1.85] text-ink">{q.text}</blockquote>
                  <figcaption className="mt-2.5 flex items-center gap-2 font-mono text-[10px] font-black text-ink/55">
                    <span className="h-[3px] w-5 bg-ink" />
                    {q.t}
                  </figcaption>
                </figure>
              ))
            ) : (
              <div className="dots-k flex items-center justify-center rounded-[8px] border-[3px] border-dashed border-ink/50 px-4 py-9">
                <span className="bg-paper px-2.5 py-1 font-mono text-[10.5px] font-black tracking-[0.14em] text-ink/60">
                  无金句 / NO QUOTE
                </span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card tab="COVER" tone="sky" sub="封面" bodyClass="p-2.5">
            <Cover seed={item.id} platform={item.platform} duration={item.duration} className="h-[128px]" />
          </Card>

          <Card tab="META" tone="cream" sub="元数据" bodyClass="px-3.5 py-1">
            {[
              ['平台', PLAT[item.platform]],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div
                key={k}
                className={cn(
                  'flex items-center justify-between gap-3 py-2.5 text-[11.5px]',
                  n < arr.length - 1 && 'border-b-[2px] border-ink/20',
                )}
              >
                <span className="shrink-0 font-bold text-ink/55">{k}</span>
                <span className="truncate text-right font-mono text-[11px] font-black text-ink">{v}</span>
              </div>
            ))}
          </Card>

          <Card tab="TAGS" tone="sun" sub="标签" bodyClass="px-3.5 py-3">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </Card>

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="pop-btn pop-btn-red flex w-full items-center justify-center gap-1.5 rounded-[6px] px-3 py-2.5 text-[12px] font-black no-underline"
          >
            在原站打开
            <ExternalLink size={13} />
          </a>
        </aside>
      </div>
    </div>
  )
}

/* ============================ 检索 ============================ */

const SUGGEST = ['碰撞检测怎么写更省事？', '塔防波次数值怎么配？', '显存不够先降什么？']

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const [sel, setSel] = useState(0)
  const key = q.trim()
  const hits = key
    ? ITEMS.filter(
        (i) =>
          i.title.includes(key) ||
          i.summary.includes(key) ||
          i.points.some((p) => p.includes(key)),
      )
    : ITEMS

  const snippetOf = (i) => {
    const pool = [i.summary, ...i.points]
    return pool.find((s) => s.includes(key)) || i.summary
  }

  const countOf = (i) =>
    key ? (i.title + '|' + i.summary + '|' + i.points.join('|')).split(key).length - 1 : 0
  const maxC = Math.max(1, ...ITEMS.map(countOf))

  const snippets = hits
    .flatMap((i) =>
      [i.summary, ...i.points, ...i.pitfalls]
        .filter((s) => key && s.includes(key))
        .map((text) => ({ id: i.id, text })),
    )
    .slice(0, 5)

  return (
    <div className="animate-pop-in">
      <PageHead kicker="SHEET 04 / SEARCH" title="检索" sub="中文子串匹配，结果为原文片段，命中词直接标在句子里。" />

      <Card tab="QUERY" tone="sun" sub="关键词" className="mb-4" bodyClass="px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search size={15} strokeWidth={3} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setSel(0)
              }}
              placeholder="输入关键词，如：显存 / 塔防 / Three.js"
              className="pop-input w-full rounded-[6px] py-2 pl-9 pr-3 text-[13px] font-medium text-ink"
            />
          </div>
          <Btn kind="red">
            搜索
            <ArrowRight size={13} />
          </Btn>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[9px] font-black tracking-[0.14em] text-ink/45">试试</span>
          {['显存', '塔防', 'Three.js', '雾', 'NPC'].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setQ(w)
                setSel(0)
              }}
              className="rounded-[3px] border-[2px] border-ink bg-paper px-1.5 py-[1px] font-mono text-[10px] font-black text-ink transition-colors hover:bg-sun"
            >
              {w}
            </button>
          ))}
        </div>
      </Card>

      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="rounded-[3px] bg-ink px-1.5 py-[2px] font-mono text-[9px] font-black tracking-[0.14em] text-paper">
          {pad(hits.length)} HITS
        </span>
        <span className="text-[11px] font-bold text-ink/60">范围：标题 + 摘要 + 要点</span>
        <span aria-hidden className="dots-k h-[9px] flex-1 rounded-full border-[2px] border-ink" />
        <span className="font-mono text-[9.5px] font-black text-ink/45">按相关度排序</span>
      </div>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 lg:col-span-8">
          <Card tab="RESULTS" tone="sky" sub="检索结果" bodyClass="space-y-2.5 p-3">
        {hits.length ? (
          hits.map((i, n) => (
            <button
              key={i.id}
              type="button"
              onClick={() => setSel(n)}
              className={cn(
                'block w-full rounded-[6px] border-[3px] px-3 py-2.5 text-left transition-all duration-100',
                sel === n
                  ? 'border-ink bg-sun shadow-[4px_4px_0_#141414]'
                  : 'border-ink/25 bg-paper hover:border-ink hover:bg-cream',
              )}
            >
              <div className="flex items-center gap-2">
                <Plat p={i.platform} />
                <span className="font-mono text-[9.5px] font-black text-ink/55">{i.duration}</span>
                <span className="h-[3px] w-3 bg-ink/40" />
                <span className="font-mono text-[9.5px] font-black text-ink/55">字幕</span>
                <span className="ml-auto flex items-center gap-1.5 font-mono text-[9.5px] font-black text-ink/55">
                  {sel === n ? <span className="h-[7px] w-[7px] rounded-full bg-red" /> : null}
                  IT-{pad(i.id)}
                </span>
              </div>
              <div className="mt-1.5 text-[13.5px] font-black leading-[1.5] text-ink">
                <Hit text={i.title} q={key} />
              </div>
              <div className="mt-1 text-[12px] leading-[1.75] text-soft">
                …<Hit text={snippetOf(i)} q={key} />…
              </div>
            </button>
          ))
        ) : (
          <div className="dots-k flex items-center justify-center rounded-[6px] border-[3px] border-dashed border-ink/50 px-4 py-12">
            <span className="bg-paper px-2.5 py-1 font-mono text-[10.5px] font-black tracking-[0.14em] text-ink/60">
              无匹配 / NO MATCH
            </span>
          </div>
        )}
          </Card>

          {snippets.length ? (
            <Card
              tab="SNIPPETS"
              tone="cream"
              sub={'命中片段 — ' + pad(snippets.length)}
              className="mt-4"
              bodyClass="p-0"
            >
              {snippets.map((s, n) => (
                <div
                  key={n}
                  className={cn(
                    'flex items-start gap-2.5 px-3.5 py-2.5',
                    n < snippets.length - 1 && 'border-b-[2px] border-ink/20',
                  )}
                >
                  <span className="mt-[2px] shrink-0 rounded-[2px] border-[2px] border-ink bg-sun px-1 font-mono text-[9px] font-black text-ink">
                    {pad(n + 1)}
                  </span>
                  <span className="min-w-0 flex-1 text-[12px] leading-[1.8] text-soft">
                    <Hit text={s.text} q={key} />
                  </span>
                  <span className="shrink-0 font-mono text-[9px] font-black text-ink/35">IT-{pad(s.id)}</span>
                </div>
              ))}
            </Card>
          ) : null}
        </div>

        <aside className="col-span-12 space-y-4 lg:col-span-4">
          <Card tab="HIT MAP" tone="cream" sub="命中分布" bodyClass="p-0">
            {ITEMS.map((i, n) => {
              const c = countOf(i)
              return (
                <div
                  key={i.id}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5',
                    n < ITEMS.length - 1 && 'border-b-[2px] border-ink/20',
                  )}
                >
                  <Plat p={i.platform} />
                  <span className="min-w-0 flex-1 truncate font-mono text-[10px] font-black text-ink/70">
                    IT-{pad(i.id)}
                  </span>
                  <span className="h-[10px] w-[52px] shrink-0 overflow-hidden rounded-[2px] border-[2px] border-ink bg-paper">
                    <span
                      className={cn('block h-full transition-all duration-300', c ? 'bg-red' : 'bg-transparent')}
                      style={{ width: (c / maxC) * 100 + '%' }}
                    />
                  </span>
                  <span
                    className={cn(
                      'w-[16px] shrink-0 text-right font-mono text-[10px] font-black',
                      c ? 'text-red' : 'text-ink/30',
                    )}
                  >
                    {c}
                  </span>
                </div>
              )
            })}
          </Card>

          <Card tab="SUGGEST" tone="sun" sub="换个问法" bodyClass="space-y-1.5 p-3">
            {SUGGEST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => go('ask')}
                className="group flex w-full items-center gap-2 rounded-[5px] border-[2px] border-ink bg-paper px-2.5 py-1.5 text-left transition-colors hover:bg-cream"
              >
                <MessageSquare size={11} strokeWidth={3} className="shrink-0 text-ink/60" />
                <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-ink">{s}</span>
                <ChevronRight
                  size={11}
                  className="shrink-0 text-ink/40 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* ============================ 问答 ============================ */

function AskPage() {
  return (
    <div className="animate-pop-in">
      <PageHead
        kicker="SHEET 05 / ASK"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；找不到依据时会直接说没有。"
        acts={<Btn><Sparkles size={13} />新会话</Btn>}
      />

      <div className="max-w-[820px] space-y-4">
        {ASK.map((m, n) =>
          m.role === 'user' ? (
            <div key={n} className="flex flex-col items-end gap-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[9px] font-black tracking-[0.14em] text-ink/45">
                Q-{pad(QNO[n])}
                <span className="h-[2px] w-3 bg-red" />我
              </span>
              <div className="bubble-r max-w-[560px] rounded-[18px_18px_4px_18px] border-[3px] border-ink bg-sun px-3.5 py-2.5 shadow-[5px_5px_0_#141414]">
                <p className="text-[13px] leading-[1.8] text-ink">{m.text}</p>
              </div>
            </div>
          ) : (
            <div key={n} className="flex flex-col gap-2">
              <Card
                tab={'ANSWER ' + pad(QNO[n])}
                tone="sky"
                sub={m.cites.length ? '引用 ' + pad(m.cites.length) + ' 条' : '无引用'}
                bodyClass="px-3.5 py-3.5"
              >
                {m.paras.map((p, k) => (
                  <p key={k} className="mb-3 text-[13px] leading-[1.9] text-soft last:mb-0">
                    {p}
                  </p>
                ))}

                {m.cites.length ? (
                  <div className="mt-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="font-mono text-[9px] font-black tracking-[0.16em] text-ink/50">REFERENCES</span>
                      <span aria-hidden className="pop-stripe h-[8px] flex-1 opacity-25" />
                    </div>
                    <div className="space-y-1.5">
                      {m.cites.map((c) => (
                        <button
                          key={c.n}
                          type="button"
                          className="group flex w-full items-center gap-2.5 rounded-[5px] border-[2px] border-ink bg-paper px-2.5 py-1.5 text-left transition-colors hover:bg-cream"
                        >
                          <Burst tone="red" className="h-[21px] w-[21px]" textClass="text-[10px]">
                            {c.n}
                          </Burst>
                          <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold text-ink">{c.title}</span>
                          <span className="shrink-0 font-mono text-[10px] font-black text-ink/50">{c.t}</span>
                          <ChevronRight size={12} className="shrink-0 text-ink/50 transition-transform duration-150 group-hover:translate-x-0.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex w-fit -rotate-[1.5deg] items-center gap-2 rounded-[4px] border-[3px] border-ink bg-paper px-2.5 py-1.5 shadow-[3px_3px_0_#e63946]">
                    <span className="dots-k-tight h-[11px] w-[11px] shrink-0 border-[2px] border-ink" />
                    <span className="font-mono text-[10px] font-black tracking-[0.1em] text-ink">无出处 · 资料里没有</span>
                  </div>
                )}
              </Card>
            </div>
          ),
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <div className="relative min-w-[240px] flex-1">
            <MessageSquare size={15} strokeWidth={3} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/45" />
            <input
              placeholder="继续追问，例如：塔防的波次数值怎么配？"
              className="pop-input w-full rounded-[6px] py-2.5 pl-9 pr-3 text-[12.5px] font-medium text-ink"
            />
          </div>
          <Btn kind="red">
            <Send size={12} />
            发送
          </Btn>
        </div>
        <p className="font-mono text-[9.5px] font-black tracking-[0.1em] text-ink/40">
          回答基于 4 条收藏 · 不联网补写 · 引用编号对应上文出处
        </p>
      </div>
    </div>
  )
}

/* ============================ 归纳 ============================ */

const TIERS = [
  { lv: '高', cls: 'bg-red text-paper' },
  { lv: '中', cls: 'bg-sun text-ink' },
  { lv: '低', cls: 'bg-ink text-paper' },
]

function OverviewPage() {
  return (
    <div className="animate-pop-in">
      <PageHead
        kicker="SHEET 06 / OVERVIEW"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02 · 组内按收藏时间倒序"
        acts={
          <>
            <Btn>
              <RefreshCw size={12} />
              重新生成
            </Btn>
            <Btn kind="red">导出 Markdown</Btn>
          </>
        }
      />

      <Card tab="TIERS" tone="cream" sub="重复度档位" className="mb-4" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-mono text-[9px] font-black tracking-[0.16em] text-ink/50">重复度</span>
          {TIERS.map((t) => (
            <span key={t.lv} className="flex items-center gap-1.5">
              <span className={cn('h-[13px] w-[13px] rounded-[2px] border-[2px] border-ink', t.cls)} />
              <span className="text-[11px] font-bold text-soft">{t.lv}</span>
            </span>
          ))}
          <span className="ml-auto font-mono text-[9.5px] font-black text-ink/45">3 组 / 4 条</span>
        </div>
      </Card>

      <div className="grid grid-cols-12 gap-4">
        {GROUPS.map((g, n) => {
          const wide = n === 2
          const span = n === 0 ? 'lg:col-span-7' : n === 1 ? 'lg:col-span-5' : 'lg:col-span-12'
          return (
            <Card
              key={g.name}
              tab={'GROUP ' + pad(n + 1)}
              tone={n === 0 ? 'sun' : n === 1 ? 'sky' : 'cream'}
              sub={'重复度 ' + TIERS[n % 3].lv}
              right={
                <span className="font-mono text-[9px] font-black">{pad(g.ids.length)} ITEMS</span>
              }
              className={cn('col-span-12', span)}
              bodyClass="p-0"
            >
              <div className="flex items-start gap-3 border-b-[3px] border-ink px-3.5 py-3">
                <Burst tone={n === 0 ? 'red' : 'sun'} className="mt-[2px] h-[32px] w-[32px]" textClass="text-[14px]">
                  {n + 1}
                </Burst>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-black leading-[1.4] text-ink">{g.name}</h3>
                  <p className="mt-1 text-[11.5px] leading-[1.7] text-ink/60">{g.one_line}</p>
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
                    'flex items-start gap-2 rounded-[5px] border-[2px] border-ink bg-cream px-2 py-1.5',
                    wide && 'lg:w-[38%] lg:shrink-0',
                  )}
                >
                  <span className="mt-[1px] shrink-0 rounded-[2px] bg-ink px-1 py-[1px] font-mono text-[9px] font-black tracking-[0.1em] text-paper">
                    建议
                  </span>
                  <span className="text-[11.5px] leading-[1.7] text-soft">{g.why}</span>
                </div>

                <div className="flex flex-1 flex-col justify-center">
                {g.ids.map((id, k) => {
                  const it = ITEMS.find((x) => x.id === id)
                  return (
                    <div
                      key={id}
                      className={cn(
                        'flex flex-1 items-center gap-2.5 py-2',
                        k < g.ids.length - 1 && 'border-b-[2px] border-ink/20',
                      )}
                    >
                      <span className="w-4 shrink-0 font-mono text-[9.5px] font-black text-ink/40">{pad(k + 1)}</span>
                      <Plat p={it.platform} />
                      <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold text-ink/85">{it.title}</span>
                      <span className="shrink-0 font-mono text-[9.5px] font-black text-ink/50">{it.duration}</span>
                    </div>
                  )
                })}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

/* ============================ 任务 ============================ */

function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <div className="animate-pop-in">
      <PageHead
        kicker="SHEET 07 / TASKS"
        title="任务"
        sub="队列里 1 个运行中、1 个失败；失败任务可单独重试，不影响已完成项。"
        acts={
          <Btn kind="red">
            <RefreshCw size={12} />
            重试失败
          </Btn>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        <Card tab="SUMMARY" tone="sun" sub="队列概览" className="col-span-12 lg:col-span-7" bodyClass="p-3.5">
          <div className="grid grid-cols-3 divide-x-[3px] divide-ink">
            {[
              [pad(ok), '完成', 'ink'],
              [pad(run), '运行中', 'red'],
              [pad(fail), '失败', 'mute'],
            ].map(([n, l, tone]) => (
              <div key={l} className="px-2 py-1 text-center first:pl-0 last:pr-0">
                <div
                  className={cn(
                    'font-display text-[30px] font-black leading-none',
                    tone === 'red' ? 'text-red' : tone === 'ink' ? 'text-ink' : 'text-ink/30',
                  )}
                >
                  {n}
                </div>
                <div className="mt-1.5 text-[11px] font-bold text-soft">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] font-black tracking-[0.12em] text-ink/55">
              <span>总进度</span>
              <span>62%</span>
            </div>
            <Bar v={62} />
          </div>
        </Card>

        <Card tab="PIPELINE" tone="cream" sub="流水线" className="col-span-12 lg:col-span-5" bodyClass="p-3.5">
          <div className="flex flex-1 flex-col justify-between gap-2.5">
            {[
              ['同步收藏夹', '完成', true, 100],
              ['转写音频', '完成', true, 100],
              ['抽帧 OCR', '运行中', false, 62],
              ['生成卡片', '排队', false, 0],
            ].map(([k, v, done, pct]) => (
              <div key={k} className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[3px] border-[2px] border-ink',
                    done ? 'bg-ink text-paper' : 'bg-paper text-ink/40',
                  )}
                >
                  {done ? <Check size={9} strokeWidth={3.6} /> : <Clock size={9} strokeWidth={3} />}
                </span>
                <span className="text-[11.5px] font-bold text-ink/80">{k}</span>
                <span className="ml-auto w-[70px] shrink-0">
                  <Bar v={pct} tone={done ? 'ink' : 'red'} className="h-[10px]" />
                </span>
                <span className="w-[38px] shrink-0 text-right font-mono text-[9px] font-black text-ink/50">{v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card tab="QUEUE" tone="sky" sub={'任务队列 — ' + pad(TASKS.length)} className="mt-4" bodyClass="p-0">
        {TASKS.map((t, n) => {
          const S = TASK_STATUS[t.s]
          return (
            <div
              key={n}
              className={cn(
                'flex flex-wrap items-center gap-3 px-3.5 py-3 transition-colors hover:bg-cream',
                n < TASKS.length - 1 && 'border-b-[2px] border-ink/20',
              )}
            >
              <span className={cn('flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[4px] border-[3px] border-ink', S.bg, S.fg)}>
                <S.Icon size={12} strokeWidth={3.4} />
              </span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold text-ink">{t.n}</span>
              <span className="hidden shrink-0 font-mono text-[9px] font-black text-ink/40 sm:block">T-{pad(n + 1)}</span>
              <span className="w-[120px] shrink-0">
                <Bar v={t.p} tone={t.s === 'ok' ? 'ink' : 'red'} />
              </span>
              <span className="w-[62px] shrink-0 text-right font-mono text-[10px] font-black text-ink/70">{t.m}</span>
            </div>
          )
        })}
      </Card>

      <Card tab="NOTE" tone="paper" sub="备注" className="mt-4" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Clock size={13} strokeWidth={3} className="shrink-0 text-ink" />
          <span className="text-[11.5px] font-bold leading-[1.7] text-soft">
            失败任务可单独重试，不影响已完成项；重试会复用已转写的字幕，不重复消耗额度。
          </span>
          <span className="ml-auto font-mono text-[9px] font-black tracking-[0.12em] text-ink/45">QUEUE 04 / 04</span>
        </div>
      </Card>
    </div>
  )
}

/* ============================ Shell ============================ */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo({ top: 0 })
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const isActive = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      {/* 左侧固定侧栏 */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-[216px] flex-col border-r-[3px] border-ink bg-cream">
        <div className="border-b-[3px] border-ink p-3">
          <div className="pop-card dots-w flex items-center gap-2.5 rounded-[8px] bg-sun px-2.5 py-2.5">
            <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[4px] border-[3px] border-ink bg-paper">
              <BookOpen size={16} strokeWidth={3} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-black leading-tight text-ink">收藏夹知识库</span>
              <span className="mt-[2px] block font-mono text-[8.5px] font-black tracking-[0.16em] text-ink/60">
                POP · VOL.06
              </span>
            </span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3">
          <nav className="space-y-2">
          {NAV.map(({ key, label, En, Icon, no }) => {
            const on = isActive(key)
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                className={cn('pop-nav group flex w-full items-center gap-2.5 rounded-[7px] px-2.5 py-2 text-left', on && 'pop-nav-on')}
              >
                <span className={cn('w-[15px] shrink-0 font-mono text-[9px] font-black tracking-[0.06em]', on ? 'text-paper/70' : 'text-ink/40')}>
                  {no}
                </span>
                <Icon size={15} strokeWidth={2.8} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">
                  <span className="block text-[12.5px] font-black leading-tight">{label}</span>
                  <span className={cn('mt-[2px] block font-mono text-[8px] font-black tracking-[0.16em]', on ? 'text-paper/60' : 'text-ink/35')}>
                    {En}
                  </span>
                </span>
                <ArrowRight
                  size={12}
                  className={cn(
                    'shrink-0 -translate-x-1 opacity-0 transition-all duration-150',
                    on ? 'text-paper' : 'text-ink',
                    'group-hover:translate-x-0 group-hover:opacity-100',
                  )}
                />
              </button>
            )
          })}
          </nav>

          <div className="my-auto py-4">
            <div className="pop-card dots-w relative overflow-hidden rounded-[8px] bg-sky p-1.5 shadow-[4px_4px_0_#141414]">
              <svg viewBox="0 0 170 112" aria-hidden className="block w-full">
                <g stroke="#141414" strokeWidth="4" strokeLinecap="round">
                  <path d="M12 16 L34 30" />
                  <path d="M6 46 L28 50" />
                  <path d="M18 74 L36 64" />
                  <path d="M146 18 L158 8" />
                  <path d="M152 38 L166 32" />
                </g>
                <path
                  d="M48 58 q40 -32 82 0 q-40 32 -82 0 Z"
                  fill="#fffdf6"
                  stroke="#141414"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <circle cx="89" cy="58" r="15" fill="#ffd23f" stroke="#141414" strokeWidth="4" />
                <circle cx="89" cy="58" r="6" fill="#141414" />
                <path d="M60 96 L104 96" stroke="#141414" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
              </svg>
              <span className="absolute bottom-1.5 right-1.5 rotate-[-7deg] rounded-[3px] border-[2px] border-ink bg-red px-1.5 py-[1px] font-display text-[13px] font-black text-paper">
                POW!
              </span>
            </div>
            <p className="mt-2 text-center font-mono text-[8px] font-black tracking-[0.18em] text-ink/40">
              把收藏读成漫画
            </p>
          </div>
        </div>

        <div className="space-y-2.5 border-t-[3px] border-ink p-3">
          <div className="pop-card dots-k rounded-[7px] bg-paper px-2.5 py-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9.5px] font-black text-ink/70">4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1 font-mono text-[9px] font-black text-ink">
                <span className="h-[6px] w-[6px] rounded-full bg-red" />
                在线
              </span>
            </div>
            <div className="mt-2">
              <Bar v={62} />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[8.5px] font-black tracking-[0.1em] text-ink/45">
              <span>QUEUE</span>
              <span>62%</span>
            </div>
          </div>

          <div className="flex items-center gap-2 px-0.5">
            <Burst tone="red" className="h-[26px] w-[26px]" textClass="text-[10px]">
              06
            </Burst>
            <span className="font-mono text-[8.5px] font-black leading-[1.5] tracking-[0.1em] text-ink/50">
              POP ART
              <br />
              EDITION
            </span>
            <Slash className="ml-auto text-ink/30" />
          </div>
        </div>
      </aside>

      {/* 主区 */}
      <main className="ml-[216px]">
        <div className="mx-auto max-w-[1120px] px-8 pb-20 pt-6">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
