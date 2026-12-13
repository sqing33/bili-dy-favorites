import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  SoftCard, Well, Btn, Field, Groove, Rule, RuleV, SoftGlow,
  Pill, Chip, Sec, Segmented, Socket, PLAT,
} from './components/soft.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'

/* 衬线标题：软 UI 底色对比低，标题用实心墨色而不是渐变字 */
const SerifH = ({ children, className = '' }) => (
  <h1 className={cn('font-semibold tracking-[-0.01em] text-ink', className)} style={{ fontFamily: SERIF }}>
    {children}
  </h1>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <SerifH className="text-[26px] leading-[1.3]">{t}</SerifH>
      <p className="mt-2 max-w-[640px] text-[13px] leading-[1.75] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2.5 pt-1">{acts}</div>
  </div>
)

/* ---------------- 条目卡片 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <SoftCard className="press-card group h-full">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-3 p-5 text-left">
      <div className="flex items-center gap-2.5">
        <Pill tone={i.platform} />
        <span className="font-mono text-[11px] text-ink-soft">{i.duration}</span>
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-base shadow-raise-sm transition-transform duration-300 group-hover:translate-x-0.5">
          <ArrowRight size={12} className="text-ink-soft transition-colors group-hover:text-accent" />
        </span>
      </div>
      <div className={cn('font-semibold leading-[1.55] text-ink transition-colors group-hover:text-accent', large ? 'text-[15.5px]' : 'text-[14.5px]')}>
        {i.title}
      </div>
      <div className={cn('leading-[1.8] text-ink', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Chip key={t}>{t}</Chip>)}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-2 text-[11.5px] text-ink-soft">
        <span>{i.author}</span>
        <span className="h-1 w-1 rounded-full bg-ink-faint" />
        <span className="font-mono">{i.added}</span>
      </div>
    </button>
  </SoftCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：28px 大圆角 + 极淡青色柔光 */}
      <SoftCard className="relative mb-8 overflow-hidden rounded-hero px-8 py-9">
        <SoftGlow className="-top-32 left-1/2 h-[300px] w-[620px] -translate-x-1/2" />
        <div className="relative z-10">
          <div className="mb-3.5 inline-flex items-center gap-2 rounded-full bg-base px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent shadow-raise-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />收藏夹知识库
          </div>
          <SerifH className="text-[32px] leading-[1.25] sm:text-[38px]">四段收藏，一页读完</SerifH>
          <p className="mt-3.5 max-w-[600px] text-[13.5px] leading-[1.85] text-ink">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-1 text-[11.5px] text-ink-soft">最近同步 2 小时前</span>
          </div>
        </div>
      </SoftCard>

      {/* bento：左侧大卡 + 右侧窄列两块 */}
      <div className="mb-9 flex flex-col gap-4 lg:flex-row">
        <SoftCard className="lg:flex-[2]">
          <div className="flex h-full flex-col p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">最近入库</span>
              <span className="rounded-full bg-base px-2.5 py-1 font-mono text-[11px] text-ink-soft shadow-groove">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <Well className="relative mb-5 flex h-[212px] flex-col items-center justify-center gap-3.5 overflow-hidden">
                <SoftGlow className="left-1/2 top-1/2 h-[240px] w-[380px] -translate-x-1/2 -translate-y-1/2 opacity-80" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-base shadow-raise transition-all duration-300 group-hover:scale-105 group-active:shadow-press">
                  <Play size={16} className="ml-0.5 text-accent" fill="currentColor" />
                </span>
                <span className="relative text-[11.5px] text-ink-soft">封面 / 代表帧</span>
                <span className="absolute bottom-3 right-3 rounded-[9px] bg-base px-2 py-1 font-mono text-[11px] text-ink-soft shadow-raise-sm">{first.duration}</span>
                <span className="absolute left-3 top-3"><Pill tone={first.platform} /></span>
              </Well>
              <div className="text-[16.5px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-accent">{first.title}</div>
              <div className="mt-2 text-[12.5px] leading-[1.8] text-ink">{first.summary}</div>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {first.tags.map(t => <Chip key={t}>{t}</Chip>)}
              </div>
            </button>
          </div>
        </SoftCard>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 指标：关键数字用 accent */}
          <SoftCard>
            <div className="flex h-full flex-col p-5">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-accent' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div key={k}>
                  <div className="flex items-baseline justify-between gap-3 py-3">
                    <span className="flex items-center gap-2 text-[11.5px] text-ink-soft"><Icon size={12} />{k}</span>
                    <span className={cn('text-[26px] font-semibold leading-none tabular-nums', tone)}>{v}</span>
                  </div>
                  {n < arr.length - 1 && <Rule />}
                </div>
              ))}
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-[11px] text-ink-soft">
                  <span>卡片生成</span><span className="font-mono">100%</span>
                </div>
                <Groove value={100} />
              </div>
            </div>
          </SoftCard>

          {/* 归纳摘要 */}
          <SoftCard className="press-card group flex-1">
            <button onClick={() => go('overview')} className="flex h-full w-full flex-col justify-between p-5 text-left">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">归纳</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-base shadow-raise-sm transition-transform duration-300 group-hover:translate-x-0.5">
                    <ChevronRight size={12} className="text-ink-soft transition-colors group-hover:text-accent" />
                  </span>
                </div>
                <div className="text-[13px] leading-[1.8] text-ink">
                  已分成 <span className="font-semibold text-accent">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-[11px] text-ink-soft">
                  <span>覆盖条目</span><span className="font-mono">3 / 4</span>
                </div>
                <Groove value={75} />
              </div>
            </button>
          </SoftCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" />
            <ol className="space-y-3">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5">
                  <span className="mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[8px] bg-base font-mono text-[11px] font-bold text-accent shadow-raise-sm">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.8] text-ink">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="space-y-3.5">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5">
                  {n < item.steps.length - 1 && (
                    <RuleV className="absolute left-[10px] top-[26px] h-[calc(100%-6px)]" />
                  )}
                  <span className="relative flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full bg-base font-mono text-[10.5px] text-ink-soft shadow-raise-sm">{n + 1}</span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-ink">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-3 rounded-well bg-base px-4 py-3 text-[13px] leading-[1.75] text-warn shadow-groove">
                  <span className="mt-[1px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-base shadow-raise-sm">
                    <AlertTriangle size={11} className="text-warn" />
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden rounded-well bg-base px-6 py-5 shadow-groove">
                <Quote size={30} className="absolute right-4 top-3 text-ink-faint" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.9] text-ink" style={{ fontFamily: SERIF }}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2.5 font-mono text-[11px] text-ink-soft">— {q.t}</figcaption>
              </figure>
            )) : (
              <Well className="px-5 py-4 text-[13px] text-ink-soft">这条没有提取到金句</Well>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Well className="relative flex aspect-video items-center justify-center overflow-hidden">
            <SoftGlow className="left-1/2 top-1/2 h-[160px] w-[240px] -translate-x-1/2 -translate-y-1/2 opacity-60" />
            <span className="relative text-[11.5px] text-ink-soft">封面 / 代表帧</span>
            <span className="absolute bottom-3 right-3 rounded-[9px] bg-base px-2 py-1 font-mono text-[11px] text-ink-soft shadow-raise-sm">{item.duration}</span>
            <span className="absolute left-3 top-3"><Pill tone={item.platform} /></span>
          </Well>

          <SoftCard>
            <div className="px-5 py-2">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k}>
                  <div className="flex items-center justify-between gap-3 py-2.5 text-[12.5px]">
                    <span className="text-ink-soft">{k}</span><span className="text-right text-ink">{v}</span>
                  </div>
                  {n < arr.length - 1 && <Rule />}
                </div>
              ))}
            </div>
          </SoftCard>

          <SoftCard>
            <div className="px-5 py-4">
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">标签</div>
              <div className="flex flex-wrap gap-2">
                {item.tags.map(t => <Chip key={t}>{t}</Chip>)}
              </div>
            </div>
          </SoftCard>

          <a href="#" className="press-raise flex items-center justify-center gap-1.5 rounded-chip py-2.5 text-[13px] font-medium text-accent">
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
      <div className="mb-7 flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
          <Field value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词" className="pl-10" />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-4 flex items-center gap-3 text-[11.5px] text-ink-soft">
        <span className="rounded-full bg-base px-2.5 py-1 shadow-groove">命中 <span className="font-mono text-accent">{hits.length}</span> 条</span>
        <Rule className="flex-1" />
        <span>字幕全文</span>
      </div>

      <SoftCard>
        <div className="px-6 py-1">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id}>
              <div className="py-4">
                <div className="mb-1.5 flex items-center gap-2.5 text-[11px] text-ink-soft">
                  <Pill tone={i.platform} />
                  <span className="font-mono">03:12</span>
                  <span className="h-1 w-1 rounded-full bg-ink-faint" />
                  <span>字幕</span>
                </div>
                <div className="text-[13.5px] font-semibold text-ink">{i.title}</div>
                <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink">
                  …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                </div>
              </div>
              {n < hits.length - 1 && <Rule />}
            </div>
          )) : (
            <Well className="my-5 px-5 py-12 text-center text-[13px] text-ink-soft">没有匹配的内容</Well>
          )}
        </div>
      </SoftCard>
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
            <div className={cn(
              'mt-0.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[11px] text-[11px] font-semibold',
              m.role === 'user' ? 'bg-base text-ink-soft shadow-raise-sm' : 'bg-accent text-white shadow-raise-sm',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1.5 text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3.5 text-[13.5px] leading-[1.9] text-ink last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {m.cites.map(c => (
                        <button key={c.n} className="press-raise group flex w-full items-center gap-2.5 rounded-chip px-3.5 py-2.5 text-left text-[12px]">
                          <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-base font-mono text-[10px] font-bold text-accent shadow-groove">{c.n}</span>
                          <span className="truncate text-ink">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-soft">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-soft transition-all group-hover:translate-x-0.5 group-hover:text-accent" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-chip bg-base px-3 py-1.5 text-[11.5px] text-ink-soft shadow-groove">
                      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-3 pt-1">
          <Field placeholder="继续追问…" />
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
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <SoftCard key={g.name}>
            <div className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-[24px] w-[24px] items-center justify-center rounded-[9px] bg-base font-mono text-[11px] font-bold text-accent shadow-raise-sm">{n + 1}</span>
                <h3 className="text-[14.5px] font-semibold text-ink">{g.name}</h3>
                <span className="ml-auto rounded-full bg-base px-2.5 py-1 text-[11px] text-ink-soft shadow-groove">{g.ids.length} 条</span>
              </div>
              <Rule className="mb-4" />
              <p className="mb-3.5 text-[13px] leading-[1.8] text-ink">{g.one_line}</p>
              <Well className="mb-4 flex gap-2.5 px-4 py-3">
                <Sparkles size={13} className="mt-[3px] shrink-0 text-accent" />
                <p className="text-[12.5px] leading-[1.75] text-ink">
                  <span className="font-semibold text-accent">建议 </span>{g.why}
                </p>
              </Well>
              <div>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id}>
                      <div className="flex items-center gap-2.5 py-2.5 text-[12.5px]">
                        <span className="w-4 shrink-0 font-mono text-[11px] text-ink-soft">{k + 1}</span>
                        <Pill tone={i.platform} />
                        <span className="truncate text-ink">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-soft">{i.duration}</span>
                      </div>
                      {k < g.ids.length - 1 && <Rule />}
                    </div>
                  )
                })}
              </div>
            </div>
          </SoftCard>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { color: 'bg-good', txt: 'text-ink-soft' },
  run: { color: 'bg-warn', txt: 'text-ink' },
  fail: { color: 'bg-bad', txt: 'text-bad' },
}

function TasksPage() {
  const done = TASKS.filter(t => t.s === 'ok').length
  const run = TASKS.filter(t => t.s === 'run').length
  const fail = TASKS.filter(t => t.s === 'fail').length
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 grid grid-cols-3 gap-4">
        {[
          { k: '完成', v: done, tone: 'text-ink' },
          { k: '运行中', v: run, tone: 'text-accent' },
          { k: '失败', v: fail, tone: 'text-ink' },
        ].map(({ k, v, tone }) => (
          <SoftCard key={k}>
            <div className="px-5 py-4">
              <div className="text-[11.5px] text-ink-soft">{k}</div>
              <div className={cn('mt-1.5 text-[24px] font-semibold leading-none tabular-nums', tone)}>{v}</div>
            </div>
          </SoftCard>
        ))}
      </div>

      <SoftCard>
        <div className="px-6 py-1">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n}>
                <div className="flex items-center gap-3.5 py-4 text-[13px]">
                  <Socket color={s.color} />
                  <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                  <div className="hidden w-[132px] shrink-0 sm:block">
                    <Groove value={t.p} thick="h-[7px]" />
                  </div>
                  <span className={cn('w-[72px] shrink-0 text-right font-mono text-[11px]', s.txt)}>{t.m}</span>
                </div>
                {n < TASKS.length - 1 && <Rule />}
              </div>
            )
          })}
        </div>
      </SoftCard>
    </>
  )
}

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = ITEMS.filter(i => f === 'all' || i.platform === f)
  return (
    <>
      <Head t="条目" sub={`共 ${ITEMS.length} 条`}
        acts={
          <Segmented
            value={f}
            onChange={setF}
            options={[{ value: 'all', label: '全部' }, { value: 'bili', label: 'B站' }, { value: 'dy', label: '抖音' }]}
          />
        } />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} large onClick={() => go('item', i.id)} />)}
      </div>
      {!list.length && <Well className="px-5 py-12 text-center text-[13px] text-ink-soft">这个平台还没有条目</Well>}
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const activeKey = page === 'item' ? 'items' : page

  return (
    <div className="flex min-h-screen bg-base">
      {/* 216px 固定侧栏：整块软材料浮起，零描边 */}
      <aside className="sticky top-0 h-screen w-[216px] shrink-0 p-3">
        <div className="flex h-full flex-col rounded-soft bg-base px-3 py-5 shadow-raise">
          <div className="mb-7 flex items-center gap-2.5 px-2">
            <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[10px] bg-base shadow-raise-sm">
              <span className="h-[7px] w-[7px] rounded-full bg-accent" />
            </span>
            <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
          </div>

          <nav className="space-y-1.5">
            {NAV.map(({ key, label, Icon }) => (
              <button key={key} onClick={() => setPage(key)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-[13px] transition-all duration-200',
                  activeKey === key
                    ? 'bg-base font-semibold text-accent shadow-press'
                    : 'text-ink-soft hover:bg-base hover:text-ink hover:shadow-raise-sm active:shadow-press',
                )}>
                <Icon size={14} className={activeKey === key ? 'text-accent' : 'text-ink-soft'} />{label}
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-2 px-2.5 text-[11.5px] leading-relaxed text-ink-soft">
            <Rule />
            <div className="pt-1">4 条 · 2 收藏夹</div>
            <div className="flex items-center gap-2">
              网关
              <Socket color="bg-good" size="h-3.5 w-3.5" dot="h-[6px] w-[6px]" />
              <span className="text-good">在线</span>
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
