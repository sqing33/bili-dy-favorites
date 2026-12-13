import React, { useState } from 'react'
import {
  Inbox, ListTree, Search, MessagesSquare, Boxes, Activity,
  ArrowUpRight, AlertTriangle, Check, CircleDot, Plus, ChevronDown,
  ExternalLink, Command, CornerDownLeft, Sparkle, Dot,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览', Icon: Inbox, hint: '1' },
  { key: 'items', label: '条目', Icon: ListTree, hint: '2' },
  { key: 'search', label: '检索', Icon: Search, hint: '3' },
  { key: 'ask', label: '问答', Icon: MessagesSquare, hint: '4' },
  { key: 'overview', label: '归纳', Icon: Boxes, hint: '5' },
  { key: 'tasks', label: '任务', Icon: Activity, hint: '6' },
]

const PLAT = { bili: 'B站', dy: '抖音' }

const Tag = ({ children, tone = 'neutral' }) => {
  const map = {
    bili: 'bg-[#fdf1f6] text-[#a03a68] ring-[#f6d9e6]',
    dy: 'bg-[#fdf1f3] text-[#a83f52] ring-[#f7dde2]',
    neutral: 'bg-line-soft text-ink-mute ring-line',
    brand: 'bg-brand-soft text-brand ring-[#dfe3f7]',
    good: 'bg-[#edf8f3] text-good ring-[#d5ece2]',
    warn: 'bg-[#fdf6e9] text-warn ring-[#f7e7c8]',
    bad: 'bg-[#fdf0f2] text-bad ring-[#f7dbe0]',
  }
  return <span className={`inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-2xs font-medium ring-1 ring-inset ${map[tone]}`}>{children}</span>
}

const Btn = ({ children, primary, small, onClick, className = '', ...p }) => (
  <button onClick={onClick} {...p}
    className={`inline-flex items-center justify-center gap-1.5 rounded-md text-[12.5px] font-medium transition-all
      ${small ? 'h-[26px] px-2.5' : 'h-[30px] px-3'}
      ${primary
        ? 'bg-brand text-white shadow-btn hover:bg-brand-hover'
        : 'bg-panel text-ink-soft ring-1 ring-inset ring-line hover:bg-canvas hover:text-ink'}
      ${className}`}>
    {children}
  </button>
)

const Panel = ({ children, className = '', pad = true }) => (
  <div className={`rounded-lg bg-panel shadow-panel ring-1 ring-inset ring-line ${pad ? 'p-4' : ''} ${className}`}>{children}</div>
)

const SectionHead = ({ title, right }) => (
  <div className="mb-3 flex items-center gap-2.5">
    <h2 className="text-2xs font-semibold uppercase tracking-[0.1em] text-ink-mute">{title}</h2>
    <div className="h-px flex-1 bg-line-soft" />
    {right}
  </div>
)

const PageHead = ({ title, sub, acts }) => (
  <div className="mb-5 flex items-start justify-between gap-6 border-b border-line pb-4">
    <div className="min-w-0">
      <h1 className="text-[17px] font-semibold leading-tight tracking-[-0.012em] text-ink">{title}</h1>
      <p className="mt-1 text-[12.5px] leading-normal text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">{acts}</div>
  </div>
)

/* 列表行：Linear 式紧凑行，hover 才出背景 */
const Row = ({ i, onClick, active }) => (
  <div onClick={onClick}
    className={`group flex cursor-pointer items-start gap-3 border-b border-line-soft px-3 py-2.5 transition-colors last:border-0
      ${active ? 'bg-brand-soft/60' : 'hover:bg-canvas'}`}>
    <div className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] ring-1 ring-inset ring-line"
      style={{ background: i.platform === 'bili' ? '#fdf1f6' : '#fdf1f3' }}>
      <Dot size={16} className={i.platform === 'bili' ? 'text-[#c4658c]' : 'text-[#c26375]'} strokeWidth={6} />
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-2">
        <span className="truncate text-[13px] font-medium text-ink group-hover:text-brand">{i.title}</span>
        <span className="tnum shrink-0 text-2xs text-ink-faint">{i.duration}</span>
      </div>
      <div className="mt-0.5 truncate text-[12px] text-ink-mute">{i.summary}</div>
      <div className="mt-1.5 flex items-center gap-2">
        <span className="text-2xs text-ink-faint">{PLAT[i.platform]}</span>
        <span className="text-2xs text-ink-faint/50">/</span>
        <span className="text-2xs text-ink-faint">{i.author}</span>
        <span className="text-2xs text-ink-faint/50">/</span>
        <span className="tnum text-2xs text-ink-faint">{i.added}</span>
      </div>
    </div>
    <ArrowUpRight size={13} className="mt-1 shrink-0 text-transparent transition-colors group-hover:text-ink-faint" />
  </div>
)

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  return (
    <>
      {/* 顶部：一个紧凑的状态条，不是大 hero */}
      <div className="relative mb-5 overflow-hidden rounded-lg bg-panel shadow-panel ring-1 ring-inset ring-line">
        <div className="canvas-grid pointer-events-none absolute inset-0" />
        <div className="relative flex items-start justify-between gap-8 px-5 py-4">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2">
              <Tag tone="brand"><Sparkle size={9} />已同步</Tag>
              <span className="text-2xs text-ink-faint">最近 2 小时前</span>
            </div>
            <h1 className="text-[15.5px] font-semibold tracking-[-0.01em] text-ink">4 条收藏已整理成卡片</h1>
            <p className="mt-1 text-[12.5px] text-ink-mute">要点、步骤、坑都在里面。想问什么直接问。</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Btn>同步收藏夹</Btn>
            <Btn primary onClick={() => go('overview')}>生成归纳</Btn>
          </div>
        </div>
        <div className="relative flex divide-x divide-line border-t border-line bg-canvas/50">
          {[
            ['条目', '4', ''],
            ['卡片', '4', 'text-good'],
            ['待处理', '0', ''],
            ['收藏夹', '2', ''],
          ].map(([k, v, c]) => (
            <div key={k} className="flex flex-1 items-baseline gap-2 px-4 py-2">
              <span className="text-2xs text-ink-mute">{k}</span>
              <span className={`tnum text-[15px] font-semibold leading-none ${c || 'text-ink'}`}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div>
          <SectionHead title="最近入库" right={<span className="text-2xs text-ink-faint">按收藏时间</span>} />
          <Panel pad={false} className="overflow-hidden">
            {ITEMS.map((i, n) => (
              <Row key={i.id} i={i} active={n === 0} onClick={() => go('item', i.id)} />
            ))}
          </Panel>
        </div>

        <div className="space-y-4">
          <div>
            <SectionHead title="归纳" right={<button onClick={() => go('overview')} className="text-2xs text-brand hover:underline">全部</button>} />
            <Panel className="space-y-3">
              {GROUPS.map((g, n) => (
                <button key={g.name} onClick={() => go('overview')} className="group block w-full text-left">
                  <div className="flex items-center gap-2">
                    <span className="tnum flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] bg-line-soft text-[9.5px] font-semibold text-ink-mute">{n + 1}</span>
                    <span className="truncate text-[12.5px] font-medium text-ink group-hover:text-brand">{g.name}</span>
                    <span className="ml-auto tnum text-2xs text-ink-faint">{g.ids.length}</span>
                  </div>
                  <p className="mt-0.5 truncate pl-[23px] text-2xs text-ink-mute">{g.one_line}</p>
                </button>
              ))}
            </Panel>
          </div>

          <div>
            <SectionHead title="队列" right={<button onClick={() => go('tasks')} className="text-2xs text-brand hover:underline">全部</button>} />
            <Panel className="space-y-2">
              {TASKS.slice(0, 3).map((t, n) => (
                <div key={n} className="flex items-center gap-2">
                  <CircleDot size={10} className={t.s === 'ok' ? 'text-good' : t.s === 'run' ? 'text-warn' : 'text-bad'} />
                  <span className="min-w-0 flex-1 truncate text-[12px] text-ink-soft">{t.n}</span>
                  <span className={`tnum shrink-0 text-2xs ${t.s === 'fail' ? 'text-bad' : 'text-ink-faint'}`}>{t.m}</span>
                </div>
              ))}
            </Panel>
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <div className="mb-4 flex items-center gap-2 text-2xs text-ink-faint">
        <button onClick={back} className="hover:text-brand">条目</button>
        <span>/</span>
        <span className="text-ink-mute">{PLAT[item.platform]}</span>
        <span>/</span>
        <span className="truncate text-ink-soft">{item.title}</span>
      </div>

      <div className="mb-5 flex items-start justify-between gap-6 border-b border-line pb-4">
        <div className="min-w-0">
          <h1 className="text-[17px] font-semibold leading-snug tracking-[-0.012em] text-ink">{item.title}</h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-mute">{item.summary}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <Tag tone={item.platform}>{PLAT[item.platform]}</Tag>
            {item.tags.slice(0, 3).map(t => <Tag key={t}>{t}</Tag>)}
          </div>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <Btn small onClick={back}>返回</Btn>
          <Btn small primary>在原站打开 <ExternalLink size={11} /></Btn>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_252px]">
        <div className="space-y-4">
          <Panel>
            <SectionHead title="核心要点" right={<span className="tnum text-2xs text-ink-faint">{item.points.length}</span>} />
            <ul className="space-y-0">
              {item.points.map((p, n) => (
                <li key={n} className="flex gap-3 border-b border-line-soft py-2 last:border-0">
                  <span className="tnum mt-[2px] w-4 shrink-0 text-2xs font-medium text-ink-faint">{String(n + 1).padStart(2, '0')}</span>
                  <span className="text-[12.5px] leading-[1.7] text-ink-soft">{p}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <SectionHead title="可执行步骤" right={<span className="tnum text-2xs text-ink-faint">{item.steps.length}</span>} />
            <ol className="space-y-1.5">
              {item.steps.map((p, n) => (
                <li key={n} className="flex items-center gap-2.5">
                  <Check size={11} className="shrink-0 text-ink-faint/60" />
                  <span className="text-[12.5px] leading-[1.6] text-ink-soft">{p}</span>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel>
            <SectionHead title="容易踩的坑" right={<Tag tone="warn">{item.pitfalls.length}</Tag>} />
            <ul className="space-y-1.5">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="flex gap-2 rounded-md bg-[#fdf9f0] px-2.5 py-1.5 text-[12.5px] leading-[1.65] text-[#7a5a1e] ring-1 ring-inset ring-[#f7ecd2]">
                  <AlertTriangle size={11} className="mt-[3px] shrink-0 text-warn" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <SectionHead title="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="flex gap-2.5">
                <span className="mt-1 h-[calc(100%-8px)] w-[2px] shrink-0 rounded-full bg-brand/30" />
                <div>
                  <blockquote className="text-[13px] leading-[1.75] text-ink-soft">{q.text}</blockquote>
                  <figcaption className="tnum mt-1 text-2xs text-ink-faint">{q.t}</figcaption>
                </div>
              </figure>
            )) : <p className="text-[12.5px] text-ink-faint">这条没有提取到金句</p>}
          </Panel>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-5 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg ring-1 ring-inset ring-line"
            style={{ background: item.platform === 'bili' ? '#fdf6f9' : '#fdf6f7' }}>
            <span className="text-2xs text-ink-faint">封面</span>
            <span className="tnum absolute bottom-1.5 right-1.5 rounded bg-white/90 px-1 py-0.5 text-2xs text-ink-mute ring-1 ring-inset ring-line">{item.duration}</span>
          </div>

          <Panel className="space-y-1.5">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-2 text-[11.5px]">
                <span className="text-ink-faint">{k}</span>
                <span className="tnum truncate text-ink-soft">{v}</span>
              </div>
            ))}
          </Panel>

          <Panel>
            <div className="mb-2 text-2xs font-semibold uppercase tracking-[0.1em] text-ink-mute">标签</div>
            <div className="flex flex-wrap gap-1">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </Panel>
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
      <PageHead title="检索" sub="中文子串匹配，直接给原文片段" />
      <div className="mb-4 flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="h-[32px] w-full rounded-md bg-panel pl-8 pr-16 text-[13px] text-ink outline-none ring-1 ring-inset ring-line placeholder:text-ink-faint focus:ring-2 focus:ring-brand/40" />
          <span className="absolute right-2 top-1/2 -translate-y-1/2"><kbd>↵</kbd></span>
        </div>
        <Btn primary>搜索</Btn>
      </div>
      <Panel pad={false} className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line bg-canvas/60 px-3 py-1.5">
          <span className="text-2xs font-medium text-ink-mute">{hits.length} 条结果</span>
          <span className="text-2xs text-ink-faint">按相关度</span>
        </div>
        {hits.length ? hits.map(i => (
          <div key={i.id} className="border-b border-line-soft px-3 py-2.5 last:border-0">
            <div className="flex items-center gap-2">
              <Tag tone={i.platform}>{PLAT[i.platform]}</Tag>
              <span className="tnum text-2xs text-ink-faint">03:12</span>
              <span className="text-2xs text-ink-faint/60">字幕</span>
            </div>
            <div className="mt-1 text-[12.5px] font-medium text-ink">{i.title}</div>
            <div className="mt-0.5 text-[12px] leading-[1.65] text-ink-mute">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : <div className="py-12 text-center text-[12.5px] text-ink-faint">没有匹配的内容</div>}
      </Panel>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <PageHead title="问答" sub="答案只依据你的收藏，每条都带出处"
        acts={<span className="flex items-center gap-1 text-2xs text-ink-faint"><Command size={10} /><kbd>K</kbd></span>} />

      <div className="mx-auto max-w-[720px]">
        {ASK.map((m, n) => m.role === 'user' ? (
          <div key={n} className="mb-3 flex items-start gap-2.5">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-line-soft text-[9.5px] font-semibold text-ink-mute">我</div>
            <p className="pt-0.5 text-[13px] font-medium leading-relaxed text-ink">{m.text}</p>
          </div>
        ) : (
          <div key={n} className="mb-6 flex items-start gap-2.5">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-brand text-[9.5px] font-semibold text-white">AI</div>
            <div className="min-w-0 flex-1">
              <div className="space-y-2.5">
                {m.paras.map((p, k) => (
                  <p key={k} className="text-[13px] leading-[1.85] text-ink-soft">{p}</p>
                ))}
              </div>
              {m.cites.length > 0 ? (
                <div className="mt-3 overflow-hidden rounded-md ring-1 ring-inset ring-line">
                  <div className="flex items-center justify-between border-b border-line bg-canvas/60 px-2.5 py-1">
                    <span className="text-2xs font-medium uppercase tracking-[0.08em] text-ink-mute">出处</span>
                    <span className="tnum text-2xs text-ink-faint">{m.cites.length}</span>
                  </div>
                  {m.cites.map(c => (
                    <div key={c.n} className="group flex items-center gap-2 border-b border-line-soft px-2.5 py-1.5 last:border-0 hover:bg-canvas">
                      <span className="tnum flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] bg-brand-soft text-[9.5px] font-semibold text-brand">{c.n}</span>
                      <span className="truncate text-[12px] text-ink-soft group-hover:text-ink">{c.title}</span>
                      <span className="tnum ml-auto shrink-0 text-2xs text-ink-faint">{c.t}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-1.5 text-2xs text-ink-faint">
                  <span className="h-1 w-1 rounded-full bg-ink-faint/60" />无出处 —— 资料里没有
                </div>
              )}
            </div>
          </div>
        ))}

        <div className="mt-4 flex items-center gap-2 rounded-lg bg-panel p-1.5 shadow-panel ring-1 ring-inset ring-line">
          <input placeholder="继续追问，或输入 / 用命令…"
            className="h-7 flex-1 bg-transparent px-1.5 text-[12.5px] text-ink outline-none placeholder:text-ink-faint" />
          <Btn primary small>发送 <CornerDownLeft size={10} /></Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage() {
  return (
    <>
      <PageHead title="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn small>重新生成</Btn><Btn small>导出 Markdown</Btn></>} />
      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <Panel key={g.name} pad={false} className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
              <span className="tnum flex h-[17px] w-[17px] items-center justify-center rounded-[4px] bg-brand text-[10px] font-semibold text-white">{n + 1}</span>
              <h3 className="text-[13px] font-semibold text-ink">{g.name}</h3>
              <Tag>{g.ids.length} 条</Tag>
              <button className="ml-auto text-2xs text-ink-faint hover:text-brand">展开</button>
            </div>
            <div className="px-4 py-3">
              <p className="text-[12.5px] leading-[1.7] text-ink-soft">{g.one_line}</p>
              <div className="mt-2 flex items-start gap-1.5 rounded-md bg-[#fdf9f0] px-2.5 py-1.5 ring-1 ring-inset ring-[#f7ecd2]">
                <span className="mt-[1px] shrink-0 text-2xs font-semibold text-warn">建议</span>
                <span className="text-[11.5px] leading-[1.6] text-[#7a5a1e]">{g.why}</span>
              </div>
              <div className="mt-2.5 overflow-hidden rounded-md ring-1 ring-inset ring-line-soft">
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2 border-b border-line-soft px-2.5 py-1.5 text-[12px] last:border-0">
                      <span className="tnum w-3 shrink-0 text-2xs text-ink-faint">{k + 1}</span>
                      <Tag tone={i.platform}>{PLAT[i.platform]}</Tag>
                      <span className="truncate text-ink-soft">{i.title}</span>
                      <span className="tnum ml-auto shrink-0 text-2xs text-ink-faint">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  return (
    <>
      <PageHead title="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn small>重试失败</Btn>} />
      <Panel pad={false} className="overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line bg-canvas/60 px-3 py-1.5 text-2xs font-medium text-ink-mute">
          <span className="w-[10px]" />
          <span className="flex-1">任务</span>
          <span className="w-[120px] text-center">进度</span>
          <span className="w-[64px] text-right">状态</span>
        </div>
        {TASKS.map((t, n) => (
          <div key={n} className="flex items-center gap-3 border-b border-line-soft px-3 py-2.5 text-[12.5px] last:border-0 hover:bg-canvas">
            <CircleDot size={11} className={`shrink-0 ${t.s === 'ok' ? 'text-good' : t.s === 'run' ? 'text-warn' : 'text-bad'}`} />
            <span className="min-w-0 flex-1 truncate text-ink-soft">{t.n}</span>
            <div className="hidden h-1 w-[120px] shrink-0 overflow-hidden rounded-full bg-line-soft sm:block">
              <div className="h-full rounded-full"
                style={{ width: `${t.p}%`, background: t.s === 'fail' ? '#d0455b' : t.s === 'run' ? '#c47b16' : '#1a9c6b' }} />
            </div>
            <span className={`tnum w-[64px] shrink-0 text-right text-2xs ${t.s === 'fail' ? 'text-bad' : 'text-ink-faint'}`}>{t.m}</span>
          </div>
        ))}
      </Panel>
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
    <div className="flex min-h-screen bg-canvas">
      <aside className="sticky top-0 flex h-screen w-[208px] shrink-0 flex-col border-r border-line bg-[#f9f9fb] px-2.5 py-3">
        <button onClick={() => setPage('index')} className="mb-3 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-line-soft/60">
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[5px] bg-brand text-[10px] font-bold text-white">收</span>
          <span className="text-[12.5px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
          <ChevronDown size={11} className="ml-auto text-ink-faint" />
        </button>

        <nav className="space-y-[1px]">
          {NAV.map(({ key, label, Icon, hint }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`group flex w-full items-center gap-2 rounded-[5px] px-2 py-[5px] text-[12.5px] transition-colors
                ${page === key ? 'bg-line-soft font-medium text-ink' : 'text-ink-soft hover:bg-line-soft/60 hover:text-ink'}`}>
              <Icon size={13} className={page === key ? 'text-brand' : 'text-ink-mute'} />
              {label}
              <span className="ml-auto text-2xs text-ink-faint opacity-0 transition-opacity group-hover:opacity-100">{hint}</span>
            </button>
          ))}
        </nav>

        <div className="mt-4 border-t border-line pt-3">
          <div className="mb-1.5 px-2 text-2xs font-semibold uppercase tracking-[0.1em] text-ink-faint">收藏夹</div>
          {['AI 相关', '游戏开发'].map((c, n) => (
            <div key={c} className="flex items-center gap-2 rounded-[5px] px-2 py-[4px] text-[12px] text-ink-soft hover:bg-line-soft/60">
              <span className="h-[5px] w-[5px] rounded-[1px]" style={{ background: n ? '#c26375' : '#c4658c' }} />
              <span className="truncate">{c}</span>
              <span className="tnum ml-auto text-2xs text-ink-faint">{n ? 2 : 2}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto space-y-1 border-t border-line pt-3 px-2 text-2xs text-ink-faint">
          <div className="flex items-center justify-between"><span>网关</span><span className="flex items-center gap-1 text-good"><span className="h-1 w-1 rounded-full bg-good" />在线</span></div>
          <div className="flex items-center justify-between"><span>队列</span><span className="tnum text-ink-mute">1 / 4</span></div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1080px] flex-1 px-7 pb-16 pt-5">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <PageHead title="条目" sub="共 4 条" acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn><Btn small primary><Plus size={11} />添加</Btn></>} />
            <Panel pad={false} className="overflow-hidden">
              {ITEMS.map(i => <Row key={i.id} i={i} onClick={() => go('item', i.id)} />)}
            </Panel>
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
