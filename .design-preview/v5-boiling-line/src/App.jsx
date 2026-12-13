import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, Sparkles, Hash, Clock, Check, ChevronRight, Quote,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  BoardDefs, BoardCard, Rule, Underline, CircleMark, Arrow, CheckMark, CrossMark,
  Sticky, Btn, Sec, Head, Plat, Tag, Field, Bar, WorkflowDiagram, SceneSketch,
} from './components/board.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* ---------------- 条目卡片 ---------------- */
const ItemCard = ({ i, onClick, boil = false }) => (
  <BoardCard
    as="button"
    type="button"
    onClick={onClick}
    hover
    boil={boil}
    className="flex h-full w-full flex-col p-4 text-left"
  >
    <div className="flex items-center gap-2">
      <Plat p={i.platform} />
      <span className="font-mono text-[10.5px] text-ink-faint">{i.duration}</span>
      <ArrowRight
        size={13}
        className="ml-auto text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-mark-blue"
      />
    </div>
    <div className="mt-2.5 text-[14px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-mark-blue">
      {i.title}
    </div>
    <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">{i.summary}</div>
    <div className="mt-3 flex flex-wrap gap-1.5">
      {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
    </div>
    <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-ink-faint">
      <span>{i.author}</span><span>·</span><span>{i.added}</span>
    </div>
  </BoardCard>
)

/* ---------------- 总览：白板讲解 + bento ---------------- */
function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：左侧讲解，右侧白板流程图 */}
      <BoardCard className="mb-4 px-7 py-7">
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[minmax(0,1fr)_372px]">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2">
              <span aria-hidden className="h-[6px] w-[18px] rotate-[-2deg] rounded-[2px] bg-mark-blue/80" />
              <span className="text-[10.5px] font-bold tracking-[0.16em] text-ink-faint">
                收藏夹知识库 / 白板笔记
              </span>
            </div>
            <h1 className="text-[36px] font-extrabold leading-[1.2] tracking-[-0.025em] text-ink">
              四段收藏，<CircleMark tone="red" className="px-0.5">一页</CircleMark>读完
            </h1>
            <p className="mt-4 max-w-[520px] text-[13.5px] leading-[1.9] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1.5 flex items-center gap-1.5 text-[11.5px] text-ink-mute">
                <CheckMark className="h-3 w-3 text-mark-green" />最近同步 2 小时前
              </span>
            </div>
          </div>
          <WorkflowDiagram />
        </div>
      </BoardCard>

      {/* bento：大卡 + 320px 窄列 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <BoardCard boil hover className="lg:flex-[2]">
          <button
            type="button"
            onClick={() => go('item', first.id)}
            className="flex h-full w-full flex-col p-5 text-left"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10.5px] font-bold tracking-[0.14em] text-ink-faint">最近入库</span>
              <span className="font-mono text-[10.5px] text-ink-faint">01 / 04</span>
            </div>
            <SceneSketch className="h-[212px] w-full" />
            <div className="mt-3.5 text-[16px] font-bold leading-[1.5] text-ink transition-colors group-hover:text-mark-blue">
              {first.title}
            </div>
            <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">{first.summary}</div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto flex items-center gap-1.5 text-[11px] text-ink-faint">
                {first.author} <span>·</span> {first.duration}
              </span>
            </div>
          </button>
        </BoardCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <Sticky className="p-3.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold tracking-[0.12em] text-ink/60">本周先看</span>
              <span aria-hidden className="h-[2px] flex-1 bg-mark-red/60" />
            </div>
            <div className="mt-1.5 text-[12.5px] font-bold leading-[1.65] text-ink">
              Three.js 那条<br />先看「光照层次」
            </div>
            <div className="mt-1 flex items-center justify-between text-[10.5px] text-ink/65">
              <span>08:24 · 第 1 条</span>
              <ArrowRight size={12} />
            </div>
          </Sticky>

          <BoardCard>
            <div className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10.5px] font-bold tracking-[0.14em] text-ink-faint">现在</span>
                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-mark-green">
                  <span className="h-1.5 w-1.5 rounded-full bg-mark-green" />在线
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { k: '条目', v: '04', tone: 'text-mark-blue', Ico: Hash },
                  { k: '卡片', v: '04', tone: 'text-mark-green', Ico: Check },
                  { k: '待处理', v: '00', tone: 'text-ink', Ico: Clock },
                ].map(({ k, v, tone, Ico }) => (
                  <div key={k}>
                    <div className="flex items-center gap-1 text-[10px] text-ink-faint"><Ico size={10} />{k}</div>
                    <div className={cn('mt-1 text-[25px] font-extrabold leading-none tabular-nums', tone)}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-1.5 border-t border-ink/10 pt-2.5 text-[10.5px] text-ink-mute">
                <CheckMark className="h-3 w-3 text-mark-green" />全部已提炼成卡片
              </div>
            </div>
          </BoardCard>

          <BoardCard hover as="button" type="button" onClick={() => go('overview')} className="flex-1 text-left">
            <div className="flex h-full w-full flex-col justify-between p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold tracking-[0.14em] text-ink-faint">归纳</span>
                <ArrowRight
                  size={13}
                  className="text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-mark-blue"
                />
              </div>
              <div className="mt-2 text-[13px] leading-[1.8] text-ink-soft">
                已分成 <span className="font-bold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
              </div>
              <div className="mt-4 flex items-center gap-1.5">
                <span className="h-[5px] flex-1 rounded-[2px] bg-mark-blue/70" />
                <span className="h-[5px] flex-1 rounded-[2px] bg-mark-red/60" />
                <span className="h-[5px] flex-1 rounded-[2px] bg-mark-green/60" />
                <span className="ml-1 text-[10px] text-ink-faint">3 组</span>
              </div>
            </div>
          </BoardCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} boil={n === 0} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 条目列表 ---------------- */
function ItemsPage({ go }) {
  const [tab, setTab] = useState('all')
  const list = tab === 'all' ? ITEMS : ITEMS.filter(i => i.platform === tab)
  return (
    <>
      <Head
        t="条目"
        sub="共 4 条 · 全部已转成结构化卡片"
        acts={
          <>
            <Btn small primary={tab === 'all'} onClick={() => setTab('all')}>全部</Btn>
            <Btn small primary={tab === 'bili'} onClick={() => setTab('bili')}>B站</Btn>
            <Btn small primary={tab === 'dy'} onClick={() => setTab('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard key={i.id} i={i} boil={n === 0} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */
function Item({ item, back }) {
  const platLabel = item.platform === 'bili' ? 'B站' : '抖音'
  return (
    <>
      <Head
        t={item.title}
        sub={item.summary}
        acts={<Btn onClick={back}><ChevronRight size={12} className="rotate-180" />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec n="01" t="核心要点" aside={`${item.points.length} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/10 py-2.5 last:border-0">
                  <span className="mt-[4px] w-[20px] shrink-0 text-[10.5px] font-extrabold tabular-nums text-mark-blue">
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec n="02" t="可执行步骤" aside="按顺序" />
            <ol className="relative ml-1">
              <svg
                aria-hidden
                viewBox="0 0 8 300"
                preserveAspectRatio="none"
                className="absolute bottom-[12px] left-[9px] top-[18px] w-[8px]"
              >
                <path
                  d="M4.2 0 C 3.1 48, 5.2 92, 3.9 148 S 3.2 240, 4.4 300"
                  fill="none" stroke="#a4a9a5" strokeWidth="1.4" strokeLinecap="round"
                  vectorEffect="non-scaling-stroke" opacity="0.55"
                />
              </svg>
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 last:pb-0">
                  <span
                    className="relative z-[1] mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center border-[1.6px] border-mark-blue bg-white text-[9.5px] font-extrabold text-mark-blue"
                    style={{ borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' }}
                  >
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec n="03" t="容易踩的坑" aside="注意" tone="red" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="wb-card bg-mark-red/10 px-3.5 py-2.5">
                  <span aria-hidden className="wb-frame f-red r-sm" />
                  <div className="flex gap-2.5">
                    <CrossMark className="mt-[4px] h-3.5 w-3.5 shrink-0 text-mark-red" />
                    <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec n="04" t="原文金句" aside="原话" />
            {item.quotes.length ? item.quotes.map(q => (
              <BoardCard key={q.text} frame="blue-soft" className="my-3 px-5 py-4">
                <Quote size={24} className="absolute right-4 top-3 text-mark-blue/10" fill="currentColor" />
                <blockquote className="relative font-serif text-[15px] italic leading-[1.9] text-ink-soft">
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] text-ink-faint">— {q.t}</figcaption>
              </BoardCard>
            )) : <p className="text-[13px] text-ink-faint">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[12px] bg-board-gray">
            <span aria-hidden className="wb-frame f-soft boil" />
            <svg viewBox="0 0 240 135" aria-hidden className="block h-full w-full">
              <circle
                cx="120" cy="62" r="30" fill="none" stroke="#e04b3a" strokeWidth="2"
                opacity="0.68" transform="rotate(-4 120 62)"
              />
              <path
                d="M112 48 L 136 62 L 112 76 Z" fill="rgba(224,75,58,.14)"
                stroke="#e04b3a" strokeWidth="2" strokeLinejoin="round"
              />
              <path d="M84 106 C 104 111, 136 111, 156 105" fill="none" stroke="#2b2b2b" strokeWidth="1.2" opacity="0.2" />
              <text x="120" y="120" textAnchor="middle" fontSize="9" fill="#737875">封面 / 代表帧</text>
            </svg>
            <span className="absolute bottom-2 right-2 z-[3] rounded bg-white/85 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-soft">
              {item.duration}
            </span>
            <span className="absolute left-2 top-2 z-[3]"><Plat p={item.platform} /></span>
          </div>

          <div className="flex items-center gap-1.5 pl-1 text-[10.5px] text-mark-green">
            <CheckMark className="h-3 w-3" />已转写 · 已抽帧
          </div>

          <BoardCard>
            <div className="px-4 py-1.5">
              {[['平台', platLabel], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-ink/10')}
                >
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </BoardCard>

          <BoardCard>
            <div className="px-4 py-3">
              <div className="mb-2 text-[10.5px] font-bold tracking-[0.12em] text-ink-faint">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </BoardCard>

          <a href="#" className="btn btn-md btn-primary w-full">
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
    i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q))
  )
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-5 flex gap-2">
        <Field
          icon={<Search size={14} />}
          tone="blue"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="输入关键词"
        />
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-5 flex items-center gap-2.5 text-[10.5px] text-ink-faint">
        <span className="font-semibold text-mark-red">命中 {hits.length} 条</span>
        <Rule tone="faint" w={1.2} className="flex-1" />
        <span>按相关度</span>
      </div>

      <BoardCard>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-3.5', n < hits.length - 1 && 'border-b border-ink/10')}>
              <div className="mb-1 flex items-center gap-2 text-[10.5px] text-ink-faint">
                <Plat p={i.platform} />
                <span className="font-mono">03:12</span><span>·</span><span>字幕</span>
              </div>
              <div className="text-[13.5px] font-semibold text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="flex flex-col items-center gap-2 py-14 text-[13px] text-ink-faint">
              <CircleMark tone="red"><span className="px-1 text-[15px] font-bold text-ink-soft">没有匹配</span></CircleMark>
              <span>换个词再试</span>
            </div>
          )}
        </div>
      </BoardCard>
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
              className={cn(
                'mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center text-[10.5px] font-extrabold',
                m.role === 'user'
                  ? 'rounded-[4px_6px_5px_5px] border border-ink/25 bg-white text-ink-mute'
                  : 'border border-mark-blue/50 bg-mark-blue/10 text-mark-blue'
              )}
              style={m.role === 'ai' ? { borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' } : undefined}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </div>

            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.9] text-ink">{m.text}</p>
              ) : (
                <BoardCard frame="soft" boil={n === 1} className="px-4 py-3.5">
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}

                  {m.cites.length > 0 ? (
                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-[0.12em] text-mark-red">出处</span>
                        <Rule tone="faint" w={1.2} className="flex-1" />
                      </div>
                      <div className="space-y-1.5">
                        {m.cites.map(c => (
                          <div
                            key={c.n}
                            className="group flex items-center gap-2.5 rounded-[8px] border border-ink/20 bg-white px-3 py-2 text-[12px] transition-colors hover:border-mark-blue/40"
                          >
                            <span
                              className="flex h-[17px] w-[17px] shrink-0 items-center justify-center border border-mark-blue text-[9px] font-extrabold text-mark-blue"
                              style={{ borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' }}
                            >
                              {c.n}
                            </span>
                            <span className="truncate text-ink-soft">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-faint">{c.t}</span>
                            <ChevronRight
                              size={12}
                              className="-mr-1 shrink-0 text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-mark-blue"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-[8px] border border-dashed border-ink/25 px-2.5 py-1 text-[11px] text-ink-mute">
                      <CrossMark className="h-2.5 w-2.5 text-mark-red" />无出处 · 资料里没有
                    </div>
                  )}
                </BoardCard>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <Field placeholder="继续追问…" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */
const HUES = [
  { c: '#2f6fd0', soft: 'rgba(47,111,208,.08)' },
  { c: '#e04b3a', soft: 'rgba(224,75,58,.07)' },
  { c: '#3aa06b', soft: 'rgba(58,160,107,.08)' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-3.5">
        {GROUPS.map((g, n) => {
          const h = HUES[n % 3]
          return (
            <BoardCard key={g.name}>
              <div className="flex items-center gap-2.5 px-5 pb-3 pt-4">
                <span
                  className="flex h-[20px] w-[20px] shrink-0 items-center justify-center text-[9.5px] font-extrabold text-white"
                  style={{ background: h.c, borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' }}
                >
                  {n + 1}
                </span>
                <h3 className="relative inline-block px-1.5 py-0.5 text-[14.5px] font-bold" style={{ color: h.c }}>
                  <span aria-hidden className="absolute inset-0 -rotate-1" style={{ background: h.soft, borderRadius: '3px 6px 4px 5px' }} />
                  <span className="relative">{g.name}</span>
                </h3>
                <span className="ml-auto font-mono text-[10.5px] text-ink-faint">{g.ids.length} 条</span>
              </div>

              <div className="px-5 pb-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <div className="mb-3.5 border-l-[2.5px] py-1.5 pl-3 pr-2" style={{ borderColor: h.c }}>
                  <span className="text-[11px] font-bold text-mark-red">建议 </span>
                  <span className="text-[12.5px] leading-relaxed text-ink-soft">{g.why}</span>
                </div>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div
                      key={id}
                      className={cn(
                        'flex items-center gap-2.5 py-2 text-[12.5px]',
                        k < g.ids.length - 1 && 'border-b border-ink/10'
                      )}
                    >
                      <span className="w-4 shrink-0 font-mono text-[10.5px] text-ink-faint">{k + 1}</span>
                      <Plat p={i.platform} />
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-faint">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </BoardCard>
          )
        })}
      </div>

      <div className="mt-3 flex items-center gap-2 pl-1">
        <Arrow dir="right" tone="red" className="h-[18px] w-[34px]" />
        <span className="text-[11px] font-semibold text-mark-red/90">重复度最高的一组先看，省时间</span>
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */
function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-4 flex flex-wrap items-center gap-5 text-[11.5px] text-ink-mute">
        <span className="flex items-center gap-1.5"><CheckMark className="h-3 w-3 text-mark-green" />完成 <b className="text-ink">2</b></span>
        <span className="flex items-center gap-1.5"><RefreshCw size={12} className="text-mark-blue" />运行中 <b className="text-ink">1</b></span>
        <span className="flex items-center gap-1.5"><CrossMark className="h-3 w-3 text-mark-red" />失败 <b className="text-ink">1</b></span>
        <Rule tone="faint" w={1.2} className="min-w-[40px] flex-1" />
        <span className="font-semibold text-mark-red">重试只重跑失败项</span>
      </div>

      <BoardCard boil>
        <div className="px-5">
          {TASKS.map((t, n) => (
            <div
              key={n}
              className={cn(
                'flex items-center gap-3 py-3 text-[13px]',
                n < TASKS.length - 1 && 'border-b border-ink/10'
              )}
            >
              {t.s === 'ok' && (
                <span
                  className="flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-mark-green/60 text-mark-green"
                  style={{ borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' }}
                >
                  <CheckMark className="h-3 w-3" />
                </span>
              )}
              {t.s === 'run' && (
                <span
                  className="flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-mark-blue/60 text-mark-blue"
                  style={{ borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' }}
                >
                  <RefreshCw size={10} />
                </span>
              )}
              {t.s === 'fail' && (
                <span
                  className="flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-mark-red/60 text-mark-red"
                  style={{ borderRadius: '50% 46% 52% 48% / 48% 52% 46% 54%' }}
                >
                  <CrossMark className="h-2.5 w-2.5" />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
              <Bar
                v={t.p}
                tone={t.s === 'ok' ? 'green' : t.s === 'run' ? 'blue' : 'red'}
                className="hidden w-[140px] shrink-0 sm:block"
              />
              <span
                className={cn(
                  'w-[70px] shrink-0 text-right font-mono text-[11px]',
                  t.s === 'ok' ? 'text-mark-green' : t.s === 'run' ? 'text-mark-blue' : 'text-mark-red'
                )}
              >
                {t.m}
              </span>
            </div>
          ))}
        </div>
      </BoardCard>
    </>
  )
}

/* ---------------- Shell ---------------- */
export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <BoardDefs />

      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col bg-board-gray px-3 py-5">
        <svg
          aria-hidden
          viewBox="0 0 10 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-[10px]"
        >
          <path
            d="M5.2 0 C 4.2 130, 6.2 260, 5.0 420 S 4.6 690, 5.4 900"
            fill="none" stroke="rgba(43,43,43,.16)" strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="mb-4 flex items-center gap-2 px-2">
          <span className="relative flex h-[24px] w-[24px] items-center justify-center">
            <svg viewBox="0 0 24 24" aria-hidden className="h-full w-full">
              <path
                d="M3.5 5.2 C 8 4.6, 15 5.6, 20.5 4.9 L 20.2 19 C 15 19.6, 8 18.7, 3.8 19.4 Z"
                fill="#ffffff" stroke="#2b2b2b" strokeWidth="1.6" strokeLinejoin="round"
              />
              <path
                d="M7 15 C 9.5 12, 11.2 9.4, 16.5 8.2"
                fill="none" stroke="#2f6fd0" strokeWidth="2.4" strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="text-[13px] font-extrabold tracking-[-0.01em] text-ink">收藏夹知识库</span>
        </div>

        <div className="mx-2 mb-5"><Rule tone="faint" w={1.3} /></div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setPage(key)}
              className={cn('nav-item', page === key && 'on')}
            >
              {page === key && <span aria-hidden className="nav-swipe" />}
              <Icon
                size={14}
                className={cn('relative z-[1]', page === key ? 'text-mark-blue' : 'text-ink-faint')}
              />
              <span className="relative z-[1]">{label}</span>
              {page === key && (
                <CheckMark className="relative z-[1] ml-auto h-[11px] w-[11px] text-mark-blue" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto px-2.5">
          <div className="marker-tray" aria-hidden>
            <span className="pen pen-blue" />
            <span className="pen pen-red" />
            <span className="pen pen-green" />
            <span className="pen pen-ink" />
            <span className="eraser" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-ink-mute">
            <span>4 条 · 2 收藏夹</span>
            <span className="flex items-center gap-1.5">
              网关 <span className="h-1.5 w-1.5 rounded-full bg-mark-green" />
              <span className="text-mark-green">在线</span>
            </span>
          </div>
          <div className="mt-1 text-[10px] text-ink-faint">白板模式 · 线条在沸腾</div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && <Item item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
