import React, { useEffect, useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, Play, Check, Clock, Quote, ChevronRight, AlertTriangle,
  Sparkles, Send, ArrowUpRight, FileDown,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  GlowCard, TubeFrame, TubeUnderline, TubeTick, HandLine, HandArrow,
  Btn, Plat, Tag, Sec, Head, Field, Bar, OpenSign, TONE, glowStyle,
} from './components/neon.jsx'
import { HeroTram, SignGlyph } from './components/art.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const SERIF = '"Noto Serif CJK SC","Source Han Serif SC","Songti SC",serif'

const PLAT_NAME = { bili: 'B站', dy: '抖音' }

function byId(id) {
  return ITEMS.find((i) => i.id === id)
}

/* ============================================================
   总览：hero 招牌 + 大卡 / 窄列 bento + 底部三列
   ============================================================ */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  const stats = [
    { label: '条目', value: ITEMS.length, rgb: TONE.cyan.rgb, core: TONE.cyan.core },
    { label: '已生成卡片', value: ITEMS.length, rgb: TONE.pink.rgb, core: TONE.pink.core },
    { label: '待处理', value: 0, rgb: TONE.frost.rgb, core: '#b9bacb' },
  ]

  return (
    <>
      {/* hero：整块招牌，粉灯全亮，街角电车为青色副光 */}
      <section className="sign-card relative mb-8 rounded-[18px] px-8 py-9">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px]">
          <div
            className="absolute -right-24 -top-32 h-[360px] w-[360px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,95,162,.16), transparent 70%)' }}
          />
          <div
            className="absolute -left-24 bottom-0 h-[260px] w-[340px]"
            style={{ background: 'radial-gradient(circle, rgba(77,225,255,.08), transparent 70%)' }}
          />
        </div>
        <TubeFrame tone="pink" strength={0.95} />
        <div className="relative z-10 flex items-center gap-8">
          <div className="min-w-0 max-w-[590px]">
            <div className="mb-3 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.26em] text-neon-pink/90">
              <span aria-hidden className="inline-block h-px w-7 bg-neon-pink/60 shadow-[0_0_6px_rgba(255,95,162,.8)]" />
              深夜收藏 · COLLECTION
            </div>
            <h1 className="neon-title text-[34px] font-semibold leading-[1.24] tracking-[0.03em] text-frost-100 sm:text-[40px]">
              四段收藏，<br />
              <span className="text-[#ffe0ec]">一页读完</span>
            </h1>
            <TubeUnderline tone="pink" className="mt-3 w-[168px]" strength={1.2} />
            <p className="mt-4 max-w-[540px] text-[13.5px] leading-[1.9] text-frost-300">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} /> 直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-2 font-mono text-[10px] tracking-[0.1em] text-frost-500">
                最近同步 2 小时前
              </span>
            </div>
          </div>
          <div className="ml-auto hidden shrink-0 lg:block">
            <HeroTram />
          </div>
        </div>
      </section>

      {/* bento：左大卡 + 右窄列 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <GlowCard tone="pink" corner="tl" className="min-w-0 lg:flex-[2]">
          <div className="flex h-full flex-col p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-frost-400">
                最近入库 <span className="ml-1 font-mono text-[9.5px] tracking-[0.14em] text-frost-600">LATEST</span>
              </span>
              <span className="font-mono text-[10px] tracking-[0.12em] text-frost-600">01 / 04</span>
            </div>
            <button
              type="button"
              onClick={() => go('item', first.id)}
              className="group flex flex-1 flex-col text-left"
            >
              <div className="sign-thumb relative mb-4 flex h-[210px] items-center justify-center overflow-hidden rounded-xl">
                <HeroTram className="w-[252px] opacity-60 transition-opacity duration-500 group-hover:opacity-80" />
                <span className="absolute left-3 top-3"><Plat p={first.platform} /></span>
                <span className="absolute right-3 top-3 font-mono text-[9.5px] tracking-[0.16em] text-frost-500">REEL 01</span>
                <span className="absolute bottom-3 right-3 rounded bg-night-950/80 px-1.5 py-[1px] font-mono text-[10px] text-frost-400">
                  {first.duration}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-neon-pink/60 bg-night-950/50 text-[#ffdbeb] shadow-[0_0_22px_-4px_rgba(255,95,162,.6)] transition-transform duration-300 group-hover:scale-110">
                  <Play size={16} fill="currentColor" className="ml-0.5" />
                </span>
              </div>
              <div className="flex items-start gap-2">
                <h2 className="text-[16px] font-medium leading-[1.55] text-frost-100 transition-colors duration-200 group-hover:text-[#ffe0ec]">
                  {first.title}
                </h2>
                <ArrowUpRight
                  size={15}
                  className="mt-1 shrink-0 text-frost-600 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-neon-pink"
                />
              </div>
              <p className="mt-1.5 text-[12.5px] leading-[1.8] text-frost-400">{first.summary}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {first.tags.map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
              <div className="mt-auto flex items-center gap-2 pt-3 font-mono text-[10px] tracking-[0.05em] text-frost-500">
                <span>{first.author}</span>
                <span className="text-frost-700">·</span>
                <span>{first.added}</span>
                <span className="ml-auto text-frost-600">4 条 · 2 收藏夹</span>
              </div>
            </button>
          </div>
        </GlowCard>

        <div className="flex flex-col gap-3 lg:w-[324px] lg:shrink-0">
          <GlowCard tone="cyan" corner="tr">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-frost-400">收藏统计</span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-frost-600">LIVE</span>
              </div>
              <div className="mt-2">
                {stats.map((s, i) => (
                  <div key={s.label}>
                    {i > 0 && <HandLine className="my-0.5" />}
                    <div className="flex items-baseline justify-between py-1">
                      <span className="text-[11.5px] text-frost-500">{s.label}</span>
                      <span
                        className="font-mono text-[22px] font-semibold leading-none tabular-nums"
                        style={{ color: s.core, textShadow: `0 0 16px rgba(${s.rgb},.32)` }}
                      >
                        {s.value}
                        <span className="ml-1 text-[10px] font-normal text-frost-600">条</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </GlowCard>

          <GlowCard tone="amber" corner="bl" className="flex-1">
            <button
              type="button"
              onClick={() => go('overview')}
              className="group flex h-full w-full flex-col justify-between p-4 text-left"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-frost-400">
                    归纳 / CLUSTERS
                  </span>
                  <ChevronRight
                    size={13}
                    className="text-frost-600 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-neon-amber"
                  />
                </div>
                <p className="mt-2 text-[12.5px] leading-[1.8] text-frost-300">
                  已分成 <span className="text-[#fff1c9]">3 组</span>。重复度最高的「AI 做游戏」建议从第 2 条看起。
                </p>
                <div className="mt-3 space-y-1.5">
                  {GROUPS.map((g, i) => {
                    const tone = i === 0 ? TONE.cyan : i === 1 ? TONE.pink : TONE.amber
                    return (
                      <div key={g.name} className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="h-[3px] w-[3px] shrink-0 rounded-full"
                          style={{ background: tone.solid, boxShadow: `0 0 6px rgba(${tone.rgb},.7)` }}
                        />
                        <span className="truncate text-[11px] text-frost-500">{g.name}</span>
                        <span className="ml-auto font-mono text-[10px] text-frost-600">{g.ids.length}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <HandArrow tone="amber" className="h-9 w-[96px] opacity-80" />
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-frost-600">VIEW ALL</span>
              </div>
            </button>
          </GlowCard>
        </div>
      </div>

      <Sec t="其余条目" aside="MORE SIGNS" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((it) => (
          <ItemCard key={it.id} item={it} onClick={() => go('item', it.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 条目卡 ---------------- */
function ItemCard({ item, onClick }) {
  const tone = item.platform === 'bili' ? 'pink' : 'cyan'
  return (
    <GlowCard
      tone={tone}
      corner={tone === 'pink' ? 'tl' : 'tr'}
      className="h-full transition-transform duration-300 hover:-translate-y-[2px]"
    >
      <button type="button" onClick={onClick} className="flex h-full w-full flex-col gap-2 p-4 text-left">
        <div className="flex items-center gap-2">
          <Plat p={item.platform} />
          <span className="font-mono text-[10px] tracking-[0.08em] text-frost-500">{item.duration}</span>
          <ArrowUpRight
            size={14}
            className="ml-auto text-frost-600 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-frost-300"
          />
        </div>
        <div className="text-[13.5px] font-medium leading-[1.6] text-frost-100 transition-colors duration-200 group-hover:text-[#ffe0ec]">
          {item.title}
        </div>
        <div className="text-[12.5px] leading-[1.75] text-frost-400">{item.summary}</div>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-2.5 font-mono text-[10px] tracking-[0.04em] text-frost-500">
          <span>{item.author}</span>
          <span className="text-frost-700">·</span>
          <span>{item.added}</span>
        </div>
      </button>
    </GlowCard>
  )
}

/* ---------------- 条目列表页 ---------------- */
function ItemsPage({ go }) {
  return (
    <>
      <Head
        t="条目"
        sub="四条收藏，全部转成可读卡片。点击任意卡片进入详情。"
        acts={(
          <>
            <Btn small>全部</Btn>
            <Btn small>B站</Btn>
            <Btn small>抖音</Btn>
          </>
        )}
      />
      <Sec t="全部条目" aside="04 ITEMS" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((it) => (
          <ItemCard key={it.id} item={it} onClick={() => go('item', it.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 详情页 ---------------- */
function ItemPage({ id, go }) {
  const item = byId(id) || ITEMS[0]

  return (
    <>
      <Head
        t={item.title}
        sub={item.summary}
        acts={(
          <Btn small onClick={() => go('items')}>
            <ChevronRight size={12} className="rotate-180" /> 返回
          </Btn>
        )}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside="POINTS" />
            <ol>
              {item.points.map((p, i) => (
                <li key={i} className="flex gap-3 border-b border-frost-200/5 py-2.5 last:border-0">
                  <span
                    className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[5px] bg-neon-pink/10 font-mono text-[10px] font-bold text-[#ffdbeb]"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(255,95,162,.35), 0 0 12px -5px rgba(255,95,162,.7)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13.5px] leading-[1.8] text-frost-300">{p}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside="STEPS" tone="cyan" />
            <ol>
              {item.steps.map((s, i) => (
                <li key={i} className="relative flex gap-3 pb-3.5 last:pb-0">
                  {i < item.steps.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute left-[9px] top-[22px] h-[calc(100%-18px)] w-px bg-gradient-to-b from-neon-cyan/30 via-frost-200/10 to-transparent"
                    />
                  )}
                  <span className="relative z-[1] mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-night-900 font-mono text-[9.5px] text-frost-400 shadow-[inset_0_0_0_1px_rgba(216,216,226,.14)]">
                    {i + 1}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-frost-300">{s}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside="PITFALLS" tone="amber" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((p, i) => (
                <li
                  key={i}
                  className="flex gap-2.5 rounded-lg border border-neon-amber/25 bg-neon-amber/5 px-3.5 py-2.5"
                >
                  <AlertTriangle size={14} className="mt-[3px] shrink-0 text-neon-amber" />
                  <span className="text-[12.5px] leading-[1.8] text-[#f1e2b7]">{p}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="QUOTES" />
            {item.quotes.length === 0 ? (
              <p className="rounded-lg border border-dashed border-frost-200/10 px-3.5 py-3 text-[12.5px] text-frost-500">
                这条内容没有可引用的原句。
              </p>
            ) : (
              <div className="space-y-3">
                {item.quotes.map((q, i) => (
                  <figure
                    key={i}
                    className="relative overflow-hidden rounded-xl bg-white/5 px-5 py-4 shadow-[inset_0_0_0_1px_rgba(216,216,226,.06)]"
                  >
                    <span
                      aria-hidden
                      className="absolute bottom-4 left-0 top-4 w-[2px] rounded-full bg-neon-pink/70 shadow-[0_0_12px_rgba(255,95,162,.55)]"
                    />
                    <Quote
                      aria-hidden size={26}
                      className="absolute right-4 top-3 text-frost-200/10" fill="currentColor" strokeWidth={0}
                    />
                    <blockquote
                      className="relative max-w-[88%] text-[14px] italic leading-[1.9] text-frost-300"
                      style={{ fontFamily: SERIF }}
                    >
                      “{q.text}”
                    </blockquote>
                    <figcaption className="mt-2 font-mono text-[10.5px] tracking-[0.1em] text-frost-500">
                      — {q.t}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* 右栏 */}
        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <GlowCard tone="cyan" corner="tl">
            <div className="sign-thumb relative flex aspect-video items-center justify-center overflow-hidden rounded-[12px]">
              <HeroTram className="w-[200px] opacity-60" />
              <span className="absolute left-3 top-3"><Plat p={item.platform} /></span>
              <span className="absolute bottom-3 right-3 rounded bg-night-950/80 px-1.5 py-[1px] font-mono text-[10px] text-frost-400">
                {item.duration}
              </span>
            </div>
          </GlowCard>

          <GlowCard tone="pink" corner="tr">
            <div className="p-4">
              <div className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-frost-400">条目信息</div>
              <dl className="space-y-2 text-[11.5px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-frost-500">平台</dt>
                  <dd><Plat p={item.platform} /></dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-frost-500">作者</dt>
                  <dd className="text-frost-300">{item.author}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-frost-500">时长</dt>
                  <dd className="font-mono text-[10.5px] text-frost-300">{item.duration}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-frost-500">收藏于</dt>
                  <dd className="font-mono text-[10.5px] text-frost-300">{item.added}</dd>
                </div>
              </dl>
            </div>
          </GlowCard>

          <GlowCard tone="cyan" corner="bl">
            <div className="p-4">
              <div className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-frost-400">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </GlowCard>

          <button
            type="button"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-neon-pink/40 bg-neon-pink/5 px-3 py-2 text-[11.5px] text-[#ffc7de] transition-all duration-200 hover:border-neon-pink/60 hover:bg-neon-pink/10 hover:shadow-[0_0_18px_-6px_rgba(255,95,162,.5)]"
          >
            <ExternalLink size={12} /> 在原站打开
          </button>
          <p className="px-1 font-mono text-[9.5px] leading-[1.7] tracking-[0.06em] text-frost-600">
            SOURCE · {PLAT_NAME[item.platform]} / {item.duration}
          </p>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索页 ---------------- */
function Highlight({ text, q }) {
  if (!q) return <>{text}</>
  const idx = text.toLowerCase().indexOf(q.toLowerCase())
  if (idx < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark className="neon-mark">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  )
}

function SearchPage() {
  const [q, setQ] = useState('显存')
  const needle = q.trim().toLowerCase()
  const hits = ITEMS.filter((it) => {
    if (!needle) return true
    return [it.title, it.summary, it.author, ...it.tags, ...it.points]
      .join(' ')
      .toLowerCase()
      .includes(needle)
  })

  return (
    <>
      <Head
        t="检索"
        sub="中文子串匹配，定位到卡片与原文片段；命中的词会亮起来。"
        acts={<span className="font-mono text-[10px] tracking-[0.12em] text-frost-600">INDEX · 04 CARDS</span>}
      />
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mb-6 flex items-center gap-2"
      >
        <Field
          icon={<Search size={14} />}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜标题、标签或正文要点"
        />
        <Btn primary type="submit">搜索</Btn>
      </form>

      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11.5px] text-frost-400">
          找到 <span className="font-mono text-frost-200">{hits.length}</span> 条
          <span className="ml-2 text-frost-600">· 检索范围：标题 / 摘要 / 要点</span>
        </span>
        <span className="font-mono text-[10px] tracking-[0.1em] text-frost-600">SUBSTRING MATCH</span>
      </div>

      <GlowCard tone="pink" corner="tl">
        <div className="px-5 py-1">
          {hits.map((h) => (
            <div
              key={h.id}
              className="sign-row -mx-2 flex items-start gap-3 rounded-md border-b border-frost-200/5 px-2 py-3.5 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Plat p={h.platform} />
                  <span className="font-mono text-[10px] text-frost-600">{h.duration}</span>
                  <span className="font-mono text-[10px] text-frost-600">字幕</span>
                  <span className="ml-auto font-mono text-[10px] text-frost-600">{h.added}</span>
                </div>
                <div className="mt-1.5 text-[13.5px] font-medium leading-[1.6] text-frost-200">{h.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.8] text-frost-400">
                  <Highlight text={h.summary} q={q.trim()} />
                </div>
              </div>
              <ChevronRight size={14} className="mt-2 shrink-0 text-frost-600" />
            </div>
          ))}
          {hits.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="h-[5px] w-[5px] rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,95,162,.8)]" />
              <p className="text-[13px] text-frost-300">没有匹配的卡片。</p>
              <p className="text-[12px] text-frost-500">试试更短的关键词，比如「雾」或「游戏」。</p>
            </div>
          )}
        </div>
      </GlowCard>
    </>
  )
}

/* ---------------- 问答页 ---------------- */
function AskPage() {
  return (
    <>
      <Head
        t="问答"
        sub="答案只依据你的收藏；每条都带出处，没有依据时会直接说没有。"
        acts={<span className="font-mono text-[10px] tracking-[0.12em] text-frost-600">ASK · LOCAL ONLY</span>}
      />
      <div className="max-w-[780px]">
        <div className="space-y-5">
          {ASK.map((m, i) => m.role === 'user' ? (
            <div key={i} className="flex gap-3">
              <span className="mt-0.5 flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[6px] bg-night-800 font-mono text-[10px] text-frost-400 shadow-[inset_0_0_0_1px_rgba(216,216,226,.12)]">
                我
              </span>
              <div className="min-w-0 flex-1 pt-[1px]">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="text-[11px] font-medium text-frost-300">你</span>
                  <span className="font-mono text-[9.5px] tracking-[0.1em] text-frost-600">QUESTION</span>
                </div>
                <p className="text-[13.5px] leading-[1.85] text-frost-200">{m.text}</p>
              </div>
            </div>
          ) : (
            <GlowCard key={i} tone="pink" corner="tl" className="p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <span
                  className="flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-neon-pink/10 font-mono text-[10px] font-bold text-[#ffdbeb]"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(255,95,162,.4), 0 0 14px -4px rgba(255,95,162,.7)' }}
                >
                  AI
                </span>
                <span className="text-[11px] font-medium tracking-[0.04em] text-frost-300">收藏问答</span>
                <span className="ml-auto font-mono text-[9.5px] tracking-[0.12em] text-frost-600">
                  {m.cites.length > 0 ? `${m.cites.length} CITATIONS` : 'NO SOURCE'}
                </span>
              </div>
              <div className="space-y-2.5">
                {m.paras.map((p, j) => (
                  <p key={j} className="text-[13.5px] leading-[1.9] text-frost-300">{p}</p>
                ))}
              </div>
              {m.cites.length > 0 ? (
                <div className="mt-3 space-y-1.5">
                  {m.cites.map((c) => (
                    <div
                      key={c.n}
                      className="sign-row flex items-center gap-2.5 rounded-md px-2 py-1.5 shadow-[inset_0_0_0_1px_rgba(216,216,226,.09)] hover:shadow-[inset_0_0_0_1px_rgba(255,95,162,.28)]"
                    >
                      <span
                        className="flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[4px] bg-neon-pink/10 font-mono text-[9.5px] text-[#ffc7de]"
                        style={{ boxShadow: 'inset 0 0 0 1px rgba(255,95,162,.35)' }}
                      >
                        {c.n}
                      </span>
                      <span className="truncate text-[11.5px] text-frost-300">{c.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10px] text-frost-500">{c.t}</span>
                      <ChevronRight size={11} className="shrink-0 text-frost-600" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-2 rounded-md border border-dashed border-frost-200/15 px-2.5 py-2 text-[11.5px] text-frost-500">
                  <span aria-hidden className="h-[5px] w-[5px] rounded-full bg-frost-600" />
                  无出处 · 资料里没有
                </div>
              )}
            </GlowCard>
          ))}
        </div>

        <div className="mt-7 flex items-center gap-2">
          <Field
            icon={<MessageSquare size={14} />}
            placeholder="继续追问，比如「塔防的波次怎么配」"
          />
          <Btn primary>
            <Send size={12} /> 发送
          </Btn>
        </div>
        <p className="mt-2.5 pl-1 font-mono text-[9.5px] tracking-[0.1em] text-frost-600">
          ANSWERS CITE YOUR LIBRARY · NO OUTSIDE SOURCES
        </p>
      </div>
    </>
  )
}

/* ---------------- 归纳页 ---------------- */
function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组：同一主题的放一块，并给出一条建议。"
        acts={(
          <>
            <Btn small><RefreshCw size={11} /> 重新生成</Btn>
            <Btn small><FileDown size={11} /> 导出 Markdown</Btn>
          </>
        )}
      />
      <div className="space-y-3.5">
        {GROUPS.map((g, gi) => {
          const toneName = gi === 0 ? 'pink' : gi === 1 ? 'cyan' : 'amber'
          const t = TONE[toneName]
          return (
            <GlowCard key={g.name} tone={toneName} corner={gi === 1 ? 'tr' : 'tl'}>
              <div
                className="flex items-center gap-2.5 rounded-t-xl border-b border-frost-200/5 px-5 py-3"
                style={{ background: `linear-gradient(90deg, rgba(${t.rgb},.10), transparent 72%)` }}
              >
                <span
                  className="flex h-[20px] w-[20px] items-center justify-center rounded-[5px] bg-night-950/40 font-mono text-[10.5px] font-bold"
                  style={{
                    color: t.core,
                    boxShadow: `inset 0 0 0 1px rgba(${t.rgb},.42), 0 0 12px -3px rgba(${t.rgb},.5)`,
                  }}
                >
                  {gi + 1}
                </span>
                <h3 className="text-[14px] font-semibold tracking-[0.01em]" style={{ color: t.core }}>{g.name}</h3>
                <span className="ml-auto font-mono text-[10px] tracking-[0.08em] text-frost-500">{g.ids.length} 条</span>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[13px] leading-[1.8] text-frost-300">{g.one_line}</p>
                <div className="mt-2.5 mb-3 flex items-start gap-2 rounded-r-md border-l-2 border-neon-amber/60 bg-neon-amber/5 py-2 pl-3 pr-2">
                  <span className="mt-1.5 h-[4px] w-[4px] shrink-0 rounded-full bg-neon-amber shadow-[0_0_6px_rgba(255,207,92,.8)]" />
                  <span className="text-[12px] leading-[1.8] text-[#f1e2b7]">
                    <span className="font-medium text-neon-amber/90">建议 · </span>{g.why}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {g.ids.map((id) => {
                    const it = byId(id)
                    if (!it) return null
                    return (
                      <div
                        key={id}
                        className="sign-row -mx-2 flex items-center gap-2.5 rounded-md px-2 py-1.5"
                      >
                        <span
                          aria-hidden
                          className="h-[3px] w-[3px] shrink-0 rounded-full"
                          style={{ background: t.solid, boxShadow: `0 0 6px rgba(${t.rgb},.7)` }}
                        />
                        <span className="truncate text-[12px] text-frost-300">{it.title}</span>
                        <span className="ml-auto shrink-0"><Plat p={it.platform} /></span>
                        <span className="shrink-0 font-mono text-[10px] text-frost-600">{it.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </GlowCard>
          )
        })}
      </div>
      <p className="mt-4 pl-1 font-mono text-[9.5px] tracking-[0.1em] text-frost-600">
        GENERATED 2026-11-20 14:02 · 4 CARDS / 3 GROUPS
      </p>
    </>
  )
}

/* ---------------- 任务页 ---------------- */
const ST = {
  ok: {
    label: '完成', tone: 'cyan',
    dotClass: 'bg-neon-cyan shadow-[0_0_8px_rgba(77,225,255,.9)]',
    textClass: 'text-[#c9f5ff]',
  },
  run: {
    label: '运行中', tone: 'amber',
    dotClass: 'bg-neon-amber shadow-[0_0_8px_rgba(255,207,92,.9)]',
    textClass: 'text-[#fff1c9]',
  },
  fail: {
    label: '失败', tone: 'pink',
    dotClass: 'bg-neon-pink shadow-[0_0_8px_rgba(255,95,162,.9)]',
    textClass: 'text-[#ffc7de]',
  },
}

function TasksPage() {
  return (
    <>
      <Head
        t="任务"
        sub="同步、转写、抽帧的队列状态；失败的会保留错误信息。"
        acts={<Btn small><RefreshCw size={11} /> 重试失败</Btn>}
      />
      <GlowCard tone="amber" corner="tr">
        <div className="flex items-center justify-between border-b border-frost-200/5 px-4 py-2.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-frost-400">队列 · 4 个任务</span>
          <span className="font-mono text-[9.5px] tracking-[0.14em] text-frost-600">SYNC QUEUE</span>
        </div>
        <div>
          {TASKS.map((task, i) => {
            const st = ST[task.s] || ST.ok
            return (
              <div
                key={i}
                className={cn(
                  'sign-row flex items-center gap-3 px-4 py-3',
                  i !== TASKS.length - 1 && 'border-b border-frost-200/5',
                )}
              >
                <span aria-hidden className={cn('h-[6px] w-[6px] shrink-0 rounded-full', st.dotClass)} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-frost-300">{task.n}</span>
                <Bar v={task.p} tone={st.tone} className="hidden w-[116px] shrink-0 sm:block" />
                <span className={cn('w-[52px] shrink-0 text-right font-mono text-[10px] tracking-[0.04em]', st.textClass)}>
                  {st.label}
                </span>
                <span className="hidden w-[64px] shrink-0 text-right font-mono text-[10px] text-frost-600 md:block">
                  {task.m}
                </span>
              </div>
            )
          })}
        </div>
      </GlowCard>
      <div className="mt-4 flex items-center gap-2 pl-1">
        <Clock size={11} className="text-frost-600" />
        <p className="font-mono text-[9.5px] tracking-[0.08em] text-frost-600">
          最后更新 10:16 · 失败任务会自动重试 2 次
        </p>
      </div>
    </>
  )
}

/* ---------------- 外壳 ---------------- */
export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')

  const go = (next, id) => {
    if (id) setItemId(id)
    setPage(next)
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page, itemId])

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 z-20 flex h-screen w-[216px] shrink-0 flex-col border-r border-frost-200/5 bg-night-950/80 px-3 py-5 backdrop-blur-sm">
        <div className="mb-7 flex items-center gap-2.5 px-2">
          <SignGlyph />
          <div className="leading-tight">
            <div className="text-[13px] font-semibold tracking-[0.02em] text-frost-100">收藏夹知识库</div>
            <div className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.24em] text-frost-500">Neon Archive</div>
          </div>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => {
            const active = page === key || (page === 'item' && key === 'items')
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[13px] transition-colors duration-200',
                  active
                    ? 'bg-neon-pink/10 text-[#ffe0ec] shadow-[inset_0_0_0_1px_rgba(255,95,162,.18)]'
                    : 'text-frost-400 hover:bg-white/5 hover:text-frost-100',
                )}
              >
                {active && (
                  <TubeTick tone="pink" className="left-0 top-1/2 -translate-y-1/2" />
                )}
                <Icon
                  size={14}
                  className={cn(
                    'shrink-0 transition-colors duration-200',
                    active ? 'text-neon-pink' : 'text-frost-500 group-hover:text-frost-300',
                  )}
                />
                {label}
                {active && (
                  <span className="ml-auto h-[5px] w-[5px] rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,95,162,.9)]" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3 px-1 pt-6">
          <div className="flex items-center justify-between px-1 font-mono text-[9.5px] tracking-[0.08em] text-frost-600">
            <span>4 条 · 2 收藏夹</span>
            <span>V3</span>
          </div>
          <OpenSign />
        </div>
      </aside>

      <main
        key={page + (page === 'item' ? itemId : '')}
        className="page-in min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8"
      >
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && <ItemPage id={itemId} go={go} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
