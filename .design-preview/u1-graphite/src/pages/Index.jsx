import React from 'react'
import {
  ArrowRight, ChevronRight, Sparkles, BookOpen, Layers, MessageSquare,
  RefreshCw, Check, X, Clock, List,
} from 'lucide-react'
import { ITEMS, GROUPS, TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, Tag, Plat, Bar, Hand, KeyNum, Cover, Rule, Squiggle,
  PencilCheck, PencilCross, CornerObj, pad,
} from '../components/graphite.jsx'
import ItemCard from '../components/ItemCard.jsx'

const TASK_ICON = { ok: Check, run: RefreshCw, fail: X }
const TASK_TONE = { ok: 'text-graph-700', run: 'text-graph-700', fail: 'text-graph-500' }

/* ============================================================
   HERO 主视觉：整幅用铅笔画出来的「视频 → 卡片」
   ============================================================ */
function HeroSketch() {
  return (
    <svg viewBox="0 0 268 190" aria-hidden className="block h-auto w-full text-graph-600">
      {/* 留在纸上的浅色辅助线 */}
      <g stroke="#cdc5b7" strokeWidth="1">
        <path d="M0 46 H268" />
        <path d="M0 150 H268" />
        <path d="M62 0 V190" />
        <path d="M214 0 V190" />
      </g>
      {/* 背景排线团 */}
      <ellipse cx="150" cy="96" rx="96" ry="66" fill="url(#gph-hatch3)" opacity=".38" />
      <ellipse cx="150" cy="96" rx="96" ry="66" fill="none" stroke="#cdc5b7" strokeWidth="1" strokeDasharray="5 6" />

      <g filter="url(#gph-wob3)">
        {/* 播放器 */}
        <path d="M34 52 L196 52 L196 138 L34 138 Z" fill="rgba(253,251,245,.94)" stroke="#4c4842" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M34 52 L196 52 L196 66 L34 66 Z" fill="url(#gph-hatch3)" stroke="none" opacity=".7" />
        {/* 播放键 */}
        <path d="M104 82 L128 95 L104 108 Z" fill="none" stroke="#3a3733" strokeWidth="1.8" strokeLinejoin="round" />
        {/* 进度条 */}
        <path d="M48 124 H182" stroke="#736d64" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="96" cy="124" r="3.6" fill="rgba(253,251,245,.95)" stroke="#3a3733" strokeWidth="1.6" />
        {/* 书签 */}
        <path d="M166 52 L166 84 L176 74 L186 84 L186 52" fill="rgba(253,251,245,.95)" stroke="#4c4842" strokeWidth="1.6" strokeLinejoin="round" />
        {/* 右上角小方块（构图配重） */}
        <path d="M186 20 L214 20 L214 44 L186 44 Z" fill="none" stroke="#b3ab9e" strokeWidth="1.3" />
      </g>

      <g filter="url(#gph-wob3)">
        {/* 叠在上面的知识卡片 */}
        <path d="M150 108 L240 100 L246 158 L156 166 Z" fill="rgba(253,251,245,.97)" stroke="#4c4842" strokeWidth="1.8" strokeLinejoin="round" />
        <g stroke="#948d82" strokeWidth="1.4" strokeLinecap="round">
          <path d="M162 122 L228 116" />
          <path d="M163 133 L222 128" />
          <path d="M164 144 L206 140" />
        </g>
        {/* 卡片左侧的重叠排线阴影 */}
        <path d="M150 108 L156 166 L146 170 L140 112 Z" fill="url(#gph-hatch2)" stroke="none" opacity=".85" />
      </g>

      {/* 铅笔的顿笔：几个小记号 */}
      <g stroke="#948d82" strokeWidth="1.5" strokeLinecap="round">
        <path d="M20 34 L30 28" />
        <path d="M14 48 L26 46" />
        <path d="M244 70 L256 64" />
      </g>
    </svg>
  )
}

/* ============================================================
   总览
   ============================================================ */
export default function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)

  return (
    <div className="animate-draw-in">
      {/* 页头 */}
      <header className="mb-6">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-graph-400">
                Sheet 01 / Index
              </span>
              <span aria-hidden className="h-px flex-1 bg-graph-200" />
            </div>
            <h1 className="pencil-ink mt-2 text-[30px] font-semibold leading-[1.22] text-graph-900">
              收藏夹知识库
            </h1>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-graph-500">
              整理收藏的视频，沉淀知识，随时提问。
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 pb-1">
            <Hand className="text-[13px] text-graph-400">最近同步 2 小时前</Hand>
          </div>
        </div>
        <Rule className="mt-4" />
      </header>

      <div className="grid grid-cols-12 gap-4">
        {/* ---------- HERO ---------- */}
        <Card
          seed={1}
          shade="dense"
          tab="知识库"
          icon={<BookOpen size={14} strokeWidth={1.8} />}
          no="01"
          className="col-span-12 lg:col-span-8"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col gap-5 p-5 lg:flex-row lg:items-center lg:gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="pencil-ink text-[25px] font-semibold leading-[1.3] text-graph-900">
                把收藏的视频
                <br />
                变成可用的知识库
              </h2>
              <ul className="mt-4 space-y-2">
                {['集中管理视频收藏', '按主题分组整理', '基于内容智能问答'].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[3px] text-graph-600">
                      <PencilCheck size={17} />
                      <span aria-hidden className="gph-line gph-line-faint" />
                    </span>
                    <span className="text-[12.5px] leading-[1.75] text-graph-700">{t}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Btn kind="red" onClick={() => go('items')}>
                  添加视频收藏
                  <ArrowRight size={13} strokeWidth={2} />
                </Btn>
                <Btn onClick={() => go('ask')}>直接提问</Btn>
              </div>
            </div>
            <div className="relative w-full shrink-0 self-center lg:w-[286px]">
              <HeroSketch />
            </div>
          </div>
        </Card>

        {/* ---------- 收藏概览 ---------- */}
        <Card
          seed={2}
          shade="l"
          tab="收藏概览"
          icon={<Layers size={14} strokeWidth={1.8} />}
          no="02"
          className="col-span-12 sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="relative grid grid-cols-3">
            <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, bottom: 0 }} />
            {[
              ['04', '已收藏视频', true],
              ['04', '已解析入库', true],
              ['00', '待处理', false],
            ].map(([n, l, hot], k) => (
              <div
                key={l}
                className={cn('px-1 py-3.5 text-center', k < 2 && 'border-r border-graph-200')}
              >
                <KeyNum
                  className={cn('block text-[30px] leading-none', !hot && 'opacity-30')}
                >
                  {n}
                </KeyNum>
                <div className="mt-2 text-[11px] leading-[1.6] text-graph-500">{l}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] text-graph-400">
                <span>索引进度</span>
                <KeyNum className="text-[15px] leading-none">100%</KeyNum>
              </div>
              <Bar v={100} />
            </div>
            <p className="text-[11.5px] leading-[1.75] text-graph-500">
              4 条收藏已全部转成结构化卡片。
            </p>
            <div className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.1em] text-graph-400">
              <span className="h-[6px] w-[6px] rounded-full bg-graph-500" />
              网关在线 · 2 个收藏夹
            </div>
          </div>
        </Card>

        {/* ---------- 最近入库 ---------- */}
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('item', first.id)}
          seed={4}
          tab="最近收藏"
          icon={<List size={14} strokeWidth={1.8} />}
          no="03"
          right={<Hand className="text-[13px] leading-none text-graph-500">01 / 04</Hand>}
          className="group col-span-12 text-left lg:col-span-7"
          bodyClass="p-0"
        >
          <div className="p-3.5 pb-0">
            <Cover seed={first.id} platform={first.platform} duration={first.duration} className="h-[168px]" dense />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-3.5">
            <div className="text-[16px] font-semibold leading-[1.5] text-graph-900">{first.title}</div>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-graph-500">{first.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {first.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
              <span className="ml-auto flex items-center gap-1 text-[11.5px] font-medium text-graph-700">
                进入详情
                <ArrowRight
                  size={12}
                  strokeWidth={1.8}
                  className="transition-transform duration-150 group-hover:translate-x-1"
                />
              </span>
            </div>
          </div>
          <div className="relative mt-3.5 flex items-center gap-2 px-3.5 py-2.5">
            <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, top: 0 }} />
            <Plat p={first.platform} />
            <span className="truncate text-[11px] text-graph-400">
              {first.author} · {first.added}
            </span>
          </div>
        </Card>

        {/* ---------- 分组汇总 ---------- */}
        <Card
          seed={5}
          shade="soft"
          tab="分组概览"
          icon={<Layers size={14} strokeWidth={1.8} />}
          no="04"
          sub="3 组"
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
                  'gph-row group relative flex w-full items-center gap-2.5 px-3.5 py-3 text-left',
                  n < GROUPS.length - 1 && 'border-b border-graph-200',
                )}
              >
                <span className="relative flex h-[26px] w-[26px] shrink-0 items-center justify-center">
                  <Hand className="relative z-10 text-[15px] leading-none text-graph-700">{n + 1}</Hand>
                  <span aria-hidden className="gph-line gph-line-faint" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-semibold leading-[1.55] text-graph-800">
                    {g.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] leading-[1.65] text-graph-500">
                    {g.one_line}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] text-graph-400">
                  {pad(g.ids.length)} 条
                </span>
                <ChevronRight
                  size={13}
                  strokeWidth={1.8}
                  className="shrink-0 text-graph-300 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
            <div className="relative mt-auto flex items-center gap-2 px-3.5 py-2.5">
              <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, top: 0 }} />
              <Sparkles size={12} strokeWidth={1.8} className="shrink-0 text-graph-500" />
              <span className="truncate text-[11px] text-graph-500">重复度最高的一组：建议先看第 2 条</span>
            </div>
          </div>
        </Card>

        {/* ---------- 问答速览 ---------- */}
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('ask')}
          seed={6}
          shade="l"
          tab="知识问答"
          icon={<MessageSquare size={14} strokeWidth={1.8} />}
          no="05"
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-5"
          bodyClass="p-3.5"
        >
          <div className="flex flex-1 flex-col justify-between gap-3">
            <div className="relative max-w-[94%] self-start rounded-[4px] px-3 py-2.5">
              <span aria-hidden className="absolute inset-0 rounded-[4px] bg-graph-100/50" />
              <span aria-hidden className="gph-line gph-line-soft" />
              <span className="relative text-[11.5px] font-medium leading-[1.75] text-graph-800">
                碰撞检测一般怎么写比较省事？
              </span>
            </div>
            <p className="text-[12px] leading-[1.85] text-graph-600">
              用圆形距离判定，代码量比 AABB 少一半
              <span className="ml-1 align-super font-mono text-[9.5px] text-graph-500">[1]</span>
            </p>
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-graph-700">
              去问答
              <ArrowRight
                size={12}
                strokeWidth={1.8}
                className="transition-transform duration-150 group-hover:translate-x-1"
              />
            </div>
          </div>
        </Card>

        {/* ---------- 任务队列 ---------- */}
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('tasks')}
          seed={7}
          tab="任务队列"
          icon={<RefreshCw size={14} strokeWidth={1.8} />}
          no="06"
          right={<Hand className="text-[13px] leading-none text-graph-500">{pad(TASKS.length)}</Hand>}
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            {TASKS.map((t, n) => {
              const Icon = TASK_ICON[t.s]
              return (
                <div
                  key={n}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2',
                    n < TASKS.length - 1 && 'border-b border-graph-200',
                  )}
                >
                  <span className={cn('shrink-0', TASK_TONE[t.s])}>
                    <Icon size={12} strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11px] text-graph-600">{t.n}</span>
                  <span className="shrink-0 font-mono text-[9.5px] text-graph-500">{t.m}</span>
                </div>
              )
            })}
          </div>
          <div className="relative mt-auto flex items-center gap-1.5 px-3 py-2.5 text-[11.5px] font-medium text-graph-700">
            <span aria-hidden className="gph-guide" style={{ left: -9, right: -9, top: 0 }} />
            查看任务
            <ArrowRight
              size={11}
              strokeWidth={1.8}
              className="transition-transform duration-150 group-hover:translate-x-1"
            />
          </div>
        </Card>

        {/* ---------- 画法图例（signature 自述） ---------- */}
        <Card
          seed={8}
          shade="soft"
          tab="画法"
          icon={<Sparkles size={14} strokeWidth={1.8} />}
          no="07"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
          bodyClass="p-3"
        >
          <div className="flex flex-1 flex-col justify-between gap-2.5">
            {[
              ['line', '手抖勾边 · 描两遍'],
              ['shade', '重叠处排线阴影'],
              ['tick', '留在下面的辅助线'],
              ['smudge', '手指涂抹的灰晕'],
            ].map(([k, l]) => (
              <div key={k} className="flex items-center gap-2">
                {k === 'line' ? (
                  <span className="relative h-[18px] w-[22px] shrink-0">
                    <span aria-hidden className="gph-line" />
                    <span aria-hidden className="gph-line2" />
                  </span>
                ) : null}
                {k === 'shade' ? (
                  <span className="hatch-a relative h-[18px] w-[22px] shrink-0 rounded-[3px]" />
                ) : null}
                {k === 'tick' ? (
                  <span className="relative h-[18px] w-[22px] shrink-0">
                    <span aria-hidden className="absolute inset-[3px] rounded-[2px] border border-graph-200" />
                    <span aria-hidden className="gph-tick gph-tick-tl" />
                    <span aria-hidden className="gph-tick gph-tick-tr" />
                    <span aria-hidden className="gph-tick gph-tick-bl" />
                    <span aria-hidden className="gph-tick gph-tick-br" />
                  </span>
                ) : null}
                {k === 'smudge' ? (
                  <span
                    className="h-[18px] w-[22px] shrink-0 rounded-[3px] border border-graph-200"
                    style={{
                      background:
                        'radial-gradient(75% 85% at 38% 42%, rgba(58,55,50,.30), rgba(58,55,50,.04) 78%)',
                    }}
                  />
                ) : null}
                <span className="text-[11px] leading-[1.6] text-graph-500">{l}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ---------- 其余条目 ---------- */}
      <div className="mb-3 mt-7 flex items-center gap-2.5">
        <Hand className="shrink-0 text-[15px] leading-none text-graph-400">08</Hand>
        <h2 className="shrink-0 text-[14px] font-semibold text-graph-800">其余条目</h2>
        <Squiggle className="min-w-[30px] flex-1" />
        <span className="shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-graph-400">
          点击进入详情
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>

      {/* 构图角落：橡皮 */}
      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="eraser" className="left-0 top-0 h-[44px] w-[70px] opacity-90" />
        <span className="absolute left-[80px] top-[16px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          GRAPHITE SKETCH · 2B
        </span>
      </div>
    </div>
  )
}
