import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Sparkles, Quote, ChevronRight,
  Hash, Check, Clock,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Win, Btn, Field, Plat, Tag, Sec, Head, Bar, MediaFrame, StatusMark,
  Slider, StatWell, LegendItem, AppleMark, MacFace, FolderIcon, pad,
} from './components/mac.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

/* 菜单栏：经典 Mac 顶栏，四个菜单当作快捷入口 */
const MENUS = [
  { label: '文件', key: 'tasks' },
  { label: '编辑', key: 'search' },
  { label: '视图', key: 'items' },
  { label: '特殊', key: 'overview' },
]

const WIN_TITLE = {
  index: '总览 — 收藏夹知识库',
  items: '条目 — 收藏夹知识库',
  item: '条目详情 — 收藏夹知识库',
  search: '检索 — 收藏夹知识库',
  ask: '问答 — 收藏夹知识库',
  overview: '归纳 — 收藏夹知识库',
  tasks: '任务 — 收藏夹知识库',
}

const PLAT = { bili: 'B站', dy: '抖音' }

/* 提问序号（只数 user 消息） */
const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : c)) })()

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <Win
    as="button"
    type="button"
    onClick={onClick}
    t={`条目 ${pad(i.id)}`}
    className="win-act h-full w-full text-left"
    bodyClass="flex flex-col gap-2.5 p-4"
  >
    <div className="flex items-center gap-2">
      <Plat p={i.platform} />
      <span className="font-mono text-[10.5px] text-ink-mute">{i.duration}</span>
      <ArrowRight
        size={13}
        className="ml-auto -translate-x-1 text-ink-mute opacity-0 transition-all duration-150 group-hover/win:translate-x-0 group-hover/win:opacity-100"
      />
    </div>
    <div className="text-[14px] font-bold leading-[1.55] text-ink">{i.title}</div>
    <div className="text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
    </div>
    <div className="mt-auto flex items-center gap-2 pt-2 font-mono text-[10.5px] text-ink-mute">
      <span>{i.author}</span>
      <span className="h-px w-3 bg-ink" />
      <span>{i.added}</span>
      <span className="ml-auto">{i.points.length} 要点</span>
    </div>
  </Win>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO：关于本收藏夹 */}
      <Win t="关于本收藏夹" on className="mb-5">
        <div className="flex flex-col gap-8 p-6 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="dither h-[10px] w-[10px] shrink-0 border border-ink" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">
                收藏夹知识库 / SYSTEM 1.0
              </span>
            </div>
            <h1 className="text-[34px] font-bold leading-[1.2] tracking-tight text-ink">四段收藏，一页读完</h1>
            <p className="mt-3.5 max-w-[560px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 font-mono text-[10.5px] text-ink-mute">最近同步 2 小时前</span>
            </div>
            <div className="mt-7 flex items-center gap-3">
              <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">磁盘</span>
              <span className="dither h-[12px] flex-1 border border-ink" />
              <span className="shrink-0 font-mono text-[9.5px] text-ink-mute">4 / 4 项已索引</span>
            </div>
          </div>
          <div className="hidden w-[196px] shrink-0 sm:block">
            <MacFace className="w-full" />
            <div className="mt-1.5 text-center font-mono text-[9px] tracking-[0.16em] text-ink-mute">
              MACINTOSH 128K
            </div>
          </div>
        </div>
      </Win>

      {/* BENTO：左侧大卡 + 右侧窄列 */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row">
        <Win t="最近入库" className="lg:flex-[2]" bodyClass="flex flex-col p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">最新一条 / LATEST</span>
            <span className="font-mono text-[10px] text-ink-mute">01 / 04</span>
          </div>
          <button type="button" onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <MediaFrame h={206} platform={first.platform} duration={first.duration} />
            <div className="mt-4 text-[16.5px] font-bold leading-[1.5] text-ink">{first.title}</div>
            <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto font-mono text-[10.5px] text-ink-mute">{first.author} · {first.added}</span>
            </div>
          </button>
        </Win>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          <Win t="指标" bodyClass="flex flex-col p-4">
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">状态 / METRICS</div>
            {[
              { k: '条目', v: '04', Icon: Hash },
              { k: '已生成卡片', v: '04', Icon: Check },
              { k: '待处理', v: '00', Icon: Clock },
            ].map(({ k, v, Icon }, n, arr) => (
              <div key={k} className={cn('flex items-center justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-ink')}>
                <span className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                  <Icon size={11} className="text-ink" />{k}
                </span>
                <span className="font-mono text-[24px] font-bold leading-none tabular-nums text-ink">{v}</span>
              </div>
            ))}
            <Slider v={62} label="队列" className="mt-4" />
          </Win>

          <Win
            as="button"
            type="button"
            onClick={() => go('overview')}
            t="归纳"
            className="win-act flex-1 text-left"
            bodyClass="flex flex-col justify-between p-4"
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">分组 / GROUPS</span>
                <ChevronRight size={14} className="text-ink-mute transition-transform duration-150 group-hover/win:translate-x-0.5" />
              </div>
              <p className="text-[13px] leading-[1.8] text-ink-soft">
                已分成 <span className="font-mono text-[19px] font-bold leading-none text-ink">3</span> 组，重复度最高的一组建议先看第 2 条。
              </p>
            </div>
            <div className="mt-4 flex gap-1.5">
              {['#000000', '#555555', '#000080'].map(c => (
                <span key={c} className="h-[10px] flex-1 border border-ink" style={{ background: c }} />
              ))}
            </div>
          </Win>
        </div>
      </div>

      {/* 控制板：图例条 */}
      <Win t="控制板" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-3.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">图例</span>
        <LegendItem sym={<span className="h-[10px] w-[10px] border border-ink bg-ink" />}>已入库条目</LegendItem>
        <LegendItem sym={<span className="dither h-[10px] w-[10px] border border-ink" />}>占位 / 未处理</LegendItem>
        <LegendItem sym={<span className="h-[10px] w-[10px] border border-ink bg-sel" />}>当前选中</LegendItem>
        <LegendItem sym={<span className="bev h-[10px] w-[10px]" />}>可点元素</LegendItem>
        <span className="ml-auto font-mono text-[10px] text-ink-mute">4 条 · 2 收藏夹 · 网关在线</span>
      </Win>

      <Sec t="其余条目" no="A-02" aside="点击进入详情" />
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
  const Opt = ({ k, label }) => (
    <button type="button" onClick={() => setF(k)} className="flex items-center gap-2 text-[12px] text-ink">
      <span className={cn('chk', f === k && 'chk-on')}>
        {f === k && <Check size={9} strokeWidth={3.6} />}
      </span>
      {label}
    </button>
  )
  return (
    <>
      <Head
        t="条目" code="SHEET 02 / ITEMS"
        sub={`共 ${ITEMS.length} 条，按收藏时间倒序`}
        acts={<Btn small onClick={() => setF('all')}>重置筛选</Btn>}
      />
      <Win t="筛选" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-7 gap-y-3 px-5 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">来源</span>
        <Opt k="all" label="全部" />
        <Opt k="bili" label="B站" />
        <Opt k="dy" label="抖音" />
        <span className="ml-auto font-mono text-[10.5px] tabular-nums text-ink-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
      </Win>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <Head
        t={item.title} size={25} code={`SHEET ${pad(item.id)} / DETAIL`}
        sub={item.summary}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-7">
            <Sec t="核心要点" no="01" aside={`${pad(item.points.length)} 条`} />
            <Win t="要点清单" bodyClass="px-4">
              <ol>
                {item.points.map((pt, n) => (
                  <li key={n} className={cn('flex gap-3.5 py-3', n < item.points.length - 1 && 'border-b border-ink')}>
                    <span className="bev mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center font-mono text-[10.5px] font-bold">
                      {pad(n + 1)}
                    </span>
                    <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Win>
          </section>

          <section className="mb-7">
            <Sec t="可执行步骤" no="02" aside={`${pad(item.steps.length)} 步`} />
            <Win t="步骤" bodyClass="px-4">
              <ol>
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-3.5 py-3">
                    {n < item.steps.length - 1 && (
                      <span aria-hidden className="absolute left-[9px] top-[32px] h-[calc(100%-32px)] w-px bg-ink" />
                    )}
                    <span className="bev relative mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center font-mono text-[10.5px]">
                      {n + 1}
                    </span>
                    <span className="pt-[2px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Win>
          </section>

          <section className="mb-7">
            <Sec t="容易踩的坑" no="03" aside={`${pad(item.pitfalls.length)} 条`} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="bev-in flex items-start gap-2.5 px-3 py-2.5">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-ink" />
                  <span className="text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                  <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">PIT-{pad(n + 1)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" no="04" aside={`${pad(item.quotes.length)} 条`} />
            {item.quotes.length ? item.quotes.map(q => (
              <Win key={q.text} t="摘录" className="mb-3 last:mb-0" bodyClass="relative px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-face-lo" fill="currentColor" />
                <blockquote className="relative text-[14px] leading-[1.9] text-ink">{q.text}</blockquote>
                <figcaption className="relative mt-2.5 flex items-center gap-2 font-mono text-[10.5px] text-ink-mute">
                  <span className="h-px w-5 bg-ink" />{q.t}
                </figcaption>
              </Win>
            )) : (
              <div className="dither border border-ink px-5 py-10 text-center">
                <span className="bg-face px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-ink">无金句 / NO QUOTE</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <Win t="封面" bodyClass="p-2.5">
            <MediaFrame h={128} platform={item.platform} duration={item.duration} />
          </Win>

          <Win t="元数据" bodyClass="px-4 py-1">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b border-ink')}>
                <span className="text-ink-mute">{k}</span>
                <span className="text-right font-mono text-ink-soft">{v}</span>
              </div>
            ))}
          </Win>

          <Win t="标签" bodyClass="px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </Win>

          <a href="#" className="bev btn btn-md w-full">
            <span className="btn-in">在原站打开 <ExternalLink size={12} /></span>
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const [sel, setSel] = useState(0)
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head t="检索" code="SHEET 03 / SEARCH" sub="中文子串匹配，结果为原文片段" />

      <Win t="查找" on className="mb-5" bodyClass="flex flex-wrap items-center gap-3 px-4 py-3.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-mute">关键词</span>
        <div className="relative min-w-[220px] flex-1">
          <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink" />
          <Field value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词" className="w-full pl-9" />
        </div>
        <Btn primary className="ml-2">搜索</Btn>
      </Win>

      <div className="mb-3 flex items-center gap-3">
        <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">命中 {pad(hits.length)} 条</span>
        <span className="dither h-[10px] w-[140px] border border-ink" />
        <span className="font-mono text-[10.5px] text-ink-mute">范围：标题 + 摘要 + 要点</span>
      </div>

      <Win t={`检索结果 — ${pad(hits.length)} 条`} bodyClass="space-y-2 p-2.5">
        {hits.length ? hits.map((i, n) => (
          <div
            key={i.id}
            onClick={() => setSel(n)}
            className={cn('lrow border border-ink px-3 py-2.5', sel === n && 'lrow-sel')}
          >
            <div className="flex items-center gap-2 font-mono text-[10.5px]">
              <Plat p={i.platform} />
              <span>03:12</span>
              <span className="h-px w-3 bg-current" />
              <span>字幕</span>
              <span className="ml-auto">IT-{pad(i.id)}</span>
            </div>
            <div className="mt-1.5 text-[13.5px] font-bold leading-[1.55]">{i.title}</div>
            <div className="mt-1 text-[12.5px] leading-[1.8]">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </div>
        )) : (
          <div className="dither border border-ink px-5 py-12 text-center">
            <span className="bg-face px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-ink">无匹配 / NO MATCH</span>
          </div>
        )}
      </Win>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" code="SHEET 04 / ASK" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <span className={cn(
              'bev mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center text-[11px] font-bold',
              m.role === 'ai' && 'bev-dark',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </span>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Win t={`提问 Q-${pad(QNO[n])}`} mono bodyClass="px-4 py-3">
                  <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </Win>
              ) : (
                <Win t={`回答 · 引用 ${pad(m.cites.length)} 条`} mono bodyClass="px-4 py-3.5">
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4">
                      <div className="mb-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-mute">出处 / REFERENCES</div>
                      <div className="space-y-1.5">
                        {m.cites.map(c => (
                          <div key={c.n} className="lrow flex items-center gap-2.5 border border-ink px-3 py-2 text-[12px]">
                            <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-ink bg-sel font-mono text-[10px] font-bold text-white">
                              {c.n}
                            </span>
                            <span className="truncate">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10.5px]">{c.t}</span>
                            <ChevronRight size={12} className="-mr-1 shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bev-in mt-4 inline-flex items-center gap-2 px-2.5 py-1.5">
                      <span className="dither h-[10px] w-[10px] shrink-0 border border-ink" />
                      <span className="font-mono text-[10.5px] tracking-[0.1em] text-ink">无出处 · 资料里没有</span>
                    </div>
                  )}
                </Win>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-3 pt-1">
          <Field placeholder="继续追问…" className="flex-1" />
          <Btn primary className="ml-1">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳：三档 黑 / 深灰 / 蓝 ---------------- */

const TIERS = [
  { c: '#000000', lv: '高' },
  { c: '#555555', lv: '中' },
  { c: '#000080', lv: '低' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" code="SHEET 05 / OVERVIEW"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn primary>导出 Markdown</Btn></>}
      />

      <Win t="分组档位" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-7 gap-y-2.5 px-5 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-mute">重复度</span>
        {TIERS.map(t => (
          <span key={t.lv} className="flex items-center gap-2">
            <span className="h-[12px] w-[12px] border border-ink" style={{ background: t.c }} />
            <span className="text-[11.5px] text-ink-soft">{t.lv}</span>
          </span>
        ))}
        <span className="ml-auto font-mono text-[10.5px] text-ink-mute">3 组 / 4 条</span>
      </Win>

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <Win key={g.name} t={`组 ${pad(n + 1)} — 重复度${t.lv}`} mono>
              <div className="flex">
                <span aria-hidden className="w-[4px] shrink-0" style={{ background: t.c }} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 border-b border-ink px-5 py-3">
                    <span
                      className="flex h-[20px] w-[20px] shrink-0 items-center justify-center border border-ink font-mono text-[11px] font-bold text-white"
                      style={{ background: t.c }}
                    >{n + 1}</span>
                    <h3 className="text-[15px] font-bold tracking-tight text-ink">{g.name}</h3>
                    <span className="ml-auto font-mono text-[10.5px] text-ink-mute">{pad(g.ids.length)} 条</span>
                  </div>
                  <div className="px-5 py-4">
                    <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                    <p className="bev-in mb-4 flex gap-2.5 px-3 py-2.5 text-[12.5px] leading-[1.75] text-ink-soft">
                      <span
                        className="shrink-0 border border-ink px-1.5 py-[1px] font-mono text-[10px] tracking-[0.1em] text-white"
                        style={{ background: t.c }}
                      >建议</span>
                      <span>{g.why}</span>
                    </p>
                    {g.ids.map((id, k) => {
                      const i = ITEMS.find(x => x.id === id)
                      return (
                        <div key={id} className="lrow flex items-center gap-2.5 border-b border-ink py-2.5 text-[12.5px] last:border-0">
                          <span className="w-5 shrink-0 font-mono text-[10.5px]">{pad(k + 1)}</span>
                          <Plat p={i.platform} />
                          <span className="truncate">{i.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[10.5px]">{i.duration}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </Win>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  return (
    <>
      <Head t="任务" code="SHEET 06 / TASKS" sub="队列 1 个运行中，1 个失败" acts={<Btn primary>重试失败</Btn>} />

      <Win t="队列概览" className="mb-5" bodyClass="flex flex-wrap items-center gap-4 px-5 py-3.5">
        <StatWell k="完成" v="02" />
        <StatWell k="运行中" v="01" />
        <StatWell k="失败" v="01" />
        <div className="min-w-[180px] flex-1">
          <Slider v={62} label="总进度" />
        </div>
      </Win>

      <Win t="任务队列 — 04" mono bodyClass="px-4">
        {TASKS.map((t, n) => (
          <div key={n} className={cn('flex items-center gap-3.5 py-3.5', n < TASKS.length - 1 && 'border-b border-ink')}>
            <StatusMark s={t.s} />
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
            <span className="hidden shrink-0 font-mono text-[10px] text-ink-mute sm:block">T-{pad(n + 1)}</span>
            <div className="hidden w-[128px] shrink-0 sm:block"><Bar v={t.p} tone={t.s} /></div>
            <span className="w-[74px] shrink-0 text-right font-mono text-[10.5px] text-ink-soft">{t.m}</span>
          </div>
        ))}
      </Win>

      <Win t="备注" className="mt-4" bodyClass="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Clock size={13} className="shrink-0 text-ink" />
        <span className="text-[12.5px] leading-[1.7] text-ink-soft">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-mute">QUEUE 04 / 04</span>
      </Win>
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
    <div className="min-h-screen">
      {/* 菜单栏 */}
      <div className="menubar sticky top-0 z-30">
        <span className="mitem"><AppleMark /></span>
        {MENUS.map(m => (
          <button key={m.key} type="button" onClick={() => go(m.key)}
            className={cn('mitem', page === m.key && 'mitem-on')}>{m.label}</button>
        ))}
        <span className="ml-auto flex items-center gap-2.5 px-3 font-mono text-[10.5px] tracking-[0.1em] text-ink">
          <span className="dither h-[9px] w-[9px] shrink-0 border border-ink" />
          4 条 · 2 收藏夹
          <span className="animate-blink">▮</span>
        </span>
      </div>

      <div className="flex">
        <aside className="sticky top-[26px] h-[calc(100vh-26px)] w-[216px] shrink-0 px-3 py-4">
          <Win t="收藏夹" on className="h-full" bodyClass="flex flex-col p-2.5">
            <div className="mb-3.5 flex items-center gap-2.5 px-1">
              <FolderIcon size={26} />
              <span className="min-w-0">
                <span className="block text-[12.5px] font-bold leading-tight text-ink">收藏夹知识库</span>
                <span className="block font-mono text-[9px] tracking-[0.12em] text-ink-mute">SYSTEM 1.0</span>
              </span>
            </div>

            <nav className="space-y-0.5">
              {NAV.map(({ key, label, Icon, no }) => (
                <button key={key} type="button" onClick={() => setPage(key)}
                  className={cn('navrow', active(key) && 'navrow-on')}>
                  <span className="font-mono text-[9.5px] tracking-[0.1em] opacity-70">{no}</span>
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </nav>

            <div className="mt-auto space-y-2.5 pt-4">
              <div className="bev-in px-2.5 py-2">
                <div className="flex items-center justify-between text-[11.5px] text-ink-soft">
                  <span>4 条 · 2 收藏夹</span>
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink">
                    <span className="h-[7px] w-[7px] bg-ink" />在线
                  </span>
                </div>
                <Slider v={62} label="队列" className="mt-2.5" />
              </div>
              <div className="flex items-center gap-2 px-1 font-mono text-[9px] tracking-[0.12em] text-ink-mute">
                <span className="dither h-[8px] flex-1 border border-ink" />
                812K 可用
              </div>
            </div>
          </Win>
        </aside>

        <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-16 pt-4">
          <Win key={page} t={WIN_TITLE[page]} on className="animate-winopen min-h-[calc(100vh-106px)]" bodyClass="px-7 py-6">
            {page === 'index' && <Index go={go} />}
            {page === 'items' && <ItemsPage go={go} />}
            {page === 'item' && <Item item={item} back={() => setPage('items')} />}
            {page === 'search' && <SearchPage />}
            {page === 'ask' && <AskPage />}
            {page === 'overview' && <OverviewPage />}
            {page === 'tasks' && <TasksPage />}
          </Win>
        </main>
      </div>
    </div>
  )
}
