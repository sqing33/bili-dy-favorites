import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, X, Clock, Sparkles,
  Play, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  SketchDefs, Sheet, Tape, Mk, Ring, Arrow, Rule, VRule,
  Btn, Sec, Head, Plat, Tag, Field, Bar,
} from './components/sketch.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'

/* 三支笔：荧光黄 / 马克蓝 / 马克红 —— 全站只这三支 */
const SEEDS = ['a', 'b', 'c']
/* 归纳三档的荧光笔顿笔：马克蓝 / 马克红 / 铅笔黑 */
const TICK = ['mk-tick-b', 'mk-tick-r', 'mk-tick-p']

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, n = 0, large }) => (
  <Sheet
    lift
    rot={n % 2 ? 0.35 : -0.4}
    seed={SEEDS[n % 3]}
    tape={n % 3 === 1 ? 'y' : null}
    className="h-full"
  >
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Plat p={i.platform} />
        <span className="hand text-[11.5px] text-pencil">{i.duration}</span>
        <ArrowRight
          size={14}
          className="ml-auto -translate-x-1 text-pencil-light opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-marker-red group-hover:opacity-100"
        />
      </div>
      <div className={cn('font-bold leading-[1.5] text-ink', large ? 'text-[15.5px]' : 'text-[14px]')}>
        {i.title}
      </div>
      <div className={cn('leading-[1.85] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>
        {i.summary}
      </div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2 text-[11.5px] text-pencil">
        <span>{i.author}</span>
        <span className="text-pencil-light">·</span>
        <span className="hand">{i.added}</span>
      </div>
    </button>
  </Sheet>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO：直接画在方格纸上的一张纸 */}
      <Sheet onGrid rot={-0.3} tape="y" className="mb-8 px-7 py-8 sm:px-9 sm:py-9">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-3">
              <span className="hand text-[12px] font-bold tracking-[0.12em] text-marker-blue">
                NOTEBOOK · 收藏夹知识库
              </span>
              <Rule className="shrink-0" style={{ width: 64 }} color="#4a90d9" w={1.6} />
            </div>
            <h1 className="text-[30px] font-bold leading-[1.28] tracking-[-0.01em] text-ink sm:text-[34px]">
              四段收藏，<Mk>一页读完</Mk>
            </h1>
            <p className="mt-3.5 max-w-[540px] text-[13.5px] leading-[1.9] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="hand ml-1 text-[12px] text-pencil">最近同步 2 小时前</span>
            </div>
          </div>

          {/* 页边手写批注：圈注数字 + 弯箭头 */}
          <div className="hidden w-[132px] shrink-0 flex-col items-center gap-1.5 pt-3 sm:flex">
            <Ring color="r">
              <span className="text-[30px] font-bold leading-none text-ink">4</span>
            </Ring>
            <span className="mt-1.5 text-[12px] text-pencil">条收藏</span>
            <Arrow className="mt-1 h-[38px] w-[74px] -scale-x-100" />
            <span className="hand text-[11.5px] text-pencil">都读完了</span>
          </div>
        </div>
      </Sheet>

      {/* BENTO：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Sheet rot={-0.4} seed="a" className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span aria-hidden className="mk-tick" />
                <span className="text-[12px] font-bold tracking-[0.06em] text-ink">最近入库</span>
              </span>
              <span className="hand text-[12px] text-pencil">01 / 04</span>
            </div>

            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="hatch relative mb-4 flex h-[206px] items-center justify-center bg-paper-2">
                <span aria-hidden className="sketch-frame f-b" />
                <span className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/90 transition-transform duration-300 group-hover:scale-110">
                  <span aria-hidden className="ring ring-b" />
                  <Play size={17} className="ml-0.5 text-marker-red" fill="currentColor" />
                </span>
                <span className="absolute left-2.5 top-2.5"><Plat p={first.platform} /></span>
                <span className="hand absolute bottom-2.5 right-2.5 bg-white/90 px-1.5 py-0.5 text-[11.5px] text-ink-soft">
                  {first.duration}
                </span>
              </div>
              <div className="text-[17px] font-bold leading-[1.45] text-ink transition-colors group-hover:text-marker-red">
                {first.title}
              </div>
              <div className="mt-2 text-[12.5px] leading-[1.85] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
                <span className="hand ml-auto text-[11.5px] text-pencil">{first.author}</span>
              </div>
            </button>
          </div>
        </Sheet>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 三个指标：每个数字都圈一下 */}
          <Sheet rot={0.3} seed="b">
            <div className="flex h-full flex-col justify-between px-4 py-1.5">
              {[
                { k: '条目', v: 4, Icon: List, color: 'p' },
                { k: '已生成卡片', v: 4, Icon: Check, color: 'b' },
                { k: '待处理', v: 0, Icon: Clock, color: 'p' },
              ].map(({ k, v, Icon, color }, n, arr) => (
                <div key={k}>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex items-center gap-1.5 text-[11.5px] text-pencil">
                      <Icon size={12} />{k}
                    </span>
                    <Ring color={color}>
                      <span className="text-[20px] font-bold leading-none tabular-nums text-ink">{v}</span>
                    </Ring>
                  </div>
                  {n < arr.length - 1 && <Rule />}
                </div>
              ))}
            </div>
          </Sheet>

          {/* 归纳摘要 */}
          <Sheet lift rot={-0.3} seed="c" className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col p-4 text-left">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="mk-tick mk-tick-b" />
                  <span className="text-[12px] font-bold tracking-[0.06em] text-ink">归纳</span>
                </span>
                <ChevronRight size={14} className="text-pencil-light transition-all group-hover:translate-x-0.5 group-hover:text-marker-blue" />
              </div>
              <div className="text-[13px] leading-[1.85] text-ink-soft">
                已分成 <span className="wavy font-bold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
              </div>

              {/* 三档分组速览：马克蓝 / 马克红 / 铅笔黑 */}
              <div className="mt-4 space-y-2.5">
                {GROUPS.map((g, k) => (
                  <div key={g.name} className="flex items-center gap-2">
                    <span aria-hidden className={cn('mk-tick', TICK[k % 3])} />
                    <span className="truncate text-[12px] text-ink-soft">{g.name}</span>
                    <span className="hand ml-auto shrink-0 text-[11.5px] text-pencil">{g.ids.length}</span>
                  </div>
                ))}
              </div>

              <div className="mt-auto flex gap-1.5 pt-4">
                {['rgba(74,144,217,.55)', 'rgba(229,83,61,.5)', 'rgba(122,122,122,.45)'].map(c => (
                  <span key={c} className="h-[7px] flex-1 rounded-[2px]" style={{ background: c }} />
                ))}
              </div>
            </button>
          </Sheet>
        </div>
      </div>

      {/* 横条便签 */}
      <Sheet rot={0.2} seed="b" tape="b" className="mb-8 flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Quote size={15} className="shrink-0 text-marker-blue" fill="currentColor" />
        <span className="text-[13px] leading-[1.7] text-ink">答案只依据你的收藏，每条都标出处</span>
        <span className="hand ml-auto text-[12px] text-pencil">SOURCE 4 / 4</span>
      </Sheet>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />)}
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
        t="条目" sub={'共 ' + ITEMS.length + ' 条'}
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="mb-5 flex items-center gap-2.5">
        <Mk>{list.length} 条</Mk>
        <span className="hand text-[12px] text-pencil">
          {f === 'all' ? '全部平台' : f === 'bili' ? 'B站' : '抖音'}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          {/* 核心要点 */}
          <section className="mb-9">
            <Sec t="核心要点" aside={item.points.length + ' 条'} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n}>
                  <div className="flex gap-4 py-3">
                    <Ring color="r" className="mt-[3px] h-[21px] w-[21px] shrink-0">
                      <span className="hand text-[12px] font-bold text-ink">{n + 1}</span>
                    </Ring>
                    <span className="text-[13.5px] leading-[1.85] text-ink-soft">{pt}</span>
                  </div>
                  {n < item.points.length - 1 && <Rule />}
                </li>
              ))}
            </ol>
          </section>

          {/* 可执行步骤 */}
          <section className="mb-9">
            <Sec t="可执行步骤" aside={item.steps.length + ' 步'} tone="b" />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-4 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <VRule className="absolute left-[8px] top-[27px] h-[calc(100%-30px)]" />
                  )}
                  <span className="relative mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-pencil-light bg-white">
                    <span className="hand text-[11.5px] font-bold text-pencil">{n + 1}</span>
                  </span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* 容易踩的坑 */}
          <section className="mb-9">
            <Sec t="容易踩的坑" aside={item.pitfalls.length + ' 条'} tone="r" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="relative flex gap-2.5 rounded-[3px] bg-[rgba(229,83,61,.06)] px-3.5 py-2.5">
                  <span aria-hidden className="sketch-frame red f-c" />
                  <AlertTriangle size={14} className="mt-[3px] shrink-0 text-marker-red" />
                  <span className="text-[13px] leading-[1.8] text-ink">{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 原文金句 */}
          <section>
            <Sec t="原文金句" aside={item.quotes.length + ' 条'} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative mb-4 rounded-[3px] bg-white/70 px-5 py-4 last:mb-0">
                <span aria-hidden className="sketch-frame soft f-c" />
                <Quote size={30} className="absolute right-3 top-2 text-grid" fill="currentColor" />
                <blockquote
                  className="relative text-[14.5px] italic leading-[1.95] text-ink"
                  style={{ fontFamily: SERIF }}
                >
                  {q.text}
                </blockquote>
                <figcaption className="hand relative mt-2.5 text-[11.5px] text-pencil">
                  — <span className="wavy wavy-p">{q.t}</span>
                </figcaption>
              </figure>
            )) : (
              <div className="relative rounded-[3px] px-5 py-9 text-center">
                <span aria-hidden className="sketch-frame soft dash f-b" />
                <span className="hand text-[13px] text-pencil">这条没有提取到金句</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="hatch relative flex aspect-video items-center justify-center bg-paper-2">
            <span aria-hidden className="sketch-frame f-b" />
            <span className="relative flex h-[42px] w-[42px] items-center justify-center rounded-full bg-white/90">
              <span aria-hidden className="ring ring-b" />
              <Play size={14} className="ml-0.5 text-marker-red" fill="currentColor" />
            </span>
            <span className="absolute left-2.5 top-2.5"><Plat p={item.platform} /></span>
            <span className="hand absolute bottom-2.5 right-2.5 bg-white/90 px-1.5 py-0.5 text-[11.5px] text-ink-soft">
              {item.duration}
            </span>
          </div>

          <Sheet rot={0.3} seed="b">
            <div className="px-4 py-1">
              {[['平台', item.platform === 'bili' ? 'B站' : '抖音'], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k}>
                  <div className="flex justify-between gap-3 py-2.5 text-[12.5px]">
                    <span className="text-pencil">{k}</span>
                    <span className="text-right text-ink">{v}</span>
                  </div>
                  {n < arr.length - 1 && <Rule />}
                </div>
              ))}
            </div>
          </Sheet>

          <Sheet rot={-0.3} seed="c">
            <div className="px-4 py-3.5">
              <div className="mb-2.5 flex items-center gap-2">
                <span aria-hidden className="mk-tick" />
                <span className="text-[11.5px] font-bold tracking-[0.06em] text-ink">标签</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </Sheet>

          <a
            href="#"
            className={cn(
              'btn btn-md w-full',
              item.platform === 'bili' ? 'bg-[rgba(74,144,217,.16)]' : 'bg-[rgba(229,83,61,.13)]',
            )}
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

      <div className="mb-6 flex gap-3">
        <Field
          icon={<Search size={15} />}
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="输入关键词"
        />
        <Btn primary className="px-5">搜索</Btn>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Mk>{hits.length} 条命中</Mk>
        <span className="hand text-[12px] text-pencil">关键词「{q || '—'}」</span>
      </div>

      <Sheet rot={-0.2} seed="a">
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id}>
              <div className="py-4">
                <div className="mb-1.5 flex items-center gap-2">
                  <Plat p={i.platform} />
                  <span className="hand text-[11.5px] text-pencil">03:12</span>
                  <span className="text-pencil-light">·</span>
                  <span className="text-[11.5px] text-pencil">字幕</span>
                </div>
                <div className="text-[14px] font-bold leading-[1.5] text-ink">{i.title}</div>
                <div className="mt-1.5 text-[12.5px] leading-[1.85] text-ink-soft">
                  …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                </div>
              </div>
              {n < hits.length - 1 && <Rule />}
            </div>
          )) : (
            <div className="py-14 text-center">
              <span className="hand text-[13px] text-pencil">没有匹配的内容</span>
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
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-7">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-4">
            <div className="relative mt-0.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full">
              {m.role !== 'user' && (
                <span aria-hidden className="absolute inset-[3px] rounded-full bg-marker/70" />
              )}
              <span className={cn('hand relative text-[12px] font-bold', m.role === 'user' ? 'text-pencil' : 'text-ink')}>
                {m.role === 'user' ? '我' : 'AI'}
              </span>
              <span aria-hidden className={cn('ring', m.role === 'user' ? 'ring-p' : 'ring-y')} />
            </div>

            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Sheet rot={0.3} seed="b" className="px-4 py-3">
                  <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </Sheet>
              ) : (
                <div className="relative pl-4">
                  <VRule className="absolute inset-y-1 left-0" color="#4a90d9" w={1.6} />
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.95] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2.5">
                      {m.cites.map(c => (
                        <div
                          key={c.n}
                          className="group relative flex cursor-pointer items-center gap-3 rounded-[3px] bg-white/80 px-3 py-2.5 transition-transform duration-200 hover:-translate-y-[2px]"
                        >
                          <span aria-hidden className="sketch-frame soft f-b" />
                          <Ring color="b" className="h-[20px] w-[20px] shrink-0">
                            <span className="hand text-[11px] font-bold text-ink">{c.n}</span>
                          </Ring>
                          <span className="truncate text-[12.5px] text-ink">{c.title}</span>
                          <span className="hand ml-auto shrink-0 text-[11.5px] text-pencil">{c.t}</span>
                          <ChevronRight size={13} className="-mr-1 shrink-0 text-pencil-light transition-all group-hover:translate-x-0.5 group-hover:text-marker-blue" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="relative mt-4 inline-flex items-center gap-2 rounded-[3px] px-3 py-1.5">
                      <span aria-hidden className="sketch-frame soft dash f-c" />
                      <span className="h-[9px] w-[9px] rounded-full bg-marker-red/70" />
                      <span className="text-[11.5px] text-pencil">无出处 · 资料里没有</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-3 pt-1">
          <Field placeholder="继续追问…" />
          <Btn primary className="px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三档 = 马克笔蓝 / 马克笔红 / 铅笔黑 ---------------- */

const TIERS = [
  { tick: 'b', ring: 'b', line: '#4a90d9', band: 'rgba(74,144,217,.13)', mark: 'mk-b' },
  { tick: 'r', ring: 'r', line: '#e5533d', band: 'rgba(229,83,61,.11)', mark: 'mk-r' },
  { tick: 'p', ring: 'p', line: '#7a7a7a', band: 'rgba(122,122,122,.09)', mark: 'mk-ink' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-5">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <Sheet key={g.name} rot={n % 2 ? 0.3 : -0.35} seed={SEEDS[n % 3]} tape={n === 0 ? 'y' : null}>
              <div
                className="flex items-center gap-3 rounded-t-[3px] px-5 py-3"
                style={{ background: t.band }}
              >
                <Ring color={t.ring} className="h-[22px] w-[22px] shrink-0">
                  <span className="hand text-[12.5px] font-bold text-ink">{n + 1}</span>
                </Ring>
                <h3 className="text-[15px] font-bold leading-[1.4] text-ink">{g.name}</h3>
                <span className="hand ml-auto shrink-0 text-[12px] text-pencil">{g.ids.length} 条</span>
              </div>
              <Rule color={t.line} w={1.6} />

              <div className="px-5 py-4">
                <p className="mb-3.5 text-[13px] leading-[1.85] text-ink-soft">{g.one_line}</p>
                <p className="relative mb-4 rounded-[3px] px-3.5 py-2.5 text-[12.5px] leading-[1.8] text-ink">
                  <span aria-hidden className="sketch-frame soft f-c" />
                  <span className={cn('mk mr-2 text-[11.5px] font-bold', t.mark)}>建议</span>
                  {g.why}
                </p>

                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id}>
                      <div className="flex items-center gap-2.5 py-2.5 text-[12.5px]">
                        <span className="hand w-4 shrink-0 text-[11.5px] text-pencil-light">{k + 1}</span>
                        <Plat p={i.platform} />
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="hand ml-auto shrink-0 text-[11.5px] text-pencil">{i.duration}</span>
                      </div>
                      {k < g.ids.length - 1 && <Rule />}
                    </div>
                  )
                })}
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
  ok: { ring: 'ring-b', txt: 'text-pencil', fill: 'rgba(74,144,217,.5)' },
  run: { ring: 'ring-p', txt: 'text-ink', fill: 'rgba(255,224,102,.95)' },
  fail: { ring: '', txt: 'text-marker-red', fill: 'rgba(229,83,61,.45)' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <Mk>完成 2</Mk>
        <Mk tone="b">运行中 1</Mk>
        <Mk tone="r">失败 1</Mk>
      </div>

      <Sheet rot={-0.2} seed="a">
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n}>
                <div className="flex items-center gap-3.5 py-4 text-[13px]">
                  <span className="relative flex h-[22px] w-[22px] shrink-0 items-center justify-center">
                    {t.s === 'ok' && <Check size={13} strokeWidth={3} className="text-marker-blue" />}
                    {t.s === 'run' && <span className="h-[11px] w-[11px] animate-pulse-soft rounded-full bg-marker" />}
                    {t.s === 'fail' && <X size={13} strokeWidth={3} className="text-marker-red" />}
                    <span aria-hidden className={cn('ring', s.ring)} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                  <div className="hidden w-[132px] shrink-0 sm:block"><Bar v={t.p} fill={s.fill} /></div>
                  <span className={cn('hand w-[74px] shrink-0 text-right text-[11.5px]', s.txt)}>{t.m}</span>
                </div>
                {n < TASKS.length - 1 && <Rule />}
              </div>
            )
          })}
        </div>
      </Sheet>

      <Sheet rot={0.25} seed="b" className="mt-6 flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Clock size={14} className="shrink-0 text-pencil" />
        <span className="text-[12.5px] text-ink">失败任务可单独重试，不影响已完成项</span>
        <span className="hand ml-auto text-[12px] text-pencil">QUEUE 4</span>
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
      <SketchDefs />

      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        {/* 侧栏与正文之间：手绘竖线（装订线） */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[8px]">
          <svg className="h-full w-full" viewBox="0 0 8 600" preserveAspectRatio="none">
            <path
              d="M4 0 C 2.6 90, 5.4 180, 4 270 S 2.8 450, 4 600"
              fill="none" stroke="#2f2f2f" strokeWidth="1.5" strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </span>

        <div className="mb-7 flex items-center gap-2.5 px-1.5">
          <span className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center bg-white">
            <span aria-hidden className="sketch-frame f-b" />
            <span className="flex flex-col gap-[3px]">
              <span className="block h-[1.5px] w-[13px] bg-ink" />
              <span className="block h-[1.5px] w-[13px] bg-ink" />
              <span className="block h-[1.5px] w-[8px] bg-marker-red" />
            </span>
          </span>
          <span className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">收藏夹知识库</span>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn('nav-item', active(key) && 'on')}
            >
              <Icon size={14} className={active(key) ? 'text-marker-blue' : 'text-pencil-light'} />
              <span className="relative inline-block">
                <span aria-hidden className={cn('nav-mk', active(key) && 'on')} />
                <span className="relative">{label}</span>
              </span>
            </button>
          ))}
        </nav>

        <div className="mt-auto px-1">
          <Sheet rot={-0.6} seed="c" tape="y" className="px-3 py-2.5">
            <div className="text-[11.5px] text-ink">4 条 · 2 收藏夹</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-pencil">
              网关
              <span className="h-[8px] w-[8px] rounded-full bg-marker-blue/70" />
              <span className="text-ink">在线</span>
            </div>
          </Sheet>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-popin">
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
