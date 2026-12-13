import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  RisoTitle, RisoCard, InkBlock, Halftone, Overprint, NumBox,
  CropMarks, ColorBar, RegMark, Mono, Btn, Pill, TagChip, Sec, Head, Bar,
  PINK, BLUE, INK, CARD,
} from './components/riso.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', tone: 'bili' },
  dy: { label: '抖音', tone: 'dy' },
}

const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <RisoCard grain className="card-shift h-full">
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={PLAT[i.platform].tone}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[10.5px] tracking-[0.06em] text-ink-mute">{i.duration}</span>
        <ArrowRight
          size={14} strokeWidth={2.6}
          className="ml-auto -translate-x-1 text-ink/25 transition-all duration-150 group-hover:translate-x-0 group-hover:text-fluo"
        />
      </div>
      <div className={cn('font-black leading-[1.45] tracking-[-0.025em] text-ink', large ? 'text-[16px]' : 'text-[14.5px]')}>
        {i.title}
      </div>
      <div className={cn('leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <TagChip key={t}>{t}</TagChip>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-ink-mute">
        <span>{i.author}</span>
        <span className="h-[3px] w-[3px] bg-ink/40" />
        <span className="font-mono">{i.added}</span>
      </div>
    </button>
  </RisoCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO —— 套印错位大标题压在纸面上，右侧一块双色叠印样张 */}
      <RisoCard grain className="mb-4">
        <div className="relative isolate overflow-hidden">
          {/* 底层油墨：粉版淡墨 + 蓝版网点带，从密到疏 */}
          <span aria-hidden className="halftone-fade-l absolute right-0 top-0 h-full w-[340px]" style={{ background: 'rgba(255,79,139,.16)' }} />
          <Halftone className="halftone-fade-l absolute right-0 top-0 h-full w-[340px]" color={BLUE} variant="ramp" />

          <div className="relative flex flex-col gap-7 px-8 py-9 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1">
              <div className="mb-4 flex items-center gap-2.5">
                <RegMark />
                <Mono className="font-bold tracking-[0.2em] text-ink">收藏夹知识库</Mono>
                <Mono className="tracking-[0.2em]">RISO 2C · 2026</Mono>
              </div>
              <RisoTitle className="text-[40px] leading-[1.1]">四段收藏，一页读完</RisoTitle>
              <p className="mt-4 max-w-[560px] text-[13.5px] leading-[1.85] text-ink-soft">
                每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Btn primary onClick={() => go('ask')}><Sparkles size={13} strokeWidth={2.6} />直接提问</Btn>
                <Btn onClick={() => go('overview')}>看归纳</Btn>
                <Mono className="ml-1">最近同步 2 小时前</Mono>
              </div>
            </div>

            {/* 双色套印样张：蓝版 -4px / 粉版 +4px，重叠处自然出深色 */}
            <div className="hidden w-[232px] shrink-0 lg:block">
              <div className="ink-noise relative border border-ink/70 bg-card">
                <div className="relative isolate h-[128px] overflow-hidden">
                  <InkBlock color="blue" rough style={{ transform: 'translate(-4px,-3px)' }} />
                  <InkBlock color="pink" rough style={{ transform: 'translate(4px,3px)' }} />
                  <Halftone className="halftone-fade-t absolute inset-0" color={INK} variant="coarse" />
                </div>
                <div className="flex items-center justify-between border-t border-ink/40 px-2.5 py-1.5">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink">INK 1 + INK 2</span>
                  <ColorBar size={7} />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between bg-card/85 px-1.5 py-[3px]">
                <Mono>套印 / OVERPRINT</Mono>
                <Mono>2 PLATES</Mono>
              </div>
            </div>
          </div>
        </div>
      </RisoCard>

      {/* BENTO：左侧大卡 + 右侧窄列（指标 + 叠印归纳块） */}
      <div className="mb-4 flex flex-col gap-4 lg:flex-row">
        <RisoCard grain className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2.5">
                <Overprint dx={2} dy={1.5} className="h-[10px] w-[10px] shrink-0" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink">最近入库</span>
              </span>
              <Mono>01 / 04</Mono>
            </div>

            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              {/* 封面区：蓝版网点 + 粉版网点错位 3px 叠印 */}
              <div className="relative isolate mb-4 flex h-[206px] items-center justify-center overflow-hidden border border-ink/70 bg-card">
                <Halftone className="halftone-fade-b absolute inset-0" color={BLUE} />
                <Halftone
                  className="halftone-fade-r absolute inset-0 mix-blend-multiply"
                  color={PINK}
                  style={{ transform: 'translate(3px,2px)' }}
                />
                <span className="relative z-10 flex h-[52px] w-[52px] items-center justify-center border border-ink/80 bg-card transition-transform duration-150 group-hover:scale-[1.06]">
                  <span className="absolute inset-0 -z-10" style={{ background: BLUE, transform: 'translate(-3px,-2px)' }} />
                  <span className="absolute inset-0 -z-10 mix-blend-multiply" style={{ background: PINK, transform: 'translate(3px,2px)' }} />
                  <Play size={17} strokeWidth={2.4} className="ml-0.5 text-card" fill="currentColor" />
                </span>
                <span className="absolute left-2.5 top-2.5 z-10">
                  <Pill tone={PLAT[first.platform].tone}>{PLAT[first.platform].label}</Pill>
                </span>
                <span className="absolute bottom-2.5 right-2.5 z-10 border border-ink/60 bg-card px-1.5 py-[1px] font-mono text-[10.5px] text-ink">
                  {first.duration}
                </span>
              </div>

              <div className="text-[19px] font-black leading-[1.4] tracking-[-0.03em] text-ink">{first.title}</div>
              <div className="mt-2 text-[13px] leading-[1.8] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                {first.tags.map(t => <TagChip key={t}>{t}</TagChip>)}
                <span className="ml-auto font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-mute">{first.author}</span>
              </div>
            </button>
          </div>
        </RisoCard>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 指标：纸底 + 墨黑大数字，正文区不叠色 */}
          <RisoCard grain>
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: 4, Icon: Hash, wash: false },
                { k: '已生成卡片', v: 4, Icon: Check, wash: true },
                { k: '待处理', v: 0, Icon: Clock, wash: false },
              ].map(({ k, v, Icon, wash }, n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-baseline justify-between gap-3 px-2 py-2.5',
                    wash && 'bg-fluo/12',
                    n < arr.length - 1 && 'border-b border-ink/15',
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute">
                    <Icon size={11} strokeWidth={2.4} />{k}
                  </span>
                  <span className="text-[26px] font-black leading-none tracking-[-0.04em] text-ink tabular-nums">{v}</span>
                </div>
              ))}
            </div>
          </RisoCard>

          {/* 归纳：整块叠印（蓝版 + 粉版错位），文字反白 */}
          <RisoCard className="card-shift flex-1 overflow-hidden">
            <button onClick={() => go('overview')} className="group block h-full w-full text-left">
              <Overprint dx={3} dy={2} rough className="h-full">
                <span className="flex h-full flex-col justify-between p-5">
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-card">归纳</span>
                    <ChevronRight size={16} strokeWidth={2.8} className="text-card transition-transform duration-150 group-hover:translate-x-1" />
                  </span>
                  <span className="mt-3 block text-[13.5px] font-bold leading-[1.7] text-card">
                    已分成 <span className="text-[30px] font-black tracking-[-0.04em]">3</span> 组，重复度最高的一组建议先看第 2 条。
                  </span>
                  <span className="mt-4 flex gap-1.5">
                    {[0, 1, 2].map(n => (
                      <span key={n} className="block h-[7px] flex-1" style={{ background: CARD, opacity: n === 1 ? .6 : 1 }} />
                    ))}
                  </span>
                </span>
              </Overprint>
            </button>
          </RisoCard>
        </div>
      </div>

      {/* 色标说明条：粉版 / 蓝版 / 叠印 —— 印刷品的油墨图例 */}
      <RisoCard grain className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
        <Mono className="font-bold tracking-[0.2em] text-ink">油墨 / INKS</Mono>
        <span className="flex items-center gap-2">
          <span className="block h-[13px] w-[13px]" style={{ background: PINK }} />
          <Mono className="text-ink">FL PINK · 荧光粉</Mono>
        </span>
        <span className="flex items-center gap-2">
          <span className="block h-[13px] w-[13px]" style={{ background: BLUE }} />
          <Mono className="text-ink">RIS BLUE · 孔版蓝</Mono>
        </span>
        <span className="flex items-center gap-2">
          <Overprint dx={3} dy={2} className="h-[13px] w-[13px] shrink-0" />
          <Mono className="text-ink">OVERPRINT · 叠印</Mono>
        </span>
        <Mono className="ml-auto">SOURCE 4 / 4</Mono>
      </RisoCard>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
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
        t="条目" sub={`共 ${ITEMS.length} 条`}
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="mb-5 flex items-center gap-2.5">
        <Pill tone={f === 'dy' ? 'dy' : 'bili'}>{list.length} 条</Pill>
        <Mono>{f === 'all' ? '全部平台' : PLAT[f].label}</Mono>
        <span className="h-px flex-1 bg-ink/15" />
        <ColorBar size={8} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} size="text-[30px]" acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside={`${item.points.length} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/12 py-2.5 last:border-0">
                  <NumBox n={n + 1} className="mt-[3px]" />
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[10px] top-[22px] h-[calc(100%-14px)] w-px bg-ink/20" />
                  )}
                  <span className="relative mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-ink/50 bg-card font-mono text-[10px] text-ink-mute">
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="PITFALLS" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li
                  key={n}
                  className="flex gap-2.5 border border-fluo/45 bg-fluo/10 px-3 py-2 text-[13px] leading-[1.75] text-ink"
                >
                  <AlertTriangle size={13} strokeWidth={2.4} className="mt-[4px] shrink-0 text-fluo" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="QUOTES" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden border border-ink/70 bg-card">
                <Halftone className="halftone-fade-b absolute left-0 top-0 h-full w-[26px]" color={PINK} />
                <span aria-hidden className="absolute right-3 top-2" style={{ color: 'rgba(255,79,139,.30)' }}>
                  <Quote size={30} strokeWidth={2} fill="currentColor" />
                </span>
                <blockquote
                  className="relative py-4 pl-9 pr-6 text-[14px] italic leading-[1.85] text-ink-soft"
                  style={{ fontFamily: SERIF }}
                >
                  {q.text}
                </blockquote>
                <figcaption className="relative border-t border-ink/15 py-2 pl-9 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-mute">
                  — {q.t}
                </figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="ink-noise relative isolate flex aspect-video items-center justify-center overflow-hidden border border-ink/70 bg-card">
            <Halftone className="halftone-fade-b absolute inset-0" color={item.platform === 'bili' ? PINK : BLUE} variant="ramp" />
            <span className="relative z-10 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink">封面 / 代表帧</span>
            <span className="absolute left-2 top-2 z-10"><Pill tone={p.tone}>{p.label}</Pill></span>
            <span className="absolute bottom-2 right-2 z-10 border border-ink/60 bg-card px-1.5 py-[1px] font-mono text-[10.5px] text-ink">
              {item.duration}
            </span>
          </div>

          <RisoCard grain>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-ink/12')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </RisoCard>

          <RisoCard grain>
            <div className="px-4 py-3">
              <Mono className="mb-2 block font-bold tracking-[0.18em] text-ink">标签</Mono>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <TagChip key={t}>{t}</TagChip>)}
              </div>
            </div>
          </RisoCard>

          <a
            href="#"
            className={cn(
              'btn-ghost flex items-center justify-center gap-1.5 rounded-[2px] border border-ink/80 py-2 text-[13px] font-bold text-ink',
              item.platform === 'bili' ? 'bg-fluo/25' : 'bg-riso/20',
            )}
          >
            在原站打开 <ExternalLink size={12} strokeWidth={2.6} />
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
          <Search size={14} strokeWidth={2.4} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="field w-full rounded-[2px] border border-ink/70 bg-card py-2.5 pl-9 pr-3 text-[13px] text-ink placeholder:text-ink-mute/70"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <RisoCard grain>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-3.5', n < hits.length - 1 && 'border-b border-ink/15')}>
              <div className="mb-1.5 flex items-center gap-2">
                <Pill tone={PLAT[i.platform].tone}>{PLAT[i.platform].label}</Pill>
                <Mono>03:12</Mono>
                <span className="h-[3px] w-[3px] bg-ink/40" />
                <Mono>字幕</Mono>
              </div>
              <div className="text-[13.5px] font-bold tracking-[-0.01em] text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="flex flex-col items-center gap-3 py-14">
              <Overprint dx={3} dy={2} className="h-[26px] w-[26px]" />
              <span className="text-[13px] text-ink-mute">没有匹配的内容</span>
            </div>
          )}
        </div>
      </RisoCard>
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
            {m.role === 'user' ? (
              <span className="mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center border border-ink/70 bg-card font-mono text-[11px] font-bold text-ink">
                我
              </span>
            ) : (
              <Overprint dx={2} dy={1.5} className="mt-0.5 h-[26px] w-[26px] shrink-0">
                <span className="grid h-[26px] w-[26px] place-items-center font-mono text-[11px] font-bold text-card">AI</span>
              </Overprint>
            )}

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
                          className="cite-row group flex cursor-pointer items-center gap-2.5 border border-ink/60 bg-card px-3 py-2 text-[12px]"
                        >
                          <NumBox n={c.n} size={17} />
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} strokeWidth={2.6} className="-mr-1 shrink-0 text-ink/30 transition-all group-hover:translate-x-0.5 group-hover:text-fluo" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-2 border border-dashed border-ink/45 px-2.5 py-1">
                      <span className="block h-[7px] w-[7px]" style={{ background: PINK }} />
                      <Mono className="text-ink">无出处 · 资料里没有</Mono>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 pt-1">
          <input
            placeholder="继续追问…"
            className="field flex-1 rounded-[2px] border border-ink/70 bg-card px-3 py-2.5 text-[13px] text-ink placeholder:text-ink-mute/70"
          />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const HUES = [
  { wash: 'rgba(255,79,139,.20)', line: 'rgba(255,79,139,.55)' },
  { wash: 'rgba(15,95,214,.16)', line: 'rgba(15,95,214,.50)' },
  { wash: 'rgba(26,26,26,.07)', line: 'rgba(26,26,26,.40)' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = HUES[n % 3]
          return (
            <RisoCard key={g.name} grain>
              <div className="flex items-center gap-2.5 border-b px-5 py-3"
                style={{ background: h.wash, borderColor: h.line }}>
                <NumBox n={n + 1} />
                <h3 className="text-[14.5px] font-black tracking-[-0.02em] text-ink">{g.name}</h3>
                <Mono className="ml-auto">{g.ids.length} 条</Mono>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="mb-3.5 border-l-2 border-fluo bg-fluo/10 py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-ink">
                  <span className="font-black">建议 </span>{g.why}
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b border-ink/12 py-2 text-[12.5px] last:border-0">
                      <span className="w-4 shrink-0 font-mono text-[10.5px] text-ink-mute">{k + 1}</span>
                      <Pill tone={PLAT[i.platform].tone}>{PLAT[i.platform].label}</Pill>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </RisoCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { box: { background: BLUE }, txt: 'text-ink-mute', bar: BLUE, roll: false },
  run: { box: { background: PINK }, txt: 'text-ink', bar: PINK, roll: true },
  fail: { box: { background: INK }, txt: 'text-ink', bar: INK, roll: false },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <RisoCard grain>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3 py-3 text-[13px]', n < TASKS.length - 1 && 'border-b border-ink/15')}>
                <span
                  className={cn('h-[9px] w-[9px] shrink-0', t.s === 'run' && 'animate-plate')}
                  style={s.box}
                />
                <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
                <div className="hidden w-[118px] shrink-0 sm:block">
                  <Bar v={t.p} color={s.bar} roll={s.roll} />
                </div>
                <span className={cn('w-[70px] shrink-0 text-right font-mono text-[10.5px] uppercase tracking-[0.08em]', s.txt)}>
                  {t.m}
                </span>
              </div>
            )
          })}
        </div>
      </RisoCard>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        {[['ok', '完成'], ['run', '运行中'], ['fail', '失败']].map(([k, label]) => (
          <span key={k} className="flex items-center gap-2">
            <span className={cn('block h-[9px] w-[9px]', k === 'run' && 'animate-plate')} style={ST[k].box} />
            <Mono>{label}</Mono>
          </span>
        ))}
        <ColorBar size={8} className="ml-auto" />
      </div>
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
      {/* 侧栏：固定 216px */}
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-ink/25 bg-card/55 px-3 py-5">
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <Overprint dx={2.5} dy={2} className="h-[20px] w-[20px] shrink-0" />
          <span className="text-[13px] font-black tracking-[-0.02em] text-ink">收藏夹知识库</span>
        </div>

        <nav className="space-y-[3px]">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key} onClick={() => setPage(key)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-[7px] text-[13px] transition-all duration-120',
                page === key ? 'nav-on font-black tracking-[-0.01em] text-ink' : 'nav-off text-ink-soft hover:text-ink',
              )}
            >
              <Icon size={14} strokeWidth={2.4} className={page === key ? 'text-ink' : 'text-ink-mute'} />
              {label}
              {page === key && <span className="ml-auto block h-[7px] w-[7px]" style={{ background: PINK }} />}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-2 px-2.5">
          <ColorBar />
          <Mono className="block">4 条 · 2 收藏夹</Mono>
          <div className="flex items-center gap-1.5">
            <Mono>网关</Mono>
            <span className="block h-[7px] w-[7px]" style={{ background: BLUE }} />
            <Mono className="font-bold text-ink">在线</Mono>
          </div>
          <div className="border-t border-ink/15 pt-2">
            <Mono className="block">RISO 2C · 8123</Mono>
          </div>
        </div>
      </aside>

      {/* 主区 max-w-[1120px] + 四角裁切线 */}
      <main className="relative min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <CropMarks />

        <div className="relative z-10">
          {/* 印刷 running header：套准十字 + 色标条 */}
          <div className="mb-7 flex items-center gap-3 border-b border-ink/20 pb-2.5">
            <RegMark size={13} />
            <Mono className="font-bold tracking-[0.2em] text-ink">收藏夹知识库</Mono>
            <Mono className="hidden sm:inline">RISO 2C / 孔版双色套印</Mono>
            <span className="ml-auto flex items-center gap-2.5">
              <Mono>SHEET 01</Mono>
              <ColorBar size={8} />
            </span>
          </div>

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
