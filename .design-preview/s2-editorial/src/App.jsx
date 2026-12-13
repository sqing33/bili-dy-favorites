import React, { useState } from 'react'
import {
  ArrowRight, ArrowUpRight, AlertTriangle, Search as SearchIcon,
  MessageSquare, Layers, RefreshCw, LayoutGrid, List, Sparkles,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览' }, { key: 'items', label: '条目' }, { key: 'search', label: '检索' },
  { key: 'ask', label: '问答' }, { key: 'overview', label: '归纳' }, { key: 'tasks', label: '任务' },
]

const PLAT_LABEL = { bili: 'B站', dy: '抖音' }
const PLAT_COLOR = { bili: '#a9124e', dy: '#9f1239' }

/* 平台标记：杂志里用一个极小的方块 + 细字，不用胶囊 */
const Plat = ({ p }) => (
  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em]"
    style={{ color: PLAT_COLOR[p] }}>
    <span className="h-[3px] w-[3px]" style={{ background: PLAT_COLOR[p] }} />
    {PLAT_LABEL[p]}
  </span>
)

const Link = ({ children, onClick, className = '' }) => (
  <button onClick={onClick}
    className={`group inline-flex items-center gap-1 text-[12.5px] text-ink-soft underline decoration-[rgba(20,18,16,.2)] decoration-1 underline-offset-[3px] transition-colors hover:text-accent hover:decoration-accent/40 ${className}`}>
    {children}
  </button>
)

const Btn = ({ children, primary, onClick }) => (
  <button onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-3.5 py-[7px] text-[12.5px] font-medium transition-colors
      ${primary
        ? 'bg-accent text-white hover:bg-[#7a1810]'
        : 'border border-ink/15 text-ink-soft hover:border-ink/30 hover:text-ink'}`}>
    {children}
  </button>
)

/* 杂志式标题 */
const Masthead = ({ kicker, title, standfirst, meta }) => (
  <header className="mb-10">
    <div className="mb-3 flex items-center gap-3">
      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">{kicker}</span>
      <span className="rule-light flex-1" />
      {meta && <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-mute">{meta}</span>}
    </div>
    <h1 className="font-serif text-[34px] font-semibold leading-[1.22] tracking-[-0.015em] text-ink sm:text-[40px]">
      {title}
    </h1>
    {standfirst && (
      <p className="mt-4 max-w-[660px] font-serif text-[14.5px] leading-[1.85] text-ink-soft">{standfirst}</p>
    )}
  </header>
)

const SectionLabel = ({ n, children }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="secnum text-[11px] font-semibold text-accent">{n}</span>
    <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">{children}</span>
    <span className="rule-light flex-1" />
  </div>
)

/* 一条收藏的摘要行：日期 + 标题 + 一句话 + 平台，纯排版 */
const EntryRow = ({ i, n, onClick }) => (
  <div className="group cursor-pointer border-b border-[rgba(20,18,16,.09)] py-5 transition-colors hover:bg-[rgba(143,29,20,.018)]"
    onClick={onClick}>
    <div className="flex items-start gap-5">
      <span className="secnum mt-1 w-6 shrink-0 text-[12px] text-ink-mute/60">
        {String(n).padStart(2, '0')}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-[17px] font-medium leading-[1.5] text-ink transition-colors group-hover:text-accent">
          {i.title}
        </h3>
        <p className="mt-1.5 text-[13px] leading-[1.75] text-ink-soft">{i.summary}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Plat p={i.platform} />
          <span className="text-[11px] text-ink-mute/70">{i.author}</span>
          <span className="text-[11px] text-ink-mute/50">·</span>
          <span className="font-mono text-[11px] text-ink-mute/70">{i.duration}</span>
          <span className="text-[11px] text-ink-mute/50">·</span>
          <span className="font-mono text-[11px] text-ink-mute/70">{i.added}</span>
        </div>
      </div>
      <ArrowUpRight size={15}
        className="mt-1.5 shrink-0 text-ink-mute/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
    </div>
  </div>
)

/* 封面：右侧窄栏 */
function Index({ go }) {
  const [first] = ITEMS
  return (
    <>
      <Masthead
        kicker="收藏夹 · 第 01 期"
        title="四段收藏，一页读完"
        standfirst="每条收藏都已整理成结构化笔记：核心要点、可执行步骤、容易踩的坑。想问什么直接问，答案会标出是哪一条说的。"
        meta="2026-11-20"
      />

      {/* 头版：左正文 + 右封面 */}
      <div className="mb-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="font-serif text-[21px] font-semibold leading-[1.45] text-ink">{first.title}</h2>
            <span className="mt-1 shrink-0 font-mono text-[10.5px] text-ink-mute/60">01 / 04</span>
          </div>
          <div className="prose-cn">
            <p className="text-[13.5px] leading-[1.95] text-ink-soft">
              不制作三维模型，以网页代码实时搭建并渲染微缩街景。核心在于先确定画面里要有哪几层光，再用几何体把构图撑起来，
              最后靠雾和湿地面把氛围压住。
            </p>
          </div>

          <div className="mt-6">
            <SectionLabel n="—">要点</SectionLabel>
            <ol className="space-y-0">
              {first.points.map((p, n) => (
                <li key={n} className="flex gap-3.5 border-b border-[rgba(20,18,16,.07)] py-2.5 last:border-0">
                  <span className="secnum mt-[3px] w-4 shrink-0 text-[11px] text-accent">{n + 1}</span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{p}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Btn primary onClick={() => go('item', first.id)}>读这一条 <ArrowRight size={12} /></Btn>
            <Link onClick={() => go('ask')}>或者直接提问</Link>
          </div>
        </div>

        <aside>
          <div className="relative mb-4 flex h-[240px] items-center justify-center overflow-hidden border border-[rgba(20,18,16,.13)]"
            style={{ background: '#f6f1ef' }}>
            <span className="font-serif text-[11px] italic text-ink-mute/60">封面 / 代表帧</span>
            <span className="absolute bottom-2.5 right-2.5 bg-paper/90 px-1.5 py-0.5 font-mono text-[10.5px] text-ink-soft">{first.duration}</span>
          </div>
          <div className="space-y-2 text-[11.5px] leading-[1.7] text-ink-mute">
            <div className="flex justify-between border-b border-[rgba(20,18,16,.07)] pb-1.5">
              <span>平台</span><span className="text-ink-soft">{PLAT_LABEL[first.platform]}</span>
            </div>
            <div className="flex justify-between border-b border-[rgba(20,18,16,.07)] pb-1.5">
              <span>作者</span><span className="text-ink-soft">{first.author}</span>
            </div>
            <div className="flex justify-between border-b border-[rgba(20,18,16,.07)] pb-1.5">
              <span>收藏于</span><span className="font-mono text-ink-soft">{first.added}</span>
            </div>
          </div>
          <div className="mt-4 font-serif text-[12.5px] italic leading-[1.9] text-ink-mute">
            「{first.quotes[0]?.text || '—'}」
          </div>
        </aside>
      </div>

      {/* 目录 */}
      <div className="mb-4 flex items-baseline gap-3">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">目录</span>
        <span className="rule-light flex-1" />
        <span className="font-mono text-[10.5px] text-ink-mute/60">共 4 条</span>
      </div>
      <div>
        {ITEMS.map((i, n) => (
          <EntryRow key={i.id} i={i} n={n + 1} onClick={() => go('item', i.id)} />
        ))}
      </div>

      {/* 编辑部式小结 */}
      <div className="mt-10 border-l-2 border-accent/25 pl-5">
        <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">归纳</div>
        <p className="font-serif text-[14px] leading-[1.9] text-ink-soft">
          这 4 条大体落在三组：<span className="uline">AI 做游戏的玩法优先</span>、程序化场景的光照层次、本地部署的显存取舍。
          第 2 条和第 4 条说法高度重合，先看第 2 条就够。
        </p>
        <div className="mt-3"><Link onClick={() => go('overview')}>看完整归纳 <ArrowRight size={11} /></Link></div>
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <div className="mb-2 flex items-center gap-3">
        <button onClick={back} className="text-[11.5px] text-ink-mute transition-colors hover:text-accent">← 目录</button>
        <span className="rule-light w-8" />
        <Plat p={item.platform} />
      </div>
      <Masthead
        kicker={`${PLAT_LABEL[item.platform]} · ${item.duration}`}
        title={item.title}
        standfirst={item.summary}
        meta={item.added}
      />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_236px]">
        <div className="min-w-0">
          <section className="mb-9">
            <SectionLabel n="01">核心要点</SectionLabel>
            <div className="prose-cn">
              <ol>
                {item.points.map((p, n) => (
                  <li key={n} className="flex gap-4 border-b border-[rgba(20,18,16,.07)] py-3 last:border-0">
                    <span className="secnum mt-[2px] w-5 shrink-0 text-[12px] font-semibold text-accent">{n + 1}</span>
                    <span className="text-[14px] leading-[1.85] text-ink-soft">{p}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mb-9">
            <SectionLabel n="02">可执行步骤</SectionLabel>
            <ol className="space-y-2">
              {item.steps.map((p, n) => (
                <li key={n} className="flex items-baseline gap-3 text-[13.5px] leading-[1.75] text-ink-soft">
                  <span className="font-mono text-[11px] text-ink-mute/50">{String(n + 1).padStart(2, '0')}</span>
                  <span className={n === 0 ? 'uline' : ''}>{p}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <SectionLabel n="03">容易踩的坑</SectionLabel>
            <ul className="space-y-2.5">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="flex gap-2.5 text-[13.5px] leading-[1.8] text-ink-soft">
                  <AlertTriangle size={12} className="mt-[5px] shrink-0 text-[#a16207]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionLabel n="04">原文金句</SectionLabel>
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="my-4">
                <blockquote className="font-serif text-[19px] leading-[1.7] text-ink">
                  <span className="text-accent/40">「</span>{q.text}<span className="text-accent/40">」</span>
                </blockquote>
                <figcaption className="mt-2 font-mono text-[11px] text-ink-mute/70">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] italic text-ink-mute/60">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="relative mb-4 flex h-[150px] items-center justify-center border border-[rgba(20,18,16,.13)]"
            style={{ background: item.platform === 'bili' ? '#f8f0f4' : '#f9f0f2' }}>
            <span className="font-serif text-[11px] italic text-ink-mute/60">封面</span>
          </div>
          <div className="space-y-2 text-[11.5px] leading-[1.7] text-ink-mute">
            {[['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-[rgba(20,18,16,.07)] pb-1.5">
                <span>{k}</span><span className="text-ink-soft">{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {item.tags.map(t => (
              <span key={t} className="border border-[rgba(20,18,16,.12)] px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
            ))}
          </div>
          <div className="mt-5">
            <Link>在原站打开 <ArrowUpRight size={11} /></Link>
          </div>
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
      <Masthead kicker="检索" title="在你的收藏里找一句话" standfirst="中文子串匹配，直接给出原文片段，不做摘要。" />

      <div className="mb-8 flex items-end gap-3 border-b border-ink/20 pb-1">
        <SearchIcon size={15} className="mb-2 shrink-0 text-ink-mute/60" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
          className="w-full flex-1 bg-transparent py-2 font-serif text-[17px] text-ink outline-none placeholder:italic placeholder:text-ink-mute/40" />
        <button className="mb-1.5 shrink-0 text-[11.5px] font-medium uppercase tracking-[0.14em] text-accent hover:underline">搜索</button>
      </div>

      <div className="mb-3 flex items-baseline gap-3">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-mute">结果</span>
        <span className="rule-light flex-1" />
        <span className="font-mono text-[10.5px] text-ink-mute/60">{hits.length} 条</span>
      </div>

      {hits.length ? hits.map((i, n) => (
        <div key={i.id} className="border-b border-[rgba(20,18,16,.09)] py-4">
          <div className="mb-1.5 flex items-center gap-3">
            <Plat p={i.platform} />
            <span className="font-mono text-[10.5px] text-ink-mute/60">03:12 · 字幕</span>
          </div>
          <div className="font-serif text-[15px] font-medium text-ink">{i.title}</div>
          <p className="mt-1 text-[13px] leading-[1.8] text-ink-soft">
            …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
          </p>
        </div>
      )) : <div className="py-16 text-center font-serif text-[14px] italic text-ink-mute/50">没有匹配的内容</div>}
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Masthead kicker="问答" title="只回答你的收藏说过的事" standfirst="答案严格来自已入库内容，每段标出出处。资料里没有的，它会直接说没有。" />

      <div className="max-w-[700px]">
        {ASK.map((m, n) => m.role === 'user' ? (
          <div key={n} className="mb-6 border-l-2 border-accent/30 pl-4">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-mute">问</div>
            <p className="font-serif text-[16.5px] leading-[1.6] text-ink">{m.text}</p>
          </div>
        ) : (
          <div key={n} className="mb-10">
            <div className="mb-2.5 flex items-center gap-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">答</span>
              <span className="rule-light w-10" />
            </div>
            <div className="prose-cn space-y-3">
              {m.paras.map((p, k) => (
                <p key={k} className="text-[14px] leading-[1.95] text-ink-soft">{p}</p>
              ))}
            </div>
            {m.cites.length > 0 ? (
              <div className="mt-4 space-y-1.5 border-t border-[rgba(20,18,16,.08)] pt-3">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-mute">出处</div>
                {m.cites.map(c => (
                  <div key={c.n} className="group flex items-baseline gap-2.5 text-[12px]">
                    <span className="secnum w-4 shrink-0 text-[11px] font-semibold text-accent">{c.n}</span>
                    <span className="truncate font-serif text-ink-soft group-hover:text-accent">{c.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute/60">{c.t}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 border-t border-[rgba(20,18,16,.08)] pt-3 text-[12px] italic text-ink-mute">
                无出处 —— 你的收藏里没有这部分内容。
              </div>
            )}
          </div>
        ))}

        <div className="flex items-end gap-3 border-b border-ink/20 pb-1">
          <input placeholder="继续追问…"
            className="w-full flex-1 bg-transparent py-2 font-serif text-[15px] text-ink outline-none placeholder:italic placeholder:text-ink-mute/40" />
          <button className="mb-1.5 shrink-0 text-[11.5px] font-medium uppercase tracking-[0.14em] text-accent hover:underline">发送</button>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage() {
  return (
    <>
      <Masthead kicker="归纳" title="读完四条之后的三个结论" standfirst="自动分组，每组给一句判断和建议先看哪条。" meta="2026-11-20 14:02" />

      <div className="space-y-10">
        {GROUPS.map((g, n) => (
          <article key={g.name}>
            <div className="mb-3 flex items-baseline gap-4">
              <span className="secnum text-[30px] font-semibold leading-none text-accent/25">
                {String(n + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-[19px] font-semibold leading-[1.4] text-ink">{g.name}</h3>
                <div className="mt-1 text-[10.5px] uppercase tracking-[0.14em] text-ink-mute">{g.ids.length} 条</div>
              </div>
            </div>
            <p className="mb-3 text-[13.5px] leading-[1.85] text-ink-soft">{g.one_line}</p>
            <p className="mb-4 border-l-2 border-[#a16207]/40 pl-3 text-[12.5px] leading-[1.8] text-[#7c5312]">
              <span className="font-semibold">建议 </span>{g.why}
            </p>
            <div className="border-t border-[rgba(20,18,16,.09)]">
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <div key={id} className="flex items-baseline gap-3 border-b border-[rgba(20,18,16,.06)] py-2.5 text-[13px]">
                    <span className="secnum w-4 shrink-0 text-[11px] text-ink-mute/50">{k + 1}</span>
                    <Plat p={i.platform} />
                    <span className="truncate font-serif text-ink">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-mute/60">{i.duration}</span>
                  </div>
                )
              })}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 flex gap-3">
        <Btn>重新生成</Btn>
        <Btn>导出 Markdown</Btn>
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  return (
    <>
      <Masthead kicker="任务" title="队列状态" standfirst="1 个运行中，1 个失败。" />
      <div className="border-t border-[rgba(20,18,16,.13)]">
        {TASKS.map((t, n) => (
          <div key={n} className="flex items-center gap-4 border-b border-[rgba(20,18,16,.08)] py-3.5">
            <span className="secnum w-5 shrink-0 text-[11px] text-ink-mute/50">{String(n + 1).padStart(2, '0')}</span>
            <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink">{t.n}</span>
            <div className="hidden h-px w-[120px] shrink-0 bg-[rgba(20,18,16,.1)] sm:block">
              <div className="h-px" style={{ width: `${t.p}%`, background: t.s === 'fail' ? '#9f1239' : t.s === 'run' ? '#a16207' : '#15803d' }} />
            </div>
            <span className={`w-[70px] shrink-0 text-right font-mono text-[10.5px] ${t.s === 'fail' ? 'text-[#9f1239]' : 'text-ink-mute/70'}`}>{t.m}</span>
          </div>
        ))}
      </div>
      <div className="mt-4"><Btn>重试失败</Btn></div>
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
    <div className="min-h-screen">
      {/* 顶栏：报头式，一条细线，没有侧边栏 */}
      <header className="sticky top-0 z-20 border-b border-[rgba(20,18,16,.1)] bg-paper/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-6 px-8 py-3.5">
          <button onClick={() => setPage('index')} className="flex items-baseline gap-2.5">
            <span className="font-serif text-[15px] font-semibold tracking-tight text-ink">收藏夹</span>
            <span className="text-[9.5px] font-medium uppercase tracking-[0.24em] text-accent">读本</span>
          </button>
          <nav className="flex items-center gap-6">
            {NAV.map(n => (
              <button key={n.key} onClick={() => setPage(n.key)}
                className={`relative pb-0.5 text-[12.5px] transition-colors ${page === n.key ? 'text-ink' : 'text-ink-mute hover:text-ink-soft'}`}>
                {n.label}
                {page === n.key && <span className="absolute -bottom-[15px] left-0 right-0 h-[1.5px] bg-accent" />}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-[10.5px] text-ink-mute/70">
            <span className="h-[5px] w-[5px] rounded-full bg-[#15803d]" />在线
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-8 pb-24 pt-10">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Masthead kicker="条目" title="全部收藏" standfirst="共 4 条，按收藏时间倒序。" />
            <div>
              {ITEMS.map((i, n) => (
                <EntryRow key={i.id} i={i} n={n + 1} onClick={() => go('item', i.id)} />
              ))}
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
