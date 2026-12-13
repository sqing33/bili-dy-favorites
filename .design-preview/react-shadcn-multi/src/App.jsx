import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ChevronRight, AlertTriangle, CircleDot, Check, Clock, X,
  Sparkles, Quote, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 平台色：B站 粉 / 抖音 玫红 —— 一眼分清来源 */
const PLAT = {
  bili: { label: 'B站', cls: 'border-bili-line bg-bili-soft text-bili', rail: 'var(--bili)' },
  dy: { label: '抖音', cls: 'border-dy-line bg-dy-soft text-dy', rail: 'var(--dy)' },
}

const Pill = ({ children, tone = 'neutral' }) => {
  const cls = tone === 'bili' || tone === 'dy' ? PLAT[tone].cls : 'border-zinc-200 bg-zinc-50 text-zinc-600'
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-[1px] text-[11px] font-medium leading-[17px] ${cls}`}>
      {children}
    </span>
  )
}

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-md border text-[13px] font-medium transition-colors
    ${small ? 'px-2.5 py-1' : 'px-3.5 py-1.5'}
    ${primary
      ? 'border-action bg-action text-white hover:brightness-110'
      : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900'}
    ${className}`}>
    {children}
  </button>
)

/* 卡片：左侧一根平台色细竖条 + hover 抬高，颜色只做「标识」不铺面 */
const ItemCard = ({ i, onClick }) => {
  const p = PLAT[i.platform]
  return (
    <button onClick={onClick}
      className="rail group relative flex h-full flex-col gap-2.5 overflow-hidden rounded-lg border border-zinc-200 bg-white p-4 pl-[18px] text-left transition-all hover:-translate-y-px hover:border-zinc-300 hover:shadow-[0_2px_12px_-6px_rgba(24,24,27,.18)]"
      style={{ '--rail': p.rail }}>
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{p.label}</Pill>
        <span className="font-mono text-[11px] text-zinc-500">{i.duration}</span>
      </div>
      <div className="text-[14px] font-medium leading-snug text-zinc-900">{i.title}</div>
      <div className="text-[12.5px] leading-relaxed text-zinc-600">{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-[1px] text-[11px] text-zinc-500">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-3 pt-1 text-[11px] text-zinc-500">
        <span>{i.author}</span><span>收藏 {i.added}</span>
      </div>
    </button>
  )
}

const Sec = ({ t, hint }) => (
  <div className="mb-3 flex items-center gap-3">
    <span className="whitespace-nowrap text-[11px] font-medium uppercase tracking-wider text-zinc-500">{t}</span>
    {hint && <span className="whitespace-nowrap text-[11px] text-zinc-400">{hint}</span>}
    <span className="h-px flex-1 bg-zinc-200" />
  </div>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-7 flex items-start justify-between gap-6">
    <div className="min-w-0">
      <h1 className="text-[19px] font-semibold leading-snug tracking-tight text-zinc-900">{t}</h1>
      <p className="mt-1 text-[13px] text-zinc-600">{sub}</p>
    </div>
    <div className="flex shrink-0 gap-2">{acts}</div>
  </div>
)

/* ---------------- 总览 ---------------- */

const STATS = [
  { k: '条目', v: 4, tone: 'neutral', Icon: Hash },
  { k: '已生成卡片', v: 4, tone: 'ok', Icon: Check },
  { k: '待处理', v: 0, tone: 'neutral', Icon: Clock },
]

function Index({ go }) {
  return (
    <>
      <Head t="总览" sub="4 条内容已入库 · 最近同步 2 小时前"
        acts={<><Btn>同步收藏夹</Btn><Btn primary><Sparkles size={13} />生成归纳</Btn></>} />

      <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STATS.map(({ k, v, tone, Icon }) => (
          <div key={k} className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-500">
              <Icon size={11} className={tone === 'ok' ? 'text-ok' : 'text-zinc-400'} />{k}
            </div>
            <div className={`mt-0.5 text-[22px] font-semibold leading-tight tabular-nums ${tone === 'ok' ? 'text-ok' : 'text-zinc-900'}`}>{v}</div>
          </div>
        ))}
      </div>

      <Sec t="最近入库" hint="左侧色条 = 来源平台" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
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
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <section className="mb-6">
            <Sec t="核心要点" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3 border-b border-zinc-100 py-2 last:border-0">
                  <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded bg-action-soft font-mono text-[10.5px] font-semibold text-action">{n + 1}</span>
                  <span className="text-[13px] leading-relaxed text-zinc-700">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-6">
            <Sec t="可执行步骤" />
            <ol>
              {item.steps.map((pt, n) => (
                <li key={n} className="flex gap-3 border-b border-zinc-100 py-2 last:border-0">
                  <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border border-zinc-200 bg-zinc-50 font-mono text-[10.5px] text-zinc-500">{n + 1}</span>
                  <span className="text-[13px] leading-relaxed text-zinc-700">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-6">
            <Sec t="容易踩的坑" />
            <ul className="space-y-1.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-md bg-run-soft px-2.5 py-1.5 text-[13px] leading-relaxed text-amber-800">
                  <AlertTriangle size={13} className="mt-1 shrink-0 text-run" /><span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="my-2 flex items-start gap-3 rounded-md border border-zinc-200 bg-white px-3 py-2.5">
                <Quote size={13} className="mt-0.5 shrink-0 text-zinc-300" />
                <div>
                  <span className="text-[13px] italic leading-relaxed text-zinc-700">{q.text}</span>
                  <span className="ml-2 rounded bg-zinc-100 px-1.5 py-[1px] font-mono text-[11px] not-italic text-zinc-600">{q.t}</span>
                </div>
              </figure>
            )) : <p className="text-[13px] text-zinc-400">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-zinc-200 text-[11.5px]"
            style={{ background: `linear-gradient(135deg, ${item.platform === 'bili' ? '#fdf2f8' : '#fff1f2'}, #fafafa)` }}>
            <span className="text-zinc-400">封面 / 代表帧</span>
            <span className="absolute bottom-2 right-2 rounded bg-white/90 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700">{item.duration}</span>
            <span className="absolute left-2 top-2"><Pill tone={item.platform}>{p.label}</Pill></span>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2">
            {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={`flex justify-between gap-3 py-1.5 text-[12px] ${n < arr.length - 1 ? 'border-b border-zinc-100' : ''}`}>
                <span className="text-zinc-500">{k}</span><span className="text-right text-zinc-800">{v}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white px-3.5 py-3">
            <div className="mb-2 text-[11px] uppercase tracking-wider text-zinc-500">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <span key={t} className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-[1px] text-[11px] text-zinc-600">{t}</span>)}
            </div>
          </div>

          <a href="#" className={`flex items-center justify-center gap-1.5 rounded-md border py-1.5 text-[13px] font-medium ${p.cls}`}>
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
      <div className="mb-5 flex gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
          className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-action focus:ring-2 focus:ring-action/15" />
        <Btn primary>搜索</Btn>
      </div>
      <div className="rounded-lg border border-zinc-200 bg-white px-4">
        {hits.length ? hits.map((i, n) => (
          <div key={i.id} className={`py-3 ${n < hits.length - 1 ? 'border-b border-zinc-100' : ''}`}>
            <div className="mb-1 flex items-center gap-2 text-[11px] text-zinc-500">
              <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
              <span className="font-mono">03:12</span><span>·</span><span>字幕</span>
            </div>
            <div className="text-[13.5px] font-medium text-zinc-900">{i.title}</div>
            <div className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-600">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : <div className="py-12 text-center text-[13px] text-zinc-400">没有匹配的内容</div>}
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3">
            <div className={`mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded text-[11px] font-semibold
              ${m.role === 'user' ? 'border border-zinc-200 bg-zinc-100 text-zinc-600' : 'bg-action text-white'}`}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-0.5 text-[13px] leading-relaxed text-zinc-800">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-2.5 text-[13px] leading-[1.8] text-zinc-700 last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {m.cites.map(c => (
                        <div key={c.n} className="flex items-baseline gap-2 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[12px]">
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-action">{c.n}</span>
                          <span className="truncate text-zinc-700">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-400">{c.t}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {m.cites.length === 0 && (
                    <div className="mt-2 flex items-center gap-2 rounded-md border border-dashed border-zinc-300 px-2.5 py-1.5 text-[12px] text-zinc-500">
                      <X size={11} className="text-bad" />无出处，说明资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div className="flex gap-2 pt-2">
          <input placeholder="追问…"
            className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-action focus:ring-2 focus:ring-action/15" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GROUP_HUES = ['g-violet', 'g-amber', 'g-emerald']

function OverviewPage() {
  return (
    <>
      <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>} />
      <div className="space-y-3">
        {GROUPS.map((g, n) => (
          <div key={g.name} className={`${GROUP_HUES[n % 3]} overflow-hidden rounded-lg border border-zinc-200 bg-white`}>
            <div className="flex flex-wrap items-center gap-2.5 border-b border-zinc-100 px-4 py-2.5"
              style={{ background: 'var(--g-soft)' }}>
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded font-mono text-[10.5px] font-bold text-white"
                style={{ background: 'var(--g)' }}>{n + 1}</span>
              <h3 className="text-[14px] font-semibold" style={{ color: 'var(--g)' }}>{g.name}</h3>
              <span className="ml-auto text-[11.5px] text-zinc-500">{g.ids.length} 条</span>
            </div>
            <div className="px-4 py-3">
              <p className="mb-2 text-[12.5px] leading-relaxed text-zinc-600">{g.one_line}</p>
              <p className="mb-2.5 flex items-start gap-1.5 rounded border-l-2 bg-run-soft px-2.5 py-1.5 text-[12px] leading-relaxed text-amber-800"
                style={{ borderColor: 'var(--run)' }}>
                <span className="shrink-0 font-medium">建议</span>{g.why}
              </p>
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <div key={id} className="flex items-center gap-2.5 border-b border-zinc-100 py-1.5 text-[12.5px] last:border-0">
                    <span className="w-4 shrink-0 font-mono text-[11px] text-zinc-400">{k + 1}</span>
                    <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                    <span className="truncate text-zinc-800">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-400">{i.duration}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { dot: 'text-ok', label: '完成', cls: 'text-zinc-500' },
  run: { dot: 'text-run', label: '运行中', cls: 'text-zinc-500' },
  fail: { dot: 'text-bad', label: '失败', cls: 'text-bad' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <div className="rounded-lg border border-zinc-200 bg-white px-4">
        {TASKS.map((t, n) => {
          const s = ST[t.s]
          return (
            <div key={n} className={`flex items-center gap-3 py-2.5 text-[13px] ${n < TASKS.length - 1 ? 'border-b border-zinc-100' : ''}`}>
              <CircleDot size={11} className={`shrink-0 ${s.dot}`} />
              <span className="min-w-0 flex-1 truncate text-zinc-800">{t.n}</span>
              <div className={`hidden h-[3px] w-[110px] shrink-0 overflow-hidden rounded-full sm:block ${t.s === 'fail' ? 'bg-bad-soft' : 'bg-zinc-100'}`}>
                <div className={`h-full ${t.s === 'fail' ? 'bg-bad' : t.s === 'run' ? 'bg-run' : 'bg-ok'}`} style={{ width: `${t.p}%` }} />
              </div>
              <span className={`w-[64px] shrink-0 text-right font-mono text-[11px] ${t.s === 'fail' ? 'text-bad' : 'text-zinc-500'}`}>{t.m}</span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
        <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-ok" />完成</span>
        <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-run" />运行中</span>
        <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 rounded-full bg-bad" />失败</span>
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
      <aside className="sticky top-0 flex h-screen w-[212px] shrink-0 flex-col border-r border-zinc-200 bg-white px-3 py-4">
        <div className="mb-5 flex items-center gap-2 px-2 text-[13px] font-semibold tracking-tight text-zinc-900">
          <span className="h-2 w-2 rounded-full bg-action" />收藏夹知识库
        </div>
        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setPage(key)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] transition-colors
                ${page === key ? 'bg-action-soft font-medium text-action' : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'}`}>
              <Icon size={14} />{label}
              {page === key && <ChevronRight size={12} className="ml-auto opacity-60" />}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1 px-2.5 text-[11px] leading-relaxed text-zinc-500">
          <div>4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1">网关 <i className="h-1.5 w-1.5 rounded-full bg-ok" /><span className="text-ok">在线</span></div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1140px] flex-1 px-8 pb-16 pt-7">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head t="条目" sub="共 4 条" acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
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
