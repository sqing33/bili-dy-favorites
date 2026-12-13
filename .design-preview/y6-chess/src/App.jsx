import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, Check, Clock, Sparkles, Play, Hash,
  Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Sheet, Inset, Btn, Pill, Sec, Head, platOf,
  Piece, BoardCorner, MoveNo, NoteMark, EvalMark,
} from './components/chess.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, n, onClick, large }) => (
  <Sheet className="group h-full transition-shadow duration-200 hover:shadow-lift" cornerN={3} cornerCell={7}>
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2 pr-6">
        <Piece n={n} size={15} className="text-ink-soft" />
        <Pill tone={i.platform}>{platOf(i.platform).label}</Pill>
        <span className="alg text-[11px] text-ink-mute">{i.duration}</span>
        <ArrowRight
          size={13}
          className="ml-auto -translate-x-1 text-line opacity-0 transition-all group-hover:translate-x-0 group-hover:text-board group-hover:opacity-100"
        />
      </div>
      <div className={`font-medium leading-[1.55] text-ink ${large ? 'text-[15.5px]' : 'text-[14px]'}`}>{i.title}</div>
      <div className={`leading-[1.75] text-ink-soft ${large ? 'text-[13px]' : 'text-[12.5px]'}`}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-[3px] border border-line-soft bg-page px-1.5 py-[1px] text-[10.5px] leading-[1.6] text-ink-mute">
            {t}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-1.5 text-[11px] text-ink-mute">
        <span>{i.author}</span>
        <span className="text-ink-mute">·</span>
        <span className="alg">{i.added}</span>
      </div>
    </button>
  </Sheet>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* 抬头 */}
      <Sheet className="mb-8" cornerN={5} cornerCell={9}>
        <div className="px-8 py-8 pr-16">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="alg text-[11px] font-semibold tracking-[0.16em] text-board-deep">收藏夹知识库</span>
            <span className="h-px w-10 bg-line" />
            <span className="alg text-[11px] text-ink-mute">开局 · 4 条</span>
          </div>
          <h1 className="text-[30px] font-semibold leading-[1.3] tracking-[-0.015em] text-ink sm:text-[34px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.85] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 text-[11.5px] text-ink-mute">最近同步 2 小时前</span>
          </div>
        </div>
      </Sheet>

      {/* bento：左侧大卡 + 右侧窄列两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Sheet className="lg:flex-[2]" cornerN={4} cornerCell={8}>
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between pr-10">
              <span className="alg text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">最近入库</span>
              <span className="alg text-[11px] text-ink-mute">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 flex h-[200px] items-center justify-center overflow-hidden rounded-[3px] border border-line-soft bg-page">
                <span className="pointer-events-none absolute -bottom-3 -left-3 opacity-[0.4]">
                  <BoardCorner n={6} cell={16} />
                </span>
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-paper shadow-card transition-transform duration-200 group-hover:scale-105">
                  <Play size={15} className="ml-0.5 text-board-deep" fill="currentColor" />
                </span>
                <span className="alg absolute bottom-2 right-2 rounded-[2px] border border-line-soft bg-paper px-1.5 py-0.5 text-[11px] text-ink-soft">
                  {first.duration}
                </span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{platOf(first.platform).label}</Pill></span>
              </div>
              <div className="flex items-start gap-2">
                <Piece n={0} size={17} className="mt-[3px] text-ink-soft" />
                <div className="text-[16px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-board-deep">
                  {first.title}
                </div>
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-[11px] text-ink-mute">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[3px] border border-line-soft bg-page px-1.5 py-[1px]">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </Sheet>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 窄列第一块：三个指标 */}
          <Sheet cornerN={3} cornerCell={7}>
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: 4, Icon: Hash },
                { k: '已生成卡片', v: 4, Icon: Check },
                { k: '待处理', v: 0, Icon: Clock },
              ].map(({ k, v, Icon }, n, arr) => (
                <div
                  key={k}
                  className={`flex items-baseline justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-line-soft' : ''}`}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className="alg text-[24px] font-semibold leading-none text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Sheet>

          {/* 窄列第二块：归纳摘要 */}
          <Sheet className="flex-1" cornerN={3} cornerCell={7}>
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between pr-6">
                  <span className="alg text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-mute">归纳</span>
                  <ChevronRight size={13} className="text-line-hard transition-all group-hover:translate-x-0.5 group-hover:text-board" />
                </div>
                <div className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 border-t border-line-soft pt-2.5">
                {GROUPS.map((g, n) => <EvalMark key={g.name} n={n} size={14} withLabel={false} />)}
                <span className="ml-auto text-[11px] text-ink-mute">局面评估</span>
              </div>
            </button>
          </Sheet>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => <ItemCard key={i.id} i={i} n={n + 1} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back, n }) {
  const p = platOf(item.platform)
  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside="! 好棋" />
            <ol className="space-y-0">
              {item.points.map((pt, k) => (
                <li key={k} className="rule flex gap-2.5 py-2.5 last:border-0 last:shadow-none">
                  <NoteMark kind="good" className="mt-[1px] text-board-deep" />
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="按回合走" />
            <ol className="space-y-0">
              {item.steps.map((pt, k) => (
                <li key={k} className="flex gap-3 border-b border-line-soft py-2.5 last:border-0">
                  <MoveNo n={k + 1} className="mt-[2px] w-[22px] shrink-0 text-[12px] font-semibold text-ink-mute" />
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="? 疑问" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, k) => (
                <li key={k} className="inset flex gap-2.5 px-3 py-2.5">
                  <NoteMark kind="bad" className="mt-[1px] text-dy" />
                  <span className="text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="sheet relative my-3 overflow-hidden px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-line-soft" fill="currentColor" />
                <blockquote
                  className="relative text-[14px] leading-[1.9] text-ink-soft"
                  style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
                >
                  {q.text}
                </blockquote>
                <figcaption className="alg relative mt-2 text-[11px] text-ink-mute">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[3px] border border-line-soft bg-page">
            <span className="pointer-events-none absolute -bottom-4 -right-4 opacity-[0.35]">
              <BoardCorner n={5} cell={14} />
            </span>
            <span className="relative flex flex-col items-center gap-1.5">
              <Piece n={n} size={22} className="text-ink-soft" />
              <span className="text-[11.5px] text-ink-mute">封面 / 代表帧</span>
            </span>
            <span className="alg absolute bottom-2 right-2 rounded-[2px] border border-line-soft bg-paper px-1.5 py-0.5 text-[11px] text-ink-soft">
              {item.duration}
            </span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <Sheet corner={false}>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], k2, arr) => (
                <div
                  key={k}
                  className={`flex justify-between gap-3 py-2 text-[12px] ${k2 < arr.length - 1 ? 'border-b border-line-soft' : ''}`}
                >
                  <span className="text-ink-mute">{k}</span>
                  <span className="alg text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Sheet>

          <Sheet corner={false}>
            <div className="px-4 py-3">
              <div className="alg mb-2 text-[11px] uppercase tracking-[0.12em] text-ink-mute">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-[3px] border border-line-soft bg-page px-1.5 py-[1px] text-[11px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </Sheet>

          <a
            href="#"
            className={`flex items-center justify-center gap-1.5 rounded-[3px] border py-2 text-[13px] font-medium transition-all hover:brightness-[0.97] ${p.cls}`}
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
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="w-full rounded-[3px] border border-line bg-paper py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition-shadow placeholder:text-ink-mute focus:border-board focus:shadow-[0_0_0_2px_rgba(74,124,89,.15)]"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <Sheet corner={false}>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-line-soft' : ''}`}>
              <div className="mb-1 flex items-center gap-2 pr-2 text-[11px] text-ink-mute">
                <Piece n={ITEMS.indexOf(i)} size={13} className="text-ink-soft" />
                <Pill tone={i.platform}>{platOf(i.platform).label}</Pill>
                <span className="alg">03:12</span>
                <span className="text-ink-mute">·</span>
                <span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-ink-mute">没有匹配的内容</div>}
        </div>
      </Sheet>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div
              className={`alg mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[3px] text-[11px] font-semibold
                ${m.role === 'user' ? 'border border-line bg-paper text-ink-mute' : 'border border-board-deep bg-board text-white'}`}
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
                      {m.cites.map(c => (
                        <div
                          key={c.n}
                          className="group flex items-center gap-2.5 rounded-[3px] border border-line bg-paper px-3 py-2 text-[12px] transition-colors hover:border-board-line"
                        >
                          <span className="alg flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-board-soft text-[10.5px] font-bold text-board-deep">
                            {c.n}
                          </span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="alg ml-auto shrink-0 text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-line-hard transition-all group-hover:translate-x-0.5 group-hover:text-board" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-line-hard px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-line-hard" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input
            placeholder="继续追问…"
            className="flex-1 rounded-[3px] border border-line bg-paper px-3 py-2.5 text-[13px] text-ink outline-none transition-shadow placeholder:text-ink-mute focus:border-board focus:shadow-[0_0_0_2px_rgba(74,124,89,.15)]"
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
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-3.5">
        {GROUPS.map((g, n) => (
          <Sheet key={g.name} cornerN={3} cornerCell={7}>
            <div>
              <div className="flex items-center gap-3 border-b border-line-soft bg-page px-5 py-3 pr-10">
                <EvalMark n={n} size={16} />
                <h3 className="text-[14.5px] font-semibold text-ink">{g.name}</h3>
                <span className="alg ml-auto shrink-0 text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="inset mb-3.5 flex gap-2 py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-ink-soft">
                  <NoteMark kind="odd" className="mt-[1px] text-board-deep" />
                  <span><span className="font-semibold text-ink">建议 </span>{g.why}</span>
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b border-line-soft py-2 text-[12.5px] last:border-0">
                      <MoveNo n={k + 1} className="w-[18px] shrink-0 text-[11px] text-ink-mute" />
                      <Pill tone={i.platform}>{platOf(i.platform).label}</Pill>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="alg ml-auto shrink-0 text-[11px] text-ink-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </Sheet>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-board', bar: 'bg-board', txt: 'text-ink-mute' },
  run: { dot: 'bg-line-hard', bar: 'bg-ink-mute', txt: 'text-ink-soft' },
  fail: { dot: 'bg-dy', bar: 'bg-dy', txt: 'text-dy' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <Sheet corner={false}>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-line-soft' : ''}`}>
                <span className={`h-[7px] w-[7px] shrink-0 rounded-full ${s.dot}`} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className="hidden h-[3px] w-[112px] shrink-0 overflow-hidden rounded-full bg-line-soft sm:block">
                  <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                </div>
                <span className={`alg w-[62px] shrink-0 text-right text-[11px] ${s.txt}`}>{t.m}</span>
              </div>
            )
          })}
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
  const itemN = ITEMS.indexOf(item)
  const active = page === 'item' ? 'items' : page

  return (
    <div className="flex min-h-screen">
      <aside className="rail sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-6 flex items-center gap-2 px-2">
          <BoardCorner n={2} cell={9} />
          <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }, n) => {
            const on = active === key
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                data-no={`${n + 1}.`}
                className={`navno flex w-full items-center gap-2 rounded-[3px] py-[7px] pl-2 pr-2.5 text-[13px] transition-colors duration-150
                  ${on ? 'turnmark navno-on font-medium text-board-deep' : 'text-ink-soft hover:bg-paper hover:text-ink'}`}
              >
                <Icon size={14} className={on ? 'text-board-deep' : 'text-ink-mute'} />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-1.5 px-2.5 text-[11px] leading-[1.7] text-ink-mute">
          <div className="alg">4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 rounded-full bg-board" /><span className="text-board-deep">在线</span>
          </div>
          <div className="flex items-center gap-1.5 pt-1">
            <span className="alg text-[10.5px] tracking-[0.1em] text-ink-mute">WHITE TO MOVE</span>
            <span className="h-[9px] w-[2px] animate-blink bg-board-deep" />
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page + itemId} className="animate-movein">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <Head
                t="条目"
                sub="共 4 条"
                acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ITEMS.map((i, n) => <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />)}
              </div>
            </>
          )}
          {page === 'item' && <Item item={item} n={itemN} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
