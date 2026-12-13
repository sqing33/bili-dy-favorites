import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Sparkles, Play, Quote,
  ChevronRight, Activity,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { BrassCard, PaperCard, Plate, Gear, Gauge } from './components/brass.jsx'
import { cn } from './lib/utils.js'

const SERIF = { fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', pill: 'border-brass-500/40 bg-brass-500/10 text-brass-200' },
  dy: { label: '抖音', pill: 'border-copper/45 bg-copper/15 text-[#dea07a]' },
}

const Pill = ({ children, tone }) => (
  <span className={cn(
    'inline-flex items-center rounded-[3px] border px-1.5 py-[1px] text-[12px] font-medium',
    PLAT[tone]?.pill || 'border-brass-600/40 bg-brass-600/10 text-cream-mute'
  )}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={cn(
    'inline-flex items-center justify-center gap-1.5 text-[13px] font-medium transition-all',
    small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
    primary ? 'sp-btn-brass font-semibold' : 'sp-btn-iron',
    className
  )}>
    {children}
  </button>
)

/* 页头：衬线标题 + 黄铜分隔 */
const Head = ({ t, sub, acts }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <h1 className="font-serif text-[26px] font-semibold leading-[1.3] text-cream" style={SERIF}>{t}</h1>
      <p className="mt-1.5 text-[13px] leading-[1.75] text-cream-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 小节标题：小齿轮 + 黄铜细线 */
const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-2.5">
    <Gear teeth={10} size={17} duration={44} className="shrink-0" />
    <span className="shrink-0 text-[12px] font-semibold tracking-[0.16em] text-cream-mute">{t}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-brass-500/55 via-brass-600/25 to-transparent" />
    {aside && <span className="shrink-0 font-mono text-[12px] tracking-[0.1em] text-cream-faint">{aside}</span>}
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <BrassCard hover className="group h-full cursor-pointer">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Gear teeth={9} size={16} duration={38} className="shrink-0" />
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[12px] text-cream-faint">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-cream-faint opacity-0 transition-all group-hover:translate-x-0 group-hover:text-brass-300 group-hover:opacity-100" />
      </div>
      <div className={cn('font-medium leading-[1.5] text-cream transition-colors group-hover:text-brass-100', large ? 'text-[15.5px]' : 'text-[14px]')}>{i.title}</div>
      <div className={cn('text-cream-soft', large ? 'text-[13px] leading-[1.75]' : 'text-[12.5px] leading-[1.75]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-[3px] border border-brass-600/35 bg-brass-600/10 px-1.5 py-[1px] text-[12px] text-cream-mute">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 pt-1.5 text-[12px] text-cream-faint">
        <span>{i.author}</span><span className="text-brass-700">·</span><span>{i.added}</span>
      </div>
    </button>
  </BrassCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：左标题 / 右齿轮组 + 大压力表 */}
      <BrassCard className="relative mb-8 overflow-hidden">
        <div className="grid items-center gap-6 px-7 py-8 lg:grid-cols-[minmax(0,1fr)_292px] lg:px-8 lg:py-9">
          <div className="relative z-10">
            <div className="mb-3 flex items-center gap-2 text-[12px] tracking-[0.18em] text-brass-300">
              <span className="h-[5px] w-[5px] rounded-full bg-copper-300 shadow-[0_0_5px_rgba(192,122,82,.7)]" />
              收藏夹知识库 · STEAMWORKS
            </div>
            <h1 className="font-serif text-[32px] font-semibold leading-[1.24] text-cream sm:text-[37px]" style={SERIF}>
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[520px] text-[13.5px] leading-[1.8] text-cream-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <Plate className="ml-1 px-2 py-[3px] font-mono text-[12px]">最近同步 · 2 小时前</Plate>
            </div>
          </div>

          <div className="relative hidden h-[252px] lg:block" aria-hidden="true">
            <Gear teeth={18} size={196} duration={110} dir="ccw" detail className="absolute -left-4 -top-3 opacity-25" />
            <Gear teeth={11} size={124} duration={70} className="absolute -right-1 top-0 opacity-30" />
            <Gear teeth={9} size={84} duration={46} dir="ccw" className="absolute bottom-0 right-6 opacity-25" />
            <Gear teeth={14} size={58} duration={34} className="absolute bottom-8 left-2 opacity-30" />
            <Gauge value={75} size={218} label="蒸汽压力" unit="PSI"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_18px_22px_rgba(0,0,0,.55)]" />
          </div>
        </div>
        <span className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-brass-500/45 to-transparent" />
      </BrassCard>

      {/* bento：左侧大卡 + 右侧 320px 竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <BrassCard hover className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[12px] tracking-[0.14em] text-cream-mute">
                <Gear teeth={11} size={16} duration={42} />最近入库
              </span>
              <span className="font-mono text-[12px] text-cream-faint">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="sp-inset relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-[8px]">
                <Gear teeth={20} size={240} duration={120} dir="ccw" detail className="absolute -right-12 -top-14 opacity-20" />
                <Gear teeth={13} size={140} duration={76} className="absolute -bottom-12 -left-6 opacity-20" />
                <span className="absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-brass-500/35 to-transparent" />
                <span className="absolute inset-y-6 left-1/2 w-px bg-gradient-to-b from-transparent via-brass-500/25 to-transparent" />
                <span className="sp-plate relative z-10 flex h-11 w-11 items-center justify-center rounded-full shadow-plate transition-transform duration-300 group-hover:scale-110">
                  <Play size={15} className="ml-0.5 text-ink" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 z-10">
                  <Plate className="px-1.5 py-[1px] font-mono text-[12px]">{first.duration}</Plate>
                </span>
                <span className="absolute left-2 top-2 z-10"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
                <span className="absolute right-3 top-3 z-10 font-mono text-[12px] tracking-[0.14em] text-cream-faint">BOILER 01</span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-cream transition-colors group-hover:text-brass-100">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-cream-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[3px] border border-brass-600/35 bg-brass-600/10 px-1.5 py-[1px] text-[12px] text-cream-mute">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </BrassCard>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <BrassCard>
            <div className="flex h-full flex-col p-4">
              <div className="mb-1 flex items-center gap-2 text-[12px] tracking-[0.14em] text-cream-mute">
                <Gear teeth={12} size={16} duration={46} />仪表读数
              </div>
              {[
                { k: '条目', v: 4, Icon: List },
                { k: '已生成卡片', v: 4, Icon: Activity },
                { k: '待处理', v: 0, Icon: RefreshCw },
              ].map(({ k, v, Icon }, n, arr) => (
                <div key={k} className={cn('flex items-center justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-brass-700/25')}>
                  <span className="flex items-center gap-1.5 text-[12px] text-cream-mute"><Icon size={12} />{k}</span>
                  <Plate className="min-w-[40px] justify-center px-2 py-[1px] text-[20px] font-semibold leading-[1.2] tabular-nums">{v}</Plate>
                </div>
              ))}
            </div>
          </BrassCard>

          <BrassCard hover className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[12px] tracking-[0.14em] text-cream-mute">
                    <Gear teeth={9} size={15} duration={36} />归纳
                  </span>
                  <ChevronRight size={14} className="text-cream-faint transition-all group-hover:translate-x-0.5 group-hover:text-brass-300" />
                </div>
                <div className="text-[13px] leading-[1.75] text-cream-soft">
                  已分成 <Plate className="px-1.5 align-middle font-semibold">3 组</Plate>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Gauge value={100} size={58} compact />
                <div className="flex flex-1 gap-1">
                  {['#b08d4f', '#9a5b3a', '#4f7a6a'].map(c => (
                    <span key={c} className="h-1.5 flex-1 rounded-full" style={{ background: c, opacity: .75 }} />
                  ))}
                </div>
              </div>
            </button>
          </BrassCard>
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
            <Sec t="核心要点" aside="RIVETED NOTES" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-brass-700/25 py-3 last:border-0">
                  <span className="sp-rivet-num mt-[2px] flex h-[21px] w-[21px] shrink-0 items-center justify-center text-[12px] font-semibold">{n + 1}</span>
                  <span className="text-[13.5px] leading-[1.8] text-cream-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="STEAM LINE" />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="sp-pipe absolute left-[10px] top-[24px] w-[2px]"
                      style={{ height: 'calc(100% - 18px)' }} />
                  )}
                  <span className="sp-nut relative mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[12px] font-semibold">{n + 1}</span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.8] text-cream-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="COPPER WARNING" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[6px] border border-copper/40 bg-copper/10 px-3 py-2.5 text-[13px] leading-[1.75] text-[#e0b697]">
                  <AlertTriangle size={14} className="mt-[3px] shrink-0 text-copper-300" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="TRANSCRIPT" />
            {item.quotes.length ? item.quotes.map(q => (
              <PaperCard key={q.text} className="relative my-3 overflow-hidden px-5 py-4">
                <Quote size={28} className="absolute right-3 top-2 text-brass-600/30" fill="currentColor" />
                <blockquote className="relative text-[14px] italic leading-[1.85] text-ink-soft" style={SERIF}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[12px] text-ink-mute">— {q.t}</figcaption>
              </PaperCard>
            )) : <p className="text-[13px] text-cream-faint">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="sp-inset relative flex aspect-video items-center justify-center overflow-hidden rounded-[8px]">
            <Gear teeth={16} size={170} duration={90} dir="ccw" detail className="absolute -right-8 -top-10 opacity-20" />
            <Gear teeth={10} size={92} duration={52} className="absolute -bottom-8 -left-4 opacity-20" />
            <div className="relative z-10 flex flex-col items-center gap-1.5">
              <Gauge value={64} size={78} compact />
              <span className="font-mono text-[12px] tracking-[0.12em] text-cream-faint">封面 / 代表帧</span>
            </div>
            <span className="absolute bottom-2 right-2 z-10">
              <Plate className="px-1.5 py-[1px] font-mono text-[12px]">{item.duration}</Plate>
            </span>
            <span className="absolute left-2 top-2 z-10"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <BrassCard>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-brass-700/25')}>
                  <span className="text-cream-mute">{k}</span><span className="text-right text-cream-soft">{v}</span>
                </div>
              ))}
            </div>
          </BrassCard>

          <BrassCard>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-2 font-mono text-[12px] tracking-[0.14em] text-cream-mute">
                <span className="h-[4px] w-[4px] rounded-full bg-brass-400" />标签
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-[3px] border border-brass-600/40 bg-brass-600/10 px-1.5 py-[1px] text-[12px] text-cream-soft">{t}</span>
                ))}
              </div>
            </div>
          </BrassCard>

          <a href="#" className="sp-btn-iron flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段；命中词在纸面上以铜绿标记" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-faint" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词，例如「显存」"
            className="sp-field w-full py-2.5 pl-9 pr-3 text-[13px]" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[12px] tracking-[0.14em] text-cream-faint">黄铜索引卡 · {hits.length} 张</span>
        <span className="font-mono text-[12px] tracking-[0.14em] text-cream-faint">CABINET / INDEX</span>
      </div>
      <div className="space-y-3">
        {hits.length ? hits.map((i, n) => (
          <PaperCard key={i.id}>
            <div className="flex gap-4 p-4">
              <div className="flex w-[48px] shrink-0 flex-col items-center gap-2">
                <Plate className="px-1.5 py-[1px] font-mono text-[12px]">{String(n + 1).padStart(2, '0')}</Plate>
                <Gear teeth={8 + (n % 4)} size={26} duration={38 + n * 7} tone={n % 2 ? 'copper' : 'brass'} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2 text-[12px] text-ink-mute">
                  <Plate className="px-1.5 py-[1px] text-[12px] font-semibold">{PLAT[i.platform].label}</Plate>
                  <span className="font-mono">{i.duration}</span><span className="text-ink-mute/60">·</span><span>字幕</span>
                </div>
                <div className="text-[13.5px] font-semibold leading-[1.6] text-ink">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">
                  …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                </div>
              </div>
              <ChevronRight size={14} className="mt-7 shrink-0 text-ink-mute/70" />
            </div>
          </PaperCard>
        )) : (
          <PaperCard>
            <div className="px-5 py-14 text-center text-[13px] text-ink-mute">没有匹配的内容 · 换一个关键词再试</div>
          </PaperCard>
        )}
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处；电报纸上的墨字，引用钉在黄铜小牌上" />
      <div className="max-w-[760px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            {m.role === 'user' ? (
              <span className="sp-plate mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center text-[12px] font-semibold">我</span>
            ) : (
              <span className="sp-rivet-num mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center font-mono text-[12px] font-bold">AI</span>
            )}
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <div className="rounded-[6px] border border-brass-600/40 bg-leather-700/80 px-3.5 py-2.5 text-[13.5px] leading-[1.8] text-cream">
                  {m.text}
                </div>
              ) : (
                <PaperCard>
                  <div className="flex items-center gap-2 border-b border-dashed border-ink/20 px-4 py-2">
                    <Gear teeth={8} size={14} duration={30} tone="copper" />
                    <span className="font-mono text-[12px] tracking-[0.16em] text-ink-mute">TELEGRAM · 收报</span>
                    <span className="ml-auto font-mono text-[12px] text-ink-mute">NO. 00{n}</span>
                    <span className="sp-stamp px-1.5 py-[1px] text-[12px] font-semibold">已译</span>
                  </div>
                  <div className="px-4 pb-4 pt-3">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        {m.cites.map(c => (
                          <Plate key={c.n} className="max-w-full gap-2 px-2 py-1 text-[12px] font-medium transition-transform hover:-translate-y-[1px]">
                            <span className="font-mono font-bold">[{c.n}]</span>
                            <span className="max-w-[240px] truncate">{c.title}</span>
                            <span className="font-mono opacity-70">{c.t}</span>
                          </Plate>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-ink/35 px-2.5 py-1 text-[12px] text-ink-mute">
                        <span className="h-[4px] w-[4px] rounded-full bg-copper" />无出处 · 资料里没有
                      </div>
                    )}
                  </div>
                </PaperCard>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…" className="sp-field flex-1 px-3 py-2.5 text-[13px]" />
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
          <BrassCard key={g.name} className="overflow-hidden">
            <div>
              <div className="flex items-center gap-3 border-b border-brass-600/35 px-5 py-3.5">
                <div className="flex shrink-0 items-center">
                  <Gear teeth={14} size={40} duration={62 + n * 12} tone={n === 1 ? 'copper' : 'brass'} detail />
                  <Gear teeth={9} size={25} duration={44 + n * 9} dir="ccw" className="-ml-2" />
                  <Gear teeth={11} size={18} duration={30 + n * 6} className="-ml-1 self-start" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[12px] tracking-[0.16em] text-cream-faint">MODULE 0{n + 1}</div>
                  <h3 className="font-serif text-[15px] font-semibold leading-[1.4] text-cream" style={SERIF}>{g.name}</h3>
                </div>
                <Plate className="ml-auto shrink-0 px-2 py-[1px] text-[12px]">{g.ids.length} 条</Plate>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-cream-soft">{g.one_line}</p>
                <p className="mb-3.5 rounded-r-[4px] border-l-2 border-copper bg-copper/10 py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-[#e0b697]">
                  <span className="font-semibold text-copper-300">建议 </span>{g.why}
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className={cn('flex items-center gap-2.5 py-2 text-[12.5px]', k < g.ids.length - 1 && 'border-b border-brass-700/25')}>
                      <span className="w-4 shrink-0 font-mono text-[12px] text-cream-faint">{k + 1}</span>
                      <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                      <span className="truncate text-cream">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[12px] text-cream-faint">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </BrassCard>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { lamp: 'bg-ok shadow-[0_0_7px_rgba(111,168,122,.75)]', txt: 'text-ok', label: '完成' },
  run: { lamp: 'bg-warn shadow-[0_0_9px_rgba(216,162,74,.85)] animate-lamp-pulse', txt: 'text-warn', label: '运行中' },
  fail: { lamp: 'bg-fail shadow-[0_0_7px_rgba(194,85,63,.8)]', txt: 'text-fail', label: '失败' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败；压力表指针指向当前进度，状态灯分红铜 / 琥珀 / 铜绿" acts={<Btn>重试失败</Btn>} />

      <div className="sp-inset mb-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 rounded-[6px] px-4 py-2.5">
        <span className="flex items-center gap-2 text-[12px] tracking-[0.14em] text-cream-mute">
          <Activity size={13} className="text-brass-300" />队列读数
        </span>
        {[
          { k: '完成', v: 2, dot: 'bg-ok' },
          { k: '运行中', v: 1, dot: 'bg-warn' },
          { k: '失败', v: 1, dot: 'bg-fail' },
        ].map(({ k, v, dot }) => (
          <span key={k} className="flex items-center gap-2 text-[12px] text-cream-mute">
            <span className={cn('h-[6px] w-[6px] rounded-full', dot)} />{k}
            <Plate className="px-1.5 py-[0px] font-mono text-[12px]">{v}</Plate>
          </span>
        ))}
        <span className="ml-auto font-mono text-[12px] text-cream-faint">BOILER / 4 JOBS</span>
      </div>

      <BrassCard>
        <div className="flex items-center gap-3 border-b border-brass-600/30 px-5 py-3">
          <Gear teeth={12} size={18} duration={36} />
          <span className="text-[12px] tracking-[0.16em] text-cream-mute">蒸汽任务队列</span>
          <span className="ml-auto font-mono text-[12px] text-cream-faint">PRESSURE LOG</span>
        </div>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn(
                'flex items-center gap-3 py-3.5 text-[13px]',
                n < TASKS.length - 1 && 'border-b border-brass-700/25'
              )}>
                <span className={cn('h-[8px] w-[8px] shrink-0 rounded-full', s.lamp)} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-cream">{t.n}</div>
                  <div className={cn('mt-0.5 flex items-center gap-1.5 font-mono text-[12px]', s.txt)}>
                    {t.s === 'run' && <Gear teeth={8} size={12} duration={9} className="shrink-0" />}
                    {s.label} · {t.m}
                  </div>
                </div>
                <Gauge value={t.p} size={54} compact className="shrink-0" />
                <span className={cn('w-[48px] shrink-0 text-right font-mono text-[12px] tabular-nums', s.txt)}>{t.p}%</span>
              </div>
            )
          })}
        </div>
      </BrassCard>
      <p className="mt-4 text-[12px] leading-[1.75] text-cream-faint">
        任务由采集队列自动生成，完成后自动归档到条目库；失败的转写可单独重试。
      </p>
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
      <aside className="sp-sidebar sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-brass-700/30 px-3 py-5">
        <span className="sp-rail absolute inset-y-4 right-1.5 w-[3px]" aria-hidden="true" />

        <div className="mb-6 flex items-center gap-2.5 px-2">
          <span className="relative flex h-[32px] w-[32px] shrink-0 items-center justify-center">
            <Gear teeth={9} size={32} duration={52} dir="ccw" tone="brass" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-wide text-cream">收藏夹知识库</div>
            <div className="mt-0.5 font-mono text-[12px] tracking-[0.12em] text-cream-faint">STEAMWORKS</div>
          </div>
        </div>

        <div className="mb-3 flex items-center gap-2 px-2.5">
          <span className="h-px flex-1 bg-gradient-to-r from-brass-500/35 to-transparent" />
          <span className="font-mono text-[12px] tracking-[0.16em] text-cream-faint">VALVES</span>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={cn(
                'group relative flex w-full items-center gap-2.5 rounded-[6px] border border-transparent px-2.5 py-[8px] text-[13px] transition-all',
                page === key
                  ? 'sp-nav-on font-semibold'
                  : 'text-cream-soft hover:bg-brass-500/10 hover:text-cream'
              )}>
              <Icon size={14} className={page === key ? 'text-ink/80' : 'text-cream-faint transition-colors group-hover:text-brass-300'} />
              {label}
              {page === key
                ? <span className="ml-auto h-[6px] w-[6px] rounded-full bg-ink/35 shadow-[inset_0_1px_1px_rgba(255,255,255,.3)]" />
                : <span className="ml-auto h-[4px] w-[4px] rounded-full bg-brass-700/45" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-3 px-1.5 text-[12px] leading-[1.7] text-cream-mute">
          <div className="sp-inset rounded-[6px] px-2.5 py-2">
            <div className="flex items-center justify-between">
              <span>4 条 · 2 收藏夹</span>
              <span className="font-mono text-[12px] text-cream-faint">X8</span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              网关
              <span className="h-[6px] w-[6px] rounded-full bg-ok shadow-[0_0_6px_rgba(111,168,122,.8)]" />
              <span className="text-ok">在线</span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-1">
            <span className="h-px flex-1 bg-gradient-to-r from-brass-500/30 to-transparent" />
            <span className="font-mono text-[12px] tracking-[0.12em] text-cream-faint">COPPER / LEATHER</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="sp-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <Head t="条目" sub="共 4 条 · 每块皮革板上钉着四角铆钉与一枚小齿轮"
                acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>} />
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
        </div>
      </main>
    </div>
  )
}
