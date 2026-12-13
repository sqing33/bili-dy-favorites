import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  BCard, SolidCell, Sticker, Btn, Bar, Sec, Head,
  Dots, Stripes, Zigzag, TONE_BG,
} from './components/brutal.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 平台贴纸：B站=粉，抖音=蓝（颜色只做底色，文字永远纯黑） */
const PLAT = {
  bili: { label: 'B站', tone: 'pink' },
  dy: { label: '抖音', tone: 'blue' },
}

/* 标签贴纸轮换：黄 / 粉 / 蓝 */
const ROT = ['yellow', 'pink', 'blue']
const rot = (n) => ROT[n % 3]

const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <BCard press className="h-full">
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Sticker tone={PLAT[i.platform].tone}>{PLAT[i.platform].label}</Sticker>
        <span className="font-mono text-[11px] font-bold text-ink/60">{i.duration}</span>
        <ArrowRight
          size={15} strokeWidth={3}
          className="ml-auto text-ink/25 transition-all duration-100 group-hover:translate-x-1 group-hover:text-ink"
        />
      </div>
      <div className={cn(
        'font-extrabold leading-[1.45] tracking-[-0.02em] text-ink',
        large ? 'text-[16px]' : 'text-[14.5px]',
      )}>{i.title}</div>
      <div className={cn('leading-[1.75] text-ink/75', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-1">
        {i.tags.map((t, n) => <Sticker key={t} tone={rot(n)}>{t}</Sticker>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2.5 text-[11px] font-bold text-ink/55">
        <span>{i.author}</span>
        <span className="h-[3px] w-[3px] bg-ink/40" />
        <span className="font-mono">{i.added}</span>
      </div>
    </button>
  </BCard>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO */}
      <BCard className="mb-8">
        <div className="flex flex-col gap-7 p-7 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-3">
              <Sticker tone="yellow" className="px-2 py-[3px] text-[11.5px]">收藏夹知识库</Sticker>
              <Zigzag className="h-[10px] w-[86px]" />
            </div>
            <h1 className="text-[38px] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[46px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-4 max-w-[540px] text-[13.5px] leading-[1.85] text-ink/80">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}><Sparkles size={14} strokeWidth={2.8} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[11.5px] font-bold text-ink/55">最近同步 2 小时前</span>
            </div>
          </div>
          {/* Memphis 装饰：两块黑白纹理，不额外加色 */}
          <div className="hidden w-[148px] shrink-0 flex-col gap-4 sm:flex">
            <Dots className="h-[74px] w-full border-3 border-ink bg-white shadow-hard-sm" />
            <Stripes className="h-[74px] w-full border-3 border-ink bg-white shadow-hard-sm" />
          </div>
        </div>
      </BCard>

      {/* BENTO：左侧大卡 + 右侧窄列（两块实色格子） */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <BCard className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink">
                <span className="h-[15px] w-[7px] bg-ink" />最近入库
              </span>
              <span className="font-mono text-[11px] font-bold text-ink/55">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 flex h-[204px] items-center justify-center overflow-hidden border-3 border-ink bg-paper">
                <Stripes className="absolute inset-x-0 top-0 h-[10px] opacity-30" />
                <span className="flex h-[54px] w-[54px] items-center justify-center border-3 border-ink bg-pop-yellow shadow-hard-sm transition-all duration-100 group-hover:translate-x-[3px] group-hover:translate-y-[3px] group-hover:shadow-[2px_2px_0_#0a0a0a]">
                  <Play size={19} strokeWidth={2.6} className="ml-0.5 text-ink" fill="currentColor" />
                </span>
                <span className="absolute left-2.5 top-2.5">
                  <Sticker tone={PLAT[first.platform].tone}>{PLAT[first.platform].label}</Sticker>
                </span>
                <span className="absolute bottom-2.5 right-2.5"><Sticker tone="white">{first.duration}</Sticker></span>
              </div>
              <div className="text-[19px] font-extrabold leading-[1.4] tracking-[-0.025em] text-ink">{first.title}</div>
              <div className="mt-2 text-[13px] leading-[1.8] text-ink/75">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                {first.tags.map((t, n) => <Sticker key={t} tone={rot(n)}>{t}</Sticker>)}
                <span className="ml-auto font-mono text-[11px] font-bold text-ink/55">{first.author}</span>
              </div>
            </button>
          </div>
        </BCard>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 实色格子 1 · 纯黄 + 超大数字 */}
          <SolidCell tone="yellow" className="px-5 py-5">
            <div className="text-[11.5px] font-extrabold uppercase tracking-[0.18em] text-ink">已入库</div>
            <div className="mt-2 flex items-end gap-2.5">
              <span className="text-[68px] font-black leading-[0.82] tracking-[-0.06em] text-ink tabular-nums">4</span>
              <span className="pb-2 text-[14px] font-extrabold text-ink">条收藏</span>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t-3 border-ink pt-3 text-[11.5px] font-extrabold text-ink">
              <Check size={14} strokeWidth={3.2} />全部已生成结构化卡片
            </div>
          </SolidCell>

          {/* 实色格子 2 · 纯粉 + 一句短文案 */}
          <SolidCell as="button" tone="pink" press onClick={() => go('overview')}
            className="flex flex-1 flex-col justify-between p-5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-extrabold uppercase tracking-[0.18em] text-ink">归纳</span>
              <ChevronRight size={17} strokeWidth={3.2} className="text-ink" />
            </div>
            <div className="mt-3 text-[13.5px] font-bold leading-[1.7] text-ink">
              已分成 <span className="text-[26px] font-black tracking-[-0.03em]">3</span> 组，重复度最高的一组建议先看第 2 条。
            </div>
            <div className="mt-4 flex gap-1.5">
              {[0, 1, 2].map(n => <span key={n} className="h-[9px] flex-1 border-2 border-ink bg-white" />)}
            </div>
          </SolidCell>
        </div>
      </div>

      {/* 实色格子 3 · 纯蓝横条 */}
      <SolidCell tone="blue" className="mb-8 flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Quote size={16} strokeWidth={3} className="shrink-0 text-ink" fill="currentColor" />
        <span className="text-[13.5px] font-extrabold tracking-[-0.015em] text-ink">答案只依据你的收藏，每条都标出处</span>
        <span className="ml-auto font-mono text-[11.5px] font-black text-ink">SOURCE 4 / 4</span>
      </SolidCell>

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
      <div className="mb-5 flex items-center gap-2">
        <Sticker tone="yellow">{list.length} 条</Sticker>
        <span className="font-mono text-[11.5px] font-bold text-ink/55">
          {f === 'all' ? '全部平台' : PLAT[f].label}
        </span>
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
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" aside={`${item.points.length} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b-2 border-ink/15 py-3 last:border-0">
                  <span className="mt-[2px] flex h-[23px] w-[23px] shrink-0 items-center justify-center border-2 border-ink bg-pop-yellow font-mono text-[11px] font-black text-ink">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[10px] top-[25px] h-[calc(100%-25px)] w-[3px] bg-ink" />
                  )}
                  <span className="relative mt-[1px] flex h-[23px] w-[23px] shrink-0 items-center justify-center border-2 border-ink bg-white font-mono text-[11px] font-black text-ink">
                    {n + 1}
                  </span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-ink">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" aside={`${item.pitfalls.length} 条`} />
            <ul className="space-y-3">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 border-3 border-ink bg-pop-yellow px-3.5 py-2.5 shadow-hard-sm">
                  <AlertTriangle size={15} strokeWidth={2.8} className="mt-[3px] shrink-0 text-ink" />
                  <span className="text-[13px] font-medium leading-[1.75] text-ink">{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside={`${item.quotes.length} 条`} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative mb-4 border-3 border-ink bg-paper px-5 py-4 shadow-hard last:mb-0">
                <Quote size={32} className="absolute right-3 top-2 text-ink/10" fill="currentColor" />
                <blockquote className="relative text-[15px] italic leading-[1.9] text-ink" style={{ fontFamily: SERIF }}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2.5 font-mono text-[11px] font-bold text-ink/60">— {q.t}</figcaption>
              </figure>
            )) : (
              <div className="border-3 border-dashed border-ink/35 bg-white px-5 py-9 text-center text-[13px] font-bold text-ink/55">
                这条没有提取到金句
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden border-3 border-ink bg-paper shadow-hard">
            <Stripes className="absolute inset-x-0 top-0 h-[9px] opacity-30" />
            <span className="text-[11.5px] font-bold text-ink/55">封面 / 代表帧</span>
            <span className="absolute left-2.5 top-2.5"><Sticker tone={p.tone}>{p.label}</Sticker></span>
            <span className="absolute bottom-2.5 right-2.5"><Sticker tone="white">{item.duration}</Sticker></span>
          </div>

          <BCard>
            <div className="px-4 py-1">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12.5px]', n < arr.length - 1 && 'border-b-2 border-ink/15')}>
                  <span className="font-bold text-ink/60">{k}</span>
                  <span className="text-right font-extrabold text-ink">{v}</span>
                </div>
              ))}
            </div>
          </BCard>

          <BCard>
            <div className="px-4 py-3.5">
              <div className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/60">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t, n) => <Sticker key={t} tone={rot(n)}>{t}</Sticker>)}
              </div>
            </div>
          </BCard>

          <a href="#" className={cn('press flex items-center justify-center gap-1.5 border-3 border-ink py-2.5 text-[13px] font-extrabold text-ink shadow-hard', TONE_BG[p.tone])}>
            在原站打开 <ExternalLink size={13} strokeWidth={2.8} />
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
        <div className="relative flex-1">
          <Search size={16} strokeWidth={3} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink" />
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="field w-full border-3 border-ink bg-white py-3 pl-11 pr-3 text-[13.5px] font-medium text-ink shadow-hard-sm outline-none placeholder:text-ink/40"
          />
        </div>
        <Btn primary className="px-5">搜索</Btn>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Sticker tone="yellow">{hits.length} 条命中</Sticker>
        <span className="font-mono text-[11.5px] font-bold text-ink/55">关键词「{q || '—'}」</span>
      </div>

      <BCard>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b-2 border-ink/15')}>
              <div className="mb-1.5 flex items-center gap-2">
                <Sticker tone={PLAT[i.platform].tone}>{PLAT[i.platform].label}</Sticker>
                <span className="font-mono text-[11px] font-bold text-ink/60">03:12</span>
                <span className="h-[3px] w-[3px] bg-ink/40" />
                <span className="text-[11px] font-bold text-ink/60">字幕</span>
              </div>
              <div className="text-[14px] font-extrabold leading-[1.5] tracking-[-0.015em] text-ink">{i.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink/80">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="py-16 text-center">
              <span className="inline-flex items-center gap-2 border-3 border-ink bg-paper px-4 py-2.5 text-[13px] font-bold text-ink/70 shadow-hard-sm">
                没有匹配的内容
              </span>
            </div>
          )}
        </div>
      </BCard>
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
              'mt-0.5 flex h-[31px] w-[31px] shrink-0 items-center justify-center border-3 border-ink text-[11px] font-black shadow-hard-sm',
              m.role === 'user' ? 'bg-white text-ink' : 'bg-pop-yellow text-ink',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <BCard size="sm" className="px-4 py-3">
                  <p className="text-[13.5px] font-bold leading-[1.75] text-ink">{m.text}</p>
                </BCard>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2.5">
                      {m.cites.map(c => (
                        <div key={c.n} className="press-sm group flex cursor-pointer items-center gap-3 border-2 border-ink bg-white px-3 py-2.5 text-[12.5px] shadow-hard-sm">
                          <span className="flex h-[21px] w-[21px] shrink-0 items-center justify-center border-2 border-ink bg-pop-blue font-mono text-[10.5px] font-black text-ink">
                            {c.n}
                          </span>
                          <span className="truncate font-bold text-ink">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] font-bold text-ink/60">{c.t}</span>
                          <ChevronRight size={14} strokeWidth={3} className="-mr-1 shrink-0 text-ink/40 transition-colors duration-100 group-hover:text-ink" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 border-2 border-ink bg-paper px-3 py-1.5 text-[11.5px] font-bold text-ink">
                      <span className="h-[9px] w-[9px] border-2 border-ink bg-pop-pink" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-3 pt-1">
          <input
            placeholder="继续追问…"
            className="field flex-1 border-3 border-ink bg-white px-3.5 py-3 text-[13px] font-medium text-ink shadow-hard-sm outline-none placeholder:text-ink/40"
          />
          <Btn primary className="px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GTONE = ['yellow', 'blue', 'pink']

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-5">
        {GROUPS.map((g, n) => (
          <BCard key={g.name} className="overflow-hidden">
            <div className={cn('flex items-center gap-3 border-b-3 border-ink px-5 py-3', TONE_BG[GTONE[n % 3]])}>
              <span className="flex h-[23px] w-[23px] items-center justify-center border-2 border-ink bg-white font-mono text-[11px] font-black text-ink">
                {n + 1}
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.025em] text-ink">{g.name}</h3>
              <span className="ml-auto"><Sticker tone="white">{g.ids.length} 条</Sticker></span>
            </div>
            <div className="px-5 py-4">
              <p className="mb-3.5 text-[13px] leading-[1.8] text-ink">{g.one_line}</p>
              <p className="mb-4 flex gap-2.5 border-2 border-ink bg-paper px-3 py-2.5 text-[12.5px] leading-[1.75] text-ink">
                <span className="shrink-0"><Sticker tone="ink">建议</Sticker></span>
                <span className="font-medium">{g.why}</span>
              </p>
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <div key={id} className="flex items-center gap-2.5 border-b-2 border-ink/15 py-2.5 text-[12.5px] last:border-0">
                    <span className="w-4 shrink-0 font-mono text-[11px] font-black text-ink/45">{k + 1}</span>
                    <Sticker tone={PLAT[i.platform].tone}>{PLAT[i.platform].label}</Sticker>
                    <span className="truncate font-bold text-ink">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] font-bold text-ink/55">{i.duration}</span>
                  </div>
                )
              })}
            </div>
          </BCard>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = { ok: { tone: 'green' }, run: { tone: 'yellow' }, fail: { tone: 'pink' } }

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Sticker tone="green">完成 2</Sticker>
        <Sticker tone="yellow">运行中 1</Sticker>
        <Sticker tone="pink">失败 1</Sticker>
      </div>

      <BCard>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3.5 py-4', n < TASKS.length - 1 && 'border-b-2 border-ink/15')}>
                <span className={cn('h-[15px] w-[15px] shrink-0 border-2 border-ink', TONE_BG[s.tone], t.s === 'run' && 'animate-blink')} />
                <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{t.n}</span>
                <div className="hidden w-[136px] shrink-0 sm:block"><Bar v={t.p} tone={s.tone} /></div>
                <span className="w-[76px] shrink-0 text-right font-mono text-[11.5px] font-black text-ink">{t.m}</span>
              </div>
            )
          })}
        </div>
      </BCard>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-3 border-ink bg-white px-5 py-3.5 shadow-hard">
        <Clock size={15} strokeWidth={3} className="shrink-0 text-ink" />
        <span className="text-[12.5px] font-bold text-ink">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto font-mono text-[11.5px] font-black text-ink">QUEUE 4</span>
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
  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r-3 border-ink bg-white px-3 py-5">
        <div className="mb-7 flex items-center gap-2.5 px-1.5">
          <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center border-3 border-ink bg-pop-yellow shadow-hard-sm">
            <span className="h-[9px] w-[9px] bg-ink" />
          </span>
          <span className="text-[13.5px] font-extrabold tracking-[-0.025em] text-ink">收藏夹知识库</span>
        </div>

        <nav className="space-y-2">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key} onClick={() => setPage(key)}
              className={cn(
                'flex w-full items-center gap-2.5 border-3 px-2.5 py-2 text-[13px] font-extrabold tracking-[-0.01em] transition-all duration-100',
                active(key)
                  ? 'border-ink bg-ink text-white shadow-hard'
                  : 'border-transparent text-ink hover:border-ink hover:bg-pop-yellow hover:shadow-hard-sm',
              )}
            >
              <Icon size={15} strokeWidth={2.8} />{label}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="border-3 border-ink bg-paper px-3 py-2.5 shadow-hard-sm">
            <div className="text-[11.5px] font-extrabold text-ink">4 条 · 2 收藏夹</div>
            <div className="mt-2 flex items-center gap-1.5 text-[11.5px] font-bold text-ink">
              网关 <span className="h-[10px] w-[10px] border-2 border-ink bg-pop-green" />在线
            </div>
          </div>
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
