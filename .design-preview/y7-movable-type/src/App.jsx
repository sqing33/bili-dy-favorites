import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Cell, Forme, Sheet, Sort, SortText, SlugFill, TypeRow } from './components/type.jsx'
import { Btn, Head, ItemCard, PLAT, Pill, Sec, SERIF } from './components/ui.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* ==================== 总览：bento ==================== */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：标题逐字排成铅字，装在版框里 */}
      <Forme className="mb-8 px-7 py-7">
        <div className="mb-4 flex items-center gap-2.5">
          <Sort ch="印" size="xs" tone="verm" />
          <span className="text-[11px] font-medium tracking-[0.24em] text-[#b6b4bc]">收藏夹知识库</span>
          <span className="lead-rule ml-1 h-px flex-1 opacity-40" />
          <span className="shrink-0 font-mono text-[11px] text-[#a5a3ab]">4 条 · 2 夹</span>
        </div>
        <SortText text="四段收藏一页读完" size="hero" per={1} gap="gap-[2px]" />
        <p className="mt-5 max-w-[620px] text-[13.5px] leading-[1.85] text-[#cfcdd3]">
          每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
          <Btn onClick={() => go('overview')} className="!bg-none !shadow-[inset_0_0_0_1px_rgba(255,255,255,.26)] !text-[#e6e4ea] hover:!text-white">看归纳</Btn>
          <span className="ml-2 text-[11.5px] text-[#a5a3ab]">最近同步 2 小时前</span>
        </div>
      </Forme>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Sheet className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-ink-mute">最近入库</span>
              <span className="font-mono text-[11px] text-ink-mute">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="deboss relative mb-4 flex h-[210px] items-center justify-center overflow-hidden">
                <span className="flex h-11 w-11 items-center justify-center rounded-[2px] bg-[#fdfbf7] shadow-[0_1px_2px_rgba(40,38,44,.16),inset_0_0_0_1px_rgba(74,74,82,.18)] transition-transform duration-200 group-hover:scale-105">
                  <Play size={15} className="ml-0.5 text-verm" fill="currentColor" />
                </span>
                <span className="absolute bottom-2 right-2 rounded-[2px] bg-[#fdfbf7] px-1.5 py-0.5 font-mono text-[11px] text-ink-soft shadow-[inset_0_0_0_1px_rgba(74,74,82,.18)]">{first.duration}</span>
                <span className="absolute left-2 top-2"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-verm">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-[11px] text-ink-mute">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[2px] bg-[#f2eee5] px-1.5 py-[2px] shadow-[inset_0_0_0_1px_rgba(74,74,82,.16)]">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </Sheet>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标 */}
          <Sheet>
            <div className="flex h-full flex-col justify-between px-4 py-1.5">
              {[
                { k: '条目', v: 4, Icon: Hash, tone: 'text-ink' },
                { k: '已生成卡片', v: 4, Icon: Check, tone: 'text-moss' },
                { k: '待处理', v: 0, Icon: Clock, tone: 'text-ink' },
              ].map(({ k, v, Icon, tone }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-3', n < arr.length - 1 && 'rule-row')}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
                  <span className={cn('font-mono text-[24px] font-semibold leading-none tabular-nums', tone)}>{v}</span>
                </div>
              ))}
            </div>
          </Sheet>

          {/* 右列第二块：归纳摘要 */}
          <Sheet className="flex-1 transition-transform duration-200 hover:-translate-y-[2px]">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-ink-mute">归纳</span>
                  <ChevronRight size={13} className="text-[#a9a7ae] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-verm" />
                </div>
                <div className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              {/* 三组 = 三段空铅条 */}
              <div className="mt-4 flex gap-[3px]">
                {[0, 1, 2].map(k => (
                  <span key={k} className="slug-fill h-[7px] flex-1" />
                ))}
              </div>
            </button>
          </Sheet>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ==================== 详情 ==================== */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" />
            {/* 逐字排版的横排版框：每行序号是朱墨字粒，行间细线，行尾空铅 */}
            <Sheet className="px-4 py-1">
              {item.points.map((pt, n) => (
                <div key={n} className={cn('flex items-start gap-3 py-2.5', n < item.points.length - 1 && 'rule-row')}>
                  <Sort ch={String(n + 1)} size="xs" tone="verm" className="mt-[2px] font-mono" />
                  <span className="set-type min-w-0 flex-1 text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </div>
              ))}
            </Sheet>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" />
            <ol className="space-y-0">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3 pb-3 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[11px] top-[26px] h-[calc(100%-16px)] w-px bg-[rgba(74,74,82,.24)]" />}
                  <Sort ch={String(n + 1)} size="sm" className="font-mono text-[12px]" />
                  <span className="pt-[3px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[2px] bg-[#f6f0e2] px-3 py-2.5 text-[13px] leading-[1.75] text-[#5f4a14] shadow-[inset_0_0_0_1px_rgba(138,106,36,.30)]">
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-ochre" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <Sheet key={q.text} className="relative my-3 px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-[#e2dacb]" fill="currentColor" />
                <blockquote className="relative text-[14px] leading-[1.9] text-ink-soft" style={SERIF}>
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2.5 flex items-baseline gap-2 font-mono text-[11px] text-ink-mute">
                  <span className="leader mb-[3px] h-[5px] w-8" aria-hidden="true" />
                  {q.t}
                </figcaption>
              </Sheet>
            )) : <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="deboss relative flex aspect-video items-center justify-center">
            <span className="text-[11.5px] text-ink-mute">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded-[2px] bg-[#fdfbf7] px-1.5 py-0.5 font-mono text-[11px] text-ink-soft shadow-[inset_0_0_0_1px_rgba(74,74,82,.18)]">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          {/* 逐字排版的版框表：左右对齐 + 行间细线 */}
          <Sheet className="px-4 py-1.5">
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <TypeRow key={k} label={k} value={v} last={n === arr.length - 1} mono={k === '时长' || k === '收藏于'} />
            ))}
          </Sheet>

          <Sheet className="px-4 py-3">
            <div className="mb-2.5 text-[11px] tracking-[0.16em] text-ink-mute">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => (
                <span key={t} className="rounded-[2px] bg-[#f2eee5] px-1.5 py-[3px] text-[11px] leading-none text-ink-soft shadow-[inset_0_0_0_1px_rgba(74,74,82,.18)]">{t}</span>
              ))}
            </div>
          </Sheet>

          <a href="#" className="btn-lead flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium text-ink-soft transition-colors hover:text-verm">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ==================== 检索 ==================== */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-6 flex gap-2">
        <div className="slot relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="w-full bg-transparent py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none placeholder:text-[#75737c]" />
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <Sheet className="px-5 py-1">
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className={cn('py-3.5', n < hits.length - 1 && 'rule-row')}>
            <div className="mb-1.5 flex items-center gap-2 text-[11px] text-ink-mute">
              <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
              <span className="font-mono">03:12</span><span className="text-ink-mute">·</span><span>字幕</span>
            </div>
            <div className="text-[13.5px] font-medium text-ink">{i.title}</div>
            <div className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : <div className="py-14 text-center text-[13px] text-ink-mute">没有匹配的内容</div>}
      </Sheet>
    </>
  )
}

/* ==================== 问答 ==================== */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            {/* 说话人 = 一粒字 */}
            <Sort ch={m.role === 'user' ? '我' : '答'} size="md" tone={m.role === 'user' ? 'lead' : 'verm'} className="mt-0.5" />
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1.5 text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.95] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-1.5">
                      {m.cites.map(c => (
                        <div key={c.n} className="group flex items-center gap-2.5 rounded-[2px] bg-[#fdfbf7] px-3 py-2 text-[12px] shadow-[inset_0_0_0_1px_rgba(74,74,82,.16)] transition-shadow hover:shadow-[inset_0_0_0_1px_rgba(138,58,42,.45)]">
                          <Sort ch={String(c.n)} size="xs" tone="verm" className="font-mono" />
                          <span className="truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{c.t}</span>
                          <ChevronRight size={12} className="-mr-1 shrink-0 text-[#a9a7ae] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-verm" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="forme-soft mt-3 inline-flex items-center gap-1.5 self-start px-2.5 py-1 text-[11.5px] text-ink-mute">
                      <span className="h-[5px] w-[5px] rounded-[1px] bg-ink-mute" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <div className="slot flex-1">
            <input placeholder="继续追问…"
              className="w-full bg-transparent px-3 py-2.5 text-[13px] text-ink outline-none placeholder:text-[#75737c]" />
          </div>
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ==================== 归纳 ==================== */

/* 三组 = 三种墨（低饱和），朱墨留给强调 */
const INKS = [
  { c: '#4d6152', soft: '#ecf0ec', line: '#cfd9d0' },
  { c: '#7a5d1e', soft: '#f6f0e2', line: '#e2d5b4' },
  { c: '#4a5a72', soft: '#eceff4', line: '#ccd5e0' },
]

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-3.5">
        {GROUPS.map((g, n) => {
          const h = INKS[n % 3]
          return (
            <Sheet key={g.name}>
              <div className="flex items-center gap-2.5 border-b px-5 py-3"
                style={{ background: h.soft, borderColor: h.line }}>
                <span className="flex h-[19px] w-[19px] items-center justify-center rounded-[2px] font-mono text-[10.5px] font-bold text-white"
                  style={{ background: h.c }}>{n + 1}</span>
                <h3 className="text-[14.5px] font-semibold" style={{ color: h.c }}>{g.name}</h3>
                <span className="ml-auto text-[11.5px] text-ink-mute">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="mb-4 flex gap-2 rounded-r-[2px] bg-[#f7ece8] py-2.5 pl-3 pr-2.5 text-[12.5px] leading-[1.75] text-[#6b2b1e] shadow-[inset_2px_0_0_#8a3a2a]">
                  <span className="shrink-0 font-semibold">建议</span><span>{g.why}</span>
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className={cn('flex items-center gap-2.5 py-2 text-[12.5px]', k < g.ids.length - 1 && 'rule-row')}>
                      <span className="w-4 shrink-0 font-mono text-[11px] text-ink-mute">{k + 1}</span>
                      <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </Sheet>
          )
        })}
      </div>
    </>
  )
}

/* ==================== 任务 ==================== */

const ST = {
  ok: { bar: 'bg-moss', txt: 'text-ink-mute' },
  run: { bar: 'bg-ochre', txt: 'text-ink-mute' },
  fail: { bar: 'bg-verm', txt: 'text-verm' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <Sheet className="px-5 py-1">
        {TASKS.map((t, n) => {
          const s = ST[t.s]
          return (
            <div key={n} className={cn('flex items-center gap-3 py-3 text-[13px]', n < TASKS.length - 1 && 'rule-row')}>
              <Sort ch={t.s === 'ok' ? '完' : t.s === 'run' ? '进' : '停'} size="xs" tone={t.s === 'fail' ? 'verm' : 'lead'} />
              <span className="min-w-0 flex-1 truncate text-ink">{t.n}</span>
              {/* 进度 = 一排排上去的字粒（每粒 10%） */}
              <div className="hidden shrink-0 items-center gap-[2px] sm:flex">
                {Array.from({ length: 10 }).map((_, k) => (
                  <span key={k} className={cn('h-[13px] w-[7px] rounded-[1px]',
                    k < Math.round(t.p / 10) ? s.bar : 'bg-[#e2dacb]')} />
                ))}
              </div>
              <span className={cn('w-[68px] shrink-0 text-right font-mono text-[11px]', s.txt)}>{t.m}</span>
            </div>
          )
        })}
      </Sheet>
    </>
  )
}

/* ==================== Shell ==================== */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      {/* 字盘：每格一个字粒，导航项就是格位里的字 */}
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-[rgba(74,74,82,.22)] bg-[#dedbd4] px-3 py-5">
        <div className="mb-5 flex items-center gap-2 px-1">
          <Forme tight className="shrink-0">
            <Sort ch="字" size="sm" tone="verm" />
          </Forme>
          <span className="text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
        </div>

        <div className="tray flex flex-col gap-[3px] p-[5px]">
          {NAV.map(({ key, label, Icon }) => {
            const on = page === key || (key === 'items' && page === 'item')
            return (
              <Cell key={key} on={on} onClick={() => setPage(key)}
                className="flex items-center gap-2.5 px-2 py-[6px]">
                <Icon size={13} className={on ? 'text-[#f0c4b8]' : 'text-[#a9a7af]'} />
                {/* 格位里的字：一字一粒铅字 */}
                <SortText text={label} size="sm" per={1} tone={on ? 'verm' : 'lead'} />
              </Cell>
            )
          })}
        </div>

        <div className="mt-4 px-1">
          <div className="mb-2 text-[10.5px] tracking-[0.2em] text-ink-mute">字盘余量</div>
          <div className="flex flex-wrap gap-[2px]">
            {Array.from({ length: 18 }).map((_, k) => (
              <span key={k} className="sort sort-blank h-[13px] w-[13px] rounded-[1px]" />
            ))}
          </div>
        </div>

        <div className="mt-auto space-y-1.5 px-1 text-[11px] leading-relaxed text-ink-mute">
          <div>4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <span className="h-[6px] w-[6px] rounded-[1px] bg-moss" /><span className="text-moss">在线</span>
          </div>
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
