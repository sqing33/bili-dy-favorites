import React from 'react'
import { ArrowRight, ChevronRight, Sparkles, Check, RefreshCw, X } from 'lucide-react'
import { ITEMS, GROUPS, TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, Tag, Plat, Bar, BigNum, KV, DimH, DimV, DimRow, SecHead, Corners, pad,
} from '../components/draft.jsx'
import { StackArt, Cover } from '../components/art.jsx'
import ItemCard from '../components/ItemCard.jsx'

const TASK_ICON = { ok: Check, run: RefreshCw, fail: X }

export default function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)

  return (
    <div className="animate-rise">
      {/* ============ 第一带：总图 + 指标 ============ */}
      <div className="grid grid-cols-12 gap-4">
        <Card
          tab="DWG-00"
          sub="总图 / GENERAL"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">SH 00</span>}
          className="col-span-12 lg:col-span-8"
          bodyClass="p-0"
          hatch="bottom-[6px] right-[6px]"
        >
          <div className="flex flex-1 flex-col">
            <div className="flex items-start gap-5 px-4 pb-1 pt-4">
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[10px] tracking-[0.16em] text-line/80">
                  收藏视频 · 智能整理 · 知识问答
                </div>
                <h2 className="mt-3 text-[25px] font-semibold leading-[1.32] tracking-[-0.01em] text-ink">
                  你的收藏视频
                  <br />
                  已经画成了四张图
                </h2>
                <p className="mt-3 max-w-[430px] text-[12.5px] leading-[1.85] text-ink-soft">
                  每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
                </p>
              </div>
              <div className="hidden shrink-0 flex-col items-stretch pt-1 sm:flex">
                <DimH label="160" className="w-[164px]" />
                <div className="mt-1 flex items-stretch gap-1.5">
                  <DimV label="90" className="w-[14px]" />
                  <StackArt />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 border-y border-line/25">
              {[
                ['04', '已收藏视频', true],
                ['04', '已整理笔记', true],
                ['00', '待处理视频', false],
              ].map(([n, l, hot], k) => (
                <div key={l} className={cn('px-4 py-3.5', k < 2 && 'border-r border-line/25')}>
                  <BigNum hot={hot}>{n}</BigNum>
                  <div className="mt-1.5 text-[11px] text-ink-mute">{l}</div>
                </div>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2.5 px-4 py-3.5">
              <Btn kind="mark" onClick={() => go('ask')}>
                直接提问
                <ArrowRight size={13} />
              </Btn>
              <Btn onClick={() => go('items')}>查看全部收藏</Btn>
              <span className="ml-auto font-mono text-[10px] tracking-[0.1em] text-ink-mute">
                最近同步 2 小时前
              </span>
            </div>
          </div>
        </Card>

        <Card
          tab="DWG-01"
          sub="指标 / METRICS"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">1:1</span>}
          className="col-span-12 sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            <div className="px-3.5 py-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-ink-mute">
                <span>索引进度</span>
                <span className="text-line-hi">100%</span>
              </div>
              <Bar v={100} className="mt-2" />
            </div>
            <div className="border-t border-line/20 px-3.5 py-1">
              <KV k="收藏夹" v="2 个" />
              <KV k="已转写字幕" v="04 / 04" />
              <KV k="待处理" v="00 条" last />
            </div>
            <div className="mt-auto border-t border-line/20 px-3.5 py-3.5">
              <div className="flex items-start gap-2">
                <span aria-hidden className="hatch mt-[2px] h-[13px] w-[13px] shrink-0 border border-line/45" />
                <span className="text-[11.5px] leading-[1.75] text-ink-soft">
                  4 条收藏已全部转成结构化卡片
                </span>
              </div>
              <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-ink-mute">
                <span aria-hidden className="h-[7px] w-[7px] rounded-full border border-line-hi bg-white" />
                网关在线 · 2 个收藏夹
              </div>
            </div>
          </div>
        </Card>
      </div>

      <DimRow parts={[{ label: '760', span: 8 }, { label: '440', span: 4 }]} className="my-3.5" />

      {/* ============ 第二带：最近入库 + 分组 ============ */}
      <div className="grid grid-cols-12 gap-4">
        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('item', first.id)}
          tab="DWG-02"
          sub="最近入库 / LATEST"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">01 / 04</span>}
          className="group col-span-12 text-left lg:col-span-7"
          bodyClass="p-0"
        >
          <div className="px-3.5 pt-3.5">
            <Cover seed={first.id} platform={first.platform} duration={first.duration} className="h-[168px]" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-3.5 pt-3.5">
            <div className="text-[16px] font-semibold leading-[1.5] text-ink">{first.title}</div>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-soft">{first.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {first.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
              <span className="ml-auto flex items-center gap-1 font-mono text-[10.5px] text-line-hi">
                进入详情
                <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
              </span>
            </div>
          </div>
          <div className="mt-3.5 flex items-center gap-2 border-t border-line/25 px-3.5 py-2.5">
            <Plat p={first.platform} />
            <span className="truncate text-[11px] text-ink-mute">
              {first.author} · {first.added}
            </span>
            <span className="ml-auto font-mono text-[10px] text-ink-mute">{first.duration}</span>
          </div>
        </Card>

        <Card
          tab="DWG-03"
          sub="分组汇总 / GROUPS"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">03</span>}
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
                  'drow-btn group flex w-full items-center gap-2.5 border-l-2 border-l-transparent px-3.5 py-3',
                  n < GROUPS.length - 1 && 'border-b border-b-line/20',
                )}
              >
                <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center border border-line/50 bg-white/50 font-mono text-[11px] text-line-hi">
                  {pad(n + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-semibold leading-[1.5] text-ink">{g.name}</span>
                  <span className="mt-0.5 block truncate text-[11px] leading-[1.6] text-ink-mute">{g.one_line}</span>
                </span>
                <span className="shrink-0 font-mono text-[10.5px] text-ink-mute">{pad(g.ids.length)}</span>
                <ChevronRight
                  size={13}
                  className="shrink-0 text-line/60 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
            <div className="mt-auto flex items-center gap-2 border-t border-line/25 px-3.5 py-2.5">
              <Sparkles size={12} className="shrink-0 text-line-hi" strokeWidth={1.6} />
              <span className="truncate text-[11px] leading-[1.6] text-ink-soft">
                重复度最高的一组：建议先看第 2 条
              </span>
            </div>
          </div>
        </Card>
      </div>

      <DimRow parts={[{ label: '640', span: 7 }, { label: '460', span: 5 }]} className="my-3.5" />

      {/* ============ 第三带：图例 + 问答 + 队列 ============ */}
      <div className="grid grid-cols-12 gap-4">
        <Card
          tab="DWG-04"
          sub="图例 / LEGEND"
          className="col-span-12 sm:col-span-6 lg:col-span-3"
          bodyClass="p-3.5"
        >
          <div className="flex flex-1 flex-col justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="relative block h-[20px] w-[20px] shrink-0 border border-line/55 bg-white/50">
                <span aria-hidden className="absolute inset-[3px] border border-line/25" />
                <Corners />
              </span>
              <span className="text-[11px] leading-[1.6] text-ink-soft">双线框 + 四角 L 标</span>
            </div>
            <div className="flex items-center gap-2.5">
              <DimH label="40" className="w-[46px] shrink-0" />
              <span className="text-[11px] leading-[1.6] text-ink-soft">尺寸标注线</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span aria-hidden className="hatch h-[20px] w-[20px] shrink-0 border border-line/45" />
              <span className="text-[11px] leading-[1.6] text-ink-soft">45° 剖面线</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span aria-hidden className="hatch-mark h-[20px] w-[20px] shrink-0 border border-mark/60" />
              <span className="text-[11px] leading-[1.6] text-ink-soft">标注色只标三处</span>
            </div>
          </div>
        </Card>

        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('ask')}
          tab="DWG-05"
          sub="问答速览 / ASK"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">Q-01</span>}
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-5"
          bodyClass="p-3.5"
        >
          <div className="flex flex-1 flex-col justify-between gap-3">
            <div className="relative max-w-[94%] border border-line/50 bg-white/55 px-3 py-2">
              <span aria-hidden className="cmark cmark-tl" />
              <span aria-hidden className="cmark cmark-br" />
              <span className="text-[11.5px] leading-[1.75] text-ink">碰撞检测一般怎么写比较省事？</span>
            </div>
            <p className="text-[12px] leading-[1.85] text-ink-soft">
              用圆形距离判定，代码量比 AABB 少一半
              <span className="ml-0.5 align-super font-mono text-[10px] text-line-hi">[1]</span>
            </p>
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-line-hi">
              去问答
              <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </div>
        </Card>

        <Card
          as="button"
          type="button"
          lift
          onClick={() => go('tasks')}
          tab="DWG-06"
          sub="任务队列 / QUEUE"
          right={<span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">{pad(TASKS.length)}</span>}
          className="group col-span-12 text-left sm:col-span-6 lg:col-span-4"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            {TASKS.map((t, n) => {
              const Icon = TASK_ICON[t.s]
              return (
                <div
                  key={n}
                  className={cn('flex items-center gap-2 px-3 py-2.5', n < TASKS.length - 1 && 'border-b border-line/20')}
                >
                  <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center border border-line/50 bg-white/50">
                    <Icon size={10} strokeWidth={1.8} className="text-line-hi" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink-soft">{t.n}</span>
                  <span className="shrink-0 font-mono text-[10px] text-ink-mute">{t.m}</span>
                </div>
              )
            })}
            <div className="mt-auto flex items-center gap-1.5 border-t border-line/25 px-3 py-2.5 font-mono text-[10.5px] text-line-hi">
              查看任务
              <ArrowRight size={11} className="transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </div>
        </Card>
      </div>

      <DimRow
        parts={[{ label: '260', span: 3 }, { label: '440', span: 5 }, { label: '400', span: 4 }]}
        className="my-3.5"
      />

      <SecHead no="07" t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </div>
  )
}
