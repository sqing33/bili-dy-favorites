import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  ChevronRight, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Plate, Rule, Btn, Sec, Head, Plat, Tag,
  MediaFrame, Bar, Emblem, Band, NavMark, FanMark, FanQuarter, FanBadge,
} from './components/deco.jsx'

const NAV = [
  { key: 'index', label: '总览', cap: 'I', Icon: LayoutDashboard },
  { key: 'items', label: '条目', cap: 'II', Icon: List },
  { key: 'search', label: '检索', cap: 'III', Icon: Search },
  { key: 'ask', label: '问答', cap: 'IV', Icon: MessageSquare },
  { key: 'overview', label: '归纳', cap: 'V', Icon: Layers },
  { key: 'tasks', label: '任务', cap: 'VI', Icon: RefreshCw },
]

const PLAT = { bili: 'B站', dy: '抖音' }
const pad = (n) => String(n).padStart(2, '0')

/* 提问序号（只数 user 消息） */
const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : c)) })()

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <Plate
    as="button"
    onClick={onClick}
    corners="sm"
    className="h-full text-left"
    bodyClass="flex flex-col gap-2.5 p-4"
  >
    <div className="flex items-center gap-2">
      <Plat p={i.platform} />
      <span className="text-[10.5px] tracking-[0.1em] text-cream-mute">{i.duration}</span>
      <ArrowRight
        size={13}
        className="ml-auto -translate-x-1 text-gold opacity-0 transition-all duration-150 group-hover/plate:translate-x-0 group-hover/plate:text-gold-hi group-hover/plate:opacity-100"
      />
    </div>
    <div className="text-[14px] font-normal leading-[1.6] tracking-[0.03em] text-cream">{i.title}</div>
    <div className="text-[12.5px] leading-[1.85] text-cream-dim">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
    </div>
    <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] tracking-[0.06em] text-cream-mute">
      <span>{i.author}</span>
      <span aria-hidden className="rule-dia tiny" />
      <span>{i.added}</span>
    </div>
  </Plate>
)

/* ---------------- 总览：bento 拼贴 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO */}
      <Plate className="mb-8" hi bodyClass="flex flex-col">
        <span aria-hidden className="fan-fill pointer-events-none absolute bottom-0 right-0 h-[212px] w-[248px]" />
        <span aria-hidden className="fan fan-soft pointer-events-none absolute bottom-0 right-0 h-[196px] w-[232px]" />
        <div className="relative flex flex-col gap-8 p-7 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center gap-3">
              <span aria-hidden className="rule-dia big" />
              <span className="deco-cap">Favorites Knowledge Base</span>
              <span className="dbl h-[4px] w-[88px] shrink-0" />
            </div>
            <h1 className="deco-h text-[30px] leading-[1.28] sm:text-[34px]">四段收藏，一页读完</h1>
            <p className="mt-4 max-w-[560px] text-[13px] leading-[1.9] text-cream-dim">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 text-[11px] tracking-[0.1em] text-cream-mute">最近同步 2 小时前</span>
            </div>
            <Rule className="mt-7 max-w-[560px]" />
          </div>
          <div className="hidden w-[176px] shrink-0 sm:block">
            <Emblem className="w-full" />
          </div>
        </div>
      </Plate>

      {/* BENTO：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Plate className="lg:flex-[2]" bodyClass="flex h-full flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="deco-cap">Latest / 最近入库</span>
            <span className="text-[10.5px] tracking-[0.18em] text-gold">01 / 04</span>
          </div>
          <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <MediaFrame h={206} platform={first.platform} duration={first.duration} />
            <div className="mt-4 text-[16.5px] font-light leading-[1.55] tracking-[0.04em] text-cream transition-colors duration-150 group-hover:text-gold-hi">
              {first.title}
            </div>
            <div className="mt-2 text-[12.5px] leading-[1.85] text-cream-dim">{first.summary}</div>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto text-[10.5px] tracking-[0.06em] text-cream-mute">{first.author} · {first.added}</span>
            </div>
          </button>
        </Plate>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 指标 */}
          <Plate bodyClass="flex h-full flex-col p-4">
            <div className="mb-2 deco-cap">Metrics / 指标</div>
            {[
              { k: '条目', v: '04', Icon: Hash },
              { k: '已生成卡片', v: '04', Icon: Check },
              { k: '待处理', v: '00', Icon: Clock },
            ].map(({ k, v, Icon }, n, arr) => (
              <div
                key={k}
                className={cn('flex items-center justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b bd-gold')}
              >
                <span className="flex items-center gap-2 text-[12px] tracking-[0.08em] text-cream-dim">
                  <Icon size={11} className="text-gold" />{k}
                </span>
                <span className="text-[24px] font-light leading-none tabular-nums tracking-[0.06em] text-gold-hi">{v}</span>
              </div>
            ))}
            <Rule className="mt-4" />
          </Plate>

          {/* 归纳摘要 */}
          <Plate
            as="button"
            onClick={() => go('overview')}
            className="flex-1 text-left"
            bodyClass="flex flex-col justify-between p-4"
          >
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <span className="deco-cap">Groups / 归纳</span>
                <ChevronRight size={14} className="text-gold transition-all duration-150 group-hover/plate:translate-x-0.5 group-hover/plate:text-gold-hi" />
              </div>
              <p className="text-[13px] leading-[1.85] text-cream-dim">
                已分成 <span className="text-[19px] font-light leading-none text-gold-hi">3</span> 组，重复度最高的一组建议先看第 2 条。
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              {['#c9a227', '#e8c766', '#f2ede1'].map((c, n) => (
                <span key={c} className="flex flex-1 items-center gap-1.5">
                  <span className="h-[6px] w-[6px] shrink-0 rotate-45" style={{ background: c, opacity: .85 }} />
                  <span className="h-px flex-1" style={{ background: c, opacity: n === 2 ? .3 : .45 }} />
                </span>
              ))}
            </div>
          </Plate>
        </div>
      </div>

      {/* 装饰带 + 图例条 */}
      <Plate className="mb-8" staticPlate bodyClass="flex flex-col">
        <Band className="h-[9px] w-full opacity-70" />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-3.5">
          <span className="deco-cap">Legend</span>
          <span className="flex items-center gap-2 text-[11.5px] tracking-[0.06em] text-cream-dim">
            <span className="h-[8px] w-[8px] rotate-45 bg-gold-hi" />B站来源
          </span>
          <span className="flex items-center gap-2 text-[11.5px] tracking-[0.06em] text-cream-dim">
            <span className="dia-hollow h-[8px] w-[8px] rotate-45" />抖音来源
          </span>
          <span className="flex items-center gap-2 text-[11.5px] tracking-[0.06em] text-cream-dim">
            <span className="rule-dia big" />关键数字
          </span>
          <span className="flex items-center gap-2 text-[11.5px] tracking-[0.06em] text-cream-dim">
            <FanMark className="h-[10px] w-[20px] text-gold" />放射扇形
          </span>
          <span className="ml-auto text-[10.5px] tracking-[0.14em] text-cream-mute">4 条 · 2 收藏夹</span>
        </div>
      </Plate>

      <Sec t="其余条目" cap="Rest" aside="点击进入详情" />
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
        t="条目" cap="II · Items"
        sub={`共 ${ITEMS.length} 条，按收藏时间倒序`}
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <Rule className="mb-5" />
      <div className="mb-5 flex items-center gap-3">
        <span className="deco-cap">{f === 'all' ? 'All' : f === 'bili' ? 'Bilibili' : 'Douyin'}</span>
        <span className="text-[11px] tracking-[0.14em] text-cream-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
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
  return (
    <>
      <Head
        t={item.title} size={26} cap={`Detail · ${PLAT[item.platform]} · ${item.duration}`}
        sub={item.summary}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" cap="Key Points" aside={`${pad(item.points.length)} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b bd-gold py-3 last:border-0">
                  <span className="mt-[2px] flex h-[20px] w-[20px] shrink-0 rotate-45 items-center justify-center border bd-gold-hi">
                    <span className="-rotate-45 text-[10.5px] leading-none text-gold-hi">{pad(n + 1)}</span>
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-cream-dim">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" cap="Steps" aside={`${pad(item.steps.length)} 步`} />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[9px] top-[24px] h-[calc(100%-24px)] w-px bg-[rgba(201,162,39,.32)]" />
                  )}
                  <span className="relative mt-[1px] flex h-[20px] w-[20px] shrink-0 rotate-45 items-center justify-center border bd-gold bg-face">
                    <span className="-rotate-45 text-[10px] leading-none text-cream-dim">{n + 1}</span>
                  </span>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-cream-dim">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" cap="Pitfalls" aside={`${pad(item.pitfalls.length)} 条`} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex items-start gap-2.5 border bd-gold bg-deep/40 px-3 py-2.5">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-gold-hi" />
                  <span className="text-[13px] leading-[1.75] text-cream-dim">{pt}</span>
                  <span className="ml-auto shrink-0 text-[9.5px] tracking-[0.16em] text-cream-mute">PIT-{pad(n + 1)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" cap="Quotes" aside={`${pad(item.quotes.length)} 条`} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative mb-3 border bd-gold bg-face-hi/50 px-5 py-4 last:mb-0">
                <span aria-hidden className="absolute left-0 top-0 h-full w-[2px] bg-gold-hi" />
                <FanQuarter className="pointer-events-none absolute right-0 top-0 h-[52px] w-[52px] text-gold opacity-75" />
                <blockquote className="relative text-[14px] leading-[1.9] tracking-[0.03em] text-cream">{q.text}</blockquote>
                <figcaption className="relative mt-2.5 text-[10.5px] tracking-[0.14em] text-cream-mute">— {q.t}</figcaption>
              </figure>
            )) : (
              <div className="border border-dashed bd-gold px-5 py-9 text-center">
                <span className="deco-cap">No Quote / 无金句</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Plate corners="sm" bodyClass="p-2.5">
            <MediaFrame h={132} platform={item.platform} duration={item.duration} />
          </Plate>

          <Plate corners="sm" bodyClass="px-4 py-1.5">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b bd-gold')}>
                <span className="tracking-[0.1em] text-cream-mute">{k}</span>
                <span className="text-right tracking-[0.06em] text-cream-dim">{v}</span>
              </div>
            ))}
            <Rule className="my-3" />
          </Plate>

          <Plate corners="sm" bodyClass="px-4 py-3">
            <div className="deco-cap mb-2.5">Tags / 标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </Plate>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 border bd-gold-hi py-2.5 text-[12.5px] tracking-[0.14em] text-cream-dim transition-colors duration-150 hover:bg-[rgba(201,162,39,.10)] hover:text-cream"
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
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head t="检索" cap="III · Search" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-5 flex gap-2.5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold" />
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="field w-full py-2.5 pl-9 pr-3 text-[12.5px] tracking-[0.06em]"
          />
        </div>
        <Btn primary className="px-6">搜索</Btn>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <span className="text-[11px] tracking-[0.16em] text-cream-mute">命中 {pad(hits.length)} 条</span>
        <Rule className="flex-1" />
      </div>

      <Plate staticPlate bodyClass="flex flex-col">
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b bd-gold')}>
              <div className="mb-1.5 flex items-center gap-2">
                <Plat p={i.platform} />
                <span className="text-[10.5px] tracking-[0.1em] text-cream-mute">03:12</span>
                <span aria-hidden className="rule-dia tiny" />
                <span className="text-[10.5px] tracking-[0.1em] text-cream-mute">字幕</span>
                <span className="ml-auto text-[10.5px] tracking-[0.14em] text-gold">IT-{pad(i.id)}</span>
              </div>
              <div className="text-[13.5px] font-normal leading-[1.6] tracking-[0.03em] text-cream">{i.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.85] text-cream-dim">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="my-5 border border-dashed bd-gold px-5 py-12 text-center">
              <span className="deco-cap">No Match / 无匹配</span>
            </div>
          )}
        </div>
        <Band className="h-[9px] w-full opacity-60" />
      </Plate>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" cap="IV · Ask" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div className={cn(
              'mt-0.5 flex h-[28px] w-[28px] shrink-0 rotate-45 items-center justify-center border',
              m.role === 'user' ? 'bd-gold bg-deep text-cream-dim' : 'bd-gold-hi bg-[rgba(201,162,39,.12)] text-gold-hi',
            )}>
              <span className="-rotate-45 text-[11px] font-medium leading-none">{m.role === 'user' ? 'Q' : 'A'}</span>
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Plate corners="sm" bodyClass="px-4 py-3">
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="deco-cap">Question</span>
                    <span className="rule-line r" />
                    <span className="text-[10px] tracking-[0.16em] text-gold">Q-{pad(QNO[n])}</span>
                  </div>
                  <p className="text-[13.5px] leading-[1.8] text-cream">{m.text}</p>
                </Plate>
              ) : (
                <Plate corners="sm" hi bodyClass="px-4 py-3.5">
                  <div className="mb-2.5 flex items-center gap-2">
                    <span className="deco-cap">Answer</span>
                    <span className="rule-line r" />
                    <span className="text-[10px] tracking-[0.16em] text-gold">引用 {pad(m.cites.length)} 条</span>
                  </div>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-cream-dim last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4">
                      <Rule className="mb-3" />
                      <div className="space-y-2">
                        {m.cites.map(c => (
                          <div
                            key={c.n}
                            className="group flex cursor-pointer items-center gap-2.5 border bd-gold bg-deep/45 px-3 py-2 text-[12px] transition-colors duration-150 hover:bd-gold-hi hover:bg-[rgba(201,162,39,.10)]"
                          >
                            <span className="flex h-[18px] w-[18px] shrink-0 rotate-45 items-center justify-center border bd-gold-hi">
                              <span className="-rotate-45 text-[10px] leading-none text-gold-hi">{c.n}</span>
                            </span>
                            <span className="truncate text-cream-dim">{c.title}</span>
                            <span className="ml-auto shrink-0 text-[10.5px] tracking-[0.1em] text-cream-mute">{c.t}</span>
                            <ChevronRight size={12} className="-mr-1 shrink-0 text-gold transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-gold-hi" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 border border-dashed bd-gold px-2.5 py-1.5">
                      <span aria-hidden className="dia-hollow h-[7px] w-[7px] rotate-45" />
                      <span className="text-[11px] tracking-[0.1em] text-cream-mute">无出处 · 资料里没有</span>
                    </div>
                  )}
                </Plate>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 pt-1">
          <input
            placeholder="继续追问…"
            className="field flex-1 px-3 py-2.5 text-[12.5px] tracking-[0.06em]"
          />
          <Btn primary className="px-6">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

/* 三档：金 / 亮金 / 米白 */
const GT = [
  { c: '#c9a227', lv: '高' },
  { c: '#e8c766', lv: '中' },
  { c: '#f2ede1', lv: '低' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" cap="V · Overview"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = GT[n % 3]
          return (
            <Plate key={g.name} staticPlate bodyClass="flex">
              <span aria-hidden className="w-[3px] shrink-0" style={{ background: h.c, opacity: .85 }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3.5 border-b bd-gold px-5 py-3">
                  {/* 组号 + 背后放射扇形 */}
                  <span className="relative flex h-[46px] w-[58px] shrink-0 items-center justify-center">
                    <FanBadge className="absolute inset-0 h-full w-full" style={{ color: h.c }} />
                    <span className="relative text-[26px] font-light leading-none tabular-nums" style={{ color: h.c }}>{n + 1}</span>
                  </span>
                  <h3 className="min-w-0 text-[15px] font-light leading-[1.5] tracking-[0.1em] text-cream">{g.name}</h3>
                  <span className="ml-auto shrink-0 text-[10.5px] tracking-[0.16em] text-cream-mute">{pad(g.ids.length)} 条</span>
                </div>
                <div className="px-5 py-4">
                  <p className="mb-3.5 text-[13px] leading-[1.85] text-cream-dim">{g.one_line}</p>
                  <p className="mb-4 flex gap-2.5 border bd-gold bg-deep/40 px-3 py-2.5 text-[12.5px] leading-[1.75] text-cream-dim">
                    <span
                      className="shrink-0 self-start border px-1.5 py-[1px] text-[10px] tracking-[0.14em]"
                      style={{ borderColor: h.c, color: h.c }}
                    >建议</span>
                    <span>{g.why}</span>
                  </p>
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className="flex items-center gap-2.5 border-b bd-gold py-2.5 text-[12.5px] last:border-0">
                        <span className="w-5 shrink-0 text-[10.5px] tracking-[0.1em] text-cream-mute">{pad(k + 1)}</span>
                        <Plat p={i.platform} />
                        <span className="truncate text-cream">{i.title}</span>
                        <span className="ml-auto shrink-0 text-[10.5px] tracking-[0.1em] text-cream-mute">{i.duration}</span>
                      </div>
                    )
                  })}
                  <div className="mt-3.5 flex items-center gap-3">
                    <span className="text-[10px] tracking-[0.2em] text-cream-mute">重复度 {h.lv}</span>
                    <span className="rule-line r" />
                  </div>
                </div>
              </div>
            </Plate>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const ST = {
  ok: { tone: 'ok', mark: 'bg-gold-hi', txt: 'text-cream-mute' },
  run: { tone: 'run', mark: 'dia-hollow-hi animate-glint', txt: 'text-gold-hi' },
  fail: { tone: 'fail', mark: 'dia-hollow', txt: 'text-cream-dim' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" cap="VI · Tasks" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        {[['完成', '02', '#c9a227'], ['运行中', '01', '#e8c766'], ['失败', '01', null]].map(([k, v, c]) => (
          <span key={k} className="flex items-center gap-2">
            <span
              className={cn('h-[9px] w-[9px] rotate-45', c ? '' : 'dia-hollow')}
              style={c ? { background: c } : undefined}
            />
            <span className="text-[12px] tracking-[0.08em] text-cream-dim">{k}</span>
            <span className="text-[13px] font-light text-gold-hi">{v}</span>
          </span>
        ))}
        <Rule className="ml-auto w-[220px]" />
      </div>

      <Plate staticPlate bodyClass="flex flex-col">
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3.5 py-3.5', n < TASKS.length - 1 && 'border-b bd-gold')}>
                <span className={cn('h-[11px] w-[11px] shrink-0 rotate-45', s.mark)} />
                <span className="min-w-0 flex-1 truncate text-[13px] tracking-[0.03em] text-cream">{t.n}</span>
                <span className="hidden shrink-0 text-[10px] tracking-[0.16em] text-cream-mute sm:block">T-{pad(n + 1)}</span>
                <div className="hidden w-[128px] shrink-0 sm:block"><Bar v={t.p} tone={s.tone} /></div>
                <span className={cn('w-[74px] shrink-0 text-right text-[10.5px] tracking-[0.1em]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
        <Band className="h-[9px] w-full opacity-60" />
      </Plate>

      <Plate className="mt-4" corners="sm" bodyClass="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Clock size={13} className="shrink-0 text-gold-hi" />
        <span className="text-[12.5px] leading-[1.7] text-cream-dim">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto text-[10px] tracking-[0.18em] text-cream-mute">Queue 04 / 04</span>
      </Plate>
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
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r bd-gold bg-deep px-3 py-5">
        <div className="mb-5 flex items-center gap-2.5 px-1.5">
          <span className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center border bd-gold-hi">
            <span aria-hidden className="absolute inset-[4px] border bd-gold" />
            <span className="h-[9px] w-[9px] rotate-45 bg-gold-hi" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-light tracking-[0.1em] text-cream">收藏夹知识库</span>
            <span className="deco-cap block">Deco · KB</span>
          </span>
        </div>
        <Band className="mb-5 h-[9px] w-full opacity-60" />

        <nav className="space-y-1">
          {NAV.map(({ key, label, cap, Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn(
                'relative flex w-full items-center gap-2.5 py-[8px] pl-[22px] pr-2.5 text-[13px] tracking-[0.1em] transition-colors duration-150',
                active(key) ? 'nav-on' : 'nav-off',
              )}
            >
              <NavMark on={active(key)} />
              <Icon size={14} className={active(key) ? 'text-gold-hi' : 'text-cream-mute'} />
              {label}
              <span className="ml-auto text-[9.5px] tracking-[0.16em] opacity-70">{cap}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <Rule className="mb-3.5" />
          <Plate corners="sm" bodyClass="px-2.5 py-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] tracking-[0.06em] text-cream-dim">4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-gold-hi">
                <span className="h-[6px] w-[6px] rotate-45 bg-gold-hi" />在线
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[9.5px] tracking-[0.16em] text-cream-mute">MMXXVI</span>
              <span className="rule-line r" />
            </div>
          </Plate>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-rise">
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
