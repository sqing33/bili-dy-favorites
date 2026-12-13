import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import { PaperCard, InkRule, SealButton, InkButton, InkWash, SumiQuote } from './components/washi.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', cls: 'border-bili-line bg-bili-soft text-bili' },
  dy: { label: '抖音', cls: 'border-dy-line bg-dy-soft text-dy' },
}

const Pill = ({ children, tone }) => (
  <span className={cn('inline-flex items-center rounded-chip border px-1.5 py-[1px] text-[11px] leading-[1.7]',
    PLAT[tone]?.cls || 'border-rule bg-paper-lite text-ink-mute')}>
    {children}
  </span>
)

const Tag = ({ children }) => (
  <span className="rounded-[2px] border border-rule bg-paper px-1.5 py-[1px] text-[11px] leading-[1.7] text-ink-mute">{children}</span>
)

/* 小节标题：衬线 + 藍 + 左侧一小段墨线 + 右侧墨迹渐隐线 */
const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <InkRule tone="indigo" className="w-6 shrink-0" />
    <span className="shrink-0 font-serif text-[13.5px] leading-none tracking-[.1em] text-indigo">{t}</span>
    <InkRule className="min-w-0 flex-1" />
    {aside && <span className="shrink-0 text-[11.5px] text-ink-mute">{aside}</span>}
  </div>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="font-serif text-[24px] font-normal leading-[1.5] tracking-[.05em] text-ink">{t}</h1>
      <p className="mt-2 max-w-[660px] text-[13px] leading-[1.9] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-2">{acts}</div>
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <PaperCard hover className="h-full">
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[11px] text-ink-mute">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-ink-mute opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-indigo group-hover:opacity-100" />
      </div>
      <div className={cn('font-serif leading-[1.6] tracking-[.03em] text-ink', large ? 'text-[16px]' : 'text-[14.5px]')}>{i.title}</div>
      <div className={cn('leading-[1.9] text-ink-soft', large ? 'text-[13.5px]' : 'text-[13px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-2 text-[11.5px] text-ink-mute">
        <span>{i.author}</span><span>·</span><span>{i.added}</span>
      </div>
    </button>
  </PaperCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero */}
      <PaperCard className="relative mb-8 overflow-hidden px-8 py-9">
        <InkWash />
        <div className="relative z-10">
          <div className="mb-3 flex items-center gap-2.5">
            <InkRule tone="indigo" className="w-7 shrink-0" />
            <span className="font-serif text-[11.5px] leading-none tracking-[.34em] text-indigo">收藏夹知识库</span>
          </div>
          <h1 className="font-serif text-[30px] font-normal leading-[1.35] tracking-[.06em] text-ink sm:text-[34px]">四段收藏，一页读完</h1>
          <p className="mt-4 max-w-[600px] text-[13.5px] leading-[1.95] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <SealButton onClick={() => go('ask')}><Sparkles size={13} />直接提问</SealButton>
            <InkButton onClick={() => go('overview')}>看归纳</InkButton>
            <span className="text-[11.5px] text-ink-mute">最近同步 2 小时前</span>
          </div>
        </div>
      </PaperCard>

      {/* bento：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <PaperCard hover className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="font-serif text-[12.5px] leading-none tracking-[.22em] text-indigo">最近入库</span>
              <span className="font-mono text-[11px] text-ink-mute">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-[3px] border border-rule"
                style={{ background: 'linear-gradient(140deg,#f2ebd9,#faf6ec 52%,#ece3cf)' }}>
                <span className="absolute inset-x-0 bottom-0 h-[96px] opacity-70"
                  style={{
                    background: 'linear-gradient(180deg, rgba(35,32,28,.11), rgba(35,32,28,.02))',
                    clipPath: 'polygon(0 66%, 13% 40%, 25% 58%, 38% 24%, 52% 50%, 64% 32%, 78% 54%, 100% 36%, 100% 100%, 0 100%)',
                  }} />
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-rule bg-paper-lite/85 transition-transform duration-300 group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-indigo" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 rounded-[2px] border border-rule bg-paper-lite/90 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{first.duration}</span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
              </div>
              <div className="font-serif text-[16.5px] leading-[1.55] tracking-[.03em] text-ink transition-colors group-hover:text-indigo">{first.title}</div>
              <div className="mt-2 text-[13px] leading-[1.9] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3.5 text-[11.5px] text-ink-mute">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </button>
          </div>
        </PaperCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 指标 */}
          <PaperCard>
            <div className="ink-divide flex h-full flex-col px-4 py-1">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-indigo' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink-mute' },
              ].map(({ k, v, Icon, tone }) => (
                <div key={k} className="flex items-baseline justify-between gap-3 py-2.5">
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={cn('font-serif text-[24px] leading-none tabular-nums', tone)}>{v}</span>
                </div>
              ))}
            </div>
          </PaperCard>

          {/* 归纳摘要 */}
          <PaperCard hover className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col p-4 text-left">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-serif text-[12.5px] leading-none tracking-[.22em] text-indigo">归纳</span>
                <ChevronRight size={13} className="text-ink-mute transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-indigo" />
              </div>
              <div className="text-[13px] leading-[1.85] text-ink-soft">
                已分成 <span className="font-serif text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
              </div>
              <div className="ink-divide mt-3.5">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-baseline gap-2.5 py-[7px] text-[12px]">
                    <span className="font-mono text-[10.5px] text-ink-mute">{n + 1}</span>
                    <span className="truncate text-ink-soft">{g.name}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">{g.ids.length} 条</span>
                  </div>
                ))}
              </div>
              <div className="mt-auto flex gap-1 pt-4">
                {['rgba(43,76,126,.55)', 'rgba(35,32,28,.42)', 'rgba(154,145,134,.5)'].map(c => (
                  <span key={c} className="h-[3px] flex-1 rounded-full" style={{ background: c }} />
                ))}
              </div>
            </button>
          </PaperCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
      <Head t={item.title} sub={item.summary} acts={<InkButton onClick={back}>返回</InkButton>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" />
            <ol className="ink-divide">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 py-3">
                  <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[2px] border border-indigo-line bg-indigo-soft font-mono text-[10.5px] text-indigo">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.9] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="ink-spine absolute left-[9px] top-[23px] h-[calc(100%-16px)] w-px" />}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-rule bg-paper-lite font-mono text-[10px] text-ink-mute">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.85] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="ink-bar flex gap-2.5 rounded-[3px] border border-rule bg-[rgba(35,32,28,.035)] py-2.5 pl-4 pr-3 text-[13px] leading-[1.85] text-ink-soft">
                  <AlertTriangle size={13} className="mt-[5px] shrink-0 text-ink-mute" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length
              ? item.quotes.map(q => <SumiQuote key={q.text} footer={q.t}>{q.text}</SumiQuote>)
              : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[3px] border border-rule"
            style={{ background: 'linear-gradient(140deg,#f2ebd9,#faf6ec 55%,#ece3cf)' }}>
            <span className="absolute inset-x-0 bottom-0 h-[64px] opacity-70"
              style={{
                background: 'linear-gradient(180deg, rgba(35,32,28,.10), rgba(35,32,28,.02))',
                clipPath: 'polygon(0 62%, 18% 34%, 34% 56%, 52% 22%, 70% 50%, 86% 30%, 100% 48%, 100% 100%, 0 100%)',
              }} />
            <span className="relative text-[11.5px] text-ink-mute">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded-[2px] border border-rule bg-paper-lite/90 px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <PaperCard>
            <div className="ink-divide px-4 py-1">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 py-2 text-[12.5px]">
                  <span className="text-ink-mute">{k}</span><span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </PaperCard>

          <PaperCard>
            <div className="px-4 py-3.5">
              <div className="mb-2.5 flex items-center gap-2">
                <InkRule tone="indigo" className="w-4 shrink-0" />
                <span className="font-serif text-[11.5px] leading-none tracking-[.2em] text-indigo">标签</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </PaperCard>

          <a href="#" className={cn('flex items-center justify-center gap-1.5 rounded-[3px] border py-2 text-[13px] transition-all hover:brightness-[0.97]', p.cls)}>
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
      <div className="mb-6 flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="washi-input pl-9 pr-3" />
        </div>
        <SealButton>搜索</SealButton>
      </div>
      <Sec t="结果" aside={`命中 ${hits.length} 条`} />
      <PaperCard>
        <div className="ink-divide px-5">
          {hits.length ? hits.map(i => (
            <div key={i.id} className="py-4">
              <div className="mb-1.5 flex items-center gap-2 text-[11px] text-ink-mute">
                <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                <span className="font-mono">03:12</span><span>·</span><span>字幕</span>
              </div>
              <div className="font-serif text-[14px] leading-[1.6] tracking-[.02em] text-ink">{i.title}</div>
              <div className="mt-1.5 text-[13px] leading-[1.9] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-16 text-center text-[13px] text-ink-mute">没有匹配的内容</div>}
        </div>
      </PaperCard>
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
            <div className={cn('mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[3px] font-serif text-[13px] leading-none',
              m.role === 'user'
                ? 'border border-rule bg-paper-lite text-ink-soft'
                : 'border border-indigo bg-indigo text-paper-lite')}>
              {m.role === 'user' ? '問' : '答'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.9] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.95] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-1.5">
                      <div className="mb-2 flex items-center gap-2.5">
                        <InkRule tone="indigo" className="w-4 shrink-0" />
                        <span className="font-serif text-[11.5px] leading-none tracking-[.2em] text-indigo">出处</span>
                        <InkRule className="min-w-0 flex-1" />
                      </div>
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex items-center gap-2.5 rounded-[3px] border border-rule bg-paper-lite px-3 py-2 text-[12.5px] transition-colors hover:border-indigo-line">
                          <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[2px] border border-indigo-line bg-indigo-soft font-mono text-[10px] text-indigo">{c.n}</span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-mute transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-indigo" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-[2px] border border-dashed border-[rgba(35,32,28,.28)] px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-ink-mute" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex items-center gap-3 pt-1">
          <input placeholder="继续追问…" className="washi-input flex-1" />
          <SealButton>发送</SealButton>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三组 藍 / 墨 / 朱 ---------------- */

const HUES = [
  { c: '#2b4c7e', soft: 'rgba(43,76,126,.06)', line: 'rgba(43,76,126,.24)', tag: '藍' },
  { c: '#3b352d', soft: 'rgba(35,32,28,.05)', line: 'rgba(35,32,28,.20)', tag: '墨' },
  { c: '#a8322d', soft: 'rgba(168,50,45,.06)', line: 'rgba(168,50,45,.24)', tag: '朱' },
]

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><InkButton>重新生成</InkButton><InkButton>导出 Markdown</InkButton></>} />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = HUES[n % 3]
          return (
            <PaperCard key={g.name}>
              <div className="overflow-hidden rounded-washi">
                <div className="flex items-center gap-2.5 border-b px-5 py-3"
                  style={{ background: h.soft, borderColor: h.line }}>
                  <span className="flex h-[20px] w-[20px] items-center justify-center rounded-[2px] font-mono text-[10.5px] text-paper-lite"
                    style={{ background: h.c }}>{n + 1}</span>
                  <h3 className="font-serif text-[15px] leading-none tracking-[.05em]" style={{ color: h.c }}>{g.name}</h3>
                  <span className="ml-auto flex items-center gap-2 text-[11.5px] text-ink-mute">
                    <span className="font-serif tracking-[.2em]" style={{ color: h.c }}>{h.tag}</span>
                    {g.ids.length} 条
                  </span>
                </div>
                <div className="px-5 py-4">
                  <p className="mb-3.5 text-[13px] leading-[1.9] text-ink-soft">{g.one_line}</p>
                  <p className="ink-bar mb-4 rounded-[2px] bg-[rgba(35,32,28,.03)] py-2 pl-4 pr-3 text-[12.5px] leading-[1.85] text-ink-soft">
                    <span className="font-serif tracking-[.1em] text-indigo">建议 </span>{g.why}
                  </p>
                  <div className="ink-divide">
                    {g.ids.map((id, k) => {
                      const i = ITEMS.find(x => x.id === id)
                      return (
                        <div key={id} className="flex items-center gap-2.5 py-2 text-[12.5px]">
                          <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute">{k + 1}</span>
                          <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                          <span className="truncate text-ink">{i.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{i.duration}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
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
  ok: { dot: 'bg-ink-mute', txt: 'text-ink-mute', bar: 'rgba(35,32,28,.26)' },
  run: { dot: 'bg-indigo animate-inkpulse', txt: 'text-indigo', bar: '#2b4c7e' },
  fail: { dot: 'bg-ink', txt: 'text-ink', bar: 'rgba(35,32,28,.5)' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<InkButton>重试失败</InkButton>} />
      <PaperCard>
        <div className="ink-divide px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className="flex items-center gap-3 py-3.5 text-[13px]">
                <span className={cn('h-[7px] w-[7px] shrink-0 rounded-full', s.dot)} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                {t.p > 0 ? (
                  <div className="hidden h-[3px] w-[112px] shrink-0 overflow-hidden rounded-full bg-[rgba(35,32,28,.09)] sm:block">
                    <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${t.p}%`, background: s.bar }} />
                  </div>
                ) : (
                  <span className="hidden w-[112px] shrink-0 border-t border-dashed border-[rgba(35,32,28,.3)] sm:block" />
                )}
                <span className={cn('w-[62px] shrink-0 text-right font-mono text-[11px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </PaperCard>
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
      <aside className="sticky top-0 z-20 flex h-screen w-[216px] shrink-0 flex-col border-r border-rule bg-paper-deep/60 px-3 py-5">
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <span className="flex h-[24px] w-[24px] items-center justify-center rounded-[3px] border border-indigo-line bg-indigo-soft font-serif text-[13px] leading-none text-indigo">藏</span>
          <span className="font-serif text-[13.5px] leading-none tracking-[.08em] text-ink">收藏夹知识库</span>
        </div>
        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={cn('group relative flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-[7px] text-[13px] transition-all duration-200',
                page === key
                  ? 'bg-indigo-soft text-indigo'
                  : 'text-ink-soft hover:bg-paper-lite hover:text-ink')}>
              {page === key && (
                <span className="absolute left-0 top-1/2 h-[18px] w-[2px] -translate-y-1/2 rounded-full"
                  style={{ background: 'linear-gradient(180deg, transparent, rgba(43,76,126,.9), transparent)' }} />
              )}
              <Icon size={14} className={page === key ? 'text-indigo' : 'text-ink-mute transition-colors group-hover:text-ink-soft'} />{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1.5 px-2.5 text-[11.5px] leading-[1.8] text-ink-mute">
          <InkRule className="mb-2.5 w-full" />
          <div>4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-1.5 w-1.5 rounded-full bg-indigo" /><span className="text-ink-soft">在线</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-9">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head t="条目" sub="共 4 条" acts={<><InkButton small>全部</InkButton><InkButton small>B站</InkButton><InkButton small>抖音</InkButton></>} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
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
