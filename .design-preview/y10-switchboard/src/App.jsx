import React, { useLayoutEffect, useRef, useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Jack, JackStrip, CordLink, NavCord, Lamp,
  Panel, Pill, PLAT, Btn, Sec, Head,
} from './components/switchboard.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 每张卡的塞孔编号：第一个塞孔有塞绳插着 */
const jackRow = (base, n) =>
  Array.from({ length: n }, (_, k) => ({ n: String(base + k).padStart(2, '0'), live: k === 0 }))

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, large, onClick }) => (
  <Panel hover plug className="group h-full">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 py-4 pl-[30px] pr-4 text-left">
      <JackStrip jacks={jackRow(Number(i.id) * 10, 3)} className="-ml-[8px] mb-0.5" />
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[11px] text-ink-faint">{i.duration}</span>
        <ArrowRight
          size={13}
          className="ml-auto -translate-x-1 text-ink-faint opacity-0 transition-all group-hover:translate-x-0 group-hover:text-copper-text group-hover:opacity-100"
        />
      </div>
      <div className={`font-medium leading-[1.7] text-ink ${large ? 'text-[15.5px]' : 'text-[14px]'}`}>
        {i.title}
      </div>
      <div className={`leading-[1.8] text-ink-soft ${large ? 'text-[13px]' : 'text-[12.5px]'}`}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map((t) => (
          <span key={t} className="sb-chip px-1.5 py-[2px] text-[10.5px] leading-none">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-faint">
        <span>{i.author}</span>
        <span className="text-ink-faint">·</span>
        <span>{i.added}</span>
      </div>
    </button>
  </Panel>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* 机架顶板 */}
      <Panel className="relative mb-8 overflow-hidden">
        <div className="sb-rule absolute left-0 top-0 h-[3px] w-full" />
        <div className="relative px-8 py-8">
          <div className="mb-3 flex items-center gap-2.5">
            <Lamp on size={9} />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-copper-text">
              收藏夹知识库
            </span>
            <span className="sb-tag px-1.5 py-[2px] font-mono text-[10px] leading-none tracking-[0.1em]">
              LINE 01
            </span>
          </div>
          <h1 className="sb-copper-text text-[30px] font-semibold leading-[1.25] tracking-tight sm:text-[36px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.85] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 text-[11.5px] text-ink-faint">最近同步 2 小时前</span>
          </div>
        </div>
        <JackStrip
          jacks={jackRow(1, 5)}
          size={16}
          className="absolute bottom-3 right-6 hidden md:flex"
        />
      </Panel>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Panel hover className="group lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-copper-text">
                最近入库
              </span>
              <span className="font-mono text-[11px] text-ink-faint">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="flex flex-1 flex-col text-left">
              <div
                className="sb-well relative mb-4 flex h-[210px] items-center justify-center overflow-hidden"
                style={{
                  backgroundImage:
                    'radial-gradient(120% 90% at 30% 0%, rgba(150,200,205,.14), rgba(0,0,0,0) 62%), linear-gradient(140deg,#274646,#1d3232 60%,#223c3c)',
                }}
              >
                <span className="sb-lamp-bezel flex h-11 w-11 items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-panel-dark/80">
                    <Play size={14} className="ml-0.5 text-copper-text" fill="currentColor" />
                  </span>
                </span>
                <span className="sb-tag absolute bottom-2 right-2 px-1.5 py-[2px] font-mono text-[11px] leading-none">
                  {first.duration}
                </span>
                <span className="absolute left-2 top-2">
                  <Pill tone={first.platform}>{PLAT[first.platform].label}</Pill>
                </span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.7] text-ink transition-colors group-hover:text-copper-text">
                {first.title}
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-[11px] text-ink-faint">
                {first.tags.map((t) => (
                  <span key={t} className="sb-chip px-1.5 py-[2px] text-[10.5px] leading-none">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </Panel>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标竖排 */}
          <Panel>
            <div className="flex h-full flex-col justify-between px-4 py-1">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-copper-text' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div
                  key={k}
                  className={`flex items-baseline justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-copper/15' : ''}`}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute">
                    <Icon size={11} className="text-copper/80" />{k}
                  </span>
                  <span className={`text-[24px] font-semibold leading-none tabular-nums ${tone}`}>{v}</span>
                </div>
              ))}
            </div>
          </Panel>

          {/* 右列第二块：归纳摘要 */}
          <Panel hover className="group flex-1">
            <button
              onClick={() => go('overview')}
              className="flex h-full w-full flex-col justify-between p-4 text-left"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-copper-text">
                    归纳
                  </span>
                  <ChevronRight
                    size={13}
                    className="text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-copper-text"
                  />
                </div>
                <div className="text-[13px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>
                  ，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex gap-1">
                {[0, 1, 2].map((k) => (
                  <span key={k} className="sb-bar h-1 flex-1 opacity-80" />
                ))}
              </div>
            </button>
          </Panel>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} code={`LINE ${item.id.padStart(2, '0')}`} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" />
            <ol className="space-y-0">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-copper/15 py-2.5 last:border-0">
                  <span className="sb-chip-live mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center font-mono text-[10.5px] font-bold leading-none">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" />
            <ol className="relative ml-1 space-y-0">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-copper/30" />
                  )}
                  <span className="sb-tag relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center font-mono text-[10px] leading-none">
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="sb-well flex gap-2.5 px-3 py-2.5 text-[13px] leading-[1.8] text-ink-soft">
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-amber" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <figure key={q.text} className="sb-well relative my-3 overflow-hidden px-5 py-4">
                  <Quote size={26} className="absolute right-3 top-2 text-copper/20" fill="currentColor" />
                  <blockquote
                    className="relative text-[14px] italic leading-[1.9] text-ink-soft"
                    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
                  >
                    {q.text}
                  </blockquote>
                  <figcaption className="relative mt-2 font-mono text-[11px] text-ink-faint">— {q.t}</figcaption>
                </figure>
              ))
            ) : (
              <p className="text-[13px] text-ink-faint">这条没有提取到金句</p>
            )}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div
            className="sb-well relative flex aspect-video items-center justify-center overflow-hidden"
            style={{
              backgroundImage:
                'radial-gradient(120% 90% at 30% 0%, rgba(150,200,205,.12), rgba(0,0,0,0) 62%), linear-gradient(140deg,#274646,#1d3232)',
            }}
          >
            <span className="text-[11.5px] text-ink-mute">封面 / 代表帧</span>
            <span className="sb-tag absolute bottom-2 right-2 px-1.5 py-[2px] font-mono text-[11px] leading-none">
              {item.duration}
            </span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <Panel>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(
                ([k, v], n, arr) => (
                  <div
                    key={k}
                    className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-copper/15' : ''}`}
                  >
                    <span className="text-ink-mute">{k}</span>
                    <span className="text-right text-ink-soft">{v}</span>
                  </div>
                )
              )}
            </div>
          </Panel>

          <Panel>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-copper-text">标签</span>
                <span className="sb-rule h-px flex-1" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t) => (
                  <span key={t} className="sb-chip px-1.5 py-[2px] text-[11px] leading-none">{t}</span>
                ))}
              </div>
            </div>
          </Panel>

          <a
            href="#"
            className={`flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium transition-all hover:brightness-125 ${p.cls}`}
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
  const hits = ITEMS.filter(
    (i) => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some((x) => x.includes(q))
  )
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" code="LINE 03" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-copper/70" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            id="q" name="q"
            placeholder="输入关键词"
            className="sb-field w-full py-2.5 pl-9 pr-3 text-[13px]"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <Panel>
        <div className="px-5">
          {hits.length ? (
            hits.map((i, n) => (
              <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-copper/15' : ''}`}>
                <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-faint">
                  <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                  <span className="font-mono">03:12</span>
                  <span className="text-ink-faint">·</span>
                  <span>字幕</span>
                </div>
                <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                  …这一段讲<mark className="sb-mark px-1">{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                </div>
              </div>
            ))
          ) : (
            <div className="py-14 text-center text-[13px] text-ink-faint">没有匹配的内容</div>
          )}
        </div>
      </Panel>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" code="LINE 04" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div
              className={`mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center text-[11px] font-semibold ${
                m.role === 'user' ? 'sb-tag' : 'sb-btn-copper'
              }`}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 space-y-1.5">
                      {m.cites.map((c) => (
                        <div
                          key={c.n}
                          className="sb-well group flex items-center gap-2.5 px-3 py-2 text-[12px] transition-all hover:brightness-125"
                        >
                          <span className="sb-chip-live flex h-[17px] w-[17px] shrink-0 items-center justify-center font-mono text-[10px] font-bold leading-none">
                            {c.n}
                          </span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-faint">{c.t}</span>
                          <ChevronRight
                            size={12}
                            className="-mr-1 shrink-0 text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-copper-text"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="sb-well mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <Jack size={12} />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input id="followup" name="followup" placeholder="继续追问…" className="sb-field flex-1 px-3 py-2.5 text-[13px]" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GROUP_CORD = [
  { from: 9, to: 26, label: 'CORD A' },
  { from: 72, to: 46, label: 'CORD B' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        code="LINE 05"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div>
        {GROUPS.map((g, n) => {
          const cord = GROUP_CORD[n % 2]
          return (
            <React.Fragment key={g.name}>
              {/* 整组（卡片 + 下方塞绳）作为一个悬停单元：绳子会跟着下垂摆动 */}
              <div className="group">
                <Panel hover plug>
                  <div className="flex items-center gap-3 border-b border-copper/20 py-3 pl-[30px] pr-5">
                    <span className="sb-chip-live flex h-[19px] w-[19px] shrink-0 items-center justify-center font-mono text-[10.5px] font-bold leading-none">
                      {n + 1}
                    </span>
                    <h3 className="text-[14.5px] font-semibold text-copper-text">{g.name}</h3>
                    <JackStrip jacks={jackRow(70 + n * 5, 3)} size={13} className="ml-auto" />
                    <span className="shrink-0 text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
                  </div>
                  <div className="py-4 pl-[30px] pr-5">
                    <p className="mb-3 text-[13px] leading-[1.85] text-ink-soft">{g.one_line}</p>
                    <p className="sb-well mb-3.5 py-2 pl-3 pr-2 text-[12.5px] leading-[1.8] text-ink-soft">
                      <span className="font-semibold text-copper-text">建议 </span>{g.why}
                    </p>
                    {g.ids.map((id, k) => {
                      const i = ITEMS.find((x) => x.id === id)
                      return (
                        <div
                          key={id}
                          className="flex items-center gap-2.5 border-b border-copper/10 py-2 text-[12.5px] last:border-0"
                        >
                          <span className="w-4 shrink-0 font-mono text-[11px] text-ink-faint">{k + 1}</span>
                          <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                          <span className="truncate text-ink">{i.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-faint">{i.duration}</span>
                        </div>
                      )
                    })}
                  </div>
                </Panel>
                {n < GROUPS.length - 1 && (
                  <CordLink from={cord.from} to={cord.to} label={cord.label} className="my-1" />
                )}
              </div>
            </React.Fragment>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-[#6f9f7c]', bar: 'sb-bar-ok', txt: 'text-ink-mute' },
  run: { dot: 'bg-amber', bar: 'sb-bar', txt: 'text-copper-text' },
  fail: { dot: 'bg-[#b2604a]', bar: 'sb-bar-fail', txt: 'text-[#eebcae]' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" code="LINE 06" acts={<Btn>重试失败</Btn>} />
      <Panel>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div
                key={n}
                className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-copper/15' : ''}`}
              >
                <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${s.dot}`} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className="sb-well hidden h-[5px] w-[112px] shrink-0 overflow-hidden sm:block">
                  <div className={`h-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                </div>
                <span className={`w-[62px] shrink-0 text-right font-mono text-[11px] ${s.txt}`}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </Panel>
    </>
  )
}

/* ---------------- 侧栏（塞孔板） ---------------- */

const NAV_ROW = 35

function Sidebar({ page, setPage }) {
  const navRef = useRef(null)
  const [m, setM] = useState({ top: 0, h: 212 })
  const active = Math.max(0, NAV.findIndex((x) => x.key === page))

  useLayoutEffect(() => {
    const el = navRef.current
    if (el) setM({ top: el.offsetTop + active * NAV_ROW + 22, h: el.offsetHeight })
  }, [active])

  return (
    <aside className="sb-side sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
      <div className="mb-6 flex items-center gap-2 px-1">
        <span className="sb-lamp-bezel flex h-[22px] w-[22px] items-center justify-center">
          <span className="sb-lamp-on block h-[11px] w-[11px]" />
        </span>
        <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
      </div>

      <div className="mb-2 px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
        塞孔板 · JACK PANEL
      </div>

      <div className="relative">
        {m.top > 0 && <NavCord jackTop={m.top} navH={m.h} />}
        <nav ref={navRef} className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => {
            const on = page === key
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={`relative z-10 flex h-[35px] w-full items-center gap-2.5 px-1 text-left text-[13px] transition-all ${
                  on ? 'sb-nav-on font-medium text-copper-text' : 'text-ink-soft hover:bg-white/[.05] hover:text-ink'
                }`}
              >
                <span className="flex w-[16px] shrink-0 items-center justify-center">
                  <Jack live={on} size={15} />
                </span>
                <Icon size={13} className={on ? 'text-copper-text' : 'text-ink-faint'} />
                {label}
              </button>
            )
          })}
        </nav>
        {/* 塞绳架：塞绳垂下后搭在这根铜杆上 */}
        <div className="relative mt-3 h-[14px]">
          <span className="sb-plug absolute left-0 top-[5px] h-[5px] w-full" />
          <span className="absolute left-0 top-[5px] h-[5px] w-[34px] bg-panel-dark/70" />
        </div>
      </div>

      <div className="mt-auto space-y-1.5 px-1 text-[11px] leading-relaxed text-ink-mute">
        <div>4 条 · 2 收藏夹</div>
        <div className="flex items-center gap-1.5">
          网关 <Lamp on size={7} /><span className="text-ink-soft">在线</span>
        </div>
        <div className="pt-1 font-mono text-[10px] tracking-[0.1em] text-ink-faint">
          EXCHANGE 07 · 1926
        </div>
      </div>
    </aside>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <Sidebar page={page} setPage={setPage} />
      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head
              t="条目"
              sub="共 4 条"
              code="LINE 02"
              acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map((i) => (
                <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
              ))}
            </div>
          </>
        )}
        {page === 'item' && <Item item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
