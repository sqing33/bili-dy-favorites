import React, { useState } from 'react'
import {
  ArrowRight, ChevronRight, ExternalLink, AlertTriangle, Quote, Sparkles,
  MessageSquare, Plus, Clock, Play,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, SecHead, Tag, Plat, Bar, Cover, Hem, Draw, Knot, Satin, pad,
} from '../components/linen.jsx'
import { ItemCard, StatusMark, TASK_STATUS } from '../components/parts.jsx'

/* 全站针脚统计（只用 data.js 里的真实字段） */
const STITCH = [
  ['要点', ITEMS.reduce((a, i) => a + i.points.length, 0)],
  ['步骤', ITEMS.reduce((a, i) => a + i.steps.length, 0)],
  ['坑', ITEMS.reduce((a, i) => a + i.pitfalls.length, 0)],
  ['金句', ITEMS.reduce((a, i) => a + i.quotes.length, 0)],
]
const STITCH_MAX = Math.max.apply(null, STITCH.map((s) => s[1]))

/* ============================================================
   绣样主视觉：白绣线勾出的三张叠放视频卡 + 针与线
   ============================================================ */
const T = '#fffdf7'
const S = 'rgba(146,134,108,.50)'

function HeroArt() {
  return (
    <svg viewBox="0 0 280 186" aria-hidden className="block w-full">
      <defs>
        <pattern id="heroSatin" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#f2ebdb" />
          <rect width="2" height="4" fill="#fffdf7" />
        </pattern>
      </defs>

      {/* 三张叠放的视频卡 */}
      {[
        { x: 8, y: 34, w: 140, h: 88 },
        { x: 28, y: 48, w: 140, h: 88 },
        { x: 48, y: 62, w: 140, h: 88 },
      ].map((r, k) => (
        <g key={k}>
          <rect
            x={r.x} y={r.y + 2.4} width={r.w} height={r.h} rx="13"
            fill="#f4eee0" stroke={S} strokeWidth="4.6"
          />
          <rect
            x={r.x} y={r.y} width={r.w} height={r.h} rx="13"
            fill="#f4eee0" stroke={T} strokeWidth="4.6"
          />
        </g>
      ))}

      {/* 缎面绣播放三角 */}
      <g>
        <path d="M102 88 L102 124 L140 106 Z" fill={S} transform="translate(0,2.4)" />
        <path
          d="M102 88 L102 124 L140 106 Z"
          fill="url(#heroSatin)" stroke={T} strokeWidth="4" strokeLinejoin="round"
        />
      </g>

      {/* 针脚短线 */}
      <g strokeLinecap="round" strokeWidth="3.4">
        <path d="M10 16 L38 9" stroke={S} transform="translate(0,1.8)" />
        <path d="M10 16 L38 9" stroke={T} />
        <path d="M4 28 L30 24" stroke={S} transform="translate(0,1.8)" />
        <path d="M4 28 L30 24" stroke={T} />
        <path d="M12 166 L42 160" stroke={S} transform="translate(0,1.8)" />
        <path d="M12 166 L42 160" stroke={T} />
        <path d="M6 178 L34 174" stroke={S} transform="translate(0,1.8)" />
        <path d="M6 178 L34 174" stroke={T} />
      </g>

      {/* 针与线：针放在右侧空白处，不压住卡片 */}
      <g transform="rotate(64 232 96)">
        <rect x="196" y="98" width="72" height="6" rx="3" fill={S} />
        <rect x="196" y="96" width="72" height="6" rx="3" fill="#fdfaf2" stroke={T} strokeWidth="2" />
        <ellipse cx="206" cy="99" rx="4" ry="1.9" fill="rgba(146,134,108,.45)" />
        <path d="M268 96 L278 99 L268 102 Z" fill="#fdfaf2" stroke={T} strokeWidth="2" strokeLinejoin="round" />
      </g>
      <path
        d="M218 74 C212 50 194 32 170 30"
        fill="none" stroke={S} strokeWidth="3.2" strokeLinecap="round" transform="translate(0,2)"
      />
      <path
        d="M218 74 C212 50 194 32 170 30"
        fill="none" stroke={T} strokeWidth="3.2" strokeLinecap="round"
      />
      <circle cx="170" cy="32" r="4" fill={S} />
      <circle cx="170" cy="30.5" r="4" fill="#f6f0e2" stroke={T} strokeWidth="2.2" />

      {/* 法式结 */}
      {[[248, 34, 6], [268, 54, 4.4], [232, 16, 4.4]].map(([cx, cy, r], k) => (
        <g key={k}>
          <circle cx={cx} cy={cy + 2} r={r} fill={S} />
          <circle cx={cx} cy={cy} r={r} fill="#f6f0e2" stroke={T} strokeWidth="2.4" />
          <circle cx={cx - r * 0.3} cy={cy - r * 0.34} r={r * 0.3} fill="#ffffff" />
        </g>
      ))}
    </svg>
  )
}

/* ============================================================
   总览
   ============================================================ */
export function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)

  return (
    <div className="ww-in">
      <div className="grid grid-cols-12 gap-4">
        {/* HERO —— 白绣主视觉 */}
        <section className="ww-card relative col-span-12 flex flex-col overflow-hidden lg:col-span-8">
          <Hem className="absolute left-6 right-6 top-0" />
          <div className="flex flex-1 flex-col gap-6 p-6 pb-5 pt-8 lg:flex-row lg:items-center lg:gap-8">
            <div className="min-w-0 flex-1">
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <span className="ww-chip px-2.5 py-[3px] text-[10.5px] font-semibold tracking-[0.2em] text-ink-2">
                  白绣 · 06
                </span>
                <span className="text-[10.5px] tracking-[0.16em] text-ink-3">收藏夹知识库 / WHITEWORK</span>
              </div>
              <h1 className="ww-raise ww-serif text-[30px] font-semibold leading-[1.3] tracking-[0.01em] text-ink sm:text-[35px]">
                把收藏的视频
                <br />
                缝成可查的知识库
              </h1>
              <p className="mt-4 max-w-[420px] text-[12.5px] leading-[1.9] text-ink-2">
                自动整理与你的视频收藏，提炼要点、归纳主题、随时提问，让灵感与知识不再散落。
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Btn kind="sage" onClick={() => go('items')}>
                  <Play size={12} strokeWidth={2.6} />
                  去整理收藏
                  <ArrowRight size={13} />
                </Btn>
                <Btn onClick={() => go('ask')}>直接提问</Btn>
              </div>
            </div>
            <div className="shrink-0 lg:w-[272px]">
              <HeroArt />
            </div>
          </div>
          <Hem className="mx-6" />
          <div className="flex flex-wrap items-center gap-3 px-6 pb-5 pt-4">
            <Knot />
            <Knot />
            <Knot />
            <Satin className="w-16" />
            <span className="text-[11px] leading-[1.7] text-ink-3">最近同步 2 小时前 · 4 条已入库</span>
          </div>
        </section>

        {/* 指标卡 */}
        <Card
          tab="STATS"
          sub="收藏概览"
          right={<span className="tracking-[0.1em]">04 / 04</span>}
          className="col-span-12 sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="grid grid-cols-3">
            {[
              ['04', '已收藏', true],
              ['04', '已整理', true],
              ['00', '待处理', false],
            ].map(([n, l, hot], k) => (
              <div key={l} className={cn('px-1 py-4 text-center', k < 2 && 'border-r border-[rgba(146,134,108,.22)]')}>
                <div
                  className={cn(
                    'ww-raise ww-serif text-[28px] font-semibold leading-none',
                    hot ? 'text-sage-deep' : 'text-ink-3',
                  )}
                >
                  {n}
                </div>
                <div className="mt-2 text-[11px] leading-[1.6] text-ink-3">{l}</div>
              </div>
            ))}
          </div>
          <Draw className="mx-3.5" />
          <div className="flex flex-1 flex-col justify-between gap-4 p-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-[10.5px] tracking-[0.12em] text-ink-3">
                <span>索引进度</span>
                <span>100%</span>
              </div>
              <Bar v={100} />
            </div>
            <div>
              <div className="mb-2.5 flex items-center gap-2.5">
                <span className="text-[10.5px] tracking-[0.12em] text-ink-3">针脚分布</span>
                <Satin className="min-w-[12px] flex-1" />
              </div>
              <div className="space-y-2">
                {STITCH.map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2.5">
                    <span className="w-[28px] shrink-0 text-[11px] leading-[1.6] text-ink-2">{k}</span>
                    <span className="ww-well h-[8px] flex-1 overflow-hidden rounded-full">
                      <span
                        className="ww-satin block h-full rounded-full"
                        style={{ width: (v / STITCH_MAX) * 100 + '%' }}
                      />
                    </span>
                    <span className="ww-raise-sm w-[16px] shrink-0 text-right text-[11px] font-semibold text-ink">
                      {pad(v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="ww-well rounded-[12px] px-3 py-2.5">
              <span className="text-[11.5px] leading-[1.75] text-ink-2">
                4 条收藏已全部转成结构化卡片：要点、步骤、坑与金句。
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10.5px] tracking-[0.1em] text-ink-3">
              <Knot />
              网关在线 · 2 个收藏夹
            </div>
          </div>
        </Card>

        {/* 最近入库 */}
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('item', first.id)}
          tab="LATEST"
          sub="最近入库"
          right={<span className="tracking-[0.1em]">01 / 04</span>}
          className="group col-span-12 text-left lg:col-span-7"
          bodyClass="p-0"
        >
          <div className="p-4 pb-0">
            <Cover seed={first.id} platform={first.platform} duration={first.duration} className="h-[180px]" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-4 pb-0 pt-4">
            <div className="ww-raise-sm text-[16px] font-semibold leading-[1.55] text-ink">{first.title}</div>
            <p className="mt-2.5 text-[12.5px] leading-[1.85] text-ink-2">{first.summary}</p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {first.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
              <span className="ml-auto flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-2">
                进入详情
                <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
              </span>
            </div>
          </div>
          <div className="mt-4">
            <Draw className="mx-4" />
          </div>
          <div className="flex items-center gap-2.5 px-4 pb-4 pt-3">
            <Plat p={first.platform} />
            <span className="min-w-0 truncate text-[11px] leading-[1.6] text-ink-3">
              {first.author} · {first.added}
            </span>
          </div>
        </Card>

        {/* 分组汇总 */}
        <Card
          tab="GROUPS"
          sub="分组汇总"
          right={<span className="tracking-[0.1em]">{pad(GROUPS.length)} 组</span>}
          className="col-span-12 sm:col-span-6 lg:col-span-5"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            {GROUPS.map((g, n) => (
              <div key={g.name} className="ww-row flex flex-1 flex-col justify-center">
                <button
                  type="button"
                  onClick={() => go('overview')}
                  className="group flex w-full items-center gap-3 px-4 py-3.5 text-left"
                >
                  <span className="ww-chip ww-serif flex h-[26px] w-[26px] shrink-0 items-center justify-center text-[11px] font-semibold text-ink-2">
                    {pad(n + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold leading-[1.55] text-ink">
                      {g.name}
                    </span>
                    <span className="mt-1 block truncate text-[11px] leading-[1.65] text-ink-3">
                      {g.one_line}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] tracking-[0.08em] text-ink-3">
                    {pad(g.ids.length)}
                  </span>
                  <ChevronRight
                    size={13}
                    className="shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </button>
                {n < GROUPS.length - 1 ? <Draw className="mx-4" /> : null}
              </div>
            ))}
            <div className="mt-auto">
              <Draw className="mx-4" />
              <div className="flex items-center gap-2.5 px-4 py-3">
                <Sparkles size={13} className="shrink-0 text-ink-3" strokeWidth={2.2} />
                <span className="min-w-0 truncate text-[11px] leading-[1.7] text-ink-2">
                  重复度最高的一组：建议先看第 2 条
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* 针法图例 */}
        <Card
          tab="STITCH"
          sub="针法图例"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
          bodyClass="gap-3 p-4"
        >
          <div className="flex flex-1 flex-col justify-between gap-3">
            {[
              ['hem', '扇贝镂空边'],
              ['satin', '缎面绣短棒'],
              ['draw', '抽纱镂空'],
              ['knot', '法式结'],
              ['raise', '凸起绣线字'],
            ].map(([k, l]) => (
              <div key={k} className="flex items-center gap-3">
                <span className="flex h-[14px] w-[54px] shrink-0 items-center">
                  {k === 'hem' ? <Hem sm className="w-full" /> : null}
                  {k === 'satin' ? <Satin className="w-full" /> : null}
                  {k === 'draw' ? <Draw className="w-full" /> : null}
                  {k === 'knot' ? (
                    <span className="flex items-center gap-1.5">
                      <Knot />
                      <Knot />
                      <Knot />
                    </span>
                  ) : null}
                  {k === 'raise' ? (
                    <span className="ww-raise ww-serif text-[14px] font-semibold text-ink">绣</span>
                  ) : null}
                </span>
                <span className="min-w-0 text-[11px] leading-[1.6] text-ink-2">{l}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* 问答速览 */}
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('ask')}
          tab="ASK"
          sub="问答速览"
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-5"
          bodyClass="p-4"
        >
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            <div className="ww-well flex items-start gap-2.5 rounded-[14px] px-3.5 py-3">
              <MessageSquare size={13} className="mt-[3px] shrink-0 text-ink-3" strokeWidth={2.2} />
              <span className="text-[12px] font-semibold leading-[1.75] text-ink">
                碰撞检测一般怎么写比较省事？
              </span>
            </div>
            <p className="text-[12px] leading-[1.85] text-ink-2">
              用圆形距离判定，代码量比 AABB 少一半
              <span className="ww-chip ml-1.5 inline-flex px-1.5 py-0 align-middle text-[10px] font-semibold text-ink-2">
                [1]
              </span>
            </p>
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-2">
              去问答
              <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </div>
        </Card>

        {/* 队列 */}
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('tasks')}
          tab="QUEUE"
          sub="任务队列"
          right={<span className="tracking-[0.1em]">{pad(TASKS.length)}</span>}
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            {TASKS.map((t, n) => (
              <div key={n} className="ww-row">
                <div className="flex items-center gap-2.5 px-4 py-2.5">
                  <StatusMark s={t.s} size={20} />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.6] text-ink-2">{t.n}</span>
                  <span className="shrink-0 text-[10.5px] tracking-[0.06em] text-ink-3">{t.m}</span>
                </div>
                {n < TASKS.length - 1 ? <Draw className="mx-4" /> : null}
              </div>
            ))}
          </div>
          <div className="mt-auto">
            <Draw className="mx-4" />
            <div className="flex items-center gap-1.5 px-4 py-3 text-[11.5px] font-semibold text-ink-2">
              查看任务
              <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </div>
        </Card>
      </div>

      <div className="mb-4 mt-8 flex items-center gap-3">
        <Knot />
        <h2 className="ww-raise ww-serif shrink-0 text-[16px] font-semibold tracking-[0.02em] text-ink">
          其余条目
        </h2>
        <Satin className="min-w-[16px] flex-1" />
        <span className="shrink-0 text-[11px] tracking-[0.1em] text-ink-3">点击进入详情</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </div>
  )
}

/* ============================================================
   条目
   ============================================================ */
export function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const opts = [
    ['all', '全部'],
    ['bili', 'B站'],
    ['dy', '抖音'],
  ]

  return (
    <div className="ww-in">
      <PageHead
        kicker="SHEET 02 / ITEMS"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都拆成要点、步骤、坑与金句，点开即读。'}
        acts={<Btn onClick={() => setF('all')}>重置筛选</Btn>}
      />

      <Card tab="FILTER" sub="来源筛选" className="mb-5" bodyClass="px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {opts.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setF(k)}
              className={cn(
                'rounded-full px-3.5 py-[6px] text-[11.5px] font-semibold leading-[1.5] transition-all duration-150',
                f === k
                  ? 'ww-btn-sage ww-raise-sm text-thread'
                  : 'ww-chip text-ink-2 hover:bg-[#fbf7ef]',
              )}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 text-[10.5px] tracking-[0.1em] text-ink-3">
            <Knot />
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
          className="group flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-[16px] border border-dashed border-[rgba(146,134,108,.45)] px-4 py-8 transition-colors duration-150 hover:border-[rgba(146,134,108,.75)] hover:bg-[#f6f1e7]"
        >
          <span className="ww-chip flex h-[54px] w-[54px] items-center justify-center rounded-full text-ink-2 transition-transform duration-150 group-hover:-translate-y-0.5">
            <Plus size={20} strokeWidth={2.2} />
          </span>
          <span className="ww-raise-sm text-[12.5px] font-semibold text-ink">添加收藏</span>
          <span className="max-w-[170px] text-center text-[11px] leading-[1.75] text-ink-3">
            粘贴链接，自动转写并生成卡片
          </span>
          <Hem sm className="mt-1 w-20" />
        </button>
      </div>
    </div>
  )
}

/* ============================================================
   详情
   ============================================================ */
export function ItemPage({ item, back }) {
  return (
    <div className="ww-in">
      <PageHead
        kicker={'SHEET 03 / IT-' + pad(item.id)}
        title={item.title}
        small
        sub={item.summary}
        acts={<Btn onClick={back}>返回条目</Btn>}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_276px]">
        <div className="min-w-0">
          <section className="mb-7">
            <SecHead no="01" t="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card tab="POINTS" sub="要点清单" bodyClass="p-0">
              <ol>
                {item.points.map((pt, n) => (
                  <li key={n} className="ww-row">
                    <div className="flex gap-3.5 px-4 py-3.5">
                      <span className="ww-chip ww-serif mt-[1px] flex h-[24px] w-[24px] shrink-0 items-center justify-center text-[10.5px] font-semibold text-ink-2">
                        {pad(n + 1)}
                      </span>
                      <span className="min-w-0 flex-1 text-[13px] leading-[1.85] text-ink-2">{pt}</span>
                    </div>
                    {n < item.points.length - 1 ? <Draw className="mx-4" /> : null}
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-7">
            <SecHead no="02" t="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card tab="STEPS" sub="执行顺序" bodyClass="px-4 py-2">
              <ol className="relative">
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3.5 py-3">
                    {n < item.steps.length - 1 ? (
                      <span
                        aria-hidden
                        className="ww-satin-v absolute left-[10px] top-[34px] h-[calc(100%-28px)] w-[5px] rounded-full"
                      />
                    ) : null}
                    <span className="ww-chip ww-serif relative z-10 mt-[1px] flex h-[24px] w-[24px] shrink-0 items-center justify-center text-[10.5px] font-semibold text-ink-2">
                      {n + 1}
                    </span>
                    <span className="min-w-0 flex-1 pt-[2px] text-[13px] leading-[1.8] text-ink-2">{s}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-7">
            <SecHead no="03" t="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-3">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="ww-well flex items-start gap-3 rounded-[14px] px-4 py-3.5">
                  <AlertTriangle size={14} className="mt-[3px] shrink-0 text-ink-3" strokeWidth={2.2} />
                  <span className="min-w-0 flex-1 text-[12.5px] leading-[1.8] text-ink-2">{p}</span>
                  <span className="ww-chip-dash mt-[1px] shrink-0 px-2 py-[1px] text-[10px] tracking-[0.08em] text-ink-3">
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
                <figure key={q.text} className="ww-card mb-4 px-5 pb-5 pt-4 last:mb-0">
                  <Hem sm className="mb-3 w-16" />
                  <Quote size={20} className="mb-2 text-ink-3" strokeWidth={2.2} />
                  <blockquote className="ww-serif text-[14.5px] leading-[1.9] text-ink">{q.text}</blockquote>
                  <figcaption className="mt-3.5 flex items-center gap-2.5 text-[10.5px] tracking-[0.1em] text-ink-3">
                    <Satin className="w-6" />
                    {q.t}
                  </figcaption>
                </figure>
              ))
            ) : (
              <div className="flex items-center justify-center rounded-[16px] border border-dashed border-[rgba(146,134,108,.45)] px-4 py-10">
                <span className="text-[11px] tracking-[0.16em] text-ink-3">无金句 / NO QUOTE</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card tab="COVER" sub="封面" bodyClass="p-3">
            <Cover seed={item.id} platform={item.platform} duration={item.duration} className="h-[132px]" />
          </Card>

          <Card tab="META" sub="元数据" bodyClass="px-4 py-1">
            {[
              ['平台', item.platform === 'bili' ? 'B站' : '抖音'],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div key={k} className="ww-row">
                <div className="flex items-center justify-between gap-3 py-3 text-[11.5px]">
                  <span className="shrink-0 leading-[1.7] text-ink-3">{k}</span>
                  <span className="truncate text-right font-medium leading-[1.7] text-ink">{v}</span>
                </div>
                {n < arr.length - 1 ? <Draw /> : null}
              </div>
            ))}
          </Card>

          <Card tab="TAGS" sub="标签" bodyClass="px-4 py-3.5">
            <div className="flex flex-wrap gap-2">
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </Card>

          <Card tab="CHAIN" sub="抽纱链" bodyClass="px-4 py-3.5">
            <div className="space-y-2.5">
              {[
                ['要点', pad(item.points.length)],
                ['步骤', pad(item.steps.length)],
                ['坑', pad(item.pitfalls.length)],
                ['金句', pad(item.quotes.length)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center gap-2.5">
                  <Knot />
                  <span className="text-[11.5px] leading-[1.7] text-ink-2">{k}</span>
                  <Satin className="min-w-[10px] flex-1" />
                  <span className="ww-raise-sm text-[11.5px] font-semibold text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="ww-btn ww-btn-sage ww-raise-sm flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-[12.5px] font-semibold text-thread no-underline"
          >
            在原站打开
            <ExternalLink size={13} />
          </a>
        </aside>
      </div>
    </div>
  )
}
