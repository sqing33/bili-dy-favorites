import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Library, BookOpen,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  CallCard, Drawer, DrawerPanel, PaperCard, Field, FieldDiv, Rod, StackRim,
  Serif, SectionRule, PageHead, Btn, callNo, PLATNAME, PlatCode,
} from './components/catalog.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, code: 'A' },
  { key: 'items', label: '条目', Icon: List, code: 'B' },
  { key: 'search', label: '检索', Icon: Search, code: 'C' },
  { key: 'ask', label: '问答', Icon: MessageSquare, code: 'D' },
  { key: 'overview', label: '归纳', Icon: Layers, code: 'E' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, code: 'F' },
]

/* 分组着色：字面量类名，避免拼接被 purge */
const TINTS = [
  { soft: 'tint-violet', edge: 'edge-violet', hue: 'hue-violet' },
  { soft: 'tint-amber', edge: 'edge-amber', hue: 'hue-amber' },
  { soft: 'tint-moss', edge: 'edge-moss', hue: 'hue-moss' },
]

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      <PaperCard
        className="mb-8"
        bodyClass="px-8 py-8"
        band={
          <>
            <Field k="分类" v="卡片目录" />
            <FieldDiv />
            <Field k="著录" v="收藏夹知识库" />
            <FieldDiv />
            <Field k="排架号" v="CAB 01 / 2026-11" accent />
          </>
        }
        bandRight={<span className="font-mono text-[10.5px] text-ink-mute">SYNC 2H AGO</span>}
      >
        <div className="mb-2.5 flex items-center gap-2">
          <span className="brass h-[9px] w-[9px] rounded-full" />
          <span className="label-cap text-ink-mute">收藏夹知识库 · 目录柜 01</span>
        </div>
        <Serif as="h1" className="text-[32px] font-semibold leading-[1.25] text-ink sm:text-[38px]">
          四段收藏，一页读完
        </Serif>
        <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.85] text-ink-soft">
          每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
        </p>
        <div className="mt-6 flex items-center gap-2">
          <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
          <Btn onClick={() => go('overview')}>看归纳</Btn>
          <span className="ml-2 font-mono text-[11.5px] text-ink-mute">最近同步 2 小时前</span>
        </div>
      </PaperCard>

      {/* bento：左侧大卡（抽屉） + 右侧窄列两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Drawer plate="最近入库" code="CARD 01 / 04" className="lg:flex-[2]" wellClass="px-4 pb-1 pt-4">
          <StackRim className="mb-2.5" />
          <div className="flex flex-1 flex-col">
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div
                className="relative mb-4 flex h-[196px] items-center justify-center overflow-hidden rounded-[2px] border border-edge/70"
                style={{
                  background:
                    'repeating-linear-gradient(135deg,#efe9db 0 6px,#e8e1cf 6px 12px)',
                }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-edge bg-[#fdfaf3] shadow-[0_1px_2px_rgba(36,31,25,.18)] transition-transform group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-wood" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 rounded-[2px] border border-edge/70 bg-[#fdfaf3]/90 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
                  {first.duration}
                </span>
                <span className="absolute left-2 top-2"><PlatCode tone={first.platform} /></span>
                <span className="absolute bottom-2 left-2 font-mono text-[10.5px] text-ink-mute">封面 / 代表帧</span>
              </div>
              <Serif as="h2" className="text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-wood-deep">
                {first.title}
              </Serif>
              <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[2px] border border-rule/70 bg-[#f3eee1] px-1.5 py-[1px] font-mono text-[10.5px] text-ink-mute">{t}</span>
                ))}
                <span className="ml-auto font-mono text-[11px] font-semibold text-wood">{callNo(first)}</span>
              </div>
            </button>
            <Rod className="mt-4" />
          </div>
        </Drawer>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 窄列第一块：馆藏统计 */}
          <PaperCard
            band={<><Field k="分类" v="馆藏统计" /><FieldDiv /><Field k="排架号" v="STAT 04" accent /></>}
            bodyClass="px-4 pb-5 pt-1"
          >
            {[
              { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
              { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-moss' },
              { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
            ].map(({ k, v, Icon, tone }, n, arr) => (
              <div key={k} className={`flex items-baseline justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-rule/50' : ''}`}>
                <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                <span className={`font-mono text-[24px] font-semibold leading-none tabular-nums ${tone}`}>{v}</span>
              </div>
            ))}
          </PaperCard>

          {/* 窄列第二块：归纳 */}
          <PaperCard
            className="flex-1"
            band={<><Field k="分类" v="归纳" /><FieldDiv /><Field k="排架号" v="GRP 03" accent /></>}
            bodyClass="p-0"
          >
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between px-4 pb-5 pt-3.5 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="label-cap text-ink-mute">自动分组</span>
                  <ChevronRight size={13} className="text-edge transition-all group-hover:translate-x-0.5 group-hover:text-wood" />
                </div>
                <p className="text-[13px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </p>
              </div>
              <div className="mt-4 flex gap-1">
                {TINTS.map(h => <span key={h.soft} className={`h-[6px] flex-1 rounded-[1px] border ${h.edge} ${h.soft}`} />)}
              </div>
            </button>
          </PaperCard>
        </div>
      </div>

      <SectionRule t="其余条目" aside="点击卡片进入著录详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <CallCard key={i.id} item={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <PageHead t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <PaperCard
            className="mb-8"
            band={
              <>
                <Field k="分类" v={PLATNAME[item.platform]} />
                <FieldDiv />
                <Field k="著录" v={item.author} />
                <FieldDiv />
                <Field k="排架号" v={callNo(item)} accent />
              </>
            }
            bandRight={<span className="font-mono text-[10.5px] text-ink-mute">CARD c.{item.id}</span>}
            bodyClass="px-5 pb-6 pt-1"
          >
            {[['平台', PLATNAME[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-rule/50' : ''}`}>
                <span className="label-cap">{k}</span>
                <span className="text-right font-mono text-ink-soft">{v}</span>
              </div>
            ))}
          </PaperCard>

          <section className="mb-8">
            <SectionRule t="核心要点" aside={`${item.points.length} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-rule/50 py-2.5 last:border-0">
                  <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[2px] border border-wood-line bg-wood-soft font-mono text-[10.5px] font-bold text-wood-deep">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SectionRule t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-rule/70" />}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-edge bg-[#f6f1e5] font-mono text-[10px] text-ink-mute">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SectionRule t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="call-slip flex gap-2.5 rounded-[2px] border-l-2 border-l-rust px-3 py-2 text-[13px] leading-[1.75] text-ink-soft">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-rust" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionRule t="原文金句" aside={`${item.quotes.length} 条`} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="cardstock relative my-3 overflow-hidden rounded-[2px] border border-edge/70 px-5 pb-6 pt-4 shadow-card">
                <Quote size={26} className="absolute right-3 top-2 text-rule/50" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.9] text-ink-soft">
                  <Serif>{q.text}</Serif>
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] text-ink-mute">— {q.t}</figcaption>
                <span aria-hidden="true" className="notch notch-sm absolute bottom-0 left-1/2 -translate-x-1/2" />
              </figure>
            )) : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div
            className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[2px] border border-edge/70"
            style={{ background: 'repeating-linear-gradient(135deg,#efe9db 0 6px,#e8e1cf 6px 12px)' }}
          >
            <span className="font-mono text-[11.5px] text-ink-mute">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded-[2px] border border-edge/70 bg-[#fdfaf3]/90 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{item.duration}</span>
            <span className="absolute left-2 top-2"><PlatCode tone={item.platform} /></span>
          </div>

          <PaperCard
            band={<><Field k="分类" v="标签" /><FieldDiv /><Field k="排架号" v={`TAG ${item.tags.length}`} accent /></>}
            bodyClass="px-4 pb-5 pt-3"
          >
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => (
                <span key={t} className="rounded-[2px] border border-rule/70 bg-[#f3eee1] px-1.5 py-[1px] font-mono text-[11px] text-ink-soft">{t}</span>
              ))}
            </div>
          </PaperCard>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 rounded-[2px] border border-wood-line bg-wood-soft py-2 text-[13px] font-medium text-wood-deep transition-colors hover:bg-[#e7d9c1]"
          >
            在原站打开 <ExternalLink size={12} />
          </a>

          <div className="pt-1"><Rod /></div>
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
      <PageHead t="检索" sub="中文子串匹配，结果为原文片段" />

      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="cardstock w-full rounded-[2px] border border-edge py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-mute/70 focus:border-wood"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <PaperCard
        band={<><Field k="分类" v="检索结果" /><FieldDiv /><Field k="命中" v={`${hits.length} 条`} accent /></>}
        bodyClass="px-5 pb-6 pt-1"
      >
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-rule/50' : ''}`}>
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <PlatCode tone={i.platform} />
              <span className="font-mono text-[11px] text-ink-mute">03:12</span>
              <span className="text-rule">·</span>
              <span className="label-cap">字幕</span>
              <span className="ml-auto font-mono text-[10.5px] text-wood">{callNo(i)}</span>
            </div>
            <Serif as="h3" className="text-[13.5px] font-semibold text-ink">{i.title}</Serif>
            <p className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </p>
          </div>
        )) : <div className="py-14 text-center text-[13px] text-ink-mute">没有匹配的内容</div>}
      </PaperCard>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <PageHead t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <span className={`mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[2px] text-[11px] font-semibold ${m.role === 'user'
              ? 'border border-edge bg-[#f6f1e5] text-ink-mute'
              : 'border border-wood-deep bg-wood text-[#fdf8ee]'}`}>
              {m.role === 'user' ? '我' : 'AI'}
            </span>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <PaperCard
                  band={<><Field k="分类" v="咨询" /><FieldDiv /><Field k="编号" v={`Q.${n + 1}`} accent /></>}
                  bodyClass="px-4 pb-5 pt-3"
                >
                  <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </PaperCard>
              ) : (
                <PaperCard
                  band={<><Field k="分类" v="答复" /><FieldDiv /><Field k="依据" v={`${m.cites.length} 处`} accent /></>}
                  bodyClass="px-5 pb-6 pt-4"
                >
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-1.5">
                      <div className="label-cap mb-1">出处</div>
                      {m.cites.map(c => (
                        <div key={c.n} className="call-slip group flex items-center gap-2.5 rounded-[2px] px-3 py-2 text-[12px] transition-colors hover:bg-[#fdf8ea]">
                          <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[2px] border border-wood-line bg-wood-soft font-mono text-[10px] font-bold text-wood-deep">{c.n}</span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-edge transition-all group-hover:translate-x-0.5 group-hover:text-wood" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-[2px] border border-dashed border-edge px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-ink-mute" />无出处 · 资料里没有
                    </div>
                  )}
                  <div className="mt-4"><Rod /></div>
                </PaperCard>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input
            placeholder="继续追问…"
            className="cardstock flex-1 rounded-[2px] border border-edge px-3 py-2.5 text-[13px] outline-none transition-colors placeholder:text-ink-mute/70 focus:border-wood"
          />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage() {
  return (
    <>
      <PageHead
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = TINTS[n % 3]
          return (
            <PaperCard
              key={g.name}
              band={
                <>
                  <Field k="分类" v={`分组 ${n + 1}`} />
                  <FieldDiv />
                  <Field k="著录" v={`${g.ids.length} 条`} />
                  <FieldDiv />
                  <Field k="排架号" v={`GRP ${String(n + 1).padStart(2, '0')}`} accent />
                </>
              }
              bodyClass="p-0"
            >
              <div className={`flex items-center gap-2.5 border-b px-5 py-3 ${h.soft} ${h.edge}`}>
                <span className={`flex h-[19px] w-[19px] items-center justify-center rounded-[2px] border bg-[#fdfaf3] font-mono text-[10.5px] font-bold ${h.edge} ${h.hue}`}>{n + 1}</span>
                <Serif as="h3" className={`text-[14.5px] font-semibold ${h.hue}`}>{g.name}</Serif>
                <span className="ml-auto font-mono text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
              </div>
              <div className="px-5 pb-6 pt-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="call-slip mb-3.5 rounded-[2px] border-l-2 border-l-wood py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-ink-soft">
                  <span className="font-semibold text-wood-deep">建议 </span>{g.why}
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b border-rule/50 py-2 text-[12.5px] last:border-0">
                      <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute">{k + 1}</span>
                      <PlatCode tone={i.platform} />
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-wood">{callNo(i)}</span>
                    </div>
                  )
                })}
                <div className="mt-4"><Rod /></div>
              </div>
            </PaperCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-moss', bar: 'bg-moss', txt: 'text-ink-mute' },
  run: { dot: 'bg-brass', bar: 'bg-brass', txt: 'text-ink-mute' },
  fail: { dot: 'bg-rust', bar: 'bg-rust', txt: 'text-rust' },
}

function TasksPage() {
  return (
    <>
      <PageHead t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <PaperCard
        band={<><Field k="分类" v="任务队列" /><FieldDiv /><Field k="排架号" v={`JOB ${TASKS.length}`} accent /></>}
        bodyClass="px-5 pb-6 pt-1"
      >
        {TASKS.map((t, n) => {
          const s = ST[t.s]
          return (
            <div key={n} className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-rule/50' : ''}`}>
              <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${s.dot}`} />
              <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
              <div className="hidden h-[4px] w-[112px] shrink-0 overflow-hidden rounded-[1px] border border-rule/70 bg-[#eee7d7] sm:block">
                <div className={`h-full ${s.bar}`} style={{ width: `${t.p}%` }} />
              </div>
              <span className={`w-[68px] shrink-0 text-right font-mono text-[11px] ${s.txt}`}>{t.m}</span>
            </div>
          )
        })}
      </PaperCard>
      <div className="mt-4"><Rod /></div>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <aside className="wood sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-[#3d2811] px-3 py-4 shadow-[2px_0_12px_-8px_rgba(20,12,4,.8)]">
        <div className="mb-4 flex items-center gap-2 px-0.5">
          <span className="brass flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[2px] shadow-[inset_0_0_0_1px_rgba(45,30,8,.55)]">
            <Library size={14} className="text-[#40290f]" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold leading-tight text-[#fbf1de]">收藏夹知识库</span>
            <span className="label-cap block text-[#e8d6b4]/70">CARD CATALOG</span>
          </span>
        </div>

        <nav className="space-y-[7px]">
          {NAV.map(({ key, label, Icon, code }) => (
            <DrawerPanel
              key={key}
              active={page === key}
              label={label}
              Icon={Icon}
              code={code}
              onClick={() => setPage(key)}
            />
          ))}
        </nav>

        <div className="my-3.5 h-px bg-[#f6e6c6]/20" />

        <div className="space-y-[7px]">
          {[
            { label: '待归档', Icon: BookOpen, code: '0' },
            { label: '已借出', Icon: ArrowRight, code: '0' },
            { label: '缺藏', Icon: AlertTriangle, code: '0' },
          ].map(({ label, Icon, code }) => (
            <DrawerPanel key={label} label={label} Icon={Icon} code={code} onClick={() => setPage('tasks')} />
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="rounded-[2px] border border-[#3d2811]/70 bg-[#5d3c1d]/70 p-2.5 text-[11px] leading-relaxed text-[#e9d9bd]">
            <div className="font-mono">4 条 · 2 收藏夹</div>
            <div className="mt-1 flex items-center gap-1.5">
              网关 <span className="h-1.5 w-1.5 rounded-full bg-[#a8c48f]" /><span className="text-[#c7dcb0]">在线</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <PageHead
                t="条目"
                sub="共 4 条"
                acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ITEMS.map(i => <CallCard key={i.id} item={i} onClick={() => go('item', i.id)} />)}
              </div>
            </>
          )}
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
