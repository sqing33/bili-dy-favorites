import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, ArrowLeft, Slice,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Plate, cutOf, Band, Rule, Hatch, Tag, Btn, SecRule, RegMark, Nicks,
  Engraving, PlateChip,
} from './components/woodblock.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = { bili: 'B站', dy: '抖音' }

/* 套色三版：朱 / 靛 / 藤黄 */
const HUES = [
  { key: 'shu', c: '#b23a2a', soft: '#f7e9e6', line: '#e2bab2' },
  { key: 'dian', c: '#2e4a6b', soft: '#e8edf2', line: '#b6c4d3' },
  { key: 'teng', c: '#b8891f', soft: '#f8f0da', line: '#dfc98f' },
]

/* 页头：反白标题带 + 排线带 */
const Head = ({ t, sub, acts, cut = 'b' }) => (
  <div className="mb-8">
    <div className="flex items-start justify-between gap-8">
      <div className="min-w-0">
        <Band cut={cut} className="inline-flex items-center gap-2.5 px-3.5 py-1.5">
          <h1 className="text-[22px] font-black leading-none tracking-[0.02em]">{t}</h1>
        </Band>
        <p className="mt-2.5 max-w-[620px] text-[13px] leading-[1.75] text-ink-soft">{sub}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
    </div>
    <Hatch className="mt-4 h-[7px] w-full" />
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large, n = 0 }) => (
  <Plate cut={cutOf(n)} className="group h-full transition-transform duration-200 hover:-translate-y-[2px]">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Tag invert>{PLAT[i.platform]}</Tag>
        <span className="font-mono text-[11px] text-ink-mute">{i.duration}</span>
        <ArrowRight size={14} className="ml-auto -translate-x-1 text-ink/25 transition-all group-hover:translate-x-0 group-hover:text-shu" />
      </div>
      <div className={cn('font-bold leading-[1.5] text-ink', large ? 'text-[15.5px]' : 'text-[14px]')}>{i.title}</div>
      <div className={cn('leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-2 text-[11px] text-ink-mute">
        <span>{i.author}</span>
        <Rule className="h-[9px] w-px" />
        <span className="font-mono">{i.added}</span>
      </div>
    </button>
  </Plate>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero */}
      <Plate cut="a" className="mb-8">
        <div className="flex flex-col lg:flex-row">
          <div className="min-w-0 flex-1 px-8 py-8">
            <div className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] text-shu">
              <Slice size={12} />收藏夹知识库
            </div>
            <h1 className="text-[32px] font-black leading-[1.2] tracking-[0.01em] text-ink sm:text-[38px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3.5 max-w-[560px] text-[13.5px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 text-[11.5px] text-ink-mute">最近同步 2 小时前</span>
            </div>
          </div>
          <div className="relative h-[190px] shrink-0 border-t border-ink/15 lg:h-auto lg:w-[380px] lg:border-l lg:border-t-0">
            <Engraving />
            <span className="absolute bottom-2 right-2.5"><RegMark /></span>
          </div>
        </div>
      </Plate>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Plate cut="b" className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <Band className="px-2 py-[3px] text-[11px] font-bold tracking-[0.2em]">最近入库</Band>
              <span className="font-mono text-[11px] text-ink-mute">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 h-[212px] overflow-hidden border border-ink/70">
                <Engraving />
                <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-ink bg-paper transition-transform duration-200 group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-shu" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 bg-ink px-1.5 py-0.5 font-mono text-[11px] text-paper">{first.duration}</span>
                <span className="absolute left-2 top-2"><Tag invert>{PLAT[first.platform]}</Tag></span>
              </div>
              <div className="text-[16px] font-bold leading-[1.5] text-ink transition-colors group-hover:text-shu">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </button>
          </div>
        </Plate>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标竖排 */}
          <Plate cut="c">
            <div className="flex h-full flex-col justify-between px-4 py-1.5">
              {[
                { k: '条目', v: 4, Icon: Hash },
                { k: '已生成卡片', v: 4, Icon: Check },
                { k: '待处理', v: 0, Icon: Clock },
              ].map(({ k, v, Icon }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-3', n < arr.length - 1 && 'border-b border-ink/15')}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={12} />{k}</span>
                  <span className="text-[26px] font-black leading-none tabular-nums text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Plate>

          {/* 右列第二块：归纳摘要 */}
          <Plate cut="d" className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <Band className="px-2 py-[3px] text-[11px] font-bold tracking-[0.2em]">归纳</Band>
                  <ChevronRight size={14} className="text-ink/30 transition-all group-hover:translate-x-0.5 group-hover:text-shu" />
                </div>
                <div className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-black text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-4 flex gap-1">
                {HUES.map(h => <span key={h.key} className="h-[5px] flex-1" style={{ background: h.c }} />)}
              </div>
            </button>
          </Plate>
        </div>
      </div>

      <SecRule t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => <ItemCard key={i.id} i={i} n={n + 1} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <Head
        t={item.title}
        sub={item.summary}
        acts={<Btn onClick={back}><ArrowLeft size={13} />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <SecRule t="核心要点" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/15 py-3 last:border-0">
                  <span className="mt-[2px] flex h-[20px] w-[20px] shrink-0 items-center justify-center bg-ink font-mono text-[10.5px] font-bold text-paper">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SecRule t="可执行步骤" />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[10px] top-[24px] h-[calc(100%-16px)] w-[2px] bg-ink/20" />}
                  <span className="relative mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-ink bg-paper font-mono text-[10px] font-bold text-ink">{n + 1}</span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SecRule t="容易踩的坑" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 border border-ink/20 bg-kozo px-3 py-2.5 text-[13px] leading-[1.75] text-ink-soft">
                  <AlertTriangle size={14} className="mt-[4px] shrink-0 text-shu" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SecRule t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 border border-ink/20 bg-paper px-5 py-4">
                <Hatch dir="fine" className="absolute left-0 top-0 h-full w-[9px]" />
                <Quote size={26} className="absolute right-3 top-2.5 text-ink/10" fill="currentColor" />
                <blockquote className="relative pl-2 text-[14px] leading-[1.9] text-ink-soft">{q.text}</blockquote>
                <figcaption className="relative mt-2 pl-2 font-mono text-[11px] text-ink-mute">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3.5 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden border border-ink/70">
            <Engraving />
            <span className="relative text-[11.5px] font-bold tracking-[0.16em] text-ink">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 bg-ink px-1.5 py-0.5 font-mono text-[11px] text-paper">{item.duration}</span>
            <span className="absolute left-2 top-2"><Tag invert>{PLAT[item.platform]}</Tag></span>
          </div>

          <Plate cut="c">
            <div className="px-4 py-1.5">
              {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b border-ink/15')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right font-medium text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Plate>

          <Plate cut="d">
            <div className="px-4 py-3">
              <Band className="mb-2.5 inline-flex px-2 py-[2px] text-[10.5px] font-bold tracking-[0.2em]">标签</Band>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </Plate>

          <a href="#" className="flex items-center justify-center gap-1.5 border border-ink bg-ink py-2 text-[13px] font-semibold text-paper transition-colors hover:bg-shu">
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
      <div className="mb-6 flex gap-2.5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="w-full border border-ink bg-paper py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-ink/35 focus:shadow-[inset_0_0_0_1px_#b23a2a]" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <Plate cut="a">
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b border-ink/15')}>
              <div className="mb-1.5 flex items-center gap-2 text-[11px] text-ink-mute">
                <Tag invert>{PLAT[i.platform]}</Tag>
                <span className="font-mono">03:12</span>
                <Rule className="h-[9px] w-px" />
                <span>字幕</span>
              </div>
              <div className="text-[13.5px] font-bold text-ink">{i.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-16 text-center text-[13px] text-ink-mute">没有匹配的内容</div>}
        </div>
      </Plate>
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
          <div key={n} className="flex gap-3.5">
            <div className={cn(
              'mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center text-[11px] font-bold',
              m.role === 'user' ? 'border border-ink bg-paper text-ink' : 'bg-shu text-paper',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1.5 text-[13.5px] leading-[1.75] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex items-center gap-2.5 border border-ink/20 bg-paper px-3 py-2 text-[12px] transition-colors hover:border-shu">
                          <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center bg-shu font-mono text-[10px] font-bold text-paper">{c.n}</span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-ink/25 transition-all group-hover:translate-x-0.5 group-hover:text-shu" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3.5 inline-flex items-center gap-1.5 border border-dashed border-ink/40 px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-[5px] w-[5px] bg-ink/40" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 pt-1">
          <input placeholder="继续追问…"
            className="flex-1 border border-ink bg-paper px-3 py-2.5 text-[13px] outline-none placeholder:text-ink/35 focus:shadow-[inset_0_0_0_1px_#b23a2a]" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三组各一块套色版 ---------------- */

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = HUES[n % 3]
          return (
            <Plate key={g.name} cut={cutOf(n + 1)}>
              <div>
                <Band tone={h.key} className="flex items-center gap-2.5 px-5 py-3">
                  <PlateChip color="#16120f" n={n + 1} className="border border-paper/40" />
                  <h3 className="text-[14.5px] font-black tracking-[0.01em]">{g.name}</h3>
                  <span className="ml-auto flex items-center gap-2 text-[11.5px] opacity-80">
                    <RegMark color={n === 2 ? '#16120f' : '#fbfaf6'} />{g.ids.length} 条
                  </span>
                </Band>
                <div className="px-5 py-4">
                  <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                  <p className="mb-4 border-l-[3px] py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-ink-soft"
                    style={{ borderColor: h.c, background: h.soft }}>
                    <span className="font-bold" style={{ color: h.c }}>建议 </span>{g.why}
                  </p>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className="flex items-center gap-2.5 border-b border-ink/15 py-2.5 text-[12.5px] last:border-0">
                        <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute">{k + 1}</span>
                        <Tag invert>{PLAT[i.platform]}</Tag>
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{i.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Plate>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'bg-ink', bar: 'bg-ink', txt: 'text-ink-mute' },
  run: { dot: 'bg-teng', bar: 'bg-teng', txt: 'text-ink-mute' },
  fail: { dot: 'bg-shu', bar: 'bg-shu', txt: 'text-shu' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <Plate cut="b">
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3 py-3.5 text-[13px]', n < TASKS.length - 1 && 'border-b border-ink/15')}>
                <span className={cn('h-[8px] w-[8px] shrink-0', s.dot)} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className="hidden h-[6px] w-[112px] shrink-0 bg-ink/15 sm:block">
                  <div className={cn('h-full', s.bar)} style={{ width: `${t.p}%` }} />
                </div>
                <span className={cn('w-[62px] shrink-0 text-right font-mono text-[11px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </Plate>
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
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r-2 border-ink bg-paper">
        {/* 顶部排线带 */}
        <Hatch dir="cross" className="h-[9px] w-full shrink-0" />
        <div className="px-3 pb-5 pt-5">
          <div className="mb-7 flex items-center gap-2.5 px-2">
            <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center bg-ink">
              <span className="h-[7px] w-[7px] bg-paper" />
            </span>
            <span className="text-[13px] font-black leading-tight tracking-tight text-ink">收藏夹知识库</span>
          </div>

          <nav className="space-y-0.5">
            {NAV.map(({ key, label, Icon }) => {
              const on = page === key || (page === 'item' && key === 'items')
              return (
                <button key={key} onClick={() => setPage(key)}
                  className={cn(
                    'flex w-full items-center gap-2.5 px-2.5 py-[8px] text-[13px] transition-colors',
                    on
                      ? 'bg-shu font-bold text-paper'
                      : 'text-ink-soft hover:bg-kozo hover:text-ink',
                  )}>
                  <Icon size={14} className={on ? 'text-paper' : 'text-ink-mute'} />{label}
                </button>
              )
            })}
          </nav>

          {/* 刻痕装饰：长短不一的竖线，像刻刀试刀痕 */}
          <div className="mt-7 px-2.5">
            <Nicks className="h-[32px]" />
          </div>
        </div>

        <div className="mt-auto border-t border-ink/15 px-5 py-4 text-[11px] leading-[1.8] text-ink-mute">
          <div>4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-[6px] w-[6px] bg-ink" /><span className="font-semibold text-ink">在线</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-cutin">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <Head t="条目" sub="共 4 条" acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>} />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ITEMS.map((i, n) => <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />)}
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
