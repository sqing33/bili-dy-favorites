import React, { useState } from 'react'
import {
  ArrowRight, Check, ChevronRight, RefreshCw, Search, Send, X,
} from 'lucide-react'
import { ITEMS, ASK, GROUPS, TASKS } from '../data.js'
import { cn } from '../lib/utils'
import {
  LINES, PLAT, lineOf, LineBadge, StationDot, Btn, PageHead, SectionHead, Tag,
} from './transit.jsx'

/* ---------------- 检索 ---------------- */

const QUICK = ['', '显存', '碰撞', '雾效', 'NPC']

function Hi({ text, q }) {
  if (!q) return text
  const idx = text.indexOf(q)
  if (idx < 0) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded-[2px] bg-[#dff1ec] px-0.5 text-ink">{q}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}

export function SearchPage({ go }) {
  const [q, setQ] = useState('')
  const hits = ITEMS.filter((i) => {
    if (!q) return true
    const pool = [i.title, i.summary, i.author, ...i.tags, ...i.points, ...i.pitfalls, ...i.quotes.map((x) => x.text)].join(' ')
    return pool.toLowerCase().includes(q.toLowerCase())
  })

  return (
    <>
      <PageHead
        title="检索"
        sub="中文子串匹配 · 结果为原文片段，点按站点可回看"
        tone="green"
        code="L3"
        en="SEARCH / 沿线检索"
        acts={<Btn size="sm"><Search size={12} />字幕索引</Btn>}
      />

      <div className="mb-3 flex items-stretch gap-2">
        <div className="relative flex flex-1 items-center rounded-[3px] border border-hair bg-white transition-colors focus-within:border-[#2a9d8f]">
          <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[6px] rounded-l-[3px]" style={{ background: LINES.green.hex }} />
          <Search size={14} className="ml-4 mr-2.5 shrink-0 text-ink-mute" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词：显存 / 碰撞 / 雾效 / NPC"
            aria-label="检索关键词"
            className="h-11 w-full min-w-0 bg-transparent pr-2 text-[13px] text-ink outline-none placeholder:text-[#a3a099]"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="清空"
              className="mr-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-[#f2f0ea] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
            >
              <X size={12} />
            </button>
          )}
        </div>
        <Btn variant="solid" size="lg">查询</Btn>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">常用站名</span>
        {QUICK.map((k) => {
          const active = q === k
          return (
            <button
              key={k || 'all'}
              type="button"
              onClick={() => setQ(k)}
              className={cn(
                'inline-flex h-6 items-center rounded-[2px] border px-2 font-mono text-[10px] transition-colors',
                active ? 'border-ink bg-ink text-white' : 'border-hair bg-white text-ink-mute hover:border-[#c9c5bb] hover:text-ink active:translate-y-px',
              )}
            >
              {k ? `# ${k}` : '全部'}
            </button>
          )
        })}
      </div>

      <div className="mb-3 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-mute">
        <span>到站 {hits.length} / {ITEMS.length}</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        <span>按相关度 / 时间</span>
      </div>

      <article className="relative overflow-hidden rounded-[3px] border border-hair bg-white">
        <div className="flex items-center gap-3 border-b border-hair bg-[#fbfaf7] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
          <span className="w-[34px] shrink-0">线路</span>
          <span>站名 / 片段</span>
          <span className="ml-auto hidden sm:inline">收藏于</span>
        </div>
        {hits.length ? hits.map((i, n) => {
          const pp = PLAT[i.platform]
          const l = lineOf(pp.tone)
          return (
            <button
              key={i.id}
              type="button"
              onClick={() => go('item', i.id)}
              className="group flex w-full items-start gap-3 border-b border-hair px-5 py-4 text-left transition-colors duration-200 last:border-0 hover:bg-[#fbfaf7] active:bg-[#f3f0e9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink/15"
            >
              <div className="flex w-[34px] shrink-0 flex-col items-center gap-1.5 self-stretch">
                <LineBadge code={pp.code} tone={pp.tone} size="sm" />
                {n < hits.length - 1 && (
                  <span aria-hidden="true" className="w-px flex-1 bg-[#e7e3db]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-[9px] w-[9px] shrink-0 rounded-full border-[2.5px] bg-white"
                    style={{ borderColor: l.hex }}
                  />
                  <span className="truncate text-[13px] font-medium text-ink">{i.title}</span>
                  <ArrowRight size={12} className="ml-auto shrink-0 text-[#c9c5bb] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink-soft" />
                </div>
                <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.8] text-ink-soft">
                  …<Hi text={i.points[0]} q={q} />…
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-ink-mute">
                  <span>{i.duration}</span><span aria-hidden="true">·</span>
                  <span>字幕 03:12</span><span aria-hidden="true">·</span>
                  <span>{i.tags[0]}</span>
                  <span className="rounded-[2px] border border-hair bg-white px-1 py-[1px] text-[10px]">{i.tags[1]}</span>
                </div>
              </div>
              <span className="hidden shrink-0 pt-0.5 font-mono text-[10px] text-ink-mute sm:block">{i.added}</span>
            </button>
          )
        }) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[#c9c5bb] bg-white">
              <span className="h-[3px] w-[3px] rounded-full bg-[#c9c5bb]" />
            </span>
            <div>
              <div className="text-[13px] font-medium text-ink">无到站记录</div>
              <p className="mt-1 font-mono text-[10.5px] text-ink-mute">换一个关键词 · 或去「条目」逐站查看</p>
            </div>
          </div>
        )}
      </article>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function withRefs(text) {
  return text.split(/(\[\d+\])/g).map((part, i) =>
    /^\[\d+\]$/.test(part) ? (
      <sup key={i} className="ml-0.5 align-super font-mono text-[10px] font-semibold" style={{ color: LINES.purple.hex }}>
        {part}
      </sup>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  )
}

export function AskPage() {
  return (
    <>
      <PageHead
        title="问答"
        sub="答案只依据你的收藏 · 每一条都标出出处"
        tone="purple"
        code="L5"
        en="ASK / 换乘问答"
        acts={<Btn size="sm">新会话</Btn>}
      />

      <div className="max-w-[780px]">
        <div className="relative pl-8">
          <span aria-hidden="true" className="absolute bottom-8 left-[7px] top-4 w-[3px] rounded-full" style={{ background: LINES.purple.hex, opacity: .25 }} />

          {ASK.map((m, n) => {
            const isUser = m.role === 'user'
            const qn = Math.floor(n / 2) + 1
            return (
              <div key={n} className="relative mb-6 last:mb-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[32px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-[3px] bg-white',
                    isUser ? 'border-ink' : 'border-[#7b5ea7]',
                  )}
                >
                  {!isUser && <span className="h-[3px] w-[3px] rounded-full" style={{ background: LINES.purple.hex }} />}
                </span>
                <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                  <span className={isUser ? 'text-ink-soft' : 'text-[#5d4680]'}>
                    {isUser ? `Q${qn} / YOU` : `A${qn} / 收藏库`}
                  </span>
                  <span aria-hidden="true" className="h-px w-5 bg-hair" />
                  {!isUser && <span>依据 {m.cites.length} 条</span>}
                </div>

                {isUser ? (
                  <p className="text-[13.5px] font-medium leading-[1.85] text-ink">{m.text}</p>
                ) : (
                  <div className="relative overflow-hidden rounded-[3px] border border-hair bg-white p-4">
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px]" style={{ background: LINES.purple.hex, opacity: .55 }} />
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-2.5 text-[13px] leading-[1.9] text-ink-soft last:mb-0">
                        {withRefs(p)}
                      </p>
                    ))}

                    {m.cites.length ? (
                      <div className="mt-3 border-t border-hair pt-3">
                        <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
                          接驳 / 出处<span aria-hidden="true" className="h-px flex-1 bg-hair" />
                        </div>
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {m.cites.map((c) => {
                            const it = ITEMS.find((x) => x.title === c.title)
                            const pp = it ? PLAT[it.platform] : PLAT.bili
                            const l = lineOf(pp.tone)
                            return (
                              <div
                                key={c.n}
                                className="flex items-center gap-2 rounded-[2px] border border-hair bg-[#fbfaf7] px-2 py-1.5 text-[11.5px] transition-colors duration-200 hover:border-[#cfcabf] hover:bg-white"
                              >
                                <span
                                  className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border-[2px] bg-white font-mono text-[10px] font-semibold"
                                  style={{ borderColor: l.hex, color: l.ink }}
                                >
                                  {c.n}
                                </span>
                                <LineBadge code={pp.code} tone={pp.tone} size="sm" />
                                <span className="truncate text-ink-soft">{c.title}</span>
                                <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute">{c.t}</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center gap-2 rounded-[2px] border border-dashed border-[#d5d1c7] px-3 py-2 font-mono text-[10px] text-ink-mute">
                        <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full border-2 border-[#b9b5aa]" />
                        无出处 · 资料里没有 · 建议补一条视频
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          <div className="relative mt-7 flex items-stretch gap-2">
            <span aria-hidden="true" className="absolute -left-[31px] top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full border-[3px] border-white" style={{ background: LINES.purple.hex }} />
            <div className="relative flex flex-1 items-center rounded-[3px] border border-hair bg-white transition-colors focus-within:border-[#7b5ea7]">
              <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[4px] rounded-l-[3px]" style={{ background: LINES.purple.hex, opacity: .7 }} />
              <input
                placeholder="继续追问：比如「塔防的波次怎么配」"
                aria-label="追问内容"
                className="h-11 w-full rounded-[3px] bg-transparent pl-4 pr-3 text-[13px] text-ink outline-none placeholder:text-[#a3a099]"
              />
            </div>
            <Btn variant="solid" size="lg"><Send size={13} />发送</Btn>
          </div>
          <p className="mt-2 pl-1 text-[12.5px] leading-[1.7] text-ink-mute">
            只依据收藏内容；没有依据时会直接说明。
          </p>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GROUP_TONES = ['green', 'purple', 'yellow']

function GroupTopLine({ tone }) {
  const l = lineOf(tone)
  return (
    <div aria-hidden="true" className="relative h-[6px] w-full shrink-0" style={{ background: l.hex }}>
      {[72, 84].map((p) => (
        <span key={p} className="absolute top-1/2 h-[10px] w-[2px] -translate-y-1/2 bg-white/60" style={{ left: `${p}%` }} />
      ))}
      <span className="absolute -top-[4px] left-4 h-[14px] w-[14px] rounded-full border-[3px] border-ink bg-white">
        <span className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: l.hex }} />
      </span>
      <ArrowRight size={14} strokeWidth={3} className="absolute -top-[4px] right-2 text-white" />
    </div>
  )
}

function GroupCard({ g, n, wide = false, go }) {
  const tone = GROUP_TONES[n % 3]
  const l = lineOf(tone)

  const rows = (
    <div className="relative flex flex-1 flex-col justify-center">
      <span aria-hidden="true" className="absolute bottom-5 left-[10px] top-5 w-[2px] rounded-full" style={{ background: l.hex, opacity: .3 }} />
      {g.ids.map((id, k) => {
        const it = ITEMS.find((x) => x.id === id)
        const pp = PLAT[it.platform]
        return (
          <button
            key={id}
            type="button"
            onClick={() => go('item', id)}
            className="relative flex w-full items-center gap-2.5 rounded-[2px] px-1 py-2 text-left transition-colors duration-200 hover:bg-[#fbfaf7] active:bg-[#f3f0e9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15"
          >
            <span
              aria-hidden="true"
              className="relative z-10 flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full border-[2.5px] bg-white"
              style={{ borderColor: l.hex }}
            >
              <span className="h-[3px] w-[3px] rounded-full" style={{ background: l.hex }} />
            </span>
            <span className="w-4 shrink-0 font-mono text-[10px] text-ink-mute">{String(k + 1).padStart(2, '0')}</span>
            <LineBadge code={pp.code} tone={pp.tone} size="sm" />
            <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">{it.title}</span>
            <span className="shrink-0 font-mono text-[10px] text-ink-mute">{it.duration}</span>
            <ChevronRight size={12} className="shrink-0 text-[#c9c5bb] transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        )
      })}
    </div>
  )

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[3px] border border-hair bg-white transition-colors duration-200 hover:border-[#cfcabf]">
      <GroupTopLine tone={tone} />
      <div className={cn(wide ? 'grid flex-1 gap-5 px-5 pb-4 pt-4 lg:grid-cols-[1.02fr_1fr]' : 'flex flex-1 flex-col px-5 pb-4 pt-4')}>
        <div>
          <div className="flex items-center gap-2">
            <LineBadge code={`G${n + 1}`} tone={tone} size="sm" />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">GROUP {n + 1}</span>
            <span className="ml-auto font-mono text-[10px] text-ink-mute">{g.ids.length} 站</span>
          </div>
          <h2 className="mt-2 text-[15px] font-bold leading-[1.5] text-ink">{g.name}</h2>
          <p className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">{g.one_line}</p>
          <div className="mt-3 flex gap-2 rounded-[2px] border-l-[4px] bg-[#fbf8ee] px-3 py-2 text-[12px] leading-[1.75] text-[#5a4a22]" style={{ borderLeftColor: LINES.yellow.hex }}>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] opacity-70">调度</span>
            <span>{g.why}</span>
          </div>
        </div>
        <div className={cn(wide ? 'border-t border-dashed border-hair pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0' : 'mt-3 flex flex-1 flex-col')}>
          {rows}
        </div>
      </div>
    </article>
  )
}

export function OverviewPage({ go }) {
  return (
    <>
      <PageHead
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 生成于 2026-11-20 14:02"
        tone="green"
        code="L3"
        en="CLUSTER / 归纳"
        acts={
          <>
            <Btn size="sm"><RefreshCw size={12} />重新生成</Btn>
            <Btn size="sm">导出 Markdown</Btn>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
        <span>3 组 / 4 条</span>
        <span aria-hidden="true" className="h-px flex-1 bg-hair" />
        {GROUPS.map((g, n) => (
          <span key={g.name} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-[3px] w-4 rounded-full" style={{ background: LINES[GROUP_TONES[n]].hex }} />
            G{n + 1}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        <GroupCard g={GROUPS[0]} n={0} wide go={go} />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <GroupCard g={GROUPS[1]} n={1} go={go} />
          <GroupCard g={GROUPS[2]} n={2} go={go} />
        </div>
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function StatTile({ label, value, tone, code, foot }) {
  const l = lineOf(tone)
  return (
    <div className="relative overflow-hidden rounded-[3px] border border-hair bg-white p-4 pt-5">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[6px]" style={{ background: l.hex }}>
        {[34, 58, 82].map((p) => (
          <span key={p} className="absolute top-1/2 h-[9px] w-[2px] -translate-y-1/2 bg-white/60" style={{ left: `${p}%` }} />
        ))}
      </div>
      <div className="flex items-end justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">{label}</div>
          <div className="mt-1.5 text-[28px] font-semibold leading-none tabular-nums text-ink">{value}</div>
        </div>
        <LineBadge code={code} tone={tone} size="sm" />
      </div>
      <div className="mt-3 flex items-center gap-2 font-mono text-[10px] text-ink-mute">
        <span aria-hidden="true" className="h-[2px] w-5 bg-hair" />{foot}
      </div>
    </div>
  )
}

function TaskRow({ t, n }) {
  const done = t.s === 'ok'
  const running = t.s === 'run'
  const failed = t.s === 'fail'
  const tone = done ? 'green' : failed ? 'red' : 'yellow'
  const l = lineOf(tone)
  const state = done
    ? { label: '已完成', color: '#1f7a6f' }
    : running
      ? { label: '运行中', color: '#8a6a1f' }
      : { label: '中断', color: '#b23b3b' }

  return (
    <div className="group border-b border-hair px-5 py-4 transition-colors duration-200 last:border-0 hover:bg-[#fbfaf7]">
      <div className="mb-2.5 flex items-center gap-2.5">
        <LineBadge code={`T${n + 1}`} tone={tone} size="sm" />
        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">{t.n}</span>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: state.color }}>
          {done && <Check size={11} strokeWidth={3} />}
          {failed && <X size={11} strokeWidth={3} />}
          {running && <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full animate-ping2" style={{ background: l.hex }} />}
          {state.label}
        </span>
        <span className="w-[70px] shrink-0 text-right font-mono text-[10.5px] tabular-nums text-ink-mute">{t.m}</span>
      </div>

      <div className="relative mx-0.5 h-[6px] rounded-full bg-[#efede7]">
        {failed && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full"
            style={{ background: 'repeating-linear-gradient(90deg, #c43d3d 0 9px, transparent 9px 16px)', opacity: .45 }}
          />
        )}
        {!failed && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ width: `${t.p}%`, background: l.hex }}
          />
        )}
        {[33, 66].map((p) => (
          <span
            key={p}
            aria-hidden="true"
            className="absolute top-1/2 h-[10px] w-[2px] -translate-y-1/2 bg-white/70"
            style={{ left: `${p}%` }}
          />
        ))}
        {[0, 33, 66, 100].map((p) => (
          <span
            key={p}
            aria-hidden="true"
            className="absolute top-1/2 h-[12px] w-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] bg-white"
            style={{ left: `${p}%`, borderColor: p === 100 && done ? '#171717' : l.hex }}
          />
        ))}
        {running && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 flex h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-ink bg-white animate-ping2"
            style={{ left: `${t.p}%` }}
          >
            <span className="h-[3px] w-[3px] rounded-full" style={{ background: l.hex }} />
          </span>
        )}
        {failed && (
          <span
            aria-hidden="true"
            className="absolute left-[40%] top-1/2 flex h-[17px] w-[17px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[2.5px] border-[#c43d3d] bg-white"
          >
            <X size={9} className="text-[#b23b3b]" strokeWidth={3} />
          </span>
        )}
      </div>
    </div>
  )
}

export function TasksPage() {
  return (
    <>
      <PageHead
        title="任务"
        sub="队列 1 个运行中，1 个失败 · 后台服务正常"
        tone="yellow"
        code="L4"
        en="SERVICE / 任务"
        acts={<Btn size="sm"><RefreshCw size={12} />重试失败</Btn>}
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="已完成 / DONE" value="02" tone="green" code="OK" foot="已建线路 2 条" />
        <StatTile label="运行中 / LIVE" value="01" tone="yellow" code="RUN" foot="在建 62%" />
        <StatTile label="中断 / HOLD" value="01" tone="red" code="ERR" foot="待调度 1 条" />
      </div>

      <article className="relative overflow-hidden rounded-[3px] border border-hair bg-white">
        <div className="flex items-center gap-3 border-b border-hair bg-[#fbfaf7] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
          <span>发车信息 / SERVICE BOARD</span>
          <span aria-hidden="true" className="h-px flex-1 bg-hair" />
          <span>自动刷新 · 30s</span>
        </div>
        {TASKS.map((t, n) => <TaskRow key={n} t={t} n={n} />)}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hair bg-[#fbfaf7] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[9px] w-[9px] rounded-full border-[2.5px] border-[#2a9d8f] bg-white" />已建
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[9px] w-[9px] rounded-full border-[2.5px] border-[#e9c46a] bg-white" />在建
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[9px] w-[9px] rounded-full border-[2.5px] border-[#c43d3d] bg-white" />中断
          </span>
          <span className="ml-auto">QUEUE / 4</span>
        </div>
      </article>
    </>
  )
}
