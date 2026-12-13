import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Terminal,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { NeonCard, Prompt, Dot, Bar, Num, Meta, Sec } from './components/neon.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 平台色：bili = 品红，dy = 青 */
const PLAT = {
  bili: { label: 'B站', cls: 'border-magenta-line bg-magenta-soft text-magenta' },
  dy: { label: '抖音', cls: 'border-cyan-line bg-cyan-soft text-cyan' },
}

const Pill = ({ children, tone }) => (
  <span className={cn(
    'inline-flex items-center rounded-md border px-1.5 py-[1px] font-mono text-[10.5px] font-medium tracking-[0.04em]',
    PLAT[tone]?.cls || 'border-edge bg-panel-hi text-ink-mute')}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={cn(
    'inline-flex items-center justify-center gap-1.5 rounded-lg border text-[13px] font-medium transition-all duration-200 active:translate-y-[1px]',
    small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
    primary
      ? 'border-cyan bg-cyan font-semibold text-night hover:shadow-neon-btn'
      : 'border-edge bg-panel-hi/70 text-ink-soft hover:border-cyan hover:text-ink hover:shadow-neon-sm',
    className)}>
    {children}
  </button>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="grad-title text-[26px] font-semibold leading-[1.3] tracking-[-0.015em]">{t}</h1>
      <p className="mt-2 text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 卡片 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <NeonCard hover className="group h-full">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <Meta className="text-[11px]">{i.duration}</Meta>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-ink-mute opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-cyan group-hover:opacity-100" />
      </div>
      <div className={cn('font-medium leading-[1.55] text-ink transition-colors duration-200 group-hover:text-cyan',
        large ? 'text-[15.5px]' : 'text-[14px]')}>{i.title}</div>
      <div className={cn('leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded border border-edge bg-panel-hi/60 px-1.5 py-[1px] font-mono text-[10.5px] text-ink-soft">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[11px] text-ink-mute">
        <span>{i.author}</span><span className="text-edge-hi">·</span><Meta dim className="text-[11px]">{i.added}</Meta>
      </div>
    </button>
  </NeonCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：网格底 + 青色柔光 + 渐变大标题 */}
      <div className="neon relative mb-8 overflow-hidden px-8 py-9">
        <div className="grid-field pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-28 left-[18%] h-[280px] w-[560px]"
          style={{ background: 'radial-gradient(closest-side, rgba(34,211,238,.16), transparent)' }} />
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
          <Prompt className="mb-4">fav sync --watch --source bili,dy</Prompt>
          <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-cyan">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_rgba(34,211,238,.95)]" />收藏夹知识库
          </div>
          <h1 className="grad-title text-[32px] font-semibold leading-[1.25] tracking-[-0.02em] sm:text-[38px]">四段收藏，一页读完</h1>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.85] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 font-mono text-[11.5px] text-ink-mute">最近同步 <Meta className="text-[11.5px]">2h</Meta> 前</span>
          </div>
          </div>

          {/* 终端状态读数 */}
          <div className="hidden shrink-0 rounded-xl border border-edge bg-night/55 p-4 lg:block lg:w-[228px]">
            <div className="mb-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-mute">status</div>
            {[['SOURCE', 'bili, dy'], ['ITEMS', '04'], ['CARDS', '04'], ['QUEUE', '00'], ['SYNC', '2h ago']].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex items-baseline justify-between gap-3 py-[5px] font-mono text-[11px]', n < arr.length - 1 && 'border-b border-edge/70')}>
                <span className="text-ink-mute">{k}</span><Meta className="text-[11px]">{v}</Meta>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <NeonCard hover className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">最近入库</span>
              <Meta className="text-[11px]">01 / 04</Meta>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="grid-field relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-xl border border-edge transition-colors duration-200 group-hover:border-cyan-line">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-cyan-line bg-cyan-soft transition-all duration-200 group-hover:scale-110 group-hover:shadow-neon">
                  <Play size={15} className="ml-0.5 text-cyan" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 rounded border border-edge bg-night/85 px-1.5 py-0.5 font-mono text-[11px] text-cyan">{first.duration}</span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.55] text-ink transition-colors duration-200 group-hover:text-cyan">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-[11px]">
                {first.tags.map(t => (
                  <span key={t} className="rounded border border-edge bg-panel-hi/60 px-1.5 py-[1px] font-mono text-[10.5px] text-ink-soft">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </NeonCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标竖排 */}
          <NeonCard>
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-cyan' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-cyan' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink-mute' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-edge')}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-soft"><Icon size={11} className="text-ink-mute" />{k}</span>
                  <span className={cn('font-mono text-[24px] font-semibold leading-none tabular-nums', tone)}>{v}</span>
                </div>
              ))}
            </div>
          </NeonCard>

          {/* 右列第二块：归纳摘要 */}
          <NeonCard hover className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">归纳</span>
                  <ChevronRight size={13} className="text-ink-mute transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-cyan" />
                </div>
                <div className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-mono font-semibold text-cyan">3</span> 组，重复度最高的一组建议先看第 <span className="font-mono font-semibold text-cyan">2</span> 条。
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {GROUPS.map((g, k) => (
                  <div key={g.name} className="flex items-baseline gap-2 font-mono text-[11px] leading-[1.5]">
                    <span className="shrink-0 text-cyan/70">{String(k + 1).padStart(2, '0')}</span>
                    <span className="truncate text-ink-mute">{g.name}</span>
                    <span className="ml-auto shrink-0 text-cyan/70">{g.ids.length}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-1">
                {['#22d3ee', '#f472b6', '#34d399'].map(c => (
                  <span key={c} className="h-1 flex-1 rounded-full" style={{ background: c, boxShadow: '0 0 10px ' + c + 'aa' }} />
                ))}
              </div>
            </button>
          </NeonCard>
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
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside={item.points.length + ' 条'} />
            <ol className="space-y-0">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-edge py-2.5 last:border-0">
                  <Num>{n + 1}</Num>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside={item.steps.length + ' 步'} />
            <ol className="relative ml-1 space-y-0">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-gradient-to-b from-cyan-line to-edge" />}
                  <Num round className="mt-[1px] bg-panel">{n + 1}</Num>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-lg border border-warn/25 bg-warn/[0.07] px-3 py-2 text-[13px] leading-[1.75] text-[#f7e6c2]">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-warn" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="neon relative my-3 overflow-hidden px-5 py-4">
                <span className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-cyan to-transparent" />
                <Quote size={26} className="absolute right-3 top-2 text-cyan/15" fill="currentColor" />
                <blockquote className="relative text-[14px] leading-[1.9] text-ink-soft">{q.text}</blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] text-ink-mute">— <Meta className="text-[11px]">{q.t}</Meta></figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="grid-field relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-edge">
            <span className="font-mono text-[11.5px] text-ink-mute">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded border border-edge bg-night/85 px-1.5 py-0.5 font-mono text-[11px] text-cyan">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <NeonCard>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-edge')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className={cn('text-right', k === '平台' || k === '作者' ? 'text-ink-soft' : 'font-mono text-cyan')}>{v}</span>
                </div>
              ))}
            </div>
          </NeonCard>

          <NeonCard>
            <div className="px-4 py-3">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-md border border-edge bg-panel-hi/60 px-1.5 py-[1px] font-mono text-[11px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </NeonCard>

          <a href="#" className={cn('flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[13px] font-medium transition-all duration-200 hover:shadow-neon-sm', p.cls)}>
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
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="w-full rounded-lg border border-edge bg-panel px-3 py-2.5 pl-9 text-[13px] text-ink outline-none transition-all duration-200 placeholder:text-ink-mute focus:border-cyan focus:shadow-neon-sm" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <NeonCard>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-3.5', n < hits.length - 1 && 'border-b border-edge')}>
              <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                <Meta className="text-[11px]">03:12</Meta><span className="text-edge-hi">·</span><span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-ink-mute">没有匹配的内容</div>}
        </div>
      </NeonCard>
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
            <div className={cn('mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold',
              m.role === 'user'
                ? 'border border-edge bg-panel-hi text-ink-mute'
                : 'bg-cyan text-night shadow-[0_0_16px_-4px_rgba(34,211,238,.9)]')}>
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
                        <div key={c.n} className="group flex items-center gap-2.5 rounded-lg border border-edge bg-panel-hi/50 px-3 py-2 text-[12px] transition-all duration-200 hover:border-cyan hover:shadow-neon-sm">
                          <Num round className="h-[17px] w-[17px] text-[10px]">{c.n}</Num>
                          <span className="truncate text-ink-soft transition-colors group-hover:text-ink">{c.title}</span>
                          <Meta className="ml-auto shrink-0 text-[11px]">{c.t}</Meta>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-mute transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-cyan" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-dashed border-edge-hi px-2.5 py-1 font-mono text-[11.5px] text-ink-mute">
                      <span className="h-1 w-1 rounded-full bg-ink-mute" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…"
            className="flex-1 rounded-lg border border-edge bg-panel px-3 py-2.5 text-[13px] text-ink outline-none transition-all duration-200 placeholder:text-ink-mute focus:border-cyan focus:shadow-neon-sm" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const ACC = [
  { c: '#22d3ee', soft: 'rgba(34,211,238,.10)', line: 'rgba(34,211,238,.28)' },
  { c: '#f472b6', soft: 'rgba(244,114,182,.10)', line: 'rgba(244,114,182,.28)' },
  { c: '#34d399', soft: 'rgba(52,211,153,.10)', line: 'rgba(52,211,153,.28)' },
]

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-3.5">
        {GROUPS.map((g, n) => {
          const h = ACC[n % 3]
          return (
            <NeonCard key={g.name} hover>
              <div className="overflow-hidden rounded-[13px]">
                <div className="flex items-center gap-2.5 border-b px-5 py-3"
                  style={{ background: h.soft, borderColor: h.line }}>
                  <span className="flex h-[19px] w-[19px] items-center justify-center rounded-md font-mono text-[10.5px] font-bold text-night"
                    style={{ background: h.c, boxShadow: '0 0 12px -2px ' + h.c }}>{n + 1}</span>
                  <h3 className="text-[14.5px] font-semibold" style={{ color: h.c }}>{g.name}</h3>
                  <span className="ml-auto font-mono text-[11.5px] text-cyan">{g.ids.length} 条</span>
                </div>
                <div className="px-5 py-4">
                  <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                  <p className="mb-3.5 rounded-r-md border-l-2 border-warn bg-warn/[0.07] py-2 pl-3 pr-2 text-[12.5px] leading-[1.8] text-[#f7e6c2]">
                    <span className="font-semibold text-warn">建议 </span>{g.why}
                  </p>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className="flex items-center gap-2.5 border-b border-edge/70 py-2 text-[12.5px] last:border-0">
                        <Meta dim className="w-4 shrink-0 text-[11px]">{k + 1}</Meta>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="truncate text-ink">{i.title}</span>
                        <Meta className="ml-auto shrink-0 text-[11px]">{i.duration}</Meta>
                      </div>
                    )
                  })}
                </div>
              </div>
            </NeonCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { tone: 'ok', txt: 'text-ok' },
  run: { tone: 'run', txt: 'text-cyan' },
  fail: { tone: 'fail', txt: 'text-fail' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <NeonCard>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3 py-3 text-[13px]', n < TASKS.length - 1 && 'border-b border-edge')}>
                <Dot tone={s.tone} />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <Bar tone={s.tone} value={t.p} className="hidden w-[112px] shrink-0 sm:block" />
                <span className={cn('w-[62px] shrink-0 text-right font-mono text-[11px] tabular-nums', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </NeonCard>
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
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-edge bg-panel/70 px-3 py-5 backdrop-blur">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-cyan shadow-[0_0_14px_-2px_rgba(34,211,238,.95)]">
            <Terminal size={12} className="text-night" />
          </span>
          <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }, n) => (
            <button key={key} onClick={() => setPage(key)}
              className={cn('group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] transition-all duration-200',
                page === key
                  ? 'bg-cyan-soft font-medium text-cyan shadow-[inset_0_0_0_1px_rgba(34,211,238,.22)]'
                  : 'text-ink-soft hover:bg-panel-hi hover:text-ink')}>
              {page === key && <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_8px_rgba(34,211,238,.95)]" />}
              <span className={cn('font-mono text-[10.5px] tabular-nums', page === key ? 'text-cyan' : 'text-cyan/45')}>{String(n + 1).padStart(2, '0')}</span>
              <Icon size={14} className={page === key ? 'text-cyan' : 'text-ink-mute transition-colors group-hover:text-ink-soft'} />{label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-2 px-2.5 font-mono text-[11px] leading-relaxed text-ink-mute">
          <div><span className="text-cyan">4</span> 条 · <span className="text-cyan">2</span> 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <Dot tone="ok" /><span className="text-ok">在线</span>
          </div>
          <Prompt className="pt-1">tail -f sync.log</Prompt>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head t="条目" sub="共 4 条" acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>} />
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
