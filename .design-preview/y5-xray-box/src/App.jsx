import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, Aperture, Scan, Power, Sun,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { Lightbox, FilmCard } from './components/lightbox.jsx'
import { Xray, GrayWedge, viewOf } from './components/film.jsx'
import { Toggle, Brightness, Silk } from './components/switchpanel.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: { label: 'B站', dot: '#79b3c4' },
  dy: { label: '抖音', dot: '#c2a878' },
}

/* DICOM 风格编号：IMG-2026-1103-01 */
const dicom = (added, n) => {
  const [y, m, d] = String(added).split('-')
  return `IMG-${y}-${m}${d}-${String(n).padStart(2, '0')}`
}
const idxOf = (item) => ITEMS.findIndex(x => x.id === item.id) + 1

/* ---------------- 基础件 ---------------- */

const Pill = ({ tone, on = 'panel' }) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center gap-1.5 rounded-[2px] px-1.5 py-[2px] text-[11px] font-medium',
      on === 'film' ? 'bg-white/[0.05] text-film-sub' : 'bg-white/55 text-ink-soft'
    )}
    style={{
      boxShadow: on === 'film'
        ? 'inset 0 0 0 1px rgba(226,238,241,.20)'
        : 'inset 0 0 0 1px rgba(20,27,30,.20)',
    }}
  >
    <span className="h-[5px] w-[5px] shrink-0 rounded-[1px]" style={{ background: PLAT[tone].dot }} />
    {PLAT[tone].label}
  </span>
)

const Tag = ({ children, on = 'film' }) => (
  <span
    className={cn(
      'rounded-[2px] px-1.5 py-[1px] text-[10.5px]',
      on === 'film' ? 'bg-white/[0.05] text-film-mute' : 'bg-white/55 text-ink-mute'
    )}
    style={{
      boxShadow: on === 'film'
        ? 'inset 0 0 0 1px rgba(226,238,241,.14)'
        : 'inset 0 0 0 1px rgba(20,27,30,.16)',
    }}
  >
    {children}
  </span>
)

const Btn = ({ children, primary, small, on = 'panel', className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[4px] text-[13px] font-medium transition-all duration-150 active:translate-y-[1px]',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'bg-beam text-white shadow-[0_1px_2px_rgba(20,40,46,.30)] hover:bg-beam-deep'
        : on === 'film'
          ? 'bg-white/[0.04] text-film-sub hover:bg-white/[0.10] hover:text-film-txt'
          : 'bg-white/55 text-ink-soft hover:bg-white/90 hover:text-ink',
      className
    )}
    style={
      primary
        ? undefined
        : {
            boxShadow: on === 'film'
              ? 'inset 0 0 0 1px rgba(226,238,241,.22)'
              : 'inset 0 0 0 1px rgba(20,27,30,.22)',
          }
    }
  >
    {children}
  </button>
)

const SerifH = ({ children, className = '' }) => (
  <h1
    className={cn('font-serif font-semibold tracking-[-0.01em] text-ink', className)}
    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
  >
    {children}
  </h1>
)

/* 面板上的分区标：等宽丝印 + 渐隐细线 */
const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <span className="shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink-mute">
      {t}
    </span>
    <span className="panel-rule h-px flex-1" />
    {aside && <span className="shrink-0 font-mono text-[10.5px] text-ink-mute/80">{aside}</span>}
  </div>
)

const Head = ({ t, sub, acts }) => (
  <div className="mb-7 flex flex-wrap items-start justify-between gap-6 border-b border-ink/15 pb-5">
    <div className="min-w-0">
      <SerifH className="text-[26px] leading-[1.3]">{t}</SerifH>
      <p className="mt-1.5 text-[13px] leading-[1.75] text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* 胶片上的小标题行 */
const FilmHead = ({ children, right }) => (
  <div className="mb-3 flex items-center justify-between gap-3">
    <Silk>{children}</Silk>
    {right && <span className="shrink-0 font-mono text-[10.5px] text-film-mute">{right}</span>}
  </div>
)

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, n, onClick, large }) => (
  <FilmCard hover clips={n % 2 ? 'tl' : 'tr'}>
    <button onClick={onClick} className="group flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform} on="film" />
        <span className="font-mono text-[11px] text-film-mute">{i.duration}</span>
        <ArrowRight
          size={13}
          className="ml-auto -translate-x-1 text-film-mute opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-beam-lit group-hover:opacity-100"
        />
      </div>
      <Xray view={viewOf(n - 1)} dense className="h-[84px] w-full shrink-0" />
      <div className={cn('font-medium leading-[1.5] text-film-txt', large ? 'text-[15.5px]' : 'text-[14px]')}>
        {i.title}
      </div>
      <div className={cn('leading-[1.75] text-film-sub', large ? 'text-[13px]' : 'text-[12.5px]')}>
        {i.summary}
      </div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-1.5 text-[11px] text-film-mute">
        <span className="truncate">{i.author}</span>
        <span className="opacity-40">·</span>
        <span className="shrink-0">{i.added}</span>
        <span className="ml-auto shrink-0 font-mono text-[10px] tracking-[0.04em] opacity-75">
          {dicom(i.added, n)}
        </span>
      </div>
    </button>
  </FilmCard>
)

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* 灯箱铭牌条：直接印在背光面板上，不做成卡片 */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-ink/15 pb-7">
        <div className="min-w-0">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="h-[5px] w-[5px] rounded-full bg-beam" />
            <Silk on="panel">收藏夹知识库 · 阅片台</Silk>
          </div>
          <SerifH className="text-[32px] leading-[1.25] sm:text-[36px]">四段收藏，一页读完</SerifH>
          <p className="mt-3 max-w-[600px] text-[13.5px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-1 font-mono text-[11px] text-ink-mute">最近同步 2 小时前</span>
          </div>
        </div>

        <div
          className="shrink-0 rounded-[4px] px-4 py-3"
          style={{ background: 'rgba(255,255,255,.46)', boxShadow: 'inset 0 0 0 1px rgba(20,27,30,.18)' }}
        >
          <div className="mb-2 flex items-center gap-1.5">
            <Scan size={11} className="text-beam" />
            <Silk on="panel">灯箱状态</Silk>
          </div>
          {[['灯位', 'LAMP 01'], ['色温', '4200K'], ['胶片', '4 张'], ['灰阶', '8 级']].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-6 py-[3px]">
              <span className="text-[11px] text-ink-mute">{k}</span>
              <span className="font-mono text-[11.5px] text-ink-soft">{v}</span>
            </div>
          ))}
          <GrayWedge className="mt-2.5" label={false} />
        </div>
      </div>

      {/* bento：左侧大胶片 + 右侧窄列两块 */}
      <div className="mb-8 flex flex-col gap-3.5 lg:flex-row">
        <FilmCard className="lg:flex-[2]" hover clips="tl tr">
          <button onClick={() => go('item', first.id)} className="group flex h-full w-full flex-col p-4 text-left">
            <FilmHead right="01 / 04">最近入库 · 正位片</FilmHead>
            <Xray view={viewOf(0)} dur={first.duration} className="mb-4 h-[212px] w-full shrink-0" />
            <div className="text-[16px] font-medium leading-[1.5] text-film-txt transition-colors group-hover:text-beam-lit">
              {first.title}
            </div>
            <div className="mt-1.5 text-[12.5px] leading-[1.75] text-film-sub">{first.summary}</div>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] text-film-mute">
                <Play size={10} />{dicom(first.added, 1)}
              </span>
            </div>
          </button>
        </FilmCard>

        <div className="flex flex-col gap-3.5 lg:w-[320px] lg:shrink-0">
          <FilmCard clips="tr">
            <div className="flex h-full flex-col justify-between p-4">
              <FilmHead>读数</FilmHead>
              {[
                { k: '条目', v: 4, Icon: Hash, lit: false },
                { k: '已生成卡片', v: 4, Icon: Check, lit: true },
                { k: '待处理', v: 0, Icon: Clock, lit: false },
              ].map(({ k, v, Icon, lit }, n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-baseline justify-between gap-3 py-2.5',
                    n < arr.length - 1 && 'border-b border-white/[0.07]'
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] text-film-mute">
                    <Icon size={11} />{k}
                  </span>
                  <span className={cn('text-[24px] font-semibold leading-none tabular-nums', lit ? 'readout' : 'text-film-txt')}>
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </FilmCard>

          <FilmCard className="flex-1" hover clips="br">
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <Silk>归纳</Silk>
                  <ChevronRight size={13} className="text-film-mute transition-all group-hover:translate-x-0.5 group-hover:text-beam-lit" />
                </div>
                <div className="text-[13px] leading-[1.75] text-film-sub">
                  已分成 <span className="font-semibold text-film-txt">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <GrayWedge className="mt-4" />
            </button>
          </FilmCard>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} n={n + 2} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const n = idxOf(item)
  const p = PLAT[item.platform]
  return (
    <>
      <Head
        t={item.title}
        sub={item.summary}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" aside={dicom(item.added, n)} />
            <FilmCard clips="tl">
              <ol className="px-4 py-1">
                {item.points.map((pt, k) => (
                  <li key={k} className="flex gap-3.5 border-b border-white/[0.07] py-2.5 last:border-0">
                    <span
                      className="mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[2px] font-mono text-[10.5px] font-bold text-beam-lit"
                      style={{ background: 'rgba(58,107,122,.30)', boxShadow: 'inset 0 0 0 1px rgba(121,179,196,.42)' }}
                    >
                      {k + 1}
                    </span>
                    <span className="text-[13.5px] leading-[1.75] text-film-sub">{pt}</span>
                  </li>
                ))}
              </ol>
            </FilmCard>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="relative ml-1">
              {item.steps.map((pt, k) => (
                <li key={k} className="relative flex gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {k < item.steps.length - 1 && (
                    <span className="absolute left-[9px] top-[22px] h-[calc(100%-14px)] w-px bg-ink/15" />
                  )}
                  <span
                    className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-white/60 font-mono text-[10px] text-ink-soft"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(20,27,30,.28)' }}
                  >
                    {k + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" aside={`${item.pitfalls.length} 处`} />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, k) => (
                <li
                  key={k}
                  className="flex gap-2.5 rounded-[4px] px-3 py-2 text-[13px] leading-[1.75]"
                  style={{ background: 'rgba(217,150,63,.16)', boxShadow: 'inset 0 0 0 1px rgba(168,116,36,.34)' }}
                >
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-[#8a5a12]" />
                  <span className="text-[#513509]">{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside="字幕摘录" />
            {item.quotes.length ? item.quotes.map(q => (
              <FilmCard key={q.text} className="mb-3" clips="tl">
                <figure className="relative overflow-hidden px-5 py-4">
                  <Quote size={26} className="absolute right-3 top-2 text-white/[0.07]" fill="currentColor" />
                  <blockquote
                    className="relative text-[14px] italic leading-[1.85] text-film-txt"
                    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
                  >
                    {q.text}
                  </blockquote>
                  <figcaption className="relative mt-2 flex items-center gap-2 font-mono text-[11px] text-film-mute">
                    <span>— {q.t}</span>
                    <span className="ml-auto opacity-70">{dicom(item.added, n)}</span>
                  </figcaption>
                </figure>
              </FilmCard>
            )) : (
              <p className="text-[13px] text-ink-mute">这条没有提取到金句</p>
            )}
          </section>
        </div>

        <aside className="space-y-3.5 lg:sticky lg:top-6 lg:self-start">
          <FilmCard clips="tr">
            <div className="p-2">
              <Xray view={viewOf(n - 1)} dur={item.duration} plat={p.label} className="aspect-video w-full" />
              <div className="flex items-center justify-between gap-2 px-1 pb-0.5 pt-2">
                <Silk>代表帧</Silk>
                <span className="font-mono text-[10px] text-film-mute">{dicom(item.added, n)}</span>
              </div>
            </div>
          </FilmCard>

          <FilmCard clips="bl">
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], k2, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex justify-between gap-3 py-2 text-[12px]',
                    k2 < arr.length - 1 && 'border-b border-white/[0.07]'
                  )}
                >
                  <span className="shrink-0 text-film-mute">{k}</span>
                  <span className="truncate text-right text-film-sub">{v}</span>
                </div>
              ))}
            </div>
          </FilmCard>

          <FilmCard>
            <div className="px-4 py-3">
              <Silk className="mb-2 block">标签</Silk>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </FilmCard>

          {/* 侧栏底部坐在明亮灯箱面板上（不是胶片），用 panel 配色保证对比度 */}
          <Btn className="w-full">
            在原站打开 <ExternalLink size={12} />
          </Btn>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(
    i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q))
  )
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="w-full rounded-[4px] bg-white/60 py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition-shadow placeholder:text-ink-mute/70 focus:bg-white/90"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(20,27,30,.24)' }}
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <FilmCard clips="tl tr">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-2.5">
          <Silk>命中 {hits.length} / {ITEMS.length}</Silk>
          <GrayWedge className="w-[120px] shrink-0" label={false} />
        </div>
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-3.5', n < hits.length - 1 && 'border-b border-white/[0.07]')}>
              <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] text-film-mute">
                <Pill tone={i.platform} on="film" />
                <span className="font-mono">03:12</span>
                <span className="opacity-40">·</span>
                <span>字幕</span>
                <span className="ml-auto font-mono text-[10px] opacity-75">{dicom(i.added, idxOf(i))}</span>
              </div>
              <div className="text-[13.5px] font-medium text-film-txt">{i.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.75] text-film-sub">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="py-14 text-center text-[13px] text-film-mute">没有匹配的内容</div>
          )}
        </div>
      </FilmCard>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div
              className={cn(
                'mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[3px] text-[11px] font-semibold',
                m.role === 'user' ? 'bg-white/60 text-ink-mute' : 'bg-beam text-white'
              )}
              style={m.role === 'user' ? { boxShadow: 'inset 0 0 0 1px rgba(20,27,30,.22)' } : undefined}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </div>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.75] text-ink">{m.text}</p>
              ) : (
                <FilmCard clips="tl">
                  <div className="p-4">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-film-sub last:mb-0">{p}</p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-3.5 space-y-1.5">
                        <Silk className="mb-1.5 block">出处</Silk>
                        {m.cites.map(c => (
                          <div
                            key={c.n}
                            className="group flex cursor-pointer items-center gap-2.5 rounded-[3px] bg-white/[0.04] px-3 py-2 text-[12px] transition-colors hover:bg-white/[0.09]"
                            style={{ boxShadow: 'inset 0 0 0 1px rgba(226,238,241,.16)' }}
                          >
                            <span
                              className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-beam-lit"
                              style={{ background: 'rgba(58,107,122,.34)' }}
                            >
                              {c.n}
                            </span>
                            <span className="truncate text-film-sub">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[11px] text-film-mute">{c.t}</span>
                            <ChevronRight size={12} className="-mr-1 shrink-0 text-film-mute transition-all group-hover:translate-x-0.5 group-hover:text-beam-lit" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div
                        className="mt-3 inline-flex items-center gap-1.5 self-start rounded-[3px] px-2.5 py-1 text-[11.5px] text-film-mute"
                        style={{ boxShadow: 'inset 0 0 0 1px rgba(226,238,241,.20)' }}
                      >
                        <span className="h-[5px] w-[5px] rounded-full bg-amber" />无出处 · 资料里没有
                      </div>
                    )}
                  </div>
                </FilmCard>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input
            placeholder="继续追问…"
            className="flex-1 rounded-[4px] bg-white/60 px-3 py-2.5 text-[13px] text-ink outline-none transition-shadow placeholder:text-ink-mute/70 focus:bg-white/90"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(20,27,30,.24)' }}
          />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-3.5">
        {GROUPS.map((g, n) => (
          <FilmCard key={g.name} clips={n % 2 ? 'tr' : 'tl'}>
            <div className="flex flex-wrap items-center gap-2.5 border-b border-white/[0.07] bg-white/[0.04] px-5 py-3">
              <span
                className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[2px] font-mono text-[10.5px] font-bold text-beam-lit"
                style={{ background: 'rgba(58,107,122,.34)', boxShadow: 'inset 0 0 0 1px rgba(121,179,196,.40)' }}
              >
                {n + 1}
              </span>
              <h3 className="min-w-0 text-[14.5px] font-semibold text-film-txt">{g.name}</h3>
              <span className="ml-auto shrink-0 font-mono text-[11px] text-film-mute">{g.ids.length} 条</span>
              <GrayWedge className="w-[92px] shrink-0" label={false} />
            </div>
            <div className="px-5 py-4">
              <p className="mb-3 text-[13px] leading-[1.75] text-film-sub">{g.one_line}</p>
              <p
                className="mb-3.5 rounded-r-[3px] py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-[#e8b268]"
                style={{ background: 'rgba(217,150,63,.14)', boxShadow: 'inset 2px 0 0 rgba(217,150,63,.75)' }}
              >
                <span className="font-semibold">建议 </span>{g.why}
              </p>
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <div
                    key={id}
                    className="flex items-center gap-2.5 border-b border-white/[0.07] py-2 text-[12.5px] last:border-0"
                  >
                    <span className="w-4 shrink-0 font-mono text-[11px] text-film-mute/80">{k + 1}</span>
                    <Pill tone={i.platform} on="film" />
                    <span className="truncate text-film-txt">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-film-mute">{i.duration}</span>
                  </div>
                )
              })}
            </div>
          </FilmCard>
        ))}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

/* ok = 冷蓝点亮（阅片灯指示灯）· run = 琥珀闪烁 · fail = 琥珀空心环（灭灯） */
const ST = {
  ok: { dot: 'bg-beam-lit', bar: '#79b3c4', txt: 'text-film-mute' },
  run: { dot: 'bg-amber animate-lamp', bar: '#d9963f', txt: 'text-[#e8b268]' },
  fail: { dot: 'bg-transparent', bar: '#8a5f28', txt: 'text-[#e8b268]' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />
      <FilmCard clips="tl tr">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-2.5">
          <Silk>队列 · {TASKS.length} 项</Silk>
          <GrayWedge className="w-[120px] shrink-0" label={false} />
        </div>
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            return (
              <div
                key={n}
                className={cn(
                  'flex items-center gap-3 py-3 text-[13px]',
                  n < TASKS.length - 1 && 'border-b border-white/[0.07]'
                )}
              >
                <span
                  className={cn('h-[7px] w-[7px] shrink-0 rounded-full', s.dot)}
                  style={t.s === 'fail' ? { boxShadow: 'inset 0 0 0 1.5px #d9963f' } : undefined}
                />
                <span className="min-w-0 flex-1 truncate text-film-txt">{t.n}</span>
                <div className="hidden h-[3px] w-[112px] shrink-0 overflow-hidden rounded-full bg-white/10 sm:block">
                  <div className="h-full rounded-full" style={{ width: `${t.p}%`, background: s.bar }} />
                </div>
                <span className={cn('w-[62px] shrink-0 text-right font-mono text-[11px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </FilmCard>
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
      <aside className="switchplate sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
        <div className="mb-6 flex items-center gap-2.5 px-1.5">
          <span
            className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[3px]"
            style={{ background: 'linear-gradient(160deg,#3a6b7a,#22434e)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.28), 0 0 10px rgba(121,179,196,.28)' }}
          >
            <Aperture size={14} className="text-[#dff0f4]" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold tracking-tight text-film-txt">收藏夹知识库</span>
            <Silk className="block">LAMP 01</Silk>
          </span>
        </div>

        <Silk className="mb-2 block px-2">通道 / channel</Silk>
        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon }, n) => {
            const on = page === key || (key === 'items' && page === 'item')
            return (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-[4px] px-2.5 py-[7px] text-[13px] transition-all duration-150',
                  on
                    ? 'bg-[rgba(58,107,122,.26)] font-medium text-beam-lit'
                    : 'text-film-sub hover:bg-white/[0.06] hover:text-film-txt'
                )}
                style={on ? { boxShadow: 'inset 0 0 0 1px rgba(121,179,196,.34)' } : undefined}
              >
                <span className={cn('w-[15px] shrink-0 font-mono text-[10px]', on ? 'text-beam-lit' : 'text-film-mute/80')}>
                  {String(n + 1).padStart(2, '0')}
                </span>
                <Icon size={14} className={cn('shrink-0', on ? 'text-beam-lit' : 'text-film-mute')} />
                <span className="truncate">{label}</span>
                <Toggle on={on} className="ml-auto" />
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3 px-1.5 pt-5">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5">
              <Sun size={11} className="text-film-mute" />
              <Silk>亮度 / brightness</Silk>
            </div>
            <Brightness level={6} />
          </div>
          <div
            className="rounded-[4px] px-2.5 py-2"
            style={{ background: 'rgba(0,0,0,.28)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.06)' }}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-film-sub">
              <Power size={11} className="text-beam-lit" />网关
              <span className="ml-auto font-mono text-[10.5px] text-beam-lit">在线</span>
            </div>
            <div className="mt-1 font-mono text-[10.5px] text-film-mute">4 条 · 2 收藏夹</div>
          </div>
        </div>
      </aside>

      <Lightbox>
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <Head
              t="条目"
              sub="共 4 条"
              acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
            />
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map((i, n) => (
                <ItemCard key={i.id} i={i} n={n + 1} onClick={() => go('item', i.id)} />
              ))}
            </div>
          </>
        )}
        {page === 'item' && <Item item={item} back={() => setPage('items')} />}
        {page === 'search' && <SearchPage />}
        {page === 'ask' && <AskPage />}
        {page === 'overview' && <OverviewPage />}
        {page === 'tasks' && <TasksPage />}
      </Lightbox>
    </div>
  )
}
