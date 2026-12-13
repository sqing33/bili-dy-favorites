import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, AlertTriangle, Check, Clock, Sparkles, Play, Hash, ChevronRight,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Btn, Card, Head, ItemCard, Pill, PLATFORM, Sec, SlipBundle } from './components/bamboo.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const NUMERALS = ['壹', '贰', '叁']

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'bili', label: 'B站' },
  { key: 'dy', label: '抖音' },
]

/* ================= 总览 ================= */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const generated = ITEMS.length
  const pending = TASKS.filter(t => t.s !== 'ok').length

  return (
    <>
      {/* hero：左标题，右一捆竹简，竖排卷名做装饰 */}
      <section className="relative mb-8 overflow-hidden rounded-[10px]">
        <div className="paper-grain absolute inset-0" />
        <div className="hero-scene absolute inset-y-0 right-0 w-1/2" />
        <span aria-hidden="true" className="absolute inset-y-0 right-1/2 w-px bg-ink/10" />
        <div className="relative z-10 flex flex-col gap-7 px-8 py-8 lg:flex-row lg:items-center lg:gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2.5">
              <span aria-hidden="true" className="cord-line block h-[2px] w-7 rounded-full" />
              <span className="text-[11.5px] font-medium tracking-[0.18em] text-ink/60">收藏夹知识库 · 竹简藏录</span>
            </div>
            <h1 className="font-serif text-[32px] font-semibold leading-[1.26] tracking-[0.01em] text-ink sm:text-[36px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[480px] text-[13.5px] leading-[1.85] text-inksoft">
              每条收藏都已削成竹简：要点、步骤、容易踩的坑。需要时再问它，答案会标出出处。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 text-[11.5px] text-ink/50">最近同步 2 小时前</span>
            </div>
          </div>
          <div className="relative flex w-full shrink-0 items-center justify-center lg:w-[330px]">
            <span aria-hidden="true" className="vtitle absolute left-0 top-1/2 hidden -translate-y-1/2 text-[11px] tracking-[0.4em] text-ink/30 lg:block">
              竹简藏录
            </span>
            <SlipBundle
              sway
              className="ml-5"
              slips={[
                { w: 16, h: 178, tone: 'a' },
                { w: 21, h: 204, tone: 'b' },
                { w: 17, h: 162, tone: 'c', chars: '藏' },
                { w: 25, h: 218, tone: 'a' },
                { w: 19, h: 188, tone: 'c' },
                { w: 23, h: 208, tone: 'b', chars: '录' },
                { w: 16, h: 168, tone: 'a' },
                { w: 21, h: 196, tone: 'c' },
                { w: 18, h: 182, tone: 'b' },
              ]}
              cords={[44, 75]}
            />
          </div>
        </div>
      </section>

      {/* bento：左侧大卡 + 右侧 320 竖排两块 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Card className="relative overflow-hidden lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-ink/60">
                <span aria-hidden="true" className="bamboo-knotchip block h-[12px] w-[4px] rounded-[1px]" />
                最近入库
              </span>
              <span className="font-mono text-[11px] text-ink/45">01 / 0{ITEMS.length}</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="hero-scene relative mb-4 flex h-[196px] items-center justify-center overflow-hidden rounded-[5px]">
                <SlipBundle
                  mini
                  className="mt-3 opacity-95"
                  slips={[
                    { w: 14, h: 96, tone: 'a' },
                    { w: 18, h: 124, tone: 'b' },
                    { w: 13, h: 108, tone: 'c' },
                    { w: 17, h: 136, tone: 'a' },
                    { w: 15, h: 100, tone: 'b' },
                  ]}
                  cords={[56]}
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-paper/85 shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <Play size={15} className="ml-0.5 text-cord" fill="currentColor" />
                  </span>
                </span>
                <span className="absolute bottom-2 right-2 rounded-[3px] bg-paper/80 px-1.5 py-0.5 font-mono text-[11px] text-ink/65">{first.duration}</span>
                <span className="absolute left-2 top-2"><Pill>{PLATFORM[first.platform]}</Pill></span>
                <span aria-hidden="true" className="vtitle absolute right-3 top-7 text-[10.5px] tracking-[0.3em] text-ink/25">简一</span>
              </div>
              <div className="font-serif text-[16.5px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-corddeep">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-inksoft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="tag-slip inline-block py-[1px] pl-2 pr-2.5 text-[11px] leading-[1.6]">{t}</span>
                ))}
              </div>
            </button>
          </div>
        </Card>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <Card>
            <div className="flex h-full flex-col justify-between p-4">
              {[
                { k: '条目', v: ITEMS.length, Icon: Hash, cls: 'text-ink' },
                { k: '已生成卡片', v: generated, Icon: Check, cls: 'text-cord' },
                { k: '待处理', v: pending, Icon: Clock, cls: 'text-ink' },
              ].map(({ k, v, Icon, cls }, n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-dashed border-ink/15')}>
                  <span className="flex items-center gap-1.5 text-[12px] text-inkmute"><Icon size={12} />{k}</span>
                  <span className={cn('font-serif text-[26px] font-semibold leading-none tabular-nums', cls)}>{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex-1">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.14em] text-ink/60">
                    <span aria-hidden="true" className="bamboo-knotchip block h-[12px] w-[4px] rounded-[1px]" />
                    归纳
                    <ChevronRight size={13} className="text-ink/35 transition-all group-hover:translate-x-0.5 group-hover:text-cord" />
                  </div>
                  <div className="text-[13px] leading-[1.8] text-inksoft">
                    已捆成 <span className="font-semibold text-ink">3 捆</span>，重复度最高的一捆建议先看第 2 条。
                  </div>
                </div>
                <SlipBundle
                  mini
                  className="mt-1 shrink-0 opacity-90"
                  slips={[
                    { w: 11, h: 44, tone: 'a' },
                    { w: 14, h: 56, tone: 'b' },
                    { w: 12, h: 48, tone: 'c' },
                  ]}
                  cords={[52]}
                />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span aria-hidden="true" className="cord-line block h-[2px] flex-1 rounded-full" />
                <span className="text-[11px] text-ink/45">解绳查看</span>
              </div>
            </button>
          </Card>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ================= 条目 ================= */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <>
      <Head
        t="条目"
        sub={`共 ${ITEMS.length} 条，按平台筛选`}
        code="条目"
        acts={FILTERS.map(({ key, label }) => (
          <Btn key={key} small primary={f === key} onClick={() => setF(key)}>{label}</Btn>
        ))}
      />
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ================= 详情 ================= */

function ItemPage({ item, back }) {
  return (
    <>
      <Head t={item.title} sub={item.summary} code="摘录" acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside="竹节编号" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-dashed border-ink/15 py-3 last:border-0">
                  <span className="bamboo-knotchip mt-[2px] flex h-[26px] w-[22px] shrink-0 items-center justify-center rounded-[2px] font-serif text-[12.5px] font-semibold text-ink/75">{n + 1}</span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.8] text-inksoft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="编绳成串" />
            <div className="relative ml-1">
              <span aria-hidden="true" className="cord-v absolute bottom-3 left-[4px] top-3 block w-[2px] rounded-full" />
              <ol className="space-y-2">
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex items-center gap-2">
                    <span aria-hidden="true" className="cord-knot relative z-10 block h-[9px] w-[9px] shrink-0" />
                    <div className="step-slip flex flex-1 items-start gap-3 rounded-[4px] px-3 py-2">
                      <span className="mt-[1px] shrink-0 font-serif text-[12px] font-semibold text-cord">{n + 1}</span>
                      <span className="text-[13px] leading-[1.75] text-inksoft">{pt}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[4px] border-l-2 border-cord/70 bg-cord/5 px-3 py-2 text-[13px] leading-[1.75] text-inksoft">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-cord" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="墨迹未干" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="card-paper relative my-3 rounded-[6px] px-5 py-4">
                <span aria-hidden="true" className="cord-line absolute inset-x-5 top-0 block h-[2px] rounded-full" />
                <span className="bamboo-knotchip absolute right-4 top-3 grid h-[42px] w-[19px] place-items-center rounded-[3px]">
                  <span className="vtitle font-serif text-[11px] tracking-[0.2em] text-ink/55">引</span>
                </span>
                <blockquote className="relative pr-8 font-serif text-[14px] leading-[1.9] text-inksoft">
                  “{q.text}”
                </blockquote>
                <figcaption className="relative mt-2 text-[11.5px] text-ink/50">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[12.5px] leading-[1.7] text-ink/50">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="paper-grain relative flex aspect-video items-center justify-center overflow-hidden rounded-[6px]">
            <SlipBundle
              mini
              className="opacity-95"
              slips={[
                { w: 12, h: 64, tone: 'a' },
                { w: 16, h: 82, tone: 'b' },
                { w: 11, h: 56, tone: 'c' },
                { w: 14, h: 74, tone: 'a' },
                { w: 12, h: 62, tone: 'b' },
              ]}
              cords={[52]}
            />
            <span className="absolute bottom-2 right-2 rounded-[3px] bg-paper/85 px-1.5 py-0.5 font-mono text-[11px] text-ink/65">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill>{PLATFORM[item.platform]}</Pill></span>
            <span aria-hidden="true" className="vtitle absolute right-3 top-3 text-[10.5px] tracking-[0.28em] text-ink/30">封面</span>
          </div>

          <Card>
            <div className="px-4 py-1.5">
              {[['平台', PLATFORM[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-dashed border-ink/15')}>
                  <span className="text-ink/55">{k}</span>
                  <span className="text-right text-inksoft">{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-2 text-[11.5px] tracking-[0.14em] text-ink/55">
                <span aria-hidden="true" className="bamboo-knotchip block h-[12px] w-[4px] rounded-[1px]" />标签
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="tag-slip inline-block py-[1px] pl-2 pr-2.5 text-[11px] leading-[1.6]">{t}</span>
                ))}
              </div>
            </div>
          </Card>

          <a href="#" className="btn-ghost flex items-center justify-center gap-1.5 rounded-[4px] py-2 text-[13px] font-medium">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ================= 检索 ================= */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))

  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果像一卷展开的竹简" code="检索" />
      <div className="mb-6 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/45" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="slip-field w-full rounded-[4px] py-2.5 pl-9 pr-3 text-[13px]"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="scroll-bamboo relative rounded-[6px]">
        <span aria-hidden="true" className="cord-line absolute inset-x-0 top-0 block h-[3px] rounded-full" />
        <span aria-hidden="true" className="cord-line absolute inset-x-0 bottom-0 block h-[3px] rounded-full" />
        <span aria-hidden="true" className="cord-knot absolute -top-[3px] left-6 block h-[9px] w-[9px]" />
        <span aria-hidden="true" className="cord-knot absolute -bottom-[3px] right-6 block h-[9px] w-[9px]" />
        <div className="px-5 pb-1 pt-2">
          <div className="flex items-center justify-between py-2.5 text-[11.5px] text-ink/55">
            <span>检索结果 · {hits.length} 条</span>
            <span className="font-mono text-[10.5px] tracking-[0.14em] text-ink/40">UNROLLED</span>
          </div>
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('flex gap-3 py-4', n < hits.length - 1 && 'border-b border-dashed border-ink/15')}>
              <span aria-hidden="true" className="edge-bamboo block w-[5px] self-stretch rounded-[1px]" />
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11.5px] text-ink/55">
                  <Pill>{PLATFORM[i.platform]}</Pill>
                  <span className="font-mono">{i.duration}</span>
                  <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-ink/25" />
                  <span>字幕片段</span>
                </div>
                <div className="font-serif text-[14px] font-medium leading-[1.55] text-ink">{i.title}</div>
                <p className="mt-1 text-[12.5px] leading-[1.85] text-inksoft">
                  …这一段讲<mark className="mark-cinnabar rounded-[1px] px-[1px]">{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                </p>
              </div>
            </div>
          )) : <div className="py-14 text-center text-[13px] text-ink/50">没有匹配的内容</div>}
          <div className="border-t border-dashed border-ink/15 py-3 text-[11.5px] leading-[1.7] text-ink/50">
            匹配范围：标题、摘要与要点；默认按收藏时间倒序，仅展示前 20 条。
          </div>
        </div>
      </div>
    </>
  )
}

/* ================= 问答 ================= */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" code="问答" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => m.role === 'user' ? (
          <div key={n} className="flex gap-3.5">
            <div className="relative mt-1 h-[26px] w-[26px] shrink-0">
              <span aria-hidden="true" className="cord-knot absolute left-1/2 top-1/2 block h-[12px] w-[12px] -translate-x-1/2 -translate-y-1/2" />
              <span aria-hidden="true" className="cord-v absolute left-[15px] top-[19px] block h-[11px] w-[2px] rotate-[16deg] opacity-90" />
            </div>
            <div className="card-paper relative min-w-0 flex-1 rounded-[5px] py-3 pl-5 pr-4">
              <span aria-hidden="true" className="cord-v absolute bottom-2 left-0 top-2 block w-[3px] rounded-full" />
              <span aria-hidden="true" className="cord-knot absolute -left-[3px] top-3 block h-[9px] w-[9px]" />
              <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
            </div>
          </div>
        ) : (
          <div key={n} className="flex gap-3.5">
            <span className="bamboo-knotchip mt-0.5 grid h-[27px] w-[22px] shrink-0 place-items-center rounded-[2px]">
              <span className="vtitle font-serif text-[11.5px] font-semibold text-ink/70">答</span>
            </span>
            <div className="card-paper relative min-w-0 flex-1 rounded-[6px] px-5 py-4">
              <span aria-hidden="true" className="edge-bamboo absolute bottom-0 left-0 top-0 block w-[4px] rounded-l-[4px]" />
              <span aria-hidden="true" className="vtitle absolute right-3 top-3 text-[10.5px] tracking-[0.24em] text-ink/25">墨书</span>
              {m.paras.map((p, k) => (
                <p key={k} className="mb-3 pr-6 font-serif text-[13.5px] leading-[1.95] text-inksoft last:mb-0">{p}</p>
              ))}
              {m.cites.length > 0 ? (
                <div className="mt-3.5 space-y-1.5">
                  <div className="mb-1 flex items-center gap-2 text-[11px] tracking-[0.14em] text-ink/50">
                    <span aria-hidden="true" className="bamboo-knotchip block h-[12px] w-[4px] rounded-[1px]" />引简
                  </div>
                  {m.cites.map(c => (
                    <div key={c.n} className="tag-slip group flex items-center gap-2.5 py-1.5 pl-2 pr-3 text-[12px] transition-transform hover:translate-x-[2px]">
                      <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[2px] bg-cord/10 font-mono text-[10.5px] font-bold text-cord">{c.n}</span>
                      <span className="truncate text-inksoft">{c.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[11px] text-ink/50">{c.t}</span>
                      <ChevronRight size={12} className="-mr-1 shrink-0 text-ink/35 transition-all group-hover:translate-x-0.5 group-hover:text-cord" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-[3px] border border-dashed border-ink/25 px-2.5 py-1 text-[12px] text-ink/55">
                  <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-ink/35" />无出处 · 资料里没有
                </div>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input placeholder="继续追问…" className="slip-field min-w-0 flex-1 rounded-[4px] px-3 py-2.5 text-[13px]" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ================= 归纳 ================= */

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        code="归纳"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <Card key={g.name} bundle className="relative">
            <span aria-hidden="true" className="bundle-spine absolute bottom-0 left-0 top-0 block w-[26px] rounded-l-[7px]" />
            {/* 两道朱绳把这一捆扎起来 */}
            <span aria-hidden="true" className="cord-line absolute inset-x-0 top-[13px] block h-[3px]" />
            <span aria-hidden="true" className="cord-knot absolute left-[19px] top-[9px] block h-[10px] w-[10px]" />
            <span aria-hidden="true" className="cord-v absolute left-[36px] top-[16px] block h-[12px] w-[2px] rotate-[16deg]" />
            <span aria-hidden="true" className="cord-line absolute inset-x-0 bottom-[13px] block h-[3px]" />
            <span aria-hidden="true" className="cord-knot absolute bottom-[9px] right-[24px] block h-[10px] w-[10px]" />

            <div className="relative px-5 py-7 pl-[46px]">
              <div className="mb-2 flex items-center gap-2.5">
                <span className="bamboo-knotchip grid h-[42px] w-[20px] shrink-0 place-items-center rounded-[2px]">
                  <span className="vtitle font-serif text-[12px] font-semibold text-ink/65">{NUMERALS[n]}</span>
                </span>
                <h3 className="font-serif text-[15.5px] font-semibold leading-[1.5] text-ink">{g.name}</h3>
                <span className="ml-auto shrink-0 text-[11.5px] text-ink/50">{g.ids.length} 条</span>
              </div>
              <p className="mb-3 text-[13px] leading-[1.8] text-inksoft">{g.one_line}</p>
              <p className="mb-3.5 border-l-2 border-cord bg-cord/5 py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-inksoft">
                <span className="font-semibold text-cord">建议 </span>{g.why}
              </p>
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <div key={id} className={cn('flex items-center gap-2.5 py-2 text-[12.5px]', k < g.ids.length - 1 && 'border-b border-dashed border-ink/15')}>
                    <span className="w-4 shrink-0 font-mono text-[11px] text-ink/40">{k + 1}</span>
                    <Pill>{PLATFORM[i.platform]}</Pill>
                    <span className="min-w-0 truncate text-ink">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-ink/45">{i.duration}</span>
                  </div>
                )
              })}
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}

/* ================= 任务 ================= */

const TASK_STYLE = {
  ok: { tick: 'bg-ink/55', fill: 'gauge-ink', text: 'text-ink/55' },
  run: { tick: 'bg-cord anim-breathe', fill: 'gauge-cord anim-flow', text: 'text-cord' },
  fail: { tick: 'bg-corddeep', fill: 'gauge-cord opacity-50', text: 'text-cord' },
}

function TasksPage() {
  const done = TASKS.filter(t => t.s === 'ok').length
  const running = TASKS.filter(t => t.s === 'run').length
  const failed = TASKS.filter(t => t.s === 'fail').length

  return (
    <>
      <Head
        t="任务"
        sub={`队列 ${running} 个运行中，${failed} 个失败`}
        code="任务"
        acts={<Btn>重试失败</Btn>}
      />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink/15 px-5 py-3">
          <span className="text-[12px] tracking-[0.12em] text-ink/55">任务队列 · {TASKS.length} 项</span>
          <span className="flex items-center gap-4 text-[11.5px] text-ink/50">
            <span>完成 {done}</span>
            <span>运行 {running}</span>
            <span>失败 {failed}</span>
          </span>
        </div>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = TASK_STYLE[t.s]
            return (
              <div
                key={n}
                className="group -mx-2 flex items-center gap-3 rounded-[3px] border-b border-dashed border-ink/15 px-2 py-3.5 transition-colors last:border-0 hover:bg-ink/5"
              >
                <span aria-hidden="true" className={cn('block h-[17px] w-[4px] shrink-0 rounded-[1px]', s.tick)} />
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
                <div className="gauge-wood relative hidden h-[9px] w-[120px] shrink-0 overflow-hidden rounded-[2px] sm:block">
                  <div className={cn('h-full', s.fill)} style={{ width: `${t.p}%` }} />
                  <span aria-hidden="true" className="absolute inset-y-0 left-1/4 w-px bg-paper/50" />
                  <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-paper/50" />
                  <span aria-hidden="true" className="absolute inset-y-0 left-3/4 w-px bg-paper/50" />
                </div>
                <span className={cn('w-[64px] shrink-0 text-right font-mono text-[11.5px]', s.text)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </Card>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 px-1 text-[12px] leading-[1.7] text-ink/55">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="gauge-ink block h-[8px] w-7 rounded-[1px]" />墨色 · 已完成
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="gauge-cord block h-[8px] w-7 rounded-[1px]" />朱色 · 进行中
        </span>
        <span>失败任务会保留原简，重试时从断点续转。</span>
      </div>
    </>
  )
}

/* ================= 外壳 ================= */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="rail-bamboo relative sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-ink/15 px-3 py-5">
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 block bg-paper/50" />
        <div className="relative z-10 flex h-full flex-col">
          <div className="mb-7 flex items-center gap-2 px-1.5">
            <SlipBundle
              mini
              className="shrink-0"
              slips={[
                { w: 7, h: 27, tone: 'a' },
                { w: 9, h: 23, tone: 'b' },
                { w: 7, h: 25, tone: 'c' },
              ]}
              cords={[46]}
            />
            <div className="min-w-0">
              <div className="truncate font-serif text-[13.5px] font-semibold text-ink">收藏夹知识库</div>
              <div className="mt-0.5 text-[10px] tracking-[0.2em] text-ink/50">BAMBOO SLIPS</div>
            </div>
          </div>

          <nav className="space-y-1">
            {NAV.map(({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-[7px] text-[13px] transition-colors',
                  page === key ? 'nav-on font-semibold text-ink' : 'text-inksoft hover:bg-paper/50 hover:text-ink'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'block h-[17px] w-[4px] shrink-0 rounded-[1px]',
                    page === key ? 'bamboo-knotchip' : 'bg-ink/15 transition-colors group-hover:bg-ink/25'
                  )}
                />
                <Icon size={14} className={page === key ? 'text-cord' : 'text-ink/45 transition-colors group-hover:text-ink/70'} />
                {label}
                {page === key && (
                  <>
                    <span aria-hidden="true" className="cord-line absolute bottom-[2px] left-2 right-2 block h-[2px] rounded-full" />
                    <span aria-hidden="true" className="cord-knot absolute bottom-0 left-1 block h-[7px] w-[7px]" />
                  </>
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6">
            <div className="flex items-end justify-between gap-2 px-1.5">
              <div className="space-y-1.5 text-[11.5px] leading-[1.7] text-ink/60">
                <div>{ITEMS.length} 条 · 2 收藏夹</div>
                <div className="flex items-center gap-1.5">
                  网关 <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-moss" />
                  <span className="text-mossdeep">在线</span>
                </div>
              </div>
              <span aria-hidden="true" className="vtitle text-[10px] tracking-[0.3em] text-ink/40">竹简藏录</span>
            </div>
            <div className="mt-3 px-1.5">
              <span aria-hidden="true" className="cord-line block h-[2px] rounded-full" />
            </div>
            <div className="mt-2 flex items-center justify-between px-1.5 text-[10px] tracking-[0.16em] text-ink/40">
              <span>X4 / BAMBOO</span>
              <span>卷四</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="anim-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
