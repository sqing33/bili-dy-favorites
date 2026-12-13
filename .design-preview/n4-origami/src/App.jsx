import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Quote, ChevronRight, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import { Fold, Btn, Sec, Head, Pill, Bar, FoldMark, FoldArt, PLAT } from './components/fold.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 每张卡切不同的角，拼出折纸拼贴 */
const CUTS = ['tr', 'bl', 'tlbr', 'br', 'tl', 'trbl']
const SERIF = '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif'

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick, cut = 'tr', large = false }) => (
  <Fold cut={cut} crease="d" hover className="h-full" pad="flex flex-col">
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="font-mono text-[11px] text-ink-mute">{i.duration}</span>
        <ArrowRight
          size={13}
          className="ml-auto -translate-x-1 text-ink-mute opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-accent group-hover:opacity-100"
        />
      </div>
      <div className={cn('font-semibold leading-[1.5] tracking-[-0.012em] text-ink', large ? 'text-[15.5px]' : 'text-[14px]')}>
        {i.title}
      </div>
      <div className={cn('leading-[1.8] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="tag-cut bg-face-2 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-1.5 text-[11px] text-ink-mute">
        <span>{i.author}</span>
        <span className="h-[3px] w-[3px] bg-crease" />
        <span className="font-mono">{i.added}</span>
      </div>
    </button>
  </Fold>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO · 一张折开的大纸 */}
      <Fold cut="tr" crease="d2" className="mb-8" pad="p-7 sm:p-9">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-2.5">
              <FoldMark />
              <span className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-accent">收藏夹知识库</span>
            </div>
            <h1 className="text-[30px] font-bold leading-[1.2] tracking-[-0.035em] text-ink sm:text-[34px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-4 max-w-[600px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1.5 text-[11.5px] text-ink-mute">最近同步 2 小时前</span>
            </div>
          </div>
          <FoldArt className="hidden shrink-0 sm:block" />
        </div>
      </Fold>

      {/* BENTO：左侧大卡 + 右侧窄列（两块纯色折面格） */}
      <div className="mb-8 flex flex-col gap-3.5 lg:flex-row">
        <Fold cut="tlbr" crease="d" className="lg:flex-[2]" pad="flex h-full flex-col p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-ink-mute">
              <span className="h-[10px] w-[10px] bg-accent" style={{ clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
              最近入库
            </span>
            <span className="font-mono text-[11px] text-ink-mute">01 / 04</span>
          </div>
          <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <div className="cover-fold relative mb-4 flex h-[204px] items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center bg-white transition-transform duration-200 group-hover:scale-110"
                style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)', filter: 'drop-shadow(0 2px 6px rgba(30,34,51,.18))' }}>
                <Play size={16} className="ml-0.5 text-accent" fill="currentColor" />
              </span>
              <span className="absolute left-2.5 top-2.5"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
              <span className="tag-cut absolute bottom-2.5 right-2.5 bg-white px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
                {first.duration}
              </span>
            </div>
            <div className="text-[17px] font-bold leading-[1.45] tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
              {first.title}
            </div>
            <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3.5">
              {first.tags.map(t => (
                <span key={t} className="tag-cut bg-face-2 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
              ))}
              <span className="ml-auto font-mono text-[11px] text-ink-mute">{first.author}</span>
            </div>
          </button>
        </Fold>

        <div className="flex flex-col gap-3.5 lg:w-[320px] lg:shrink-0">
          {/* 纯色折面格 1 · 紫 + 超大数字 */}
          <Fold cut="bl" tone="accent" crease="none" pad="p-5">
            <div className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-white/70">已入库</div>
            <div className="mt-2.5 flex items-end gap-2">
              <span className="text-[44px] font-bold leading-[0.82] tracking-[-0.04em] text-white tabular-nums">4</span>
              <span className="pb-1.5 text-[13px] font-semibold text-white/85">条收藏</span>
            </div>
            <div className="mt-4 flex items-center gap-2 pt-3 text-[11.5px] text-white/80"
              style={{ borderTop: '1px solid rgba(255,255,255,.22)' }}>
              <Check size={12} />全部已生成结构化卡片
            </div>
          </Fold>

          {/* 纯色折面格 2 · 薄荷 + 一句短文案 */}
          <Fold cut="tr" tone="mint" crease="none" hover className="flex-1" pad="flex h-full flex-col justify-between p-5">
            <button onClick={() => go('overview')} className="flex h-full w-full flex-col justify-between text-left">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-mint-deep">归纳</span>
                <ChevronRight size={15} className="text-mint-deep" />
              </div>
              <div className="mt-3 text-[13px] leading-[1.75] text-ink">
                已分成 <span className="text-[24px] font-bold tracking-tight text-mint-deep">3</span> 组，重复度最高的一组建议先看第 2 条。
              </div>
              <div className="mt-4 flex gap-1.5">
                {['#6c4bf4', '#2fae95', '#e07a4f'].map(c => (
                  <span key={c} className="h-1.5 flex-1" style={{ background: c, opacity: .85 }} />
                ))}
              </div>
            </button>
          </Fold>
        </div>
      </div>

      {/* 纯色折面格 3 · 蜜桃横条 */}
      <Fold cut="trbl" tone="peach" crease="none" className="mb-8" pad="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Quote size={15} className="shrink-0 text-peach-deep" fill="currentColor" />
        <span className="text-[13px] font-semibold tracking-[-0.01em] text-ink">答案只依据你的收藏，每条都标出处</span>
        <span className="ml-auto font-mono text-[11.5px] font-semibold text-peach-deep">SOURCE 4 / 4</span>
      </Fold>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => <ItemCard key={i.id} i={i} cut={CUTS[n % CUTS.length]} onClick={() => go('item', i.id)} />)}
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
        t="条目" sub={'共 ' + ITEMS.length + ' 条 · 已全部生成结构化卡片'}
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="mb-5 flex items-center gap-2.5">
        <span className="tag-cut bg-accent-soft px-2 py-[2px] text-[11.5px] font-semibold text-accent-deep">{list.length} 条</span>
        <span className="text-[11.5px] text-ink-mute">{f === 'all' ? '全部平台' : PLAT[f].label}</span>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => <ItemCard key={i.id} i={i} cut={CUTS[n % CUTS.length]} onClick={() => go('item', i.id)} />)}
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
            <Sec t="核心要点" aside={item.points.length + ' 条'} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 py-3" style={{ borderBottom: n < item.points.length - 1 ? '1px solid rgba(213,220,232,.7)' : 'none' }}>
                  <span className="tag-cut mt-[2px] flex h-[21px] w-[21px] shrink-0 items-center justify-center bg-accent-soft font-mono text-[11px] font-bold text-accent-deep">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" aside={item.steps.length + ' 步'} />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[10px] top-[24px] h-[calc(100%-24px)] w-px bg-crease" />
                  )}
                  <span className="relative mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full bg-face-3 font-mono text-[11px] text-ink-mute">
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" aside={item.pitfalls.length + ' 条'} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n}>
                  <Fold cut="bl" tone="peach" crease="none" pad="flex gap-2.5 px-3.5 py-2.5">
                    <AlertTriangle size={14} className="mt-[3px] shrink-0 text-peach-deep" />
                    <span className="pr-5 text-[13px] leading-[1.75] text-ink">{pt}</span>
                  </Fold>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside={item.quotes.length + ' 条'} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="mb-4 last:mb-0">
                <Fold cut="tlbr" tone="face2" crease="none" pad="relative px-5 py-4">
                  <Quote size={28} className="absolute right-5 top-4 text-accent-line" fill="currentColor" />
                  <blockquote className="relative max-w-[92%] text-[14px] italic leading-[1.9] text-ink-soft" style={{ fontFamily: SERIF }}>
                    {q.text}
                  </blockquote>
                  <figcaption className="relative mt-2.5 font-mono text-[11px] text-ink-mute">— {q.t}</figcaption>
                </Fold>
              </figure>
            )) : (
              <Fold cut="bl" tone="face2" crease="none" pad="px-5 py-9 text-center text-[13px] text-ink-mute">
                这条没有提取到金句
              </Fold>
            )}
          </section>
        </div>

        <aside className="space-y-3.5 lg:sticky lg:top-6 lg:self-start">
          <Fold cut="tr" crease="none" pad="relative">
            <div className="cover-fold relative flex aspect-video items-center justify-center">
              <span className="text-[11.5px] text-ink-mute">封面 / 代表帧</span>
              <span className="absolute left-2.5 top-2.5"><Pill tone={item.platform}>{p.label}</Pill></span>
              <span className="tag-cut absolute bottom-2.5 right-2.5 bg-white px-1.5 py-0.5 font-mono text-[11px] text-ink-soft">
                {item.duration}
              </span>
            </div>
          </Fold>

          <Fold cut="bl" crease="h" pad="px-4 pb-2 pt-6">
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className="flex justify-between gap-3 py-2.5 text-[12.5px]"
                style={{ borderBottom: n < arr.length - 1 ? '1px solid rgba(213,220,232,.7)' : 'none' }}>
                <span className="text-ink-mute">{k}</span>
                <span className="text-right font-medium text-ink-soft">{v}</span>
              </div>
            ))}
          </Fold>

          <Fold cut="tr" tone="face2" crease="none" pad="px-4 py-3.5">
            <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-mute">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => (
                <span key={t} className="tag-cut bg-white px-2 py-[1px] text-[11px] text-ink-soft">{t}</span>
              ))}
            </div>
          </Fold>

          <a href="#" className="btn-fold w-full bg-ink px-4 py-[9px] text-[13px] text-white hover:bg-[#2c3145]">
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
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="field-fold w-full py-3 pl-10 pr-3 text-[13px] text-ink"
          />
        </div>
        <Btn primary className="px-5">搜索</Btn>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <span className="tag-cut bg-accent-soft px-2 py-[2px] text-[11.5px] font-semibold text-accent-deep">{hits.length} 条命中</span>
        <span className="text-[11.5px] text-ink-mute">关键词「{q || '—'}」</span>
      </div>

      <Fold cut="tr" crease="none" pad="px-5">
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className="py-4" style={{ borderBottom: n < hits.length - 1 ? '1px solid rgba(213,220,232,.7)' : 'none' }}>
            <div className="mb-1.5 flex items-center gap-2">
              <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
              <span className="font-mono text-[11px] text-ink-mute">03:12</span>
              <span className="h-[3px] w-[3px] bg-crease" />
              <span className="text-[11px] text-ink-mute">字幕</span>
            </div>
            <div className="text-[13.5px] font-semibold leading-[1.5] tracking-[-0.012em] text-ink">{i.title}</div>
            <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : (
          <div className="py-16 text-center">
            <span className="tag-cut inline-block bg-face-2 px-4 py-2.5 text-[13px] text-ink-mute">没有匹配的内容</span>
          </div>
        )}
      </Fold>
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
              'tag-cut mt-0.5 flex h-[29px] w-[29px] shrink-0 items-center justify-center text-[11px] font-bold',
              m.role === 'user' ? 'bg-face-3 text-ink-soft' : 'bg-accent text-white',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Fold cut="bl" tone="face2" crease="none" pad="px-4 py-3">
                  <p className="text-[13.5px] font-medium leading-[1.75] text-ink">{m.text}</p>
                </Fold>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex cursor-pointer items-center gap-2.5 bg-white px-3 py-2.5 text-[12px] transition-all duration-200 hover:-translate-y-[2px]"
                          style={{ clipPath: 'polygon(0 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 0 100%)', filter: 'drop-shadow(0 1px 3px rgba(30,34,51,.14))' }}>
                          <span className="tag-cut flex h-[19px] w-[19px] shrink-0 items-center justify-center bg-accent-soft font-mono text-[10.5px] font-bold text-accent-deep">
                            {c.n}
                          </span>
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-crease transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 bg-face-3 px-3 py-1.5 text-[11.5px] text-ink-mute"
                      style={{ clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)' }}>
                      <span className="h-[7px] w-[7px] bg-peach-deep" style={{ clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
                      无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 pt-1">
          <input placeholder="继续追问…" className="field-fold flex-1 px-3.5 py-3 text-[13px] text-ink" />
          <Btn primary className="px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const HUES = [
  { c: '#6c4bf4', soft: '#efeaff', line: '#d8cffc', cut: 'tr' },
  { c: '#2fae95', soft: '#e3f8f2', line: '#b8f2e6', cut: 'bl' },
  { c: '#e07a4f', soft: '#ffeee6', line: '#ffd9c9', cut: 'tlbr' },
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
            <Fold key={g.name} cut={h.cut} crease="none" pad="flex flex-col">
              <div className="flex items-center gap-2.5 py-3.5 pl-5 pr-9" style={{ background: h.soft, borderBottom: '1px solid ' + h.line }}>
                <span className="tag-cut flex h-[21px] w-[21px] items-center justify-center font-mono text-[11px] font-bold text-white"
                  style={{ background: h.c }}>
                  {n + 1}
                </span>
                <h3 className="text-[14.5px] font-bold tracking-[-0.015em]" style={{ color: h.c }}>{g.name}</h3>
                <span className="ml-auto font-mono text-[11.5px]" style={{ color: h.c }}>{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="mb-4 flex items-start gap-2.5 bg-face-2 px-3 py-2.5 text-[12.5px] leading-[1.75] text-ink-soft"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)' }}>
                  <span className="tag-cut shrink-0 bg-white px-1.5 py-[1px] text-[11px] font-semibold" style={{ color: h.c }}>建议</span>
                  <span>{g.why}</span>
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 py-2.5 text-[12.5px]"
                      style={{ borderBottom: k < g.ids.length - 1 ? '1px solid rgba(213,220,232,.7)' : 'none' }}>
                      <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute">{k + 1}</span>
                      <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </Fold>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { c: '#2fae95', t: 'text-mint-deep' },
  run: { c: '#6c4bf4', t: 'text-accent' },
  fail: { c: '#e07a4f', t: 'text-peach-deep' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <span className="tag-cut bg-mint-soft px-2.5 py-[2px] text-[11.5px] font-semibold text-mint-deep">完成 2</span>
        <span className="tag-cut bg-accent-soft px-2.5 py-[2px] text-[11.5px] font-semibold text-accent-deep">运行中 1</span>
        <span className="tag-cut bg-peach-soft px-2.5 py-[2px] text-[11.5px] font-semibold text-peach-deep">失败 1</span>
      </div>

      <Fold cut="tr" crease="none" pad="px-5 pt-2">
        {TASKS.map((t, n) => {
          const s = ST[t.s]
          return (
            <div key={n} className="flex items-center gap-3.5 py-4"
              style={{ borderBottom: n < TASKS.length - 1 ? '1px solid rgba(213,220,232,.7)' : 'none' }}>
              <span className={cn('h-[9px] w-[9px] shrink-0', t.s === 'run' && 'animate-foldpulse')}
                style={{ background: s.c, clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
              <div className="hidden w-[132px] shrink-0 sm:block"><Bar v={t.p} color={s.c} /></div>
              <span className={cn('w-[74px] shrink-0 text-right font-mono text-[11.5px]', s.t)}>{t.m}</span>
            </div>
          )
        })}
      </Fold>

      <Fold cut="bl" tone="face2" crease="none" className="mt-6" pad="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Clock size={14} className="shrink-0 text-ink-mute" />
        <span className="text-[12.5px] text-ink-soft">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto font-mono text-[11.5px] font-semibold text-ink-mute">QUEUE 4</span>
      </Fold>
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
      <aside className="sidebar sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-7 flex items-center gap-2.5 px-1.5">
          <FoldMark lg />
          <span className="text-[13.5px] font-bold tracking-[-0.02em] text-ink">收藏夹知识库</span>
        </div>

        <nav className="space-y-1.5">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key} onClick={() => setPage(key)}
              className={cn(
                'nav-tab flex w-full items-center gap-2.5 px-3 py-2 text-[13px] font-semibold tracking-[-0.01em]',
                active(key)
                  ? 'bg-accent text-white'
                  : 'text-ink-soft hover:bg-white/70 hover:text-ink',
              )}
            >
              <Icon size={14} className={active(key) ? 'text-white' : 'text-ink-mute'} />{label}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="tag-cut bg-white/70 px-3 py-2.5">
            <div className="text-[11.5px] font-semibold text-ink-soft">4 条 · 2 收藏夹</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-ink-mute">
              网关
              <span className="h-[8px] w-[8px] bg-mint-deep" style={{ clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
              <span className="text-mint-deep">在线</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-unfold">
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
