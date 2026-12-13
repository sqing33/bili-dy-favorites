import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Quote, ChevronRight, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Card, SectionCard, RefS, Pad, Trace, TraceBar, StatusPad, LivePath, MeterTrace,
  Btn, Sec, Head, Plat, Tag, LegendItem, MediaFrame, BoardMap, ChipMark,
} from './components/circuit.jsx'

/* 导航 = 板边的六个连接器 */
const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, des: 'J1', code: 'INDEX' },
  { key: 'items', label: '条目', Icon: List, des: 'J2', code: 'ITEMS' },
  { key: 'search', label: '检索', Icon: Search, des: 'J3', code: 'SEARCH' },
  { key: 'ask', label: '问答', Icon: MessageSquare, des: 'J4', code: 'ASK' },
  { key: 'overview', label: '归纳', Icon: Layers, des: 'J5', code: 'OVERVIEW' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, des: 'J6', code: 'TASKS' },
]

const PLAT = { bili: { label: 'B站' }, dy: { label: '抖音' } }
const n2 = (n) => String(n).padStart(2, '0')
const ITEM_DES = { 1: 'U11', 2: 'U12', 3: 'U13', 4: 'U14' }

/* 提问 / 回答序号 */
const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : 0)) })()
const AIDX = (() => { let c = 0; return ASK.map(m => (m.role === 'ai' ? ++c : 0)) })()

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <Card
    as="button"
    des={ITEM_DES[i.id]}
    hit
    onClick={onClick}
    className="h-full"
    bodyClass="gap-2.5 px-4 pb-4 pt-7 text-left"
  >
    <div className="flex items-center gap-2">
      <Plat p={i.platform} />
      <span className="font-mono text-[10.5px] text-ink-mute">{i.duration}</span>
      <ArrowRight
        size={13}
        className="ml-auto -translate-x-1 text-trace opacity-0 transition-all duration-150 group-hover/pcb:translate-x-0 group-hover/pcb:text-pad-hi group-hover/pcb:opacity-100"
      />
    </div>
    <div className="text-[14px] font-semibold leading-[1.55] tracking-tight text-ink">{i.title}</div>
    <div className="text-[13px] leading-[1.8] text-ink-soft">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
    </div>
    <div className="mt-auto flex items-center gap-2 pt-2 font-mono text-[10.5px] text-ink-mute">
      <span>{i.added}</span>
      <span className="hair h-px w-3" />
      <span>{i.points.length} 要点 / {i.steps.length} 步</span>
    </div>
  </Card>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO —— 主控 U1 */}
      <Card des="U1" className="mb-8" bodyClass="px-7 pb-6 pt-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="wire wire-live w-7 shrink-0" />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-mute">
                收藏夹知识库 / FAV-KB
              </span>
            </div>
            <h1 className="text-[32px] font-semibold leading-[1.22] tracking-tight text-ink">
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
            <LivePath w={520} label="NET-01 / 主回路" className="mt-6" />
          </div>
          <div className="hidden w-[268px] shrink-0 sm:block">
            <BoardMap className="w-full" />
          </div>
        </div>
      </Card>

      {/* BENTO：左侧大卡 U2 + 右侧窄列 DS1 / U3 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Card des="U2" className="lg:flex-[2]" bodyClass="p-5 pt-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">
              最近入库 / LATEST
            </span>
            <span className="font-mono text-[10.5px] text-ink-mute">01 / 04</span>
          </div>
          <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <MediaFrame h={208} platform={first.platform} duration={first.duration} />
            <div className="mt-4 text-[16.5px] font-semibold leading-[1.5] tracking-tight text-ink transition-colors duration-150 group-hover:text-pad-hi">
              {first.title}
            </div>
            <div className="mt-2 text-[13px] leading-[1.8] text-ink-soft">{first.summary}</div>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto font-mono text-[10.5px] text-ink-mute">
                {first.author} · {first.added}
              </span>
            </div>
          </button>
        </Card>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 指标 */}
          <Card des="DS1" bodyClass="p-4 pt-7">
            <div className="mb-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">
              指标 / METRICS
            </div>
            {[
              { k: '条目', v: '04', Icon: Hash },
              { k: '已生成卡片', v: '04', Icon: Check },
              { k: '待处理', v: '00', Icon: Clock },
            ].map(({ k, v, Icon }, n, arr) => (
              <div
                key={k}
                className={cn('flex items-center justify-between gap-3 py-2.5', n < arr.length - 1 && 'hair-b')}
              >
                <span className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                  <Icon size={11} className="text-trace-hi" />{k}
                </span>
                <span className="font-mono text-[24px] font-semibold leading-none tabular-nums text-pad-hi">{v}</span>
              </div>
            ))}
            <div className="mt-4 flex items-center gap-2.5">
              <MeterTrace w={196} className="trace-soft" />
              <span className="ml-auto font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">100%</span>
            </div>
          </Card>

          {/* 归纳摘要 */}
          <Card
            as="button"
            des="U3"
            hit
            onClick={() => go('overview')}
            className="flex-1"
            bodyClass="justify-between p-4 pt-7 text-left"
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">
                  归纳 / GROUPS
                </span>
                <ChevronRight
                  size={14}
                  className="text-trace transition-all duration-150 group-hover/pcb:translate-x-0.5 group-hover/pcb:text-pad-hi"
                />
              </div>
              <p className="text-[13px] leading-[1.8] text-ink-soft">
                已分成 <span className="font-mono text-[19px] font-semibold leading-none text-live">3</span> 组，重复度最高的一组建议先看第 2 条。
              </p>
            </div>
            <div className="mt-4 flex gap-1.5">
              {['#d4a72c', '#35e08a', '#46c9d6'].map(c => (
                <span key={c} className="h-[3px] flex-1" style={{ background: c, opacity: .85 }} />
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* 图例条 J1 */}
      <Card des="J1" className="mb-8" bodyClass="px-5 pb-4 pt-7">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-mute">图例</span>
          <LegendItem sym={<Pad size={9} />}>焊盘 · 已入库</LegendItem>
          <LegendItem sym={<Pad size={9} dim />}>焊盘 · 待处理</LegendItem>
          <LegendItem sym={<Trace w={28} h={10} d="M0 6H10L14 2H28" />}>走线 · 数据流</LegendItem>
          <LegendItem sym={<Trace w={28} h={10} live d="M0 6H10L14 2H28" />}>通电 · 关键路径</LegendItem>
          <LegendItem sym={<RefS id="U1" />}>丝印 · 位号</LegendItem>
          <span className="ml-auto font-mono text-[10px] text-ink-mute">4 条 · 2 收藏夹</span>
        </div>
      </Card>

      <Sec t="其余条目" des="TP3" aside="点击进入详情" />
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
        t="条目"
        code="BUS-J2 / ITEMS"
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
        <Pad size={8} live />
        <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">
          {f === 'all' ? 'ALL' : f.toUpperCase()} · {n2(list.length)} 条
        </span>
        <span className="wire wire-dim flex-1" />
        <span className="font-mono text-[10.5px] text-ink-mute">
          {n2(list.length)} / {n2(ITEMS.length)}
        </span>
        <Pad size={8} sq dim />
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
        t={item.title}
        size={26}
        code={`BUS-U1${item.id} / DETAIL`}
        sub={item.summary}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <SectionCard des="RN1" t="核心要点" aside={`${n2(item.points.length)} 条`} className="mb-6">
            <ol>
              {item.points.map((pt, n) => (
                <li
                  key={n}
                  className={cn('flex gap-3.5 py-3', n < item.points.length - 1 && 'hair-b')}
                >
                  <span className="mt-[2px] flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-pad/50 font-mono text-[10.5px] text-pad-hi">
                    {n2(n + 1)}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </SectionCard>

          <SectionCard des="U21" t="可执行步骤" aside={`${n2(item.steps.length)} 步`} className="mb-6">
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 ? (
                    <span className="wire-v absolute left-[4px] top-[16px] h-[calc(100%-16px)]" />
                  ) : null}
                  <span className="relative mt-[5px]">
                    <Pad size={10} live={n === 0} dim={n > 0} />
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] leading-[1.8] text-ink-soft">
                    <span className="mr-2 font-mono text-[10.5px] text-pad">S{n2(n + 1)}</span>
                    {pt}
                  </span>
                </li>
              ))}
            </ol>
          </SectionCard>

          <SectionCard des="D1" t="容易踩的坑" aside={`${n2(item.pitfalls.length)} 条`} className="mb-6">
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="edge-soft flex items-start gap-2.5 bg-board-hi/60 px-3 py-2.5">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-pad" />
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">
                    D{n2(n + 1)}
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard des="TP1" t="原文金句" aside={`${n2(item.quotes.length)} 条`}>
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="hair-l relative mb-3 bg-board-hi/40 py-4 pl-4 pr-5 last:mb-0">
                <span aria-hidden className="absolute left-0 top-0 h-full w-[2px] bg-pad" />
                <Quote size={22} className="absolute right-3 top-2.5 text-trace" />
                <blockquote className="relative text-[14px] leading-[1.9] text-ink">{q.text}</blockquote>
                <figcaption className="relative mt-2.5 font-mono text-[10.5px] text-ink-mute">— {q.t}</figcaption>
              </figure>
            )) : (
              <div className="pour edge-dash px-5 py-9 text-center">
                <span className="bg-board px-2.5 font-mono text-[11px] tracking-[0.12em] text-ink-mute">
                  无金句 / NO QUOTE
                </span>
              </div>
            )}
          </SectionCard>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card des="J2" bodyClass="px-2.5 pb-2.5 pt-7">
            <MediaFrame h={132} platform={item.platform} duration={item.duration} />
          </Card>

          <Card des="DS2" bodyClass="px-4 pb-3 pt-7">
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div
                key={k}
                className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'hair-b')}
              >
                <span className="text-ink-mute">{k}</span>
                <span className="text-right font-mono text-ink-soft">{v}</span>
              </div>
            ))}
            <div className="mt-3 flex items-center gap-2.5">
              <MeterTrace w={118} className="trace-soft" />
              <span className="ml-auto font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">{item.duration}</span>
            </div>
          </Card>

          <Card des="RN2" bodyClass="px-4 pb-4 pt-7">
            <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">标签 / TAGS</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </Card>

          <Card
            as="a"
            href="#"
            des="J5"
            hit
            row
            bodyClass="justify-center gap-1.5 px-4 pb-3.5 pt-7 font-mono text-[12px] tracking-[0.1em] text-ink-soft transition-colors duration-150 group-hover/pcb:text-pad-hi"
          >
            在原站打开 <ExternalLink size={12} />
          </Card>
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
      <Head t="检索" code="BUS-J3 / SEARCH" sub="中文子串匹配，结果为原文片段" />

      <Card des="SW1" className="mb-5" bodyClass="px-4 pb-4 pt-7">
        <div className="flex gap-2.5">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-trace-hi" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="输入关键词"
              className="field py-2.5 pl-9 pr-3 text-[12.5px]"
            />
          </div>
          <Btn primary className="px-5">搜索</Btn>
        </div>
        <div className="mt-3.5 flex items-center gap-3">
          <Pad size={8} live />
          <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">命中 {n2(hits.length)} 条</span>
          <span className="wire wire-dim flex-1" />
          <span className="font-mono text-[10.5px] text-ink-mute">NET: {q || '—'}</span>
          <Pad size={8} sq dim />
        </div>
      </Card>

      <Card des="U31" bodyClass="px-5 pb-2 pt-7">
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'hair-b')}>
            <div className="mb-1.5 flex items-center gap-2">
              <Plat p={i.platform} />
              <span className="font-mono text-[10.5px] text-ink-mute">03:12</span>
              <span className="hair h-px w-3" />
              <span className="font-mono text-[10.5px] text-ink-mute">字幕</span>
              <span className="ml-auto font-mono text-[10.5px] text-ink-mute">{ITEM_DES[i.id]}</span>
            </div>
            <div className="text-[13.5px] font-semibold leading-[1.55] tracking-tight text-ink">{i.title}</div>
            <div className="mt-1.5 text-[13px] leading-[1.8] text-ink-soft">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : (
          <div className="pour edge-dash my-5 px-5 py-12 text-center">
            <span className="bg-board px-2.5 font-mono text-[11px] tracking-[0.12em] text-ink-mute">
              无匹配 / NO MATCH
            </span>
          </div>
        )}
      </Card>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" code="BUS-J4 / ASK" sub="答案只依据你的收藏，每条都带出处" />
      <div className="relative max-w-[760px] space-y-5">
        <span aria-hidden className="wire-v absolute bottom-5 left-[13px] top-5 opacity-50" />
        {ASK.map((m, n) => (
          <div key={n} className="relative flex gap-3.5">
            <div
              className={cn(
                'mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center border bg-board font-mono text-[11px] font-semibold',
                m.role === 'user' ? 'border-silk/30 text-ink-mute' : 'border-pad/60 text-pad-hi',
              )}
            >
              {m.role === 'user' ? 'Q' : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Card des={`SW${QNO[n]}`} bodyClass="px-4 pb-3.5 pt-7">
                  <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </Card>
              ) : (
                <Card des={`U4${AIDX[n]}`} bodyClass="px-4 pb-4 pt-7">
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      <div className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute">
                        出处 / REFERENCES
                      </div>
                      {m.cites.map(c => (
                        <div
                          key={c.n}
                          className="group/c edge-soft flex cursor-pointer items-center gap-2.5 bg-board-hi/40 px-3 py-2 text-[12px] transition-colors duration-150 hover:border-pad/50 hover:bg-board-hi"
                        >
                          <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-pad/50 font-mono text-[10px] text-pad-hi">
                            {c.n}
                          </span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">TP{n2(c.n)}</span>
                          <span className="shrink-0 font-mono text-[10.5px] text-ink-mute">{c.t}</span>
                          <ChevronRight
                            size={12}
                            className="-mr-1 shrink-0 text-trace transition-all duration-150 group-hover/c:translate-x-0.5 group-hover/c:text-pad-hi"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="pour edge-dash mt-4 inline-flex items-center gap-2 self-start px-2.5 py-1.5">
                      <Pad size={8} hole />
                      <span className="bg-board px-1 font-mono text-[10.5px] tracking-[0.1em] text-ink-mute">
                        无出处 · 资料里没有
                      </span>
                    </div>
                  )}
                </Card>
              )}
            </div>
          </div>
        ))}

        <div className="relative flex gap-2.5 pt-1">
          <input placeholder="继续追问…" className="field flex-1 px-3 py-2.5 text-[12.5px]" />
          <Btn primary className="px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：金 / 亮绿 / 青 三档 ---------------- */

const TIER = [
  { c: '#d4a72c', lv: '高' },
  { c: '#35e08a', lv: '中' },
  { c: '#46c9d6', lv: '低' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        code="BUS-J5 / OVERVIEW"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = TIER[n % 3]
          return (
            <Card key={g.name} des={`U5${n + 1}`} className="overflow-hidden" bodyClass="pt-7">
              <div className="flex items-center gap-3 px-5 pb-3">
                <span className="h-[2px] w-8 shrink-0" style={{ background: h.c }} />
                <span
                  className="flex h-[20px] w-[20px] shrink-0 items-center justify-center border font-mono text-[11px] font-semibold"
                  style={{ borderColor: h.c, color: h.c }}
                >{n + 1}</span>
                <h3 className="text-[15px] font-semibold tracking-tight text-ink">{g.name}</h3>
                <span className="ml-auto flex shrink-0 items-center gap-2 font-mono text-[10.5px] text-ink-mute">
                  <Pad size={8} tier style={{ '--pad-c': h.c }} />
                  {n2(g.ids.length)} 条 · 重复度{h.lv}
                </span>
              </div>
              <div className="hair-t px-5 py-4">
                <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="edge-soft mb-4 flex gap-2.5 bg-board-hi/40 px-3 py-2.5 text-[12.5px] leading-[1.8] text-ink-soft">
                  <span
                    className="shrink-0 border px-1.5 py-[1px] font-mono text-[10px] tracking-[0.1em]"
                    style={{ borderColor: h.c, color: h.c }}
                  >建议</span>
                  <span>{g.why}</span>
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div
                      key={id}
                      className={cn('flex items-center gap-2.5 py-2.5 text-[12.5px]', k < g.ids.length - 1 && 'hair-b')}
                    >
                      <span className="w-5 shrink-0 font-mono text-[10.5px] text-ink-mute">{n2(k + 1)}</span>
                      <Plat p={i.platform} />
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  return (
    <>
      <Head t="任务" code="BUS-J6 / TASKS" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        {[['完成', '02', 'ok'], ['运行中', '01', 'run'], ['失败', '01', 'fail']].map(([k, v, s]) => (
          <span key={k} className="flex items-center gap-2">
            <StatusPad s={s} size={9} />
            <span className="text-[12px] text-ink-soft">{k}</span>
            <span className="font-mono text-[13px] font-semibold text-pad-hi">{v}</span>
          </span>
        ))}
        <span className="ml-auto flex items-center gap-2.5">
          <span className="font-mono text-[10px] tracking-[0.12em] text-ink-mute">QUEUE 62%</span>
          <TraceBar v={62} tone="run" w={140} />
        </span>
      </div>

      <Card des="U61" bodyClass="px-5 pb-1 pt-7">
        {TASKS.map((t, n) => (
          <div
            key={n}
            className={cn('flex items-center gap-3.5 py-3.5', n < TASKS.length - 1 && 'hair-b')}
          >
            <StatusPad s={t.s} />
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
            <span className="hidden shrink-0 font-mono text-[10px] text-ink-mute sm:block">Q{n2(n + 1)}</span>
            <span className="hidden shrink-0 sm:block"><TraceBar v={t.p} tone={t.s} w={124} /></span>
            <span
              className={cn(
                'w-[74px] shrink-0 text-right font-mono text-[10.5px]',
                t.s === 'run' ? 'text-pad-hi' : t.s === 'fail' ? 'text-ink-mute' : 'text-live',
              )}
            >{t.m}</span>
          </div>
        ))}
      </Card>

      <Card des="TP4" className="mt-4" row bodyClass="flex-wrap gap-3 px-5 pb-4 pt-7">
        <Clock size={13} className="shrink-0 text-trace-hi" />
        <span className="text-[12.5px] leading-[1.8] text-ink-soft">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-mute">QUEUE 04 / 04</span>
      </Card>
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
      <aside className="sidebar sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-1.5">
          <ChipMark className="shrink-0" />
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
            <span className="block font-mono text-[9px] tracking-[0.14em] text-ink-mute">PCB-KB-004</span>
          </span>
        </div>

        <nav className="space-y-0">
          {NAV.map(({ key, label, Icon, des }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn(
                'relative flex w-full items-center gap-2.5 py-[8px] pl-7 pr-2.5 text-[13px] transition-colors duration-150',
                active(key) ? 'bg-board text-live' : 'text-ink-soft hover:bg-board/60 hover:text-ink',
              )}
            >
              <span aria-hidden className={cn('rail', active(key) && 'rail-on')} />
              <span aria-hidden className="absolute left-[3px] top-1/2 -translate-y-1/2">
                <Pad size={9} live={active(key)} dim={!active(key)} />
              </span>
              <span className={cn('font-mono text-[10px] tracking-[0.1em]', active(key) ? 'text-live' : 'text-ink-mute')}>
                {des}
              </span>
              <Icon size={14} className={active(key) ? 'text-live' : 'text-ink-mute'} />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="edge-soft">
            <div className="flex items-center gap-2 px-2.5 py-1.5">
              <RefS id="J9" />
              <span className="text-[11.5px] text-ink-soft">4 条 · 2 收藏夹</span>
              <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-live">
                <Pad size={7} live />在线
              </span>
            </div>
            <div className="hair-t flex">
              {[['基板', 'FR-4'], ['层数', '2L'], ['版本', 'R4']].map(([k, v], n, arr) => (
                <div key={k} className={cn('min-w-0 flex-1 px-2 py-1', n < arr.length - 1 && 'hair-r')}>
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
