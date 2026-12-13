import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, ChevronLeft, Volume2,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Case, Screw, Lamp, CounterWheel, CassetteWindow, VuMeter, TapeProgress,
  Knob, TransportKeys,
} from './components/deck.jsx'
import {
  ItemCard, PlatTag, platLabel, sideOf, trackNo, Sec, Btn, Head,
} from './components/cassette.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 走带按键的按下态跟随当前导航项 */
const NAV_KEY = { index: 'play', items: 'stop', search: 'rec', ask: 'rew', overview: 'play', tasks: 'stop' }

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* 顶部卡座面 */}
      <Case className="relative mb-8 overflow-hidden px-7 pb-6 pt-7">
        <span className="absolute left-3.5 top-3.5 flex gap-1.5"><Screw /><Screw /></span>
        <span className="absolute right-3.5 top-3.5 flex gap-1.5"><Screw /><Screw /></span>
        <div className="relative">
          <div className="mb-2.5 flex items-center gap-2">
            <Lamp />
            <span className="cap text-amber-deep">收藏夹知识库 · tape deck</span>
          </div>
          <h1 className="text-[32px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink sm:text-[38px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.85] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 text-[11.5px] leading-[1.7] text-ink-mute">最近同步 2 小时前</span>
          </div>
        </div>
        {/* 面壳底缘：总电平表 */}
        <div className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-3">
          <span className="cap shrink-0 text-ink-mute">master</span>
          <VuMeter lit={12} total={16} height={13} className="min-w-0 flex-1" />
          <span className="cap shrink-0 text-ink-mute">stereo</span>
        </div>
      </Case>

      {/* bento：左侧大卡 + 右侧竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Case className="shell-int flex flex-col overflow-hidden lg:flex-[2]">
          <CassetteWindow progress={0.34} big spin />
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="cap text-ink-mute">最近入库</span>
              <span className="font-mono text-[11px] tabular-nums text-ink-mute">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="tape-window relative mb-4 flex h-[186px] items-center justify-center overflow-hidden">
                <span className="window-glare pointer-events-none absolute inset-0 block" />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 transition-transform duration-300 group-hover:scale-110">
                  <Play size={16} className="ml-0.5 text-amber-hi" fill="currentColor" />
                </span>
                <span className="absolute left-2 top-2 rounded-sm bg-black/65 px-1.5 py-0.5 font-mono text-[10px] leading-[1.6] text-[#e8e6e0]">
                  {platLabel(first.platform)}
                </span>
                <span className="absolute bottom-2 right-2 rounded-sm bg-black/65 px-1.5 py-0.5 font-mono text-[11px] tabular-nums leading-[1.6] text-[#e8e6e0]">
                  {first.duration}
                </span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-amber-deep">
                {first.title}
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-[11px] text-ink-mute">
                {first.tags.map(t => (
                  <span key={t} className="rounded-sm border border-label-rule bg-label px-1.5 py-[1px] leading-[1.7]">{t}</span>
                ))}
                <span className="ml-auto flex items-center gap-1 font-mono">
                  进入详情 <ChevronRight size={11} className="text-amber-deep" />
                </span>
              </div>
            </button>
          </div>
        </Case>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          {/* 右列第一块：三个指标 */}
          <Case className="px-4 py-1">
            {[
              { k: '条目', v: 4, Icon: Hash },
              { k: '已生成卡片', v: 4, Icon: Check },
              { k: '待处理', v: 0, Icon: Clock },
            ].map(({ k, v, Icon }, n, arr) => (
              <div
                key={k}
                className={`flex items-center justify-between gap-3 py-2.5 ${n < arr.length - 1 ? 'border-b border-ink/10' : ''}`}
              >
                <span className="flex items-center gap-1.5 text-[11.5px] leading-[1.7] text-ink-mute">
                  <Icon size={11} />{k}
                </span>
                <span className="text-[24px] font-semibold leading-none tabular-nums text-ink">{v}</span>
              </div>
            ))}
          </Case>

          {/* 右列第二块：归纳摘要 */}
          <Case className="shell-int flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="cap text-ink-mute">归纳</span>
                  <ChevronRight size={13} className="text-ink-mute transition-all group-hover:translate-x-0.5 group-hover:text-amber-deep" />
                </div>
                <div className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3.5 flex items-center gap-2">
                <Lamp className="h-[5px] w-[5px]" />
                <VuMeter lit={9} total={12} height={11} className="min-w-0 flex-1" />
              </div>
            </button>
          </Case>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => <ItemCard key={i.id} i={i} idx={n + 1} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const idx = Math.max(0, ITEMS.findIndex(x => x.id === item.id))
  const lit = 4 + ((idx * 5) % 11)
  return (
    <>
      <Head
        t={item.title}
        sub={item.summary}
        acts={<Btn onClick={back}><ChevronLeft size={13} />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside={`${item.points.length} 条`} />
            <ol className="space-y-0">
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/10 py-2.5 last:border-0">
                  <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-sm bg-amber-soft font-mono text-[10.5px] font-bold text-amber-deep">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="relative ml-1 space-y-0">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-ink/15" />
                  )}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border border-ink/25 bg-shell-hi font-mono text-[10px] text-ink-mute">
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li
                  key={n}
                  className="flex gap-2.5 rounded-sm border border-amber/35 bg-amber-soft/70 px-3 py-2 text-[13px] leading-[1.75] text-ink-soft"
                >
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-amber-deep" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden rounded-sm bg-label px-5 py-4 shadow-case">
                <Quote size={26} className="absolute right-3 top-2 text-label-deep" fill="currentColor" />
                <blockquote
                  className="relative text-[14px] italic leading-[1.9] text-ink-soft"
                  style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
                >
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 font-mono text-[11px] tabular-nums text-ink-mute">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] leading-[1.8] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="tape-window relative flex aspect-video items-center justify-center overflow-hidden">
            <span className="window-glare pointer-events-none absolute inset-0 block" />
            <span className="relative text-[11.5px] leading-[1.7] text-[#b8bbc0]">封面 / 代表帧</span>
            <span className="absolute left-2 top-2 rounded-sm bg-black/65 px-1.5 py-0.5 font-mono text-[10px] leading-[1.6] text-[#e8e6e0]">
              {platLabel(item.platform)}
            </span>
            <span className="absolute bottom-2 right-2 rounded-sm bg-black/65 px-1.5 py-0.5 font-mono text-[11px] tabular-nums leading-[1.6] text-[#e8e6e0]">
              {item.duration}
            </span>
          </div>

          {/* 这条磁带的计数与电平 */}
          <Case className="overflow-hidden">
            <CassetteWindow progress={((idx * 37) % 60 + 20) / 100} />
            <div className="flex items-center gap-2 px-4 py-2.5">
              <span className="cap shrink-0 text-ink-mute">{sideOf(idx)}-{trackNo(idx)}</span>
              <VuMeter lit={lit} total={14} height={14} className="min-w-0 flex-1" />
            </div>
          </Case>

          <Case>
            <div className="px-4 py-1.5">
              {[
                ['平台', platLabel(item.platform)],
                ['作者', item.author],
                ['时长', item.duration],
                ['收藏于', item.added],
              ].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={`flex justify-between gap-3 py-2 text-[12px] leading-[1.7] ${n < arr.length - 1 ? 'border-b border-ink/10' : ''}`}
                >
                  <span className="shrink-0 text-ink-mute">{k}</span>
                  <span className="min-w-0 text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
          </Case>

          <Case>
            <div className="px-4 py-3">
              <div className="cap mb-2 text-ink-mute">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span
                    key={t}
                    className="rounded-sm border border-label-rule bg-label px-1.5 py-[1px] text-[11px] leading-[1.7] text-ink-soft"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Case>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 rounded-sm border border-ink/20 bg-shell-hi py-2 text-[13px] font-medium text-ink-soft transition-colors hover:border-ink/35 hover:bg-white hover:text-ink"
          >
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
    i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)),
  )
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      {/* 检索窗：磁带窗 + 搜索输入 */}
      <Case className="mb-6 overflow-hidden">
        <CassetteWindow progress={0.42} />
        <div className="flex gap-2 p-4">
          <div className="relative min-w-0 flex-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="输入关键词"
              className="w-full rounded-sm border border-ink/20 bg-label py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-mute/70 focus:border-amber focus:ring-2 focus:ring-amber/20"
            />
          </div>
          <Btn primary>搜索</Btn>
        </div>
      </Case>

      <Case className="overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-ink/15 bg-label-band px-5 py-2">
          <Lamp className="h-[5px] w-[5px]" />
          <span className="cap text-ink-mute">hits</span>
          <span className="ml-auto font-mono text-[11px] tabular-nums text-ink-mute">
            {String(hits.length).padStart(2, '0')} / {String(ITEMS.length).padStart(2, '0')}
          </span>
        </div>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={`py-3.5 ${n < hits.length - 1 ? 'border-b border-ink/10' : ''}`}>
              <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <span className="cap shrink-0">{sideOf(n)}-{trackNo(n)}</span>
                <PlatTag tone={i.platform} />
                <span className="font-mono tabular-nums">03:12</span>
                <span className="text-ink-mute">·</span>
                <span>字幕</span>
              </div>
              <div className="text-[13.5px] font-medium leading-[1.6] text-ink">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="py-14 text-center text-[13px] leading-[1.8] text-ink-mute">没有匹配的内容</div>
          )}
        </div>
      </Case>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {/* 走带中的磁带窗：本轮问答正在放音 */}
        <CassetteWindow progress={0.58} spin className="mb-1" />
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div
              className={`mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-sm font-mono text-[11px] font-semibold
                ${m.role === 'user' ? 'border border-ink/20 bg-shell-hi text-ink-mute' : 'bg-amber-btn text-white'}`}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.75] text-ink">{m.text}</p>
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
                          className="group flex items-center gap-2.5 rounded-sm border border-ink/15 bg-label px-3 py-2 text-[12px] transition-colors hover:border-amber/50"
                        >
                          <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-amber-soft font-mono text-[10px] font-bold text-amber-deep">
                            {c.n}
                          </span>
                          <span className="min-w-0 truncate text-ink-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-ink-mute">{c.t}</span>
                          <ChevronRight
                            size={12}
                            className="-mr-1 shrink-0 text-ink-mute transition-all group-hover:translate-x-0.5 group-hover:text-amber-deep"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-sm border border-dashed border-ink/25 px-2.5 py-1 text-[11.5px] leading-[1.7] text-ink-mute">
                      <Lamp on={false} className="h-[5px] w-[5px]" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input
            placeholder="继续追问…"
            className="min-w-0 flex-1 rounded-sm border border-ink/20 bg-label px-3 py-2.5 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-mute/70 focus:border-amber focus:ring-2 focus:ring-amber/20"
          />
          <Btn primary>发送</Btn>
        </div>

        {/* 底部电平表：答案只依据收藏，整段都在放 */}
        <div className="flex items-center gap-2.5 pt-1">
          <Lamp className="h-[5px] w-[5px]" />
          <span className="cap shrink-0 text-ink-mute">source</span>
          <VuMeter lit={11} total={14} height={12} className="min-w-0 flex-1" />
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

/* 三组各对应一种磁带类型（Ⅰ 普通 / Ⅱ 高偏磁 / Ⅳ 金属带） */
const TAPE_TYPES = [
  { code: 'TYPE Ⅰ', note: 'normal bias' },
  { code: 'TYPE Ⅱ', note: 'high bias' },
  { code: 'TYPE Ⅳ', note: 'metal' },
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
          const tt = TAPE_TYPES[n % 3]
          return (
            <Case key={g.name} className="overflow-hidden">
              <CassetteWindow progress={(n * 29 + 18) / 100} />
              <div className="flex items-center gap-2.5 border-b border-ink/15 bg-label-band px-5 py-2.5">
                <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-sm bg-amber-btn font-mono text-[10.5px] font-bold text-white">
                  {n + 1}
                </span>
                <h3 className="min-w-0 text-[14.5px] font-semibold leading-[1.5] text-ink">{g.name}</h3>
                <span className="cap shrink-0 text-ink-mute">{tt.code}</span>
                <span className="ml-auto shrink-0 text-[11.5px] leading-[1.7] text-ink-mute">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <p className="mb-3.5 rounded-r-sm border-l-2 border-amber bg-amber-soft/60 py-2 pl-3 pr-2 text-[12.5px] leading-[1.8] text-ink-soft">
                  <span className="font-semibold text-amber-deep">建议 </span>{g.why}
                </p>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-2.5 border-b border-ink/10 py-2 text-[12.5px] last:border-0"
                    >
                      <span className="w-7 shrink-0 font-mono text-[11px] tabular-nums text-ink-mute">
                        {sideOf(k)}-{trackNo(k)}
                      </span>
                      <PlatTag tone={i.platform} />
                      <span className="min-w-0 truncate text-ink">{i.title}</span>
                      <VuMeter lit={5 + ((k * 4 + n * 3) % 9)} total={9} height={9} className="hidden w-[58px] shrink-0 sm:flex" />
                      <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-ink-mute">
                        {i.duration}
                      </span>
                    </div>
                  )
                })}
              </div>
            </Case>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { lamp: 'green', txt: 'text-ink-mute' },
  run: { lamp: 'amber', txt: 'text-ink-soft' },
  fail: { lamp: 'red', txt: 'text-[#a3311d]' },
}

function StatusLamp({ s }) {
  if (s === 'ok') return <Lamp green className="h-[7px] w-[7px]" />
  if (s === 'run') return <Lamp className="h-[7px] w-[7px] animate-lamp-blink" />
  return (
    <span
      className="block h-[7px] w-[7px] shrink-0 rounded-full bg-lvl-red"
      style={{ boxShadow: '0 0 5px 1px rgba(200,53,31,.5)' }}
    />
  )
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <Case className="overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-ink/15 bg-label-band px-5 py-2">
          <TransportKeys pressed="play" />
          <span className="cap ml-2 text-ink-mute">queue</span>
          <span className="ml-auto font-mono text-[11px] tabular-nums text-ink-mute">
            {String(TASKS.length).padStart(2, '0')}
          </span>
        </div>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div
                key={n}
                className={`flex items-center gap-3 py-3 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-ink/10' : ''}`}
              >
                <StatusLamp s={t.s} />
                <span className="min-w-0 flex-1 truncate leading-[1.7] text-ink">{t.n}</span>
                <TapeProgress p={t.p} className="hidden w-[152px] shrink-0 sm:block" />
                <span className={`w-[74px] shrink-0 text-right font-mono text-[11px] leading-[1.7] ${s.txt}`}>
                  {t.m}
                </span>
              </div>
            )
          })}
        </div>
      </Case>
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
      {/* 卡座面板 */}
      <aside className="deck-panel sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-4">
        <div className="mb-5">
          <CassetteWindow progress={0.5} className="mb-2.5" />
          <div className="flex items-center gap-2 px-0.5">
            <Lamp />
            <span className="text-[13px] font-semibold leading-[1.5] tracking-tight text-[#eceae4]">收藏夹知识库</span>
          </div>
          <div className="cap mt-0.5 px-0.5 text-[#9ea1a7]">cassette deck · y9</div>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={`flex w-full items-center gap-2.5 rounded-sm px-2.5 py-[7px] text-[13px] leading-[1.5] transition-all
                ${page === key
                  ? 'deck-key-down font-medium text-amber-hi'
                  : 'deck-key text-[#c9ccd1] hover:brightness-125'}`}
            >
              <Icon size={13} className={page === key ? 'text-amber-hi' : 'text-[#9ea1a7]'} />
              {label}
              <Lamp on={page === key} className="ml-auto h-[5px] w-[5px]" />
            </button>
          ))}
        </nav>

        {/* 走带按键排：当前导航项 = 被按下的键 */}
        <div className="deck-plate mt-5 px-2 py-2">
          <div className="cap mb-1.5 text-[#9ea1a7]">transport</div>
          <TransportKeys pressed={NAV_KEY[page] || 'play'} />
        </div>

        {/* 旋钮 + 计数轮 */}
        <div className="deck-plate mt-2.5 flex items-center justify-between px-2.5 py-2.5">
          <Knob size={34} angle={-38} label="level" />
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1">
              <CounterWheel size={15} angle={-20} />
              <CounterWheel size={15} angle={40} />
              <CounterWheel size={15} angle={8} />
            </div>
            <span className="flex items-center gap-1 font-mono text-[11px] tabular-nums text-[#c9ccd1]">
              <Volume2 size={10} className="text-[#9ea1a7]" />0042
            </span>
          </div>
        </div>

        <div className="mt-auto space-y-1.5 px-1 pt-4 text-[11px] leading-[1.7] text-[#9ea1a7]">
          <div className="font-mono tabular-nums">4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5">
            网关 <Lamp green className="h-[5px] w-[5px]" /><span className="text-[#7fbf8c]">在线</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head
              t="条目"
              sub="共 4 条"
              acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map((i, n) => <ItemCard key={i.id} i={i} idx={n} onClick={() => go('item', i.id)} />)}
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
