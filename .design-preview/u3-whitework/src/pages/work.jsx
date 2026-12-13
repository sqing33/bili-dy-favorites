import React, { useState } from 'react'
import {
  ArrowRight, ChevronRight, Search, MessageSquare, Send, Sparkles,
  RefreshCw, Clock, Check, Quote, AlertTriangle,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, SecHead, Tag, Plat, Bar, Cover, Hem, Draw, Knot, Satin, pad,
} from '../components/linen.jsx'
import { Hit, StatusMark, TASK_STATUS, PLAT } from '../components/parts.jsx'

/* ============================================================
   检索
   ============================================================ */
const SUGGEST = ['碰撞检测怎么写更省事？', '塔防波次数值怎么配？', '显存不够先降什么？']

export function SearchPage({ go }) {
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
    <div className="ww-in">
      <PageHead
        kicker="SHEET 04 / SEARCH"
        title="检索"
        sub="中文子串匹配，结果为原文片段，命中词用一道白色缎面绣线标在句子下面。"
      />

      <Card tab="QUERY" sub="关键词" className="mb-5" bodyClass="px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={15}
              strokeWidth={2.2}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setSel(0)
              }}
              placeholder="输入关键词，如：显存 / 塔防 / Three.js"
              className="ww-input w-full py-2.5 pl-10 pr-3.5 text-[13px] leading-[1.7] text-ink"
            />
          </div>
          <Btn kind="sage">
            搜索
            <ArrowRight size={13} />
          </Btn>
        </div>
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10.5px] tracking-[0.16em] text-ink-3">试试</span>
          {['显存', '塔防', 'Three.js', '雾', 'NPC'].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setQ(w)
                setSel(0)
              }}
              className="ww-chip px-2.5 py-[2px] text-[11px] leading-[1.6] text-ink-2 transition-colors duration-150 hover:bg-[#fbf7ef]"
            >
              {w}
            </button>
          ))}
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="ww-chip-fill ww-raise-sm px-2.5 py-[3px] text-[10.5px] font-semibold tracking-[0.16em] text-ink-2">
          {pad(hits.length)} HITS
        </span>
        <span className="text-[11px] leading-[1.7] text-ink-3">范围：标题 + 摘要 + 要点</span>
        <Satin className="min-w-[16px] flex-1" />
        <span className="text-[10.5px] tracking-[0.1em] text-ink-3">按相关度排序</span>
      </div>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 lg:col-span-8">
          <Card tab="RESULTS" sub="检索结果" bodyClass="gap-3 p-3.5">
            {hits.length ? (
              hits.map((i, n) => (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => setSel(n)}
                  className={cn(
                    'block w-full rounded-[14px] px-3.5 py-3 text-left transition-all duration-150',
                    sel === n
                      ? 'ww-card'
                      : 'border border-transparent hover:border-[rgba(146,134,108,.28)] hover:bg-[#faf6ee]',
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Plat p={i.platform} />
                    <span className="text-[10.5px] tracking-[0.08em] text-ink-3">{i.duration}</span>
                    <Knot />
                    <span className="text-[10.5px] tracking-[0.08em] text-ink-3">字幕</span>
                    <span className="ml-auto flex items-center gap-2 text-[10.5px] tracking-[0.08em] text-ink-3">
                      {sel === n ? <Knot /> : null}
                      IT-{pad(i.id)}
                    </span>
                  </div>
                  <div className="ww-raise-sm mt-2 text-[13.5px] font-semibold leading-[1.6] text-ink">
                    <Hit text={i.title} q={key} />
                  </div>
                  <div className="mt-1.5 text-[12px] leading-[1.85] text-ink-2">
                    …<Hit text={snippetOf(i)} q={key} />…
                  </div>
                </button>
              ))
            ) : (
              <div className="flex items-center justify-center rounded-[14px] border border-dashed border-[rgba(146,134,108,.45)] px-4 py-12">
                <span className="text-[11px] tracking-[0.16em] text-ink-3">无匹配 / NO MATCH</span>
              </div>
            )}
          </Card>

          {snippets.length ? (
            <Card
              tab="SNIPPETS"
              sub={'命中片段 — ' + pad(snippets.length)}
              className="mt-4"
              bodyClass="p-0"
            >
              {snippets.map((s, n) => (
                <div key={n} className="ww-row">
                  <div className="flex items-start gap-3 px-4 py-3">
                    <span className="ww-chip ww-serif mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[10px] font-semibold text-ink-2">
                      {pad(n + 1)}
                    </span>
                    <span className="min-w-0 flex-1 text-[12px] leading-[1.85] text-ink-2">
                      <Hit text={s.text} q={key} />
                    </span>
                    <span className="shrink-0 text-[10.5px] tracking-[0.08em] text-ink-3">
                      IT-{pad(s.id)}
                    </span>
                  </div>
                  {n < snippets.length - 1 ? <Draw className="mx-4" /> : null}
                </div>
              ))}
            </Card>
          ) : null}
        </div>

        <aside className="col-span-12 space-y-4 lg:col-span-4">
          <Card tab="HIT MAP" sub="命中分布" bodyClass="p-0">
            {ITEMS.map((i, n) => {
              const c = countOf(i)
              return (
                <div key={i.id} className="ww-row">
                  <div className="flex items-center gap-2.5 px-4 py-3">
                    <Plat p={i.platform} />
                    <span className="min-w-0 flex-1 truncate text-[10.5px] tracking-[0.08em] text-ink-3">
                      IT-{pad(i.id)}
                    </span>
                    <span className="ww-well h-[9px] w-[54px] shrink-0 overflow-hidden rounded-full">
                      <span
                        className="ww-satin block h-full rounded-full transition-all duration-300"
                        style={{ width: (c / maxC) * 100 + '%' }}
                      />
                    </span>
                    <span
                      className={cn(
                        'w-[14px] shrink-0 text-right text-[11px] font-semibold',
                        c ? 'text-ink' : 'text-ink-3',
                      )}
                    >
                      {c}
                    </span>
                  </div>
                  {n < ITEMS.length - 1 ? <Draw className="mx-4" /> : null}
                </div>
              )
            })}
          </Card>

          <Card tab="SUGGEST" sub="换个问法" bodyClass="gap-2 p-3.5">
            {SUGGEST.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => go('ask')}
                className="ww-row group flex w-full items-center gap-2.5 rounded-[12px] border border-[rgba(146,134,108,.24)] px-3 py-2 text-left hover:bg-[#faf6ee]"
              >
                <MessageSquare size={12} strokeWidth={2.2} className="shrink-0 text-ink-3" />
                <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.6] text-ink-2">{s}</span>
                <ChevronRight
                  size={12}
                  className="shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </Card>

          <Card tab="LEGEND" sub="命中标记" bodyClass="gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="ww-hit shrink-0 text-[12px]">显存</span>
              <span className="text-[11px] leading-[1.7] text-ink-3">白色缎面绣下划线 = 命中词</span>
            </div>
            <Draw />
            <div className="flex items-center gap-3">
              <Satin className="w-10 shrink-0" />
              <span className="text-[11px] leading-[1.7] text-ink-3">缎面绣短棒 = 片段分隔</span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* ============================================================
   问答
   ============================================================ */
const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

export function AskPage() {
  return (
    <div className="ww-in">
      <PageHead
        kicker="SHEET 05 / ASK"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；找不到依据时会直接说没有。"
        acts={
          <Btn>
            <Sparkles size={13} />
            新会话
          </Btn>
        }
      />

      <div className="max-w-[840px] space-y-4">
        {ASK.map((m, n) =>
          m.role === 'user' ? (
            <div key={n} className="flex flex-col items-end gap-2">
              <span className="flex items-center gap-2 text-[10.5px] tracking-[0.16em] text-ink-3">
                Q-{pad(QNO[n])}
                <Satin className="w-7" />
                我
              </span>
              <div className="ww-well max-w-[580px] rounded-[16px] px-4 py-3">
                <p className="text-[13px] leading-[1.85] text-ink">{m.text}</p>
              </div>
            </div>
          ) : (
            <Card
              key={n}
              tab={'ANSWER ' + pad(QNO[n])}
              sub={m.cites.length ? '引用 ' + pad(m.cites.length) + ' 条' : '无引用'}
              bodyClass="px-4 py-4"
            >
              {m.paras.map((p, k) => (
                <p key={k} className="mb-3.5 text-[13px] leading-[1.95] text-ink-2 last:mb-0">
                  {p}
                </p>
              ))}

              {m.cites.length ? (
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center gap-2.5">
                    <span className="text-[10.5px] tracking-[0.18em] text-ink-3">REFERENCES</span>
                    <Satin className="min-w-[16px] flex-1" />
                  </div>
                  <div className="space-y-2">
                    {m.cites.map((c) => (
                      <button
                        key={c.n}
                        type="button"
                        className="ww-row group flex w-full items-center gap-3 rounded-[12px] border border-[rgba(146,134,108,.24)] px-3 py-2.5 text-left hover:bg-[#faf6ee]"
                      >
                        <span className="ww-chip ww-serif flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[10.5px] font-semibold text-ink-2">
                          {c.n}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11.5px] leading-[1.6] text-ink">
                          {c.title}
                        </span>
                        <span className="shrink-0 text-[10.5px] tracking-[0.08em] text-ink-3">{c.t}</span>
                        <ChevronRight
                          size={12}
                          className="shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-5 flex w-fit items-center gap-2.5 rounded-full border border-dashed border-[rgba(146,134,108,.5)] px-3.5 py-2">
                  <Knot open />
                  <span className="text-[10.5px] tracking-[0.12em] text-ink-2">无出处 · 资料里没有</span>
                </div>
              )}
            </Card>
          ),
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="relative min-w-[240px] flex-1">
            <MessageSquare
              size={15}
              strokeWidth={2.2}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <input
              placeholder="继续追问，例如：塔防的波次数值怎么配？"
              className="ww-input w-full py-3 pl-10 pr-3.5 text-[12.5px] leading-[1.7] text-ink"
            />
          </div>
          <Btn kind="sage">
            <Send size={12} />
            发送
          </Btn>
        </div>
        <p className="text-[10.5px] leading-[1.8] tracking-[0.06em] text-ink-3">
          回答基于 4 条收藏 · 不联网补写 · 引用编号对应上文出处
        </p>
      </div>
    </div>
  )
}

/* ============================================================
   归纳
   ============================================================ */
const TIERS = [
  { lv: '高', swatch: 'ww-chip-fill', note: '密缎面绣' },
  { lv: '中', swatch: 'ww-chip-dash', note: '平针轮廓' },
  { lv: '低', swatch: 'ww-well', note: '抽纱镂空' },
]

export function OverviewPage() {
  return (
    <div className="ww-in">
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
            <Btn kind="sage">导出 Markdown</Btn>
          </>
        }
      />

      <Card tab="TIERS" sub="重复度档位" className="mb-5" bodyClass="px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
          <span className="text-[10.5px] tracking-[0.18em] text-ink-3">重复度</span>
          {TIERS.map((t) => (
            <span key={t.lv} className="flex items-center gap-2">
              <span className={cn('h-[13px] w-[26px] shrink-0 rounded-full', t.swatch)} />
              <span className="text-[11px] leading-[1.6] text-ink-2">{t.lv}</span>
              <span className="text-[10.5px] leading-[1.6] text-ink-3">{t.note}</span>
            </span>
          ))}
          <span className="ml-auto text-[10.5px] tracking-[0.1em] text-ink-3">3 组 / 4 条</span>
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
              sub={'重复度 ' + TIERS[n % 3].lv}
              right={<span className="tracking-[0.1em]">{pad(g.ids.length)} ITEMS</span>}
              className={cn('col-span-12', span)}
              bodyClass="p-0"
            >
              <div className="flex items-start gap-3.5 px-4 py-4">
                <span className="ww-chip ww-serif mt-[2px] flex h-[32px] w-[32px] shrink-0 items-center justify-center text-[14px] font-semibold text-ink-2">
                  {n + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="ww-raise-sm text-[15px] font-semibold leading-[1.5] text-ink">{g.name}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-[1.75] text-ink-3">{g.one_line}</p>
                </div>
              </div>
              <Draw className="mx-4" />

              <div
                className={cn(
                  'flex flex-1 flex-col gap-4 px-4 py-4',
                  wide && 'lg:flex-row lg:items-stretch lg:gap-6',
                )}
              >
                <div
                  className={cn(
                    'ww-well flex items-start gap-2.5 rounded-[12px] px-3 py-2.5',
                    wide && 'lg:w-[36%] lg:shrink-0',
                  )}
                >
                  <span className="ww-chip-fill mt-[1px] shrink-0 px-2 py-[1px] text-[10px] font-semibold tracking-[0.1em] text-ink-2">
                    建议
                  </span>
                  <span className="min-w-0 text-[11.5px] leading-[1.75] text-ink-2">{g.why}</span>
                </div>

                <div className="flex flex-1 flex-col justify-center">
                  {g.ids.map((id, k) => {
                    const it = ITEMS.find((x) => x.id === id)
                    return (
                      <div key={id} className="ww-row">
                        <div className="flex flex-1 items-center gap-3 py-2.5">
                          <span className="w-4 shrink-0 text-[10.5px] tracking-[0.08em] text-ink-3">
                            {pad(k + 1)}
                          </span>
                          <Plat p={it.platform} />
                          <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium leading-[1.6] text-ink">
                            {it.title}
                          </span>
                          <span className="shrink-0 text-[10.5px] tracking-[0.08em] text-ink-3">
                            {it.duration}
                          </span>
                        </div>
                        {k < g.ids.length - 1 ? <Draw /> : null}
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

/* ============================================================
   任务
   ============================================================ */
export function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <div className="ww-in">
      <PageHead
        kicker="SHEET 07 / TASKS"
        title="任务"
        sub="队列里 1 个运行中、1 个失败；失败任务可单独重试，不影响已完成项。"
        acts={
          <Btn kind="sage">
            <RefreshCw size={12} />
            重试失败
          </Btn>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        <Card tab="SUMMARY" sub="队列概览" className="col-span-12 lg:col-span-7" bodyClass="p-4">
          <div className="grid grid-cols-3">
            {[
              [pad(ok), '完成', 'sage'],
              [pad(run), '运行中', 'ink'],
              [pad(fail), '失败', 'mute'],
            ].map(([n, l, tone], k) => (
              <div
                key={l}
                className={cn('px-2 py-1 text-center', k < 2 && 'border-r border-[rgba(146,134,108,.22)]')}
              >
                <div
                  className={cn(
                    'ww-raise ww-serif text-[30px] font-semibold leading-none',
                    tone === 'sage' ? 'text-sage-deep' : tone === 'ink' ? 'text-ink' : 'text-ink-3',
                  )}
                >
                  {n}
                </div>
                <div className="mt-2 text-[11px] leading-[1.6] text-ink-3">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-[10.5px] tracking-[0.12em] text-ink-3">
              <span>总进度</span>
              <span>62%</span>
            </div>
            <Bar v={62} />
          </div>
          <div className="mt-4">
            <Draw />
          </div>
          <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {TASK_STATUS && Object.keys(TASK_STATUS).map((k) => (
              <span key={k} className="flex items-center gap-2">
                <StatusMark s={k} size={18} />
                <span className="text-[11px] leading-[1.6] text-ink-2">{TASK_STATUS[k].label}</span>
              </span>
            ))}
          </div>
        </Card>

        <Card tab="PIPELINE" sub="流水线" className="col-span-12 lg:col-span-5" bodyClass="p-4">
          <div className="flex flex-1 flex-col justify-between gap-3.5">
            {[
              ['同步收藏夹', '完成', true, 100],
              ['转写音频', '完成', true, 100],
              ['抽帧 OCR', '运行中', false, 62],
              ['生成卡片', '排队', false, 0],
            ].map(([k, v, done, pct]) => (
              <div key={k} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-ink-2',
                    done ? 'ww-chip-fill' : 'ww-chip-dash',
                  )}
                >
                  {done ? <Check size={9} strokeWidth={2.8} /> : <Clock size={9} strokeWidth={2.4} />}
                </span>
                <span className="text-[11.5px] leading-[1.6] text-ink-2">{k}</span>
                <span className="ml-auto w-[74px] shrink-0">
                  <Bar v={pct} className="h-[9px]" />
                </span>
                <span className="w-[40px] shrink-0 text-right text-[10.5px] tracking-[0.06em] text-ink-3">
                  {v}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card tab="QUEUE" sub={'任务队列 — ' + pad(TASKS.length)} className="mt-4" bodyClass="p-0">
        {TASKS.map((t, n) => (
          <div key={n} className="ww-row">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3.5">
              <StatusMark s={t.s} size={24} />
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium leading-[1.6] text-ink">
                {t.n}
              </span>
              <span className="hidden shrink-0 text-[10.5px] tracking-[0.08em] text-ink-3 sm:block">
                T-{pad(n + 1)}
              </span>
              <span className="w-[124px] shrink-0">
                <Bar v={t.p} />
              </span>
              <span className="w-[68px] shrink-0 text-right text-[10.5px] tracking-[0.06em] text-ink-2">
                {t.m}
              </span>
            </div>
            {n < TASKS.length - 1 ? <Draw className="mx-4" /> : null}
          </div>
        ))}
      </Card>

      <Card tab="NOTE" sub="备注" className="mt-4" bodyClass="px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <Clock size={14} strokeWidth={2.2} className="shrink-0 text-ink-3" />
          <span className="min-w-0 text-[11.5px] leading-[1.8] text-ink-2">
            失败任务可单独重试，不影响已完成项；重试会复用已转写的字幕，不重复消耗额度。
          </span>
          <span className="ml-auto shrink-0 text-[10.5px] tracking-[0.12em] text-ink-3">QUEUE 04 / 04</span>
        </div>
      </Card>
    </div>
  )
}
