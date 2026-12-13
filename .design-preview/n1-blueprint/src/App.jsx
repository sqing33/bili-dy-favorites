import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Quote, ChevronRight, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Sheet, Dim, Btn, Sec, Head, Plat, Tag,
  MediaFrame, Bar, ScaleBar, LegendItem, Schematic,
} from './components/blueprint.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

const PLAT = { bili: { label: 'B站' }, dy: { label: '抖音' } }
const pad = (n) => String(n).padStart(2, '0')

/* 提问序号（只数 user 消息） */
const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : c)) })()

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <Sheet
    as="button"
    onClick={onClick}
    className="h-full text-left"
    bodyClass="flex flex-col gap-2.5 p-4"
    cells={[['图号', `IT-${pad(i.id)}`], ['时长', i.duration], ['入库', i.added.slice(5)]]}
  >
    <div className="flex items-center gap-2">
      <Plat p={i.platform} />
      <span className="font-mono text-[10.5px] text-ink-mute">{i.author}</span>
      <ArrowRight
        size={13}
        className="ml-auto -translate-x-1 text-line opacity-0 transition-all duration-150 group-hover/sheet:translate-x-0 group-hover/sheet:text-line-hi group-hover/sheet:opacity-100"
      />
    </div>
    <div className="text-[14px] font-semibold leading-[1.55] tracking-tight text-ink">{i.title}</div>
    <div className="text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
    </div>
    <div className="mt-auto flex items-center gap-2 pt-2 font-mono text-[10.5px] text-ink-mute">
      <span>{i.added}</span>
      <span className="h-px w-3 bg-line-soft" />
      <span>{i.points.length} 要点 / {i.steps.length} 步</span>
    </div>
  </Sheet>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO */}
      <Sheet
        className="mb-8"
        cells={[['图号', 'DWG-000'], ['比例', '1:2'], ['图幅', 'A3'], ['日期', '2026-11-20']]}
      >
        <div className="flex flex-col gap-8 p-7 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="h-[7px] w-[7px] shrink-0 bg-line-hi" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-mute">
                收藏夹知识库 / Favorites KB
              </span>
            </div>
            <h1 className="text-[34px] font-semibold leading-[1.2] tracking-tight text-ink">
              四段收藏，一页读完
            </h1>
            <p className="mt-3.5 max-w-[560px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[10.5px] text-ink-mute">最近同步 2 小时前</span>
            </div>
            <Dim v="420 × 297" className="mt-7 max-w-[560px]" />
          </div>
          <div className="hidden w-[248px] shrink-0 sm:block">
            <Schematic className="w-full" />
            <ScaleBar className="mt-3 justify-end" />
          </div>
        </div>
      </Sheet>

      {/* BENTO：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Sheet
          className="lg:flex-[2]"
          cells={[['图号', 'SH-01'], ['比例', '1:1'], ['时长', first.duration], ['平台', PLAT[first.platform].label]]}
        >
          <div className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">最近入库 / Latest</span>
              <span className="font-mono text-[10.5px] text-ink-mute/80">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <MediaFrame h={208} platform={first.platform} duration={first.duration} />
              <div className="mt-4 text-[16.5px] font-semibold leading-[1.5] tracking-tight text-ink transition-colors duration-150 group-hover:text-line-hi">
                {first.title}
              </div>
              <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
                <span className="ml-auto font-mono text-[10.5px] text-ink-mute">{first.author} · {first.added}</span>
              </div>
            </button>
          </div>
        </Sheet>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 指标 */}
          <Sheet cells={[['图号', 'MT-01'], ['比例', '1:1'], ['版本', 'R2']]}>
            <div className="flex h-full flex-col p-4">
              <div className="mb-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">指标 / Metrics</div>
              {[
                { k: '条目', v: '04', Icon: Hash },
                { k: '已生成卡片', v: '04', Icon: Check },
                { k: '待处理', v: '00', Icon: Clock },
              ].map(({ k, v, Icon }, n, arr) => (
                <div key={k} className={cn('flex items-center justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-line-soft')}>
                  <span className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                    <Icon size={11} className="text-line-hi" />{k}
                  </span>
                  <span className="font-mono text-[24px] font-semibold leading-none tabular-nums text-mark">{v}</span>
                </div>
              ))}
              <Dim v="100%" className="mt-4" />
            </div>
          </Sheet>

          {/* 归纳摘要 */}
          <Sheet
            as="button"
            onClick={() => go('overview')}
            className="flex-1 text-left"
            bodyClass="flex flex-col justify-between p-4"
            cells={[['图号', 'GR-00'], ['组数', '03'], ['日期', '2026-11-20']]}
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">归纳 / Groups</span>
                <ChevronRight size={14} className="text-line transition-all duration-150 group-hover/sheet:translate-x-0.5 group-hover/sheet:text-line-hi" />
              </div>
              <p className="text-[13px] leading-[1.8] text-ink-soft">
                已分成 <span className="font-mono text-[19px] font-semibold leading-none text-mark">3</span> 组，重复度最高的一组建议先看第 2 条。
              </p>
            </div>
            <div className="mt-4 flex gap-1.5">
              {['#ffb703', '#7fb2e0', '#8fd3c8'].map(c => (
                <span key={c} className="h-[3px] flex-1" style={{ background: c, opacity: .85 }} />
              ))}
            </div>
          </Sheet>
        </div>
      </div>

      {/* 图例条 */}
      <Sheet
        className="mb-8"
        cells={[['图例', 'LEGEND'], ['图幅', 'A3'], ['制图', 'KB'], ['版本', 'R2']]}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-3.5">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">图例</span>
          <LegendItem sym={<span className="h-[9px] w-[9px] border border-line-hi" />}>已入库条目</LegendItem>
          <LegendItem sym={<span className="hatch h-[9px] w-[9px] border border-line-soft" />}>未填充 / 占位</LegendItem>
          <LegendItem sym={<span className="h-[9px] w-[9px] bg-mark" />}>关键标注</LegendItem>
          <LegendItem sym={<span className="h-[9px] w-[9px] border border-dashed border-line" />}>抖音来源</LegendItem>
          <span className="ml-auto font-mono text-[10px] text-ink-mute">4 条 · 2 收藏夹</span>
        </div>
      </Sheet>

      <Sec t="其余条目" no="A-02" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <>
      <Head
        t="条目" code="SHEET-02 / ITEMS"
        sub={`共 ${ITEMS.length} 条，按收藏时间倒序`}
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="mb-5 flex items-center gap-3">
        <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">
          {f === 'all' ? 'ALL' : f.toUpperCase()} · {pad(list.length)} 条
        </span>
        <Dim v={`${pad(list.length)} / ${pad(ITEMS.length)}`} className="w-[180px]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head
        t={item.title} size={26} code={`SHEET-${pad(item.id)} / DETAIL`}
        sub={item.summary}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" no="01" aside={`${pad(item.points.length)} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-line-soft py-3 last:border-0">
                  <span className="mt-[2px] flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-line-hi/70 font-mono text-[10.5px] text-line-hi">
                    {pad(n + 1)}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" no="02" aside={`${pad(item.steps.length)} 步`} />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[9px] top-[24px] h-[calc(100%-24px)] w-px bg-line-soft" />
                  )}
                  <span className="relative mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-line bg-sheet font-mono text-[10px] text-ink-mute">
                    {n + 1}
                  </span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" no="03" aside={`${pad(item.pitfalls.length)} 条`} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex items-start gap-2.5 border border-line-soft bg-sheet-hi/50 px-3 py-2.5">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-line-hi" />
                  <span className="text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                  <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">PIT-{pad(n + 1)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" no="04" aside={`${pad(item.quotes.length)} 条`} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative mb-3 border border-line-soft bg-sheet-hi/40 px-5 py-4 last:mb-0">
                <span aria-hidden className="absolute left-0 top-0 h-full w-[2px] bg-line-hi" />
                <Quote size={22} className="absolute right-3 top-2.5 text-line-soft" />
                <blockquote className="relative text-[14px] leading-[1.9] text-ink">{q.text}</blockquote>
                <figcaption className="relative mt-2.5 font-mono text-[10.5px] text-ink-mute">— {q.t}</figcaption>
              </figure>
            )) : (
              <div className="hatch border border-dashed border-line-soft px-5 py-9 text-center">
                <span className="bg-sheet px-2 font-mono text-[11px] tracking-[0.12em] text-ink-mute">无金句 / NO QUOTE</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Sheet cells={[['图号', `CV-${pad(item.id)}`], ['比例', '16:9'], ['时长', item.duration]]}>
            <div className="p-2.5">
              <MediaFrame h={132} platform={item.platform} duration={item.duration} />
            </div>
          </Sheet>

          <Sheet cells={[['图号', 'MT-02'], ['比例', '1:1'], ['版本', 'R2']]}>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b border-line-soft')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right font-mono text-ink-soft">{v}</span>
                </div>
              ))}
              <Dim v={item.duration} className="my-3" />
            </div>
          </Sheet>

          <Sheet cells={[['图号', 'TG-01'], ['标签', pad(item.tags.length)]]}>
            <div className="px-4 py-3">
              <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">标签 / Tags</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </Sheet>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 border border-line-hi/70 py-2.5 font-mono text-[12px] tracking-[0.1em] text-ink-soft transition-colors duration-150 hover:border-line-hi hover:bg-sheet-hi hover:text-ink"
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head t="检索" code="SHEET-03 / SEARCH" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-5 flex gap-2.5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-line-hi" />
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="w-full border border-line bg-sheet/70 py-2.5 pl-9 pr-3 font-mono text-[12.5px] text-ink outline-none transition-colors duration-150 placeholder:text-ink-mute/70 focus:border-line-hi focus:bg-sheet-hi"
          />
        </div>
        <Btn primary className="px-5">搜索</Btn>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">命中 {pad(hits.length)} 条</span>
        <Dim v={q || '—'} className="w-[200px]" />
      </div>

      <Sheet cells={[['图号', 'SR-01'], ['命中', pad(hits.length)], ['范围', '字幕+摘要'], ['日期', '2026-11-20']]}>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b border-line-soft')}>
              <div className="mb-1.5 flex items-center gap-2">
                <Plat p={i.platform} />
                <span className="font-mono text-[10.5px] text-ink-mute">03:12</span>
                <span className="h-px w-3 bg-line-soft" />
                <span className="font-mono text-[10.5px] text-ink-mute">字幕</span>
                <span className="ml-auto font-mono text-[10.5px] text-ink-mute/80">IT-{pad(i.id)}</span>
              </div>
              <div className="text-[13.5px] font-semibold leading-[1.55] tracking-tight text-ink">{i.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="hatch my-5 border border-dashed border-line-soft px-5 py-12 text-center">
              <span className="bg-sheet px-2.5 font-mono text-[11px] tracking-[0.12em] text-ink-mute">无匹配 / NO MATCH</span>
            </div>
          )}
        </div>
      </Sheet>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" code="SHEET-04 / ASK" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div className={cn(
              'mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center border font-mono text-[11px] font-semibold',
              m.role === 'user' ? 'border-line bg-sheet text-ink-mute' : 'border-line-hi bg-sheet-hi text-line-hi',
            )}>
              {m.role === 'user' ? 'Q' : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Sheet
                  cells={[['来源', '提问'], ['编号', `Q-${pad(QNO[n])}`], ['时间', `14:0${QNO[n]}`]]}
                >
                  <p className="px-4 py-3 text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </Sheet>
              ) : (
                <Sheet
                  cells={[['引用', `${pad(m.cites.length)} 条`], ['模型', 'KB-QA'], ['时间', '14:02']]}
                >
                  <div className="px-4 py-3.5">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-4 space-y-2">
                        <div className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute">出处 / References</div>
                        {m.cites.map(c => (
                          <div
                            key={c.n}
                            className="group flex cursor-pointer items-center gap-2.5 border border-line-soft bg-sheet-hi/40 px-3 py-2 text-[12px] transition-colors duration-150 hover:border-line-hi hover:bg-sheet-hi"
                          >
                            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-line-hi/70 font-mono text-[10px] text-line-hi">
                              {c.n}
                            </span>
                            <span className="truncate text-ink-soft">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">{c.t}</span>
                            <ChevronRight size={12} className="-mr-1 shrink-0 text-line transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-line-hi" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="hatch mt-4 inline-flex items-center gap-2 border border-dashed border-line-soft px-2.5 py-1.5">
                        <span className="h-[7px] w-[7px] border border-line-hi" />
                        <span className="bg-sheet px-1 font-mono text-[10.5px] tracking-[0.1em] text-ink-mute">无出处 · 资料里没有</span>
                      </div>
                    )}
                  </div>
                </Sheet>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 pt-1">
          <input
            placeholder="继续追问…"
            className="flex-1 border border-line bg-sheet/70 px-3 py-2.5 font-mono text-[12.5px] text-ink outline-none transition-colors duration-150 placeholder:text-ink-mute/70 focus:border-line-hi focus:bg-sheet-hi"
          />
          <Btn primary className="px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GC = [
  { c: '#ffb703', lv: '高' },
  { c: '#7fb2e0', lv: '低' },
  { c: '#8fd3c8', lv: '中' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" code="SHEET-05 / OVERVIEW"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = GC[n % 3]
          return (
            <Sheet
              key={g.name}
              className="overflow-hidden"
              cells={[['组号', `G-${pad(n + 1)}`], ['条数', pad(g.ids.length)], ['重复度', h.lv], ['日期', '2026-11-20']]}
            >
              <div className="flex">
                <span aria-hidden className="w-[3px] shrink-0" style={{ background: h.c }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 border-b border-line-soft px-5 py-3">
                    <span
                      className="flex h-[20px] w-[20px] shrink-0 items-center justify-center border font-mono text-[11px] font-semibold"
                      style={{ borderColor: h.c, color: h.c }}
                    >{n + 1}</span>
                    <h3 className="text-[15px] font-semibold tracking-tight text-ink">{g.name}</h3>
                    <span className="ml-auto font-mono text-[10.5px] text-ink-mute">{pad(g.ids.length)} 条</span>
                  </div>
                  <div className="px-5 py-4">
                    <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                    <p className="mb-4 flex gap-2.5 border border-line-soft bg-sheet-hi/40 px-3 py-2.5 text-[12.5px] leading-[1.75] text-ink-soft">
                      <span className="shrink-0 border px-1.5 py-[1px] font-mono text-[10px] tracking-[0.1em]" style={{ borderColor: h.c, color: h.c }}>建议</span>
                      <span>{g.why}</span>
                    </p>
                    {g.ids.map((id, k) => {
                      const i = ITEMS.find(x => x.id === id)
                      return (
                        <div key={id} className="flex items-center gap-2.5 border-b border-line-soft/70 py-2.5 text-[12.5px] last:border-0">
                          <span className="w-5 shrink-0 font-mono text-[10.5px] text-ink-mute/80">{pad(k + 1)}</span>
                          <Plat p={i.platform} />
                          <span className="truncate text-ink">{i.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">{i.duration}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </Sheet>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { tone: 'ok', cls: 'bg-aqua', txt: 'text-ink-mute' },
  run: { tone: 'run', cls: 'bg-line-hi animate-blink', txt: 'text-line-hi' },
  fail: { tone: 'fail', cls: 'hatch border border-line-hi', txt: 'text-ink' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" code="SHEET-06 / TASKS" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        {[['完成', '02', '#8fd3c8'], ['运行中', '01', '#7fb2e0'], ['失败', '01', null]].map(([k, v, c]) => (
          <span key={k} className="flex items-center gap-2">
            <span className={cn('h-[9px] w-[9px]', c ? '' : 'hatch border border-line-hi')} style={c ? { background: c } : undefined} />
            <span className="text-[12px] text-ink-soft">{k}</span>
            <span className="font-mono text-[13px] font-semibold text-mark">{v}</span>
          </span>
        ))}
        <Dim v="62%" className="ml-auto w-[200px]" />
      </div>

      <Sheet cells={[['队列', 'QUEUE-04'], ['完成', '02'], ['运行', '01'], ['失败', '01']]}>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3.5 py-3.5', n < TASKS.length - 1 && 'border-b border-line-soft')}>
                <span className={cn('h-[11px] w-[11px] shrink-0', s.cls)} />
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
                <span className="hidden shrink-0 font-mono text-[10px] text-ink-mute/80 sm:block">T-{pad(n + 1)}</span>
                <div className="hidden w-[128px] shrink-0 sm:block"><Bar v={t.p} tone={s.tone} /></div>
                <span className={cn('w-[74px] shrink-0 text-right font-mono text-[10.5px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </Sheet>

      <Sheet className="mt-4" cells={[['备注', 'NOTE-01'], ['策略', '单条重试'], ['日期', '2026-11-20']]}>
        <div className="flex flex-wrap items-center gap-3 px-5 py-3.5">
          <Clock size={13} className="shrink-0 text-line-hi" />
          <span className="text-[12.5px] leading-[1.7] text-ink-soft">失败任务可单独重试，不影响已完成项</span>
          <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-mute">QUEUE 04 / 04</span>
        </div>
      </Sheet>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-line px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-1.5">
          <span className="relative flex h-[26px] w-[26px] shrink-0 items-center justify-center border border-line-hi">
            <span className="h-[7px] w-[7px] bg-mark" />
            <span aria-hidden className="absolute -top-[4px] left-1/2 h-[4px] w-px bg-line-hi" />
            <span aria-hidden className="absolute -bottom-[4px] left-1/2 h-[4px] w-px bg-line-hi" />
            <span aria-hidden className="absolute -left-[4px] top-1/2 h-px w-[4px] bg-line-hi" />
            <span aria-hidden className="absolute -right-[4px] top-1/2 h-px w-[4px] bg-line-hi" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
            <span className="block font-mono text-[9px] tracking-[0.14em] text-ink-mute">DWG-KB-001</span>
          </span>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon, no }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn(
                'relative flex w-full items-center gap-2.5 px-2.5 py-[7px] text-[13px] transition-colors duration-150',
                active(key) ? 'bg-sheet text-mark' : 'text-ink-soft hover:bg-sheet/60 hover:text-ink',
              )}
            >
              <span aria-hidden className={cn('absolute left-0 top-0 h-full w-[2px]', active(key) ? 'bg-mark' : 'bg-transparent')} />
              <span className={cn('font-mono text-[10px] tracking-[0.1em]', active(key) ? 'text-mark' : 'text-ink-mute')}>{no}</span>
              <Icon size={14} className={active(key) ? 'text-mark' : 'text-ink-mute'} />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="border border-line-soft">
            <div className="flex items-center justify-between px-2.5 py-1.5">
              <span className="text-[11.5px] text-ink-soft">4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-aqua">
                <span className="h-[6px] w-[6px] bg-aqua" />在线
              </span>
            </div>
            <div className="flex border-t border-line-soft">
              {[['制图', 'KB'], ['校对', 'AI'], ['版本', 'R2']].map(([k, v], n, arr) => (
                <div key={k} className={cn('min-w-0 flex-1 px-2 py-1', n < arr.length - 1 && 'border-r border-line-soft')}>
                  <div className="truncate font-mono text-[9px] tracking-[0.12em] text-ink-mute">{k}</div>
                  <div className="truncate font-mono text-[10px] text-ink-soft">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
