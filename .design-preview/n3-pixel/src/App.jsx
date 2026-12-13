import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  PixelCard, Btn, Tag, Sec, Head, SegBar, Screen, Sprite, Scanlines,
  TONE_BG, TONE_HEX,
} from './components/pixel.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = { bili: { label: 'B站', tone: 'pink' }, dy: { label: '抖音', tone: 'blue' } }
const PlatTag = ({ p }) => <Tag tone={PLAT[p].tone}>{PLAT[p].label}</Tag>

const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <PixelCard tone="dim" lift className="h-full">
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <PlatTag p={i.platform} />
        <span className="font-mono text-[11px] tracking-[.08em] text-txt-mute">{i.duration}</span>
        <ArrowRight
          size={14} strokeWidth={2.6}
          className="ml-auto text-txt-mute transition-transform duration-100 group-hover:translate-x-1 group-hover:text-px-yellow"
        />
      </div>
      <div className={cn('font-bold leading-[1.5] text-txt', large ? 'text-[15.5px]' : 'text-[14px]')}>{i.title}</div>
      <div className={cn('leading-[1.8] text-txt-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2 font-mono text-[11px] tracking-[.06em] text-txt-mute">
        <span>{i.author}</span>
        <span className="h-[4px] w-[4px] bg-edge" />
        <span>{i.added}</span>
      </div>
    </button>
  </PixelCard>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO · 游戏机开机画面 */}
      <PixelCard tone="blue" className="mb-8">
        <div className="relative flex flex-col gap-7 overflow-hidden p-7 sm:flex-row sm:items-start">
          <span aria-hidden className="pix-grid pointer-events-none absolute inset-0" />
          <span aria-hidden className="pix-dither pointer-events-none absolute inset-0" />

          <div className="relative min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="animate-blink h-[10px] w-[10px] bg-px-yellow" />
              <span className="font-mono text-[11.5px] font-bold uppercase tracking-[.2em] text-px-yellow">收藏夹知识库</span>
              <span className="pix-rule h-[4px] w-[72px]" />
            </div>
            <h1 className="pix-title-lg text-[30px] font-bold leading-[1.22] tracking-[.01em] text-txt sm:text-[34px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-4 max-w-[540px] text-[13.5px] leading-[1.85] text-txt-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}><Sparkles size={14} strokeWidth={2.6} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[11px] tracking-[.08em] text-txt-mute">最近同步 2 小时前</span>
            </div>
          </div>

          {/* HUD 状态窗 */}
          <PixelCard tone="dim" className="relative w-full shrink-0 sm:w-[190px]">
            <div className="px-3.5 py-3">
              <div className="mb-2 font-mono text-[10.5px] font-bold uppercase tracking-[.2em] text-txt-mute">STATUS</div>
              {[
                { s: 'heart', c: '#ef476f', v: 4, k: '条收藏' },
                { s: 'star', c: '#ffd166', v: 3, k: '组归纳' },
                { s: 'bolt', c: '#06d6a0', v: 0, k: '待处理' },
              ].map(r => (
                <div key={r.k} className="flex items-center gap-2.5 border-b-2 border-night py-2 last:border-0">
                  <Sprite name={r.s} color={r.c} px={3} />
                  <span className="font-mono text-[17px] font-bold leading-none tabular-nums text-txt">{r.v}</span>
                  <span className="ml-auto font-mono text-[10.5px] tracking-[.08em] text-txt-mute">{r.k}</span>
                </div>
              ))}
            </div>
          </PixelCard>
        </div>
      </PixelCard>

      {/* BENTO：大卡 + 窄列两块实色格子 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <PixelCard tone="blue" className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono text-[11.5px] font-bold uppercase tracking-[.16em] text-txt">
                <span className="h-[10px] w-[10px] bg-px-blue" />最近入库
              </span>
              <span className="font-mono text-[11px] tracking-[.08em] text-txt-mute">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <Screen platform={first.platform} duration={first.duration} className="mb-4 h-[204px]" />
              <div className="text-[18px] font-bold leading-[1.45] text-txt transition-colors duration-100 group-hover:text-px-yellow">
                {first.title}
              </div>
              <div className="mt-2 text-[13px] leading-[1.8] text-txt-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
                <span className="ml-auto font-mono text-[11px] tracking-[.08em] text-txt-mute">{first.author}</span>
              </div>
            </button>
          </div>
        </PixelCard>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 实色格子 1 · 像素黄 */}
          <PixelCard tone="yellow" solid inner="px-5 py-5">
            <div className="flex items-start justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[.2em] text-night">已入库</span>
              <Sprite name="heart" color="#1b1033" px={4} />
            </div>
            <div className="mt-2 flex items-end gap-2.5">
              <span className="font-mono text-[62px] font-bold leading-[0.82] tracking-[-.02em] tabular-nums text-night">4</span>
              <span className="pb-2 text-[13.5px] font-bold text-night">条收藏</span>
            </div>
            <div className="mt-4 border-t-4 border-night/25 pt-3">
              <SegBar v={100} tone="dark" n={12} solid />
              <div className="mt-2.5 flex items-center gap-2 font-mono text-[11px] font-bold tracking-[.04em] text-night">
                <Check size={13} strokeWidth={3} />全部已生成结构化卡片
              </div>
            </div>
          </PixelCard>

          {/* 实色格子 2 · 像素粉 */}
          <PixelCard as="button" tone="pink" solid onClick={() => go('overview')}
            inner="flex flex-1 flex-col justify-between p-5 text-left" className="text-left">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[.2em] text-night">归纳</span>
              <ChevronRight size={17} strokeWidth={3} className="text-night" />
            </div>
            <div className="mt-3 text-[13.5px] font-bold leading-[1.7] text-night">
              已分成 <span className="font-mono text-[26px] font-bold leading-none">3</span> 组，重复度最高的一组建议先看第 2 条。
            </div>
            <div className="mt-4 flex items-center gap-2.5">
              <Sprite name="star" color="#1b1033" px={4} />
              <span className="flex flex-1 gap-1.5">
                {[0, 1, 2].map(n => (
                  <span key={n} className={cn('h-[12px] flex-1', n === 0 ? 'bg-night' : 'bg-night/25')} />
                ))}
              </span>
            </div>
          </PixelCard>
        </div>
      </div>

      {/* 实色格子 3 · 湖绿横条 */}
      <PixelCard tone="green" solid inner="flex flex-wrap items-center gap-3 px-5 py-3.5" className="mb-8">
        <Sprite name="coin" color="#1b1033" px={3} />
        <span className="text-[13px] font-bold tracking-[.02em] text-night">答案只依据你的收藏，每条都标出处</span>
        <span className="ml-auto font-mono text-[11.5px] font-bold tracking-[.12em] text-night">SOURCE 4 / 4</span>
      </PixelCard>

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
        <Tag tone="yellow">{list.length} 条</Tag>
        <span className="font-mono text-[11px] tracking-[.08em] text-txt-mute">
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
                <li key={n} className="flex gap-3.5 border-b-2 border-panel py-3 last:border-0">
                  <span className="mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center bg-px-yellow font-mono text-[11px] font-bold text-night shadow-[inset_-3px_-3px_0_rgba(0,0,0,.2)]">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-txt-soft">{pt}</span>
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
                    <span className="absolute left-[9px] top-[24px] h-[calc(100%-24px)] w-[4px] bg-edge-dim" />
                  )}
                  <span className="relative mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center border-2 border-px-blue bg-night font-mono text-[11px] font-bold text-px-blue">
                    {n + 1}
                  </span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-txt-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" aside={`${item.pitfalls.length} 条`} />
            <ul className="space-y-3">
              {item.pitfalls.map((pt, n) => (
                <li key={n}>
                  <PixelCard tone="pink" flat inner="flex gap-2.5 px-3.5 py-2.5">
                    <AlertTriangle size={15} strokeWidth={2.6} className="mt-[3px] shrink-0 text-px-pink" />
                    <span className="text-[13px] leading-[1.75] text-txt">{pt}</span>
                  </PixelCard>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside={`${item.quotes.length} 条`} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="mb-4 last:mb-0">
                <PixelCard tone="dim" flat>
                  <div className="relative px-5 py-4">
                    <Quote size={30} className="absolute right-3 top-2 text-panel-hi" fill="currentColor" />
                    <blockquote className="relative text-[14.5px] leading-[1.9] text-txt" style={{ fontFamily: SERIF }}>
                      {q.text}
                    </blockquote>
                    <figcaption className="relative mt-2.5 font-mono text-[11px] tracking-[.08em] text-txt-mute">— {q.t}</figcaption>
                  </div>
                </PixelCard>
              </figure>
            )) : (
              <div className="border-4 border-dashed border-edge-dim px-5 py-9 text-center font-mono text-[12.5px] tracking-[.08em] text-txt-mute">
                这条没有提取到金句
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Screen platform={item.platform} duration={item.duration} caption="封面 / 代表帧" className="aspect-video" />

          <PixelCard tone="dim" flat>
            <div className="px-4 py-1">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12.5px]', n < arr.length - 1 && 'border-b-2 border-night')}>
                  <span className="font-mono tracking-[.06em] text-txt-mute">{k}</span>
                  <span className="text-right font-bold text-txt">{v}</span>
                </div>
              ))}
            </div>
          </PixelCard>

          <PixelCard tone="dim" flat>
            <div className="px-4 py-3.5">
              <div className="mb-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[.18em] text-txt-mute">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </PixelCard>

          <a href="#" className={cn('pix-btn w-full', p.tone === 'pink' ? 'pix-btn-pink' : 'pix-btn-blue')}>
            <span className="pix-btn-in">在原站打开 <ExternalLink size={13} strokeWidth={2.6} /></span>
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
        <div className="pix-field flex-1">
          <div className="pix-field-in">
            <Search size={15} strokeWidth={2.6} className="shrink-0 text-px-blue" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词" />
            <span className="animate-blink h-[14px] w-[8px] shrink-0 bg-px-yellow" />
          </div>
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Tag tone="yellow">{hits.length} 条命中</Tag>
        <span className="font-mono text-[11px] tracking-[.08em] text-txt-mute">关键词「{q || '—'}」</span>
      </div>

      <PixelCard tone="dim">
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b-2 border-night')}>
              <div className="mb-1.5 flex items-center gap-2">
                <PlatTag p={i.platform} />
                <span className="font-mono text-[11px] tracking-[.08em] text-txt-mute">03:12</span>
                <span className="h-[4px] w-[4px] bg-edge" />
                <span className="font-mono text-[11px] tracking-[.08em] text-txt-mute">字幕</span>
              </div>
              <div className="text-[14px] font-bold leading-[1.5] text-txt">{i.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-txt-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="py-16 text-center">
              <span className="inline-flex items-center gap-2.5 border-4 border-edge-dim px-4 py-2.5 font-mono text-[12.5px] tracking-[.08em] text-txt-mute">
                <Sprite name="diamond" color="#7d6ba3" px={3} />没有匹配的内容
              </span>
            </div>
          )}
        </div>
      </PixelCard>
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
              'mt-0.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center font-mono text-[11px] font-bold',
              m.role === 'user'
                ? 'bg-panel-hi text-txt shadow-[inset_3px_3px_0_rgba(255,255,255,.06),inset_-3px_-3px_0_rgba(0,0,0,.3)]'
                : 'bg-px-yellow text-night shadow-[inset_3px_3px_0_rgba(255,255,255,.45),inset_-3px_-3px_0_rgba(0,0,0,.2)]',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <PixelCard tone="dim" flat>
                  <p className="px-4 py-3 text-[13.5px] font-bold leading-[1.75] text-txt">{m.text}</p>
                </PixelCard>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-txt-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2.5">
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex cursor-pointer items-center gap-3 border-2 border-edge-dim bg-panel-lo px-3 py-2.5 text-[12.5px] transition-colors duration-100 hover:border-px-yellow">
                          <span className="flex h-[21px] w-[21px] shrink-0 items-center justify-center bg-px-blue font-mono text-[10.5px] font-bold text-night">
                            {c.n}
                          </span>
                          <span className="truncate font-bold text-txt">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] tracking-[.08em] text-txt-mute">{c.t}</span>
                          <ChevronRight size={14} strokeWidth={2.6} className="-mr-1 shrink-0 text-txt-mute transition-colors duration-100 group-hover:text-px-yellow" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 border-2 border-dashed border-edge-dim px-3 py-1.5 font-mono text-[11.5px] tracking-[.06em] text-txt-mute">
                      <span className="h-[9px] w-[9px] bg-px-pink" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-3 pt-1">
          <div className="pix-field flex-1">
            <div className="pix-field-in">
              <input placeholder="继续追问…" />
              <span className="animate-blink h-[14px] w-[8px] shrink-0 bg-px-yellow" />
            </div>
          </div>
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GTONE = ['yellow', 'green', 'pink']

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-5">
        {GROUPS.map((g, n) => {
          const t = GTONE[n % 3]
          const cover = Math.round((g.ids.length / ITEMS.length) * 100)
          return (
            <PixelCard key={g.name} tone={t}>
              <div className={cn('flex items-center gap-3 px-5 py-3', TONE_BG[t])}>
                <span className="flex h-[22px] w-[22px] items-center justify-center bg-night font-mono text-[11px] font-bold"
                  style={{ color: TONE_HEX[t] }}>
                  {n + 1}
                </span>
                <h3 className="text-[15.5px] font-bold tracking-[.01em] text-night">{g.name}</h3>
                <span className="ml-auto font-mono text-[11px] font-bold tracking-[.1em] text-night">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3.5 text-[13px] leading-[1.8] text-txt-soft">{g.one_line}</p>
                <div className="mb-4 flex flex-wrap items-center gap-3 border-l-4 bg-panel-hi px-3 py-2.5"
                  style={{ borderColor: TONE_HEX[t] }}>
                  <span className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-[.14em]" style={{ color: TONE_HEX[t] }}>建议</span>
                  <span className="min-w-0 flex-1 text-[12.5px] leading-[1.75] text-txt">{g.why}</span>
                  <SegBar v={cover} tone={t} n={8} h={10} />
                  <span className="font-mono text-[10.5px] tracking-[.08em] text-txt-mute">{g.ids.length}/4</span>
                </div>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b-2 border-night py-2.5 text-[12.5px] last:border-0">
                      <span className="w-4 shrink-0 font-mono text-[11px] font-bold text-txt-mute">{k + 1}</span>
                      <PlatTag p={i.platform} />
                      <span className="truncate font-bold text-txt">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] tracking-[.08em] text-txt-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </PixelCard>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { tone: 'green', label: '完成' },
  run: { tone: 'yellow', label: '运行中' },
  fail: { tone: 'pink', label: '失败' },
}
const ST_DOT = { ok: 'bg-px-green', run: 'bg-px-yellow', fail: 'bg-px-pink' }

function TasksPage() {
  const count = (s) => TASKS.filter(t => t.s === s).length
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <Tag tone="green">完成 {count('ok')}</Tag>
        <Tag tone="yellow">运行中 {count('run')}</Tag>
        <Tag tone="pink">失败 {count('fail')}</Tag>
      </div>

      <PixelCard tone="dim">
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3.5 py-4', n < TASKS.length - 1 && 'border-b-2 border-night')}>
                <span className={cn('h-[14px] w-[14px] shrink-0', ST_DOT[t.s], t.s === 'run' && 'animate-blink')} />
                <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-txt">{t.n}</span>
                <div className="hidden shrink-0 sm:block">
                  <SegBar v={t.p} tone={s.tone} n={14} blinkLast={t.s === 'run'} />
                </div>
                <span className="w-[76px] shrink-0 text-right font-mono text-[11.5px] font-bold tracking-[.06em] text-txt-soft">{t.m}</span>
              </div>
            )
          })}
        </div>
      </PixelCard>

      <PixelCard tone="dim" flat inner="flex flex-wrap items-center gap-3 px-5 py-3.5" className="mt-6">
        <Clock size={15} strokeWidth={2.6} className="shrink-0 text-px-blue" />
        <span className="text-[12.5px] text-txt">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto font-mono text-[11.5px] font-bold tracking-[.12em] text-txt-mute">QUEUE {TASKS.length}</span>
      </PixelCard>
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
      <Scanlines />
      <span key={page} aria-hidden className="sweep animate-sweep" />

      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r-4 border-panel-hi bg-night-side px-3 py-5">
        <div className="mb-7 flex items-center gap-2.5 px-1.5">
          <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center bg-px-yellow shadow-[inset_3px_3px_0_rgba(255,255,255,.45),inset_-3px_-3px_0_rgba(0,0,0,.2)]">
            <Sprite name="dpad" color="#1b1033" px={3} />
          </span>
          <span className="text-[13.5px] font-bold tracking-[.02em] text-txt">收藏夹知识库</span>
        </div>

        <nav className="space-y-1.5">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key} onClick={() => setPage(key)}
              className={cn(
                'flex w-full items-center gap-2.5 px-2.5 py-2 text-[13px] font-bold tracking-[.04em] transition-colors duration-100',
                active(key)
                  ? 'bg-panel-hi text-px-yellow shadow-[inset_4px_0_0_0_#ffd166]'
                  : 'text-txt-soft hover:bg-panel hover:text-txt',
              )}
            >
              <Icon size={15} strokeWidth={2.6} />{label}
              {active(key) && <Sprite name="play" color="#ffd166" px={2} className="ml-auto" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <PixelCard tone="dim" flat>
            <div className="px-3 py-2.5">
              <div className="font-mono text-[11px] tracking-[.08em] text-txt-soft">4 条 · 2 收藏夹</div>
              <div className="mt-2 flex items-center gap-2 font-mono text-[11px] tracking-[.08em] text-txt-soft">
                网关
                <span className="animate-blink h-[8px] w-[8px] bg-px-green" />
                <span className="text-px-green">在线</span>
              </div>
            </div>
          </PixelCard>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-boot">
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
