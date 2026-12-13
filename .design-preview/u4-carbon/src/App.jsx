import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ArrowRight, ChevronRight, ExternalLink, AlertTriangle, Quote, Sparkles,
  Check, Clock, Send, X, Plus, Trash2, Tag as TagIcon, FolderInput,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Sheet, Btn, PageHead, SecHead, Tag, Plat, Bar, Cover, Check as Box, Num,
  Field, Stamp, Clip, SheetMark, SheetStack, Nib, Empty, Slashes, pad,
} from './components/carbon.jsx'

const NAV = [
  { key: 'index', label: '总览', En: 'INDEX', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', En: 'ITEMS', Icon: List, no: '02' },
  { key: 'search', label: '检索', En: 'SEARCH', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', En: 'ASK', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', En: 'OVERVIEW', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', En: 'TASKS', Icon: RefreshCw, no: '06' },
]

const PLAT = { bili: 'B站', dy: '抖音' }

const GCODE = (() => {
  const m = {}
  GROUPS.forEach((g, n) => g.ids.forEach((id) => { m[id] = 'G-' + pad(n + 1) }))
  return m
})()

const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

const TASK_STATUS = {
  ok: { label: '完成', Icon: Check, on: true },
  run: { label: '运行中', Icon: RefreshCw, on: false },
  fail: { label: '失败', Icon: X, on: false },
}

function Hit({ text, q }) {
  if (!q) return <>{text}</>
  const i = text.indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[1px] bg-[#dbe3ee] px-[2px] text-ink">{q}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

/* ============================ 条目卡 ============================ */

function ItemCard({ i, onClick, no }) {
  return (
    <Sheet
      as="button"
      type="button"
      lift
      onClick={onClick}
      no={no || '表单 B-' + pad(i.id)}
      title={i.title}
      right={<span className="font-mono text-[10px] text-faint">{i.duration}</span>}
      className="group w-full text-left"
      bodyClass="p-0"
    >
      <span className="block px-3.5 pt-3">
        <Cover seed={i.id} platform={i.platform} duration={i.duration} className="h-[124px]" />
      </span>
      <span className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-3">
        <span className="line-clamp-2 block text-[12px] leading-[1.8] text-soft">{i.summary}</span>
        <span className="mt-2.5 flex flex-wrap gap-1.5">
          {i.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </span>
      </span>
      <span className="mt-3 flex items-center gap-2 border-t border-hair px-3.5 py-2">
        <Plat p={i.platform} />
        <span className="truncate text-[10.5px] leading-[1.7] text-faint">{i.author}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-[10px] text-soft">
          {i.points.length} 要点
          <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
        </span>
      </span>
    </Sheet>
  )
}

/* ============================ 总览 ============================ */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)

  return (
    <div className="animate-sheet-in">
      <PageHead
        kicker="SHEET 01 / INDEX · 总览"
        title="收藏夹知识库"
        sub="将有价值的视频收藏、整理、沉淀为可检索的知识。"
        stamp="存档 2026-11-23"
        acts={
          <>
            <Btn onClick={() => go('ask')}>直接提问</Btn>
            <Btn kind="primary" onClick={() => go('items')}>
              <Plus size={12} />
              收藏视频
            </Btn>
          </>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        {/* ---- 表单 A-01 收藏视频总表（大卡） ---- */}
        <Sheet
          no="表单 A-01"
          title="我的收藏视频"
          sub="共 4 项"
          right={<span className="font-mono text-[10px] text-faint">登记日期 2026-11-23</span>}
          className="col-span-12 lg:col-span-8"
          bodyClass="p-0"
        >
          <div className="flex flex-1 flex-col">
            <div className="flex items-center gap-2 border-b border-rule px-3.5 py-1.5">
              <span className="cc-no w-[30px] shrink-0">序号</span>
              <span className="cc-no min-w-0 flex-1">视频标题（收藏条目）</span>
              <span className="cc-no w-[46px] shrink-0">分组</span>
              <span className="cc-no w-[46px] shrink-0">时长</span>
              <span className="cc-no w-[80px] shrink-0">收藏时间</span>
              <span className="cc-no w-[18px] shrink-0 text-right">✓</span>
            </div>
            {ITEMS.map((i, n) => (
              <button
                key={i.id}
                type="button"
                onClick={() => go('item', i.id)}
                className="cc-row group flex flex-1 items-start gap-2 border-b border-hair px-3.5 py-2.5 text-left last:border-b-0"
              >
                <span className="mt-[2px] w-[30px] shrink-0 font-mono text-[11px] text-faint">{pad(n + 1)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] leading-[1.7] text-ink transition-colors group-hover:text-carbon">
                    {i.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] leading-[1.7] text-faint">{i.summary}</span>
                </span>
                <span className="mt-[2px] w-[46px] shrink-0 font-mono text-[10.5px] text-soft">{GCODE[i.id]}</span>
                <span className="mt-[2px] w-[46px] shrink-0 font-mono text-[10.5px] text-soft">{i.duration}</span>
                <span className="mt-[2px] w-[80px] shrink-0 font-mono text-[10.5px] text-soft">{i.added}</span>
                <span className="mt-[3px] flex w-[18px] shrink-0 justify-end">
                  <Box on />
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-hair px-3.5 py-2">
            <span className="cc-no shrink-0">分组代号</span>
            {GROUPS.map((g, n) => (
              <span key={g.name} className="flex min-w-0 items-center gap-1.5">
                <span className="shrink-0 font-mono text-[9.5px] text-soft">G-{pad(n + 1)}</span>
                <span className="truncate text-[10.5px] leading-[1.7] text-faint">{g.name}</span>
              </span>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-2 border-t border-rule px-3.5 py-2.5">
            <span className="flex items-center gap-1.5">
              <Box on />
              <span className="text-[11.5px] leading-[1.7] text-soft">全选</span>
            </span>
            <span className="font-mono text-[10.5px] text-faint">已选：04 / 04</span>
            <span className="ml-auto flex flex-wrap items-center gap-2">
              <Btn>
                <FolderInput size={11} />
                移至分组
              </Btn>
              <Btn>
                <TagIcon size={11} />
                批量标签
              </Btn>
              <Btn>
                <Trash2 size={11} />
                删除
              </Btn>
              <Btn kind="primary" onClick={() => go('items')}>
                <Plus size={12} />
                收藏视频
              </Btn>
            </span>
          </div>
        </Sheet>

        {/* ---- 窄列：统计 + 分组 ---- */}
        <div className="col-span-12 flex flex-col gap-5 lg:col-span-4">
          <Sheet no="表单 A-02" title="收藏统计" className="flex-1" bodyClass="p-0">
            <div className="grid grid-cols-3 divide-x divide-hair border-b border-hair">
              {[
                ['04', '已收藏视频', false],
                ['04', '已整理条目', false],
                ['00', '待处理条目', true],
              ].map(([n, l, off]) => (
                <div key={l} className="px-1 py-3 text-center">
                  <Num off={off} className="block text-[26px]">
                    {n}
                  </Num>
                  <div className="mt-1.5 text-[11px] leading-[1.6] text-faint">{l}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] text-faint">
                  <span>索引进度</span>
                  <span>100%</span>
                </div>
                <Bar v={100} />
              </div>
              <p className="text-[11.5px] leading-[1.8] text-soft">
                4 条收藏已全部转成结构化卡片，要点、步骤、坑与金句均可检索。
              </p>
              <div className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.1em] text-faint">
                <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-carbon" />
                网关在线 · 2 个收藏夹
              </div>
            </div>
          </Sheet>

          <Sheet no="表单 A-03" title="分组概览" sub="共 3 组" className="flex-1" bodyClass="p-0">
            <div className="flex flex-1 flex-col">
              {GROUPS.map((g, n) => {
                const pct = Math.round((g.ids.length / ITEMS.length) * 100)
                return (
                  <button
                    key={g.name}
                    type="button"
                    onClick={() => go('overview')}
                    className="cc-row group block w-full flex-1 border-b border-hair px-3.5 py-2.5 text-left last:border-b-0"
                  >
                    <span className="flex items-center gap-2">
                      <Box />
                      <span className="min-w-0 flex-1 truncate text-[12px] leading-[1.7] text-ink transition-colors group-hover:text-carbon">
                        {g.name}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-faint">{g.ids.length} 项</span>
                    </span>
                    <span className="mt-1.5 flex items-center gap-2 pl-[22px]">
                      <span className="shrink-0 font-mono text-[9.5px] text-faint">G-{pad(n + 1)}</span>
                      <span className="min-w-0 flex-1">
                        <Bar v={pct} tone="ink" className="h-[5px]" />
                      </span>
                      <span className="shrink-0 font-mono text-[9.5px] text-soft">{pct}%</span>
                    </span>
                  </button>
                )
              })}
              <div className="mt-auto flex items-center gap-2 border-t border-rule px-3.5 py-2">
                <Sparkles size={12} className="shrink-0 text-carbon" />
                <span className="truncate text-[11px] leading-[1.7] text-soft">
                  重复度最高的一组：建议先看第 2 条
                </span>
              </div>
            </div>
          </Sheet>
        </div>

        {/* ---- 表单 A-04 知识摘要 ---- */}
        <Sheet
          no="表单 A-04"
          title="知识摘要"
          right={<span className="font-mono text-[10px] text-faint">生成时间 2026-11-23</span>}
          className="col-span-12"
          bodyClass="p-3.5"
        >
          <div className="flex items-start gap-2.5 rounded-[2px] border border-hair bg-[#fbfaf6] px-3 py-2.5">
            <SheetMark className="mt-[2px] shrink-0" />
            <p className="text-[12.5px] leading-[1.9] text-soft">
              基于当前 <span className="font-mono text-carbon">4</span> 个视频，已整理为{' '}
              <span className="font-mono text-carbon">3</span> 个主题组：AI 做游戏、程序化场景与实时渲染、本地部署与显存取舍。
              内容涵盖碰撞判定、波次数值、光照层次与量化优先级等核心知识。
            </p>
          </div>
        </Sheet>

        {/* ---- 表单 A-05 最近入库 ---- */}
        <Sheet
          as="button"
          type="button"
          lift
          onClick={() => go('item', first.id)}
          no="表单 A-05"
          title="最近入库"
          right={<span className="font-mono text-[10px] text-faint">01 / 04</span>}
          className="group col-span-12 w-full text-left lg:col-span-7"
          bodyClass="p-0"
        >
          <span className="block px-3.5 pt-3">
            <Cover seed={first.id} platform={first.platform} duration={first.duration} className="h-[166px]" />
          </span>
          <span className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-3">
            <span className="cc-title block text-[15.5px] font-bold leading-[1.5] transition-colors group-hover:text-carbon">
              {first.title}
            </span>
            <span className="mt-2 block text-[12.5px] leading-[1.85] text-soft">{first.summary}</span>
            <span className="mt-3 flex flex-wrap items-center gap-1.5">
              {first.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
              <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-[10px] text-soft transition-colors group-hover:text-carbon">
                进入详情
                <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-1" />
              </span>
            </span>
          </span>
          <span className="mt-auto flex items-center gap-2 border-t border-hair px-3.5 py-2">
            <Plat p={first.platform} />
            <span className="truncate text-[10.5px] leading-[1.7] text-faint">
              {first.author} · {first.added}
            </span>
          </span>
        </Sheet>

        {/* ---- 表单 A-06 任务队列 ---- */}
        <Sheet
          as="button"
          type="button"
          lift
          onClick={() => go('tasks')}
          no="表单 A-06"
          title="任务队列"
          right={<span className="font-mono text-[10px] text-faint">{pad(TASKS.length)}</span>}
          className="group col-span-12 w-full text-left lg:col-span-5"
          bodyClass="p-0"
        >
          <span className="flex flex-1 flex-col">
            {TASKS.map((t, n) => {
              const S = TASK_STATUS[t.s]
              return (
                <span
                  key={n}
                  className={cn(
                    'flex flex-1 items-center gap-2.5 border-b border-hair px-3.5 py-2.5',
                    n === TASKS.length - 1 && 'border-b-0',
                  )}
                >
                  <Box on={S.on} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] leading-[1.7] text-ink">{t.n}</span>
                    <span className="mt-1.5 flex items-center gap-2">
                      <span className="w-[104px] shrink-0">
                        <Bar v={t.p} tone={t.s === 'ok' ? 'ink' : 'carbon'} className="h-[4px]" />
                      </span>
                      <span className="shrink-0 font-mono text-[9.5px] text-faint">{t.m}</span>
                    </span>
                  </span>
                </span>
              )
            })}
          </span>
          <span className="mt-auto flex items-center gap-1.5 border-t border-rule px-3.5 py-2 font-mono text-[10px] text-soft transition-colors group-hover:text-carbon">
            查看任务
            <ArrowRight size={11} className="transition-transform duration-150 group-hover:translate-x-1" />
          </span>
        </Sheet>

        {/* ---- 表单 A-07 热点问答 ---- */}
        <Sheet
          as="button"
          type="button"
          lift
          onClick={() => go('ask')}
          no="表单 A-07"
          title="热点问答"
          sub="Q &amp; A"
          className="group col-span-12 w-full text-left lg:col-span-4"
          bodyClass="p-3.5"
        >
          <span className="flex flex-1 flex-col gap-2.5">
            <span className="flex items-start gap-2 rounded-[2px] border border-hair bg-[#fbfaf6] px-2.5 py-2">
              <span className="mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[1px] border border-[#b9c6da] bg-[#eef1f7] font-mono text-[9.5px] text-carbon">
                Q
              </span>
              <span className="text-[11.5px] leading-[1.8] text-ink">如何把收藏的视频转化为可复用的知识？</span>
            </span>
            <span className="flex items-start gap-2">
              <span className="mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[1px] border border-rule bg-[#f3f1ea] font-mono text-[9.5px] text-soft">
                A
              </span>
              <span className="text-[12px] leading-[1.85] text-soft">
                先提炼要点，整理为结构化笔记，再归入对应分组，便于后续检索与复习。
                <span className="ml-1 font-mono text-[10px] text-carbon">[1]</span>
              </span>
            </span>
            <span className="mt-auto flex items-center gap-1 pt-1 font-mono text-[10px] text-soft transition-colors group-hover:text-carbon">
              去问答
              <ArrowRight size={11} className="transition-transform duration-150 group-hover:translate-x-1" />
            </span>
          </span>
        </Sheet>

        {/* ---- 表单 A-08 常用操作 ---- */}
        <Sheet no="表单 A-08" title="常用操作" className="col-span-12 lg:col-span-4" bodyClass="p-3.5">
          <div className="flex flex-1 flex-col gap-1.5">
            {[
              ['批量整理新收藏的视频', true],
              ['为视频添加标签', false],
              ['生成分组知识摘要', false],
              ['导出知识笔记（Markdown）', false],
            ].map(([t, on]) => (
              <button
                key={t}
                type="button"
                className="cc-row flex w-full items-center gap-2.5 rounded-[2px] border border-hair bg-[#fbfaf6] px-2.5 py-2 text-left"
              >
                <Box on={on} />
                <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.7] text-ink">{t}</span>
              </button>
            ))}
          </div>
        </Sheet>

        {/* ---- 表单 A-09 快速检索 ---- */}
        <Sheet no="表单 A-09" title="快速检索" className="col-span-12 lg:col-span-4" bodyClass="p-3.5">
          <div className="flex flex-1 flex-col gap-3">
            <button
              type="button"
              onClick={() => go('search')}
              className="cc-input flex w-full items-center gap-2 rounded-[2px] px-2.5 py-2 text-left"
            >
              <Search size={13} className="shrink-0 text-faint" />
              <span className="truncate text-[12px] text-faint">搜索视频、笔记、标签…</span>
            </button>
            <div>
              <div className="cc-no mb-2">常用标签</div>
              <div className="flex flex-wrap gap-1.5">
                {['AI编程', '游戏开发', '显存', 'Three.js', 'Prompt', '知识沉淀'].map((t) => (
                  <button key={t} type="button" onClick={() => go('search')} className="cc-tag rounded-[2px] px-2 py-[2px] text-[11px] leading-[1.7]">
                    # {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-auto flex items-center gap-2 border-t border-hair pt-2.5 font-mono text-[9.5px] tracking-[0.1em] text-faint">
              <Clock size={11} className="shrink-0" />
              最近同步 2 小时前
            </div>
          </div>
        </Sheet>
      </div>

      <div className="mb-3.5 mt-8 flex items-center gap-3">
        <span className="cc-no shrink-0">MORE / 其余条目</span>
        <span aria-hidden className="cc-dash h-px min-w-[16px] flex-1" />
        <span className="shrink-0 font-mono text-[9.5px] text-faint">点击卡片进入详情</span>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} no={'表单 A-' + pad(n + 10)} onClick={() => go('item', i.id)} />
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
    <div className="animate-sheet-in">
      <PageHead
        kicker="SHEET 02 / ITEMS · 条目"
        title="条目"
        sub="共 4 条，按收藏时间倒序。每条都拆成要点、步骤、坑与金句，点开即读。"
        stamp="登记 2026-11-23"
        acts={
          <Btn onClick={() => setF('all')}>
            <RefreshCw size={12} />
            重置筛选
          </Btn>
        }
      />

      <Sheet no="表单 B-01" title="来源筛选" className="mb-5" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {opts.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setF(k)}
              className={cn(
                'flex items-center gap-1.5 rounded-[2px] border px-2.5 py-[5px] text-[11.5px] leading-[1.6] transition-colors',
                f === k
                  ? 'border-carbon bg-[#eef1f7] text-carbon'
                  : 'border-rule bg-[#fbfaf6] text-soft hover:border-[#b6afa0] hover:text-ink',
              )}
            >
              <Box on={f === k} />
              {label}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 font-mono text-[10px] text-faint">
            <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-carbon" />
            {pad(list.length)} / {pad(ITEMS.length)} 条
          </span>
        </div>
      </Sheet>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard key={i.id} i={i} no={'表单 B-' + pad(n + 2)} onClick={() => go('item', i.id)} />
        ))}
        <Sheet no="表单 B-99" title="添加收藏" sub="空白表格" bodyClass="p-3.5">
          <button
            type="button"
            className="group flex min-h-[196px] flex-1 flex-col items-center justify-center gap-3 rounded-[2px] border border-dashed border-rule px-4 transition-colors hover:border-carbon hover:bg-[#eef1f7]"
          >
            <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-rule bg-paper text-faint transition-colors group-hover:border-carbon group-hover:text-carbon">
              <Plus size={17} />
            </span>
            <span className="text-[12px] leading-[1.7] text-ink">粘贴链接</span>
            <span className="max-w-[170px] text-center text-[11px] leading-[1.8] text-faint">
              自动转写并生成结构化卡片
            </span>
          </button>
        </Sheet>
      </div>
    </div>
  )
}

/* ============================ 详情 ============================ */

function ItemPage({ item, back }) {
  return (
    <div className="animate-sheet-in">
      <PageHead
        kicker={'SHEET 03 / IT-' + pad(item.id) + ' · 详情'}
        title={item.title}
        sub={item.summary}
        stamp={'归档 ' + item.added}
        serial={'No. IT-' + pad(item.id) + '0417'}
        acts={
          <Btn onClick={back}>
            <ChevronRight size={12} className="rotate-180" />
            返回条目
          </Btn>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-6">
            <SecHead no="01 / POINTS" t="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Sheet no="表单 C-01" title="要点清单" bodyClass="p-0">
              <ol className="flex flex-1 flex-col">
                {item.points.map((pt, n) => (
                  <li
                    key={n}
                    className={cn(
                      'flex flex-1 items-start gap-3 px-3.5 py-3',
                      n < item.points.length - 1 && 'border-b border-hair',
                    )}
                  >
                    <span className="mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[1px] border border-rule bg-[#f3f1ea] font-mono text-[10px] text-carbon">
                      {pad(n + 1)}
                    </span>
                    <span className="text-[12.5px] leading-[1.85] text-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Sheet>
          </section>

          <section className="mb-6">
            <SecHead no="02 / STEPS" t="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Sheet no="表单 C-02" title="执行顺序" bodyClass="px-3.5 py-1.5">
              <ol className="relative flex flex-1 flex-col">
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex flex-1 gap-3 py-2.5">
                    {n < item.steps.length - 1 ? (
                      <span
                        aria-hidden
                        className="cc-dash-v absolute left-[9px] top-[27px] h-[calc(100%-20px)] w-px"
                      />
                    ) : null}
                    <span className="relative z-10 mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-rule bg-paper font-mono text-[9.5px] text-carbon">
                      {n + 1}
                    </span>
                    <span className="text-[12.5px] leading-[1.8] text-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </Sheet>
          </section>

          <section className="mb-6">
            <SecHead no="03 / PITFALLS" t="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <Sheet no="表单 C-03" title="避坑清单" bodyClass="p-0">
              <ul className="flex flex-1 flex-col">
                {item.pitfalls.map((p, n) => (
                  <li
                    key={n}
                    className="flex flex-1 items-start gap-2.5 border-b border-hair px-3.5 py-3 last:border-b-0"
                  >
                    <AlertTriangle size={13} className="mt-[4px] shrink-0 text-carbon" />
                    <span className="min-w-0 flex-1 text-[12.5px] leading-[1.8] text-soft">{p}</span>
                    <span className="mt-[1px] shrink-0 rounded-[1px] border border-rule px-1 py-[1px] font-mono text-[9px] text-faint">
                      PIT-{pad(n + 1)}
                    </span>
                  </li>
                ))}
              </ul>
            </Sheet>
          </section>

          <section>
            <SecHead no="04 / QUOTES" t="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            <Sheet
              no="表单 C-04"
              title="原文摘录"
              right={<span className="font-mono text-[10px] text-faint">逐字稿</span>}
              bodyClass="p-3.5"
            >
              {item.quotes.length ? (
                item.quotes.map((q) => (
                  <figure
                    key={q.text}
                    className="mb-3 rounded-[2px] border border-hair bg-[#fbfaf6] px-3.5 py-3 last:mb-0"
                  >
                    <Quote size={18} className="mb-1.5 text-carbon" />
                    <blockquote className="cc-title text-[14px] leading-[1.9]">{q.text}</blockquote>
                    <figcaption className="mt-2.5 flex items-center gap-2 font-mono text-[10px] text-faint">
                      <span aria-hidden className="cc-hr h-px w-5" />
                      {q.t}
                    </figcaption>
                  </figure>
                ))
              ) : (
                <Empty>无金句 / NO QUOTE</Empty>
              )}
            </Sheet>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <Sheet no="表单 C-05" title="封面" bodyClass="p-2.5">
            <Cover
              seed={item.id}
              platform={item.platform}
              duration={item.duration}
              className="h-[122px]"
            />
          </Sheet>

          <Sheet no="表单 C-06" title="元数据" bodyClass="px-3.5 py-1">
            <Field k="平台" v={PLAT[item.platform]} mono={false} />
            <Field k="作者" v={item.author} mono={false} />
            <Field k="时长" v={item.duration} />
            <Field k="收藏于" v={item.added} />
            <Field k="要点 / 步骤" v={pad(item.points.length) + ' / ' + pad(item.steps.length)} last />
          </Sheet>

          <Sheet no="表单 C-07" title="标签" bodyClass="px-3.5 py-3">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </Sheet>

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="cc-btn cc-btn-primary flex w-full items-center justify-center gap-1.5 rounded-[2px] px-3 py-2.5 text-[12px] no-underline"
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
    <div className="animate-sheet-in">
      <PageHead
        kicker="SHEET 04 / SEARCH · 检索"
        title="检索"
        sub="中文子串匹配，结果为原文片段，命中词直接标在句子里。"
        stamp="检索 2026-11-23"
      />

      <Sheet no="表单 D-01" title="关键词" className="mb-5" bodyClass="px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint"
            />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setSel(0)
              }}
              placeholder="输入关键词，如：显存 / 塔防 / Three.js"
              className="cc-input w-full rounded-[2px] py-2 pl-8 pr-3 text-[12.5px] leading-[1.7]"
            />
          </div>
          <Btn kind="primary">
            搜索
            <ArrowRight size={12} />
          </Btn>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="cc-no mr-1">试试</span>
          {['显存', '塔防', 'Three.js', '雾', 'NPC'].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setQ(w)
                setSel(0)
              }}
              className="cc-tag rounded-[2px] px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.7]"
            >
              {w}
            </button>
          ))}
        </div>
      </Sheet>

      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="cc-no shrink-0">{pad(hits.length)} HITS</span>
        <span className="shrink-0 text-[11px] leading-[1.7] text-faint">范围：标题 + 摘要 + 要点</span>
        <span aria-hidden className="cc-dash h-px min-w-[16px] flex-1" />
        <span className="shrink-0 font-mono text-[9.5px] text-faint">按相关度排序</span>
      </div>

      <div className="grid grid-cols-12 items-start gap-5">
        <div className="col-span-12 lg:col-span-8">
          <Sheet no="表单 D-02" title="检索结果" bodyClass="space-y-2.5 p-3">
            {hits.length ? (
              hits.map((i, n) => (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => setSel(n)}
                  className={cn(
                    'block w-full rounded-[2px] border px-3 py-2.5 text-left transition-colors',
                    sel === n
                      ? 'border-carbon bg-[#eef1f7]'
                      : 'border-hair bg-[#fbfaf6] hover:border-[#b6afa0]',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Plat p={i.platform} />
                    <span className="font-mono text-[9.5px] text-faint">{i.duration}</span>
                    <span aria-hidden className="cc-hr-solid h-px w-3" />
                    <span className="font-mono text-[9.5px] text-faint">字幕</span>
                    <span className="ml-auto flex items-center gap-1.5 font-mono text-[9.5px] text-faint">
                      {sel === n ? <span className="h-[6px] w-[6px] rounded-full bg-carbon" /> : null}
                      IT-{pad(i.id)}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-[13px] font-medium leading-[1.6] text-ink">
                    <Hit text={i.title} q={key} />
                  </span>
                  <span className="mt-1 block text-[12px] leading-[1.8] text-soft">
                    …<Hit text={snippetOf(i)} q={key} />…
                  </span>
                </button>
              ))
            ) : (
              <Empty>无匹配 / NO MATCH</Empty>
            )}
          </Sheet>

          {snippets.length ? (
            <Sheet
              no="表单 D-03"
              title="命中片段"
              sub={pad(snippets.length) + ' 段'}
              className="mt-5"
              bodyClass="p-0"
            >
              <div className="flex flex-1 flex-col">
                {snippets.map((s, n) => (
                  <div
                    key={n}
                    className="flex flex-1 items-start gap-2.5 border-b border-hair px-3.5 py-2.5 last:border-b-0"
                  >
                    <span className="mt-[2px] shrink-0 rounded-[1px] border border-rule bg-[#f3f1ea] px-1 font-mono text-[9px] text-carbon">
                      {pad(n + 1)}
                    </span>
                    <span className="min-w-0 flex-1 text-[12px] leading-[1.85] text-soft">
                      <Hit text={s.text} q={key} />
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-faint">IT-{pad(s.id)}</span>
                  </div>
                ))}
              </div>
            </Sheet>
          ) : null}
        </div>

        <aside className="col-span-12 space-y-5 lg:col-span-4">
          <Sheet no="表单 D-04" title="命中分布" bodyClass="p-0">
            <div className="flex flex-1 flex-col">
              {ITEMS.map((i, n) => {
                const c = countOf(i)
                return (
                  <div
                    key={i.id}
                    className={cn(
                      'flex items-center gap-2 px-3.5 py-2.5',
                      n < ITEMS.length - 1 && 'border-b border-hair',
                    )}
                  >
                    <Plat p={i.platform} />
                    <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-soft">
                      IT-{pad(i.id)}
                    </span>
                    <span className="w-[52px] shrink-0">
                      <Bar v={(c / maxC) * 100} tone={c ? 'carbon' : 'ink'} className="h-[6px]" />
                    </span>
                    <span
                      className={cn(
                        'w-[16px] shrink-0 text-right font-mono text-[10px]',
                        c ? 'text-carbon' : 'text-faint',
                      )}
                    >
                      {c}
                    </span>
                  </div>
                )
              })}
            </div>
          </Sheet>

          <Sheet no="表单 D-05" title="换个问法" bodyClass="space-y-1.5 p-3">
            {SUGGEST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => go('ask')}
                className="cc-row group flex w-full items-center gap-2 rounded-[2px] border border-hair bg-[#fbfaf6] px-2.5 py-1.5 text-left"
              >
                <MessageSquare size={11} className="shrink-0 text-faint" />
                <span className="min-w-0 flex-1 truncate text-[11px] leading-[1.7] text-ink">{s}</span>
                <ChevronRight
                  size={11}
                  className="shrink-0 text-faint transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </Sheet>
        </aside>
      </div>
    </div>
  )
}

/* ============================ 问答 ============================ */

function AskPage() {
  return (
    <div className="animate-sheet-in">
      <PageHead
        kicker="SHEET 05 / ASK · 问答"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；找不到依据时会直接说没有。"
        stamp="会话 2026-11-23"
        acts={
          <Btn>
            <Sparkles size={12} />
            新会话
          </Btn>
        }
      />

      <div className="max-w-[860px] space-y-5">
        {ASK.map((m, n) =>
          m.role === 'user' ? (
            <div key={n} className="flex flex-col items-end gap-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] text-faint">
                Q-{pad(QNO[n])}
                <span aria-hidden className="cc-hr-solid h-px w-3" />
                我
              </span>
              <div className="cc max-w-[560px]">
                <div className="cc-face flex flex-col px-3.5 py-2.5">
                  <p className="text-[12.5px] leading-[1.85] text-ink">{m.text}</p>
                </div>
              </div>
            </div>
          ) : (
            <Sheet
              key={n}
              no={'表单 E-' + pad(QNO[n])}
              title="答复"
              sub={m.cites.length ? '引用 ' + pad(m.cites.length) + ' 条' : '无引用'}
              right={<span className="font-mono text-[10px] text-faint">ANSWER {pad(QNO[n])}</span>}
              bodyClass="px-3.5 py-3.5"
            >
              {m.paras.map((p, k) => (
                <p key={k} className="mb-3 text-[12.5px] leading-[1.95] text-soft last:mb-0">
                  {p}
                </p>
              ))}

              {m.cites.length ? (
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="cc-no shrink-0">REFERENCES / 出处</span>
                    <span aria-hidden className="cc-dash h-px min-w-[12px] flex-1" />
                  </div>
                  <div className="space-y-1.5">
                    {m.cites.map((c) => (
                      <button
                        key={c.n}
                        type="button"
                        className="cc-row group flex w-full items-center gap-2.5 rounded-[2px] border border-hair bg-[#fbfaf6] px-2.5 py-1.5 text-left"
                      >
                        <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[1px] border border-[#b9c6da] bg-[#eef1f7] font-mono text-[10px] text-carbon">
                          {c.n}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.7] text-ink">
                          {c.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-faint">{c.t}</span>
                        <ChevronRight
                          size={12}
                          className="shrink-0 text-faint transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Stamp small>无出处 · 资料里没有</Stamp>
                  <span className="text-[11.5px] leading-[1.75] text-faint">
                    回答已明确标注「未找到依据」，不做联网补写。
                  </span>
                </div>
              )}
            </Sheet>
          ),
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <div className="relative min-w-[240px] flex-1">
            <MessageSquare
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint"
            />
            <input
              placeholder="继续追问，例如：塔防的波次数值怎么配？"
              className="cc-input w-full rounded-[2px] py-2.5 pl-8 pr-3 text-[12.5px] leading-[1.7]"
            />
          </div>
          <Btn kind="primary">
            <Send size={12} />
            发送
          </Btn>
        </div>
        <p className="font-mono text-[9.5px] leading-[1.8] tracking-[0.06em] text-faint">
          回答基于 4 条收藏 · 不联网补写 · 引用编号对应上文出处
        </p>
      </div>
    </div>
  )
}

/* ============================ 归纳 ============================ */

const TIERS = [
  { lv: '高', pct: 100 },
  { lv: '中', pct: 62 },
  { lv: '低', pct: 30 },
]

function OverviewPage() {
  return (
    <div className="animate-sheet-in">
      <PageHead
        kicker="SHEET 06 / OVERVIEW · 归纳"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02 · 组内按收藏时间倒序"
        stamp="归档 2026-11-20"
        acts={
          <>
            <Btn>
              <RefreshCw size={12} />
              重新生成
            </Btn>
            <Btn kind="primary">导出 Markdown</Btn>
          </>
        }
      />

      <Sheet no="表单 F-01" title="重复度档位" className="mb-5" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="cc-no shrink-0">重复度</span>
          {TIERS.map((t) => (
            <span key={t.lv} className="flex items-center gap-1.5">
              <span className="w-[36px] shrink-0">
                <Bar v={t.pct} tone="ink" className="h-[5px]" />
              </span>
              <span className="text-[11px] leading-[1.7] text-soft">{t.lv}</span>
            </span>
          ))}
          <span className="ml-auto shrink-0 font-mono text-[9.5px] text-faint">3 组 / 4 条</span>
        </div>
      </Sheet>

      <div className="grid grid-cols-12 gap-5">
        {GROUPS.map((g, n) => {
          const wide = n === 2
          const span = n === 0 ? 'lg:col-span-7' : n === 1 ? 'lg:col-span-5' : 'lg:col-span-12'
          return (
            <Sheet
              key={g.name}
              no={'表单 F-' + pad(n + 2)}
              title={g.name}
              sub={'G-' + pad(n + 1) + ' · 重复度 ' + TIERS[n % 3].lv}
              right={<span className="font-mono text-[10px] text-faint">{pad(g.ids.length)} ITEMS</span>}
              className={cn('col-span-12', span)}
              bodyClass="p-0"
            >
              <div
                className={cn(
                  'flex flex-1 flex-col gap-3 px-3.5 py-3',
                  wide && 'lg:flex-row lg:items-center lg:gap-5',
                )}
              >
                <div
                  className={cn(
                    'flex items-start gap-2 rounded-[2px] border border-hair bg-[#fbfaf6] px-2.5 py-2',
                    wide && 'lg:w-[38%] lg:shrink-0',
                  )}
                >
                  <span className="mt-[1px] shrink-0 rounded-[1px] border border-[#b9c6da] bg-[#eef1f7] px-1 py-[1px] font-mono text-[9px] tracking-[0.1em] text-carbon">
                    建议
                  </span>
                  <span className="text-[11.5px] leading-[1.8] text-soft">{g.why}</span>
                </div>

                <div className="flex flex-1 flex-col justify-center">
                  {g.ids.map((id, k) => {
                    const it = ITEMS.find((x) => x.id === id)
                    return (
                      <button
                        key={id}
                        type="button"
                        className={cn(
                          'cc-row group flex flex-1 items-center gap-2.5 py-2 text-left',
                          k < g.ids.length - 1 && 'border-b border-hair',
                        )}
                      >
                        <span className="w-[38px] shrink-0 font-mono text-[9.5px] text-faint">
                          IT-{pad(id)}
                        </span>
                        <Plat p={it.platform} />
                        <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.7] text-ink transition-colors group-hover:text-carbon">
                          {it.title}
                        </span>
                        <span className="shrink-0 font-mono text-[9.5px] text-faint">{it.duration}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </Sheet>
          )
        })}
      </div>

      <Sheet no="表单 F-05" title="归纳说明" className="mt-5" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-1.5">
            <Box on />
            <span className="text-[11.5px] leading-[1.8] text-soft">3 组 / 4 条已归档</span>
          </span>
          <span aria-hidden className="cc-hr-solid hidden h-px w-4 sm:block" />
          <span className="text-[11.5px] leading-[1.8] text-soft">
            仅依据收藏内容归纳，不联网补写；重新生成会覆盖当前分组。
          </span>
          <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-faint">
            GENERATED 2026-11-20 14:02
          </span>
        </div>
      </Sheet>
    </div>
  )
}

/* ============================ 任务 ============================ */

function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <div className="animate-sheet-in">
      <PageHead
        kicker="SHEET 07 / TASKS · 任务"
        title="任务"
        sub="队列里 1 个运行中、1 个失败；失败任务可单独重试，不影响已完成项。"
        stamp="队列 2026-11-23"
        acts={
          <Btn kind="primary">
            <RefreshCw size={12} />
            重试失败
          </Btn>
        }
      />

      <div className="grid grid-cols-12 gap-5">
        <Sheet no="表单 G-01" title="队列概览" className="col-span-12 lg:col-span-7" bodyClass="p-3.5">
          <div className="grid grid-cols-3 divide-x divide-hair">
            {[
              [pad(ok), '完成', false],
              [pad(run), '运行中', false],
              [pad(fail), '失败', true],
            ].map(([n, l, off]) => (
              <div key={l} className="px-2 py-1 text-center first:pl-0 last:pr-0">
                <Num off={off} className="block text-[30px]">
                  {n}
                </Num>
                <div className="mt-1.5 text-[11px] leading-[1.6] text-faint">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-4">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] text-faint">
              <span>总进度</span>
              <span>62%</span>
            </div>
            <Bar v={62} />
          </div>
        </Sheet>

        <Sheet no="表单 G-02" title="流水线" className="col-span-12 lg:col-span-5" bodyClass="p-3.5">
          <div className="flex flex-1 flex-col justify-between gap-2.5">
            {[
              ['同步收藏夹', '完成', true, 100],
              ['转写音频', '完成', true, 100],
              ['抽帧 OCR', '运行中', false, 62],
              ['生成卡片', '排队', false, 0],
            ].map(([k, v, done, pct]) => (
              <div key={k} className="flex items-center gap-2">
                <Box on={done} />
                <span className="text-[11.5px] leading-[1.7] text-ink">{k}</span>
                <span className="ml-auto w-[70px] shrink-0">
                  <Bar v={pct} tone={done ? 'ink' : 'carbon'} className="h-[6px]" />
                </span>
                <span className="w-[38px] shrink-0 text-right font-mono text-[9.5px] text-faint">{v}</span>
              </div>
            ))}
          </div>
        </Sheet>
      </div>

      <Sheet
        no="表单 G-03"
        title="任务队列"
        sub={pad(TASKS.length) + ' 项'}
        className="mt-5"
        bodyClass="p-0"
      >
        <div className="flex flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-rule px-3.5 py-1.5">
            <span className="cc-no w-[24px] shrink-0">✓</span>
            <span className="cc-no min-w-0 flex-1">任务名称</span>
            <span className="cc-no hidden w-[46px] shrink-0 sm:block">编号</span>
            <span className="cc-no w-[120px] shrink-0">进度</span>
            <span className="cc-no w-[62px] shrink-0 text-right">状态</span>
          </div>
          {TASKS.map((t, n) => {
            const S = TASK_STATUS[t.s]
            return (
              <div
                key={n}
                className="cc-row flex items-center gap-3 border-b border-hair px-3.5 py-3 last:border-b-0"
              >
                <span className="flex w-[24px] shrink-0 justify-center">
                  <Box on={S.on} />
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="min-w-0 truncate text-[12.5px] leading-[1.7] text-ink">{t.n}</span>
                  {t.s === 'fail' ? (
                    <span className="shrink-0 rounded-[1px] border border-rule px-1 py-[1px] font-mono text-[9px] text-soft">
                      可重试
                    </span>
                  ) : null}
                </span>
                <span className="hidden w-[46px] shrink-0 font-mono text-[9.5px] text-faint sm:block">
                  T-{pad(n + 1)}
                </span>
                <span className="w-[120px] shrink-0">
                  <Bar v={t.p} tone={t.s === 'ok' ? 'ink' : 'carbon'} />
                </span>
                <span className="w-[62px] shrink-0 text-right font-mono text-[10px] text-soft">{t.m}</span>
              </div>
            )
          })}
        </div>
      </Sheet>

      <Sheet no="表单 G-04" title="备注" className="mt-5" bodyClass="px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Clock size={13} className="shrink-0 text-carbon" />
          <span className="text-[11.5px] leading-[1.8] text-soft">
            失败任务可单独重试，不影响已完成项；重试会复用已转写的字幕，不重复消耗额度。
          </span>
          <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-faint">
            QUEUE 04 / 04
          </span>
        </div>
      </Sheet>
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
    <div className="min-h-screen font-sans text-ink">
      {/* 左侧固定侧栏 */}
      <aside className="side-grain fixed inset-y-0 left-0 z-30 flex w-[216px] flex-col border-r border-rule">
        <span aria-hidden className="cc-edge absolute inset-y-0 right-0 w-[3px]" />

        <div className="border-b border-rule px-3.5 py-3.5">
          <div className="flex items-center gap-2.5">
            <SheetMark className="shrink-0" />
            <span className="min-w-0">
              <span className="cc-title block truncate text-[14px] font-bold leading-tight">
                收藏夹知识库
              </span>
              <span className="cc-no mt-[3px] block">BOOKMARK KB</span>
            </span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-3">
          <nav className="space-y-1 px-2.5">
            {NAV.map(({ key, label, En, Icon, no }) => {
              const on = isActive(key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => go(key)}
                  className={cn(
                    'cc-nav group flex w-full items-center gap-2.5 rounded-r-[3px] py-2 pl-2.5 pr-2 text-left',
                    on && 'cc-nav-on',
                  )}
                >
                  <span
                    className={cn(
                      'w-[16px] shrink-0 font-mono text-[9.5px]',
                      on ? 'text-carbon' : 'text-faint',
                    )}
                  >
                    {no}
                  </span>
                  <Icon size={14} className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-medium leading-tight">{label}</span>
                    <span
                      className={cn(
                        'mt-[2px] block font-mono text-[9px] tracking-[0.14em]',
                        on ? 'text-carbon/70' : 'text-faint',
                      )}
                    >
                      {En}
                    </span>
                  </span>
                  <ArrowRight
                    size={12}
                    className={cn(
                      'shrink-0 -translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100',
                      on ? 'text-carbon' : 'text-soft',
                    )}
                  />
                </button>
              )
            })}
          </nav>

          <div className="my-auto px-3.5 py-4">
            <div className="relative">
              <SheetStack />
              <Nib className="absolute -bottom-2 -right-2 rotate-[10deg]" />
            </div>
            <p className="cc-no mt-2 text-center">CARBON COPY · 复写纸</p>
          </div>
        </div>

        <div className="border-t border-rule p-3">
          <Sheet no="表单 S-01" title="本地状态" bodyClass="px-3 py-2.5">
            <div className="flex items-center justify-between font-mono text-[9.5px] text-soft">
              <span>4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1">
                <span className="h-[6px] w-[6px] rounded-full bg-carbon" />
                在线
              </span>
            </div>
            <div className="mt-2">
              <Bar v={62} />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[8.5px] tracking-[0.1em] text-faint">
              <span>QUEUE</span>
              <span>62%</span>
            </div>
          </Sheet>
          <div className="mt-3 flex items-center gap-2 px-0.5">
            <Clip className="h-[20px] w-[11px] shrink-0 -rotate-[8deg]" />
            <span className="cc-no leading-[1.7]">
              U4 / CARBON
              <br />
              EDITION
            </span>
            <Slashes className="ml-auto" />
          </div>
        </div>
      </aside>

      {/* 主区 */}
      <main className="ml-[216px]">
        <div className="mx-auto max-w-[1120px] px-8 pb-20 pt-7">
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
