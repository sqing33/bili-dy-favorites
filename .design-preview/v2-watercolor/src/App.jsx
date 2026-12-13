import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Play, Hash, Quote, ChevronRight, ArrowUpRight, ArrowLeft, Send,
  Download, BookOpen, CornerDownLeft,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  WatercolorDefs, Wash, Card, Rule, Swash, Pigment, Cluster, Tag, Plat,
  Btn, Field, Sec, Head, Bar, TramScene, StudyCover,
  TONE, TONE_ORDER, TONE_TEXT, toneAt,
} from './components/watercolor.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* ---------------- 安全高亮 ---------------- */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const Hl = ({ text = '', q = '' }) => {
  if (!q) return text
  const parts = text.split(new RegExp(`(${escapeRe(q)})`, 'gi'))
  return parts.map((p, i) =>
    p.toLowerCase() === q.toLowerCase()
      ? <mark key={i}>{p}</mark>
      : <React.Fragment key={i}>{p}</React.Fragment>
  )
}

/* ---------------- 条目卡 ---------------- */
function ItemCard({ i, index, onClick }) {
  const tone = toneAt(index)
  const t = TONE[tone]
  return (
    <Card
      tone={tone}
      variant={index % 2 === 0 ? 'a' : 'c'}
      hover
      className="h-full"
      washClass="absolute -right-10 -top-12 h-[144px] w-[184px]"
      washOpacity={0.9}
    >
      <button onClick={onClick} className="group flex h-full w-full flex-col p-4 text-left">
        <div className="flex items-center gap-2">
          <span className="serif text-[11px] italic text-ink-faint">No. {String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-4 bg-ink/10" />
          <Plat p={i.platform} />
          <span className="ml-auto text-[11px] tabular-nums text-ink-mute">{i.duration}</span>
        </div>

        <h3 className="serif relative mt-3 text-[16px] font-medium leading-[1.55] text-ink">
          {i.title}
          <span
            aria-hidden
            className="absolute -bottom-[3px] left-0 h-[3px] w-0 transition-all duration-500 group-hover:w-full"
            style={{ background: t.base, opacity: 0.32, borderRadius: '60% 40% 55% 45% / 80% 100% 70% 90%' }}
          />
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {i.tags.map((tag, n) => (
            <Tag key={tag} tone={toneAt(index + n + 1)}>{tag}</Tag>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4 text-[11px] text-ink-mute">
          <span>{i.author}</span>
          <Pigment tone={tone} className="h-[3px] w-[3px]" />
          <span className="tabular-nums">{i.added}</span>
          <span
            className="ml-auto flex items-center gap-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
            style={{ color: t.deep }}
          >
            详情 <ArrowUpRight size={12} />
          </span>
        </div>
      </button>
    </Card>
  )
}

/* ---------------- 总览 ---------------- */
function Index({ go }) {
  const [first, ...rest] = ITEMS
  const metric = [
    { k: '条目', v: ITEMS.length, tone: 'indigo' },
    { k: '已生成卡片', v: ITEMS.length, tone: 'sage' },
    { k: '待处理', v: 0, tone: 'ochre' },
  ]

  return (
    <>
      {/* Hero：湿画法的大块留白 + 干透的标题 */}
      <Card
        tone="indigo"
        wash={false}
        className="mb-4"
      >
        <div className="grid gap-7 px-8 py-7 lg:grid-cols-[minmax(0,1fr)_306px] lg:items-center">
          <div className="relative z-[1] min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <Cluster tones={['indigo', 'ochre', 'sage', 'rouge']} />
              <span className="eyebrow">收藏夹知识库 · WATERCOLOR STUDIES</span>
              <span className="h-px w-7 bg-ink/10" />
              <span className="serif text-[11px] italic text-ink-faint">No. 02</span>
            </div>
            <h1 className="serif text-[34px] font-medium leading-[1.25] tracking-[-0.02em] text-ink">
              四段收藏，
              <span className="relative inline-block">
                <Swash tone="ochre" className="absolute inset-x-[-5px] bottom-[1px] h-[12px] opacity-90" />
                <span className="relative">一页读完</span>
              </span>
            </h1>
            <p className="mt-3 max-w-[560px] text-[13px] leading-[1.9] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} />直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-2 inline-flex items-center gap-2 text-[11px] text-ink-mute">
                <Pigment tone="sage" className="h-[4px] w-[4px]" />
                最近同步 2 小时前
              </span>
            </div>
          </div>

          {/* 右侧：一块没干的水彩试色 */}
          <div className="relative hidden min-h-[188px] lg:block" aria-hidden>
            <Wash tone="indigo" variant="a" className="absolute -right-12 -top-14 h-[250px] w-[310px]" />
            <Wash tone="sage" variant="b" opacity={0.85} className="absolute -bottom-16 right-[27%] h-[185px] w-[225px]" />
            <Wash tone="ochre" variant="c" opacity={0.9} className="absolute -bottom-10 -right-8 h-[160px] w-[190px]" />
            <Wash tone="rouge" variant="a" opacity={0.7} className="absolute left-[3%] top-[2%] h-[84px] w-[106px]" />

            <span className="absolute right-0 top-0 text-[10px] uppercase tracking-[0.2em] text-ink-mute/80">
              study 02 / wet-on-wet
            </span>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3">
              <span className="serif text-[12px] italic text-ink-mute/80">a study in four pigments</span>
              <div className="flex items-end gap-2.5">
                {[
                  ['indigo', '靛'],
                  ['ochre', '赭'],
                  ['sage', '绿'],
                  ['rouge', '胭'],
                ].map(([tone, label], n) => (
                  <span key={tone} className="flex flex-col items-center gap-1">
                    <Pigment
                      tone={tone}
                      className={cn('h-[13px] w-[13px]', n === 1 ? 'translate-y-[2px]' : '', n === 3 ? '-translate-y-[1px]' : '')}
                    />
                    <span className="text-[10px] text-ink-mute">{label}</span>
                  </span>
                ))}
              </div>
            </div>
            <span className="absolute bottom-[-28px] left-[14%] h-[60px] w-px rotate-[8deg] bg-ink/10" />
          </div>
        </div>
      </Card>

      {/* Bento：大卡 + 窄列 + 底部三列 */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card
          tone="sage"
          variant="b"
          className="lg:col-span-8"
          washClass="absolute -right-14 -top-16 h-[210px] w-[250px]"
          washOpacity={0.92}
        >
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Pigment tone="sage" className="h-[5px] w-[5px]" />
                <span className="eyebrow">最近入库 / RECENT</span>
              </span>
              <span className="serif text-[11px] italic text-ink-faint">01 / 04</span>
            </div>

            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div
                className="relative mb-4 h-[168px] overflow-hidden"
                style={{
                  borderRadius: '14px 5px 16px 6px / 6px 14px 5px 12px',
                  boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.075)',
                }}
              >
                <TramScene />
                <span className="absolute left-3 top-3"><Plat p={first.platform} /></span>
                <span
                  className="absolute left-3 bottom-3 px-2 py-[2px] text-[10px] uppercase tracking-[0.14em] text-ink-mute"
                  style={{
                    background: 'rgba(255,253,247,.76)',
                    borderRadius: '4px 10px 5px 9px / 9px 5px 10px 5px',
                    boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.05)',
                  }}
                >
                  构图 / 黄昏街角
                </span>
                <span
                  className="absolute bottom-3 right-3 px-2 py-[2px] text-[10.5px] tabular-nums text-ink-soft"
                  style={{
                    background: 'rgba(255,253,247,.82)',
                    borderRadius: '4px 10px 5px 9px / 9px 5px 10px 5px',
                    boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.05)',
                  }}
                >
                  {first.duration}
                </span>
                <span className="absolute left-1/2 top-1/2 flex h-[46px] w-[46px] -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-transform duration-500 group-hover:scale-110"
                  style={{
                    background: 'rgba(255,253,247,.72)',
                    borderRadius: '52% 48% 55% 45% / 60% 45% 55% 40%',
                    boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.08), 0 12px 24px -20px rgba(58,58,58,.5)',
                  }}
                >
                  <Play size={15} className="ml-0.5 text-ink-soft" fill="currentColor" />
                </span>
              </div>

              <div className="serif text-[19px] font-medium leading-[1.5] text-ink">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
            </button>

            <div className="mt-auto flex items-center gap-2 pt-3.5">
              {first.tags.map((tag, n) => (
                <Tag key={tag} tone={toneAt(n)}>{tag}</Tag>
              ))}
              <span className="ml-auto serif text-[11px] italic text-ink-mute">{first.author} · {first.added}</span>
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <Card
            tone="ochre"
            variant="c"
            washClass="absolute -right-12 -top-14 h-[156px] w-[194px]"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <span className="eyebrow">at a glance / 概览</span>
                <Cluster tones={['ochre', 'sage', 'rouge']} />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2">
                {metric.map(({ k, v, tone }) => (
                  <div key={k} className="min-w-0 flex-1">
                    <span className="serif block text-[25px] leading-none tabular-nums" style={{ color: TONE[tone].deep }}>
                      {v}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-ink-mute">
                      <Pigment tone={tone} className="h-[4px] w-[4px]" />{k}
                    </span>
                  </div>
                ))}
              </div>
              <Rule tone="ochre" className="mt-3 opacity-60" />
              <p className="serif mt-2 text-[10.5px] italic text-ink-faint">4 条 · 2 收藏夹 · 全部已整理</p>
            </div>
          </Card>

          <Card
            tone="indigo"
            variant="a"
            hover
            className="flex-1"
            washClass="absolute -right-14 -bottom-16 h-[190px] w-[240px]"
            washOpacity={0.86}
          >
            <button onClick={() => go('overview')} className="group flex h-full w-full flex-col p-5 text-left">
              <div className="flex w-full items-center justify-between">
                <span className="eyebrow">归纳 / SYNTHESIS</span>
                <ChevronRight size={13} className="text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-indigo-ink" />
              </div>
              <p className="mt-2.5 text-[12.5px] leading-[1.85] text-ink-soft">
                已分成 <span className="serif text-[16px] text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
              </p>
              <div className="mt-auto space-y-1.5 pt-4">
                {GROUPS.map((g, n) => (
                  <div key={g.name} className="flex items-center gap-2 text-[10.5px] text-ink-mute">
                    <Pigment tone={toneAt(n)} className="h-[3px] w-[3px]" />
                    <span className="truncate">{g.name}</span>
                  </div>
                ))}
              </div>
            </button>
          </Card>
        </div>
      </div>

      <Sec t="其余条目" aside="03 条 · 点击进入详情" tone="rouge" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} index={n + 1} onClick={() => go('item', i.id)} />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between text-[10.5px] uppercase tracking-[0.16em] text-ink-faint">
        <span>watercolor notes · 2026</span>
        <span className="flex items-center gap-2">four pigments, one page <Pigment tone="rouge" className="h-[3px] w-[3px]" /></span>
      </div>
    </>
  )
}

/* ---------------- 条目列表 ---------------- */
const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'bili', label: 'B站' },
  { key: 'dy', label: '抖音' },
]

function ItemsPage({ go }) {
  const [platform, setPlatform] = useState('all')
  const list = ITEMS.filter((i) => platform === 'all' || i.platform === platform)
  const count = (p) => ITEMS.filter((i) => p === 'all' || i.platform === p).length

  return (
    <>
      <Head
        t="条目"
        sub="共 4 条，按收藏时间排序。每条都已拆成要点、步骤与容易踩的坑。"
        tone="sage"
        eyebrow="COLLECTION · 04"
        acts={
          <div className="flex items-center gap-1">
            {FILTERS.map(({ key, label }) => (
              <Btn
                key={key}
                small
                onClick={() => setPlatform(key)}
                className={cn(
                  platform === key
                    ? 'bg-indigo-soft text-indigo-ink shadow-paper'
                    : 'text-ink-mute hover:text-ink'
                )}
              >
                {label}
                <span className="ml-0.5 tabular-nums opacity-60">{count(key)}</span>
              </Btn>
            ))}
          </div>
        }
      />

      {list.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {list.map((it) => {
            const idx = ITEMS.findIndex((x) => x.id === it.id)
            return <ItemCard key={it.id} i={it} index={idx} onClick={() => go('item', it.id)} />
          })}
        </div>
      ) : (
        <Card tone="sage" className="px-6 py-16 text-center">
          <Pigment tone="sage" className="mx-auto h-[10px] w-[10px]" />
          <p className="serif mt-3 text-[15px] text-ink-soft">这个收藏夹里还没有对应条目</p>
          <p className="mt-1 text-[11.5px] text-ink-mute">换一个平台看看</p>
        </Card>
      )}

      <div className="mt-6 flex items-center justify-between text-[11px] text-ink-mute">
        <span className="flex items-center gap-2">
          <Pigment tone="sage" className="h-[4px] w-[4px]" />
          显示 {list.length} / {ITEMS.length} 条
        </span>
        <span className="flex items-center gap-1.5 text-ink-faint">
          <Clock size={11} /> 收藏时间 · 新 → 旧
        </span>
      </div>
    </>
  )
}

/* ---------------- 条目详情 ---------------- */
function ItemPage({ item, back, go }) {
  const index = ITEMS.findIndex((x) => x.id === item.id)
  const tone = toneAt(index)
  const t = TONE[tone]
  const platformLabel = item.platform === 'bili' ? 'B站' : '抖音'
  const extraTone = toneAt(index + 2)

  return (
    <>
      <div className="mb-4">
        <Btn small onClick={back} className="pl-2 pr-3">
          <ArrowLeft size={12} />返回条目
        </Btn>
      </div>

      <header className="relative mb-8">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <Cluster tones={[tone, 'ochre', 'sage']} />
            <span className="eyebrow">ENTRY NOTE · No. {String(index + 1).padStart(2, '0')}</span>
            <Plat p={item.platform} />
          </div>
          <h1 className="serif max-w-[820px] text-[29px] font-medium leading-[1.35] tracking-[-0.015em] text-ink">
            {item.title}
          </h1>
          <p className="mt-2.5 max-w-[720px] text-[13px] leading-[1.9] text-ink-mute">{item.summary}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-ink-mute">
            <span>{item.author}</span>
            <Pigment tone={tone} className="h-[3px] w-[3px]" />
            <span className="tabular-nums">{item.added}</span>
            <Pigment tone={extraTone} className="h-[3px] w-[3px]" />
            <span className="flex items-center gap-1.5"><Clock size={11} />{item.duration}</span>
            <span className="ml-1 flex flex-wrap gap-1.5">
              {item.tags.map((tag, n) => <Tag key={tag} tone={toneAt(index + n)}>{tag}</Tag>)}
            </span>
          </div>
        </div>
        <Rule tone={tone} className="mt-5" />
      </header>

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_282px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" aside={`${item.points.length} 条`} tone="indigo" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-line/60 py-3 last:border-0">
                  <span
                    className="pigment mt-[2px] flex h-[23px] w-[23px] shrink-0 items-center justify-center text-[10px] font-medium tabular-nums"
                    style={{ background: TONE.indigo.tint, color: TONE.indigo.deep }}
                  >
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13.5px] leading-[1.85] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" aside="按顺序" tone="sage" />
            <ol className="ml-1">
              {item.steps.map((step, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute left-[10px] top-[24px] w-px"
                      style={{
                        height: 'calc(100% - 17px)',
                        background: 'linear-gradient(180deg, rgba(143,163,131,.34), rgba(143,163,131,.07))',
                      }}
                    />
                  )}
                  <span
                    className="pigment relative flex h-[21px] w-[21px] shrink-0 items-center justify-center text-[10px] tabular-nums"
                    style={{
                      background: 'rgba(255,254,250,.7)',
                      boxShadow: 'inset 0 0 0 1px rgba(143,163,131,.4)',
                      color: TONE.sage.deep,
                    }}
                  >
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13px] leading-[1.8] text-ink-soft">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" aside="实测提醒" tone="ochre" />
            <div
              className="relative overflow-hidden"
              style={{
                borderRadius: '13px 5px 15px 6px / 6px 14px 5px 12px',
                background: 'linear-gradient(112deg, rgba(192,138,90,.115), rgba(255,253,247,.5) 70%)',
                boxShadow: 'inset 0 0 0 1px rgba(192,138,90,.12)',
              }}
            >
              <Wash tone="ochre" variant="c" opacity={0.58} className="absolute -bottom-20 -left-14 h-[210px] w-[260px]" />
              <div className="relative z-[1] space-y-3 px-4 py-4">
                {item.pitfalls.map((pt, n) => (
                  <div key={n} className="flex gap-2.5">
                    <AlertTriangle size={13} strokeWidth={1.7} className="mt-[4px] shrink-0 text-ochre-deep" />
                    <p className="text-[13px] leading-[1.85] text-ink-soft">{pt}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <Sec t="原文金句" aside={item.quotes.length ? '照录' : '暂无'} tone="rouge" />
            {item.quotes.length ? item.quotes.map((q) => (
              <figure key={q.text} className="relative overflow-hidden px-1 py-1">
                <Wash tone="rouge" variant="a" opacity={0.5} className="absolute -left-12 -top-10 h-[160px] w-[200px]" />
                <div className="relative z-[1] max-w-[660px]">
                  <Quote size={18} className="text-rouge-deep" strokeWidth={1.4} />
                  <blockquote className="serif mt-1 text-[18px] italic leading-[1.95] text-ink">
                    {q.text}
                  </blockquote>
                  <figcaption className="mt-2 flex items-center gap-2 text-[11px] text-ink-mute">
                    <span className="h-px w-6 bg-rouge/40" />
                    {q.t} · 原文摘录
                  </figcaption>
                </div>
              </figure>
            )) : (
              <p className="serif text-[13px] italic text-ink-mute">这条没有提取到金句。</p>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div
            className="relative aspect-[16/10] overflow-hidden"
            style={{
              borderRadius: '14px 5px 16px 6px / 6px 14px 5px 12px',
              boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.08)',
            }}
          >
            {item.id === '1'
              ? <TramScene />
              : <StudyCover tone={tone} label={item.tags[0]} />}
            <span className="absolute left-2.5 top-2.5"><Plat p={item.platform} /></span>
            <span
              className="absolute bottom-2.5 left-2.5 px-2 py-[2px] text-[10px] uppercase tracking-[0.12em] text-ink-mute"
              style={{
                background: 'rgba(255,253,247,.76)',
                borderRadius: '4px 10px 5px 9px / 9px 5px 10px 5px',
                boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.05)',
              }}
            >
              {item.id === '1' ? '代表帧 / 薄雾街角' : '代表帧 / 氛围示意'}
            </span>
            <span
              className="absolute bottom-2.5 right-2.5 px-2 py-[2px] text-[10.5px] tabular-nums text-ink-soft"
              style={{
                background: 'rgba(255,253,247,.82)',
                borderRadius: '4px 10px 5px 9px / 9px 5px 10px 5px',
                boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.05)',
              }}
            >
              {item.duration}
            </span>
          </div>

          <Card
            tone={tone}
            variant="c"
            washClass="absolute -right-12 -top-12 h-[158px] w-[190px]"
            washOpacity={0.8}
          >
            <div className="px-4 pt-2">
              {[
                ['平台', platformLabel],
                ['作者', item.author],
                ['时长', item.duration],
                ['收藏于', item.added],
              ].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-line/60')}
                >
                  <span className="flex items-center gap-2 text-ink-mute">
                    <Pigment tone={toneAt(index + n)} className="h-[3px] w-[3px]" />{k}
                  </span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </div>
            <div className="px-4 pb-4 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="eyebrow">TAGS · 标签</span>
                <Cluster tones={[tone, extraTone]} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((tag, n) => <Tag key={tag} tone={toneAt(index + n)}>{tag}</Tag>)}
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-between px-1 text-[10px] uppercase tracking-[0.16em] text-ink-faint">
            <span>pigments on this page</span>
            <Cluster tones={['indigo', 'sage', 'ochre', 'rouge']} />
          </div>

          <Btn className="w-full" onClick={() => {}}>
            <ExternalLink size={13} />在原站打开
          </Btn>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */
function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const query = q.trim()
  const hits = ITEMS.filter((i) =>
    !query ||
    i.title.includes(query) ||
    i.summary.includes(query) ||
    i.points.some((p) => p.includes(query))
  )
  const quick = ['显存', 'AI编程', '游戏开发', 'Three.js']

  return (
    <>
      <Head
        t="检索"
        sub="按标题、摘要与要点做中文子串匹配，结果保留原文片段。命中词会用一层赭色薄涂标出来。"
        tone="ochre"
        eyebrow="SEARCH · SUBSTR"
        acts={<span className="text-[11px] text-ink-mute">范围 · 全部 {ITEMS.length} 条</span>}
      />

      <form onSubmit={(e) => e.preventDefault()} className="flex items-stretch gap-2.5">
        <Field
          icon={<Search size={14} />}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="输入中文关键词，比如「显存」"
        />
        <Btn primary type="submit">搜索</Btn>
      </form>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[10.5px] text-ink-faint">
        <span className="mr-0.5">试试</span>
        {quick.map((tag, n) => (
          <button
            key={tag}
            type="button"
            onClick={() => setQ(tag)}
            className="transition-transform hover:-translate-y-[1px]"
          >
            <Tag tone={toneAt(n + 1)}>{tag}</Tag>
          </button>
        ))}
        <span className="ml-auto hidden items-center gap-1.5 sm:flex">
          <Pigment tone="ochre" className="h-[3px] w-[3px]" />
          大小写不敏感 · 子串匹配
        </span>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_252px]">
        <section className="min-w-0">
          <div className="mb-3 flex items-end justify-between gap-4">
            <span className="eyebrow">RESULTS / 命中片段</span>
            <span className="serif text-[11px] italic text-ink-mute">
              “{query || '全部'}” · {hits.length} 条
            </span>
          </div>

          <Card
            tone="ochre"
            variant="b"
            washClass="absolute -right-14 -top-16 h-[190px] w-[236px]"
            washOpacity={0.9}
          >
            {hits.length ? (
              <>
                {hits.map((i, n) => {
                  const matched = i.points.find((p) => p.includes(query))
                  return (
                    <div key={i.id}>
                      {n > 0 && <Rule tone="ochre" className="mx-5 opacity-60" />}
                      <button
                        onClick={() => go('item', i.id)}
                        className="group block w-full px-5 py-5 text-left transition-colors hover:bg-white/40"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-ink-mute">
                          <Plat p={i.platform} />
                          <span className="tabular-nums">{i.duration}</span>
                          <span className="text-ink-faint">·</span>
                          <span>字幕</span>
                          <span className="ml-auto flex items-center gap-1.5 tabular-nums">
                            {i.added}
                            <ArrowUpRight size={12} className="text-ink-faint transition-all group-hover:-translate-y-0.5 group-hover:text-ochre-deep" />
                          </span>
                        </div>
                        <h3 className="serif mt-2 text-[16px] font-medium leading-[1.6] text-ink">
                          <Hl text={i.title} q={query} />
                        </h3>
                        <p className="mt-1.5 text-[12.5px] leading-[1.9] text-ink-soft">
                          <Hl text={i.summary} q={query} />
                        </p>
                        {matched && (
                          <div className="mt-2.5 flex items-start gap-2 text-[12px] leading-[1.8] text-ink-mute">
                            <Quote size={12} className="mt-[3px] shrink-0 text-ochre-deep" />
                            <span><Hl text={matched} q={query} /></span>
                          </div>
                        )}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {i.tags.map((tag, k) => <Tag key={tag} tone={toneAt(n + k + 1)}>{tag}</Tag>)}
                        </div>
                      </button>
                    </div>
                  )
                })}
                <div className="flex items-center justify-between border-t border-line/60 px-5 py-3 text-[10.5px] text-ink-faint">
                  <span>按收录顺序排列</span>
                  <span className="flex items-center gap-1.5">点击片段进入详情 <ChevronRight size={11} /></span>
                </div>
              </>
            ) : (
              <div className="relative z-[1] px-6 py-16 text-center">
                <Pigment tone="ochre" className="mx-auto h-[10px] w-[10px]" />
                <p className="serif mt-3 text-[15px] text-ink-soft">没有匹配的内容</p>
                <p className="mt-1 text-[11.5px] text-ink-mute">换一个短一点的关键词试试</p>
              </div>
            )}
          </Card>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card
            tone="sage"
            variant="a"
            washClass="absolute -right-12 -bottom-14 h-[180px] w-[220px]"
            washOpacity={0.85}
          >
            <div className="p-5">
              <span className="eyebrow">HIT / 命中</span>
              <div className="serif mt-2 text-[46px] font-medium leading-none tabular-nums text-ink">
                {String(hits.length).padStart(2, '0')}
              </div>
              <Rule tone="sage" className="my-3" />
              <p className="text-[11.5px] leading-[1.85] text-ink-mute">
                关键词 <span className="serif italic text-ink-soft">“{query || '全部'}”</span> 出现在标题、摘要或要点里。
              </p>
              <Cluster tones={['sage', 'ochre', 'indigo']} className="mt-4" />
            </div>
          </Card>

          <Card
            tone="indigo"
            variant="c"
            washClass="absolute -right-12 -top-12 h-[150px] w-[190px]"
            washOpacity={0.8}
          >
            <div className="p-5">
              <span className="eyebrow">HOW IT WORKS / 规则</span>
              <div className="mt-3 space-y-3">
                {[
                  ['先看标题', '标题命中优先展示'],
                  ['再看摘要与要点', '片段保持原文，不改写'],
                  ['命中词标色', '赭色薄涂，不盖住正文'],
                ].map(([t, d], n) => (
                  <div key={t} className="flex items-start gap-2.5">
                    <Pigment tone={toneAt(n)} className="mt-[6px] h-[4px] w-[4px]" />
                    <div>
                      <div className="text-[11.5px] font-medium text-ink-soft">{t}</div>
                      <div className="text-[10.5px] leading-[1.7] text-ink-faint">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */
function AskPage({ go }) {
  const [draft, setDraft] = useState('')

  return (
    <>
      <Head
        t="问答"
        sub="答案只依据你的收藏，每条都带出处。没有依据时，它会直接说「资料里没有」。"
        tone="indigo"
        eyebrow="CONVERSATION · 02"
        acts={<Tag tone="sage">仅依据收藏</Tag>}
      />

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_198px]">
        <Card tone="indigo" wash={false} className="min-w-0">
          <Wash tone="indigo" variant="a" opacity={0.72} className="absolute -right-16 -top-20 h-[250px] w-[300px]" />
          <Wash tone="rouge" variant="c" opacity={0.38} className="absolute -left-20 bottom-[110px] h-[200px] w-[240px]" />

          <div className="relative px-6 py-6 sm:px-7">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Cluster tones={['indigo', 'ochre', 'sage']} />
                <span className="eyebrow">对话 · 摘录自 4 条收藏</span>
              </div>
              <span className="serif text-[10.5px] italic text-ink-faint">2 questions / 2 answers</span>
            </div>
            <Rule tone="indigo" className="mt-4 opacity-70" />

            <div className="mt-6 space-y-7">
              {ASK.map((m, n) => {
                if (m.role === 'user') {
                  return (
                    <div key={n} className="flex justify-end gap-3">
                      <div className="max-w-[78%]">
                        <div
                          className="relative overflow-hidden px-4 py-2.5"
                          style={{
                            background: 'linear-gradient(108deg, rgba(192,138,90,.14), rgba(255,253,247,.64))',
                            borderRadius: '13px 4px 14px 6px / 7px 13px 5px 12px',
                            boxShadow: 'inset 0 0 0 1px rgba(192,138,90,.10)',
                          }}
                        >
                          <Wash tone="ochre" variant="c" opacity={0.5} className="absolute -right-10 -top-12 h-[110px] w-[140px]" />
                          <p className="relative z-[1] text-[13px] leading-[1.85] text-ink">{m.text}</p>
                        </div>
                        <div className="mt-1 text-right text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                          YOU · 你的问题
                        </div>
                      </div>
                      <span
                        className="flex h-[26px] w-[26px] shrink-0 items-center justify-center text-[10.5px]"
                        style={{
                          background: 'rgba(255,253,247,.78)',
                          borderRadius: '55% 45% 52% 48% / 48% 58% 42% 52%',
                          boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.10)',
                          color: TONE.ochre.deep,
                        }}
                      >
                        我
                      </span>
                    </div>
                  )
                }

                return (
                  <div key={n} className="flex items-start gap-3">
                    <span
                      className="pigment flex h-[26px] w-[26px] shrink-0 items-center justify-center text-[10px] font-medium"
                      style={{
                        background: 'rgba(74,111,165,.14)',
                        color: TONE.indigo.deep,
                        boxShadow: 'inset 0 0 0 1px rgba(74,111,165,.08)',
                      }}
                    >
                      AI
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <Pigment tone="indigo" className="h-[4px] w-[4px]" />
                        <span className="text-[10px] uppercase tracking-[0.15em] text-ink-faint">
                          {m.cites.length ? `AI · 依据 ${m.cites.length} 条收藏` : 'AI · 未找到出处'}
                        </span>
                        <span className="h-px flex-1 bg-line/60" />
                      </div>
                      <div className="space-y-2.5">
                        {m.paras.map((p, k) => (
                          <p key={k} className="text-[13.5px] leading-[1.95] text-ink-soft">{p}</p>
                        ))}
                      </div>

                      {m.cites.length > 0 ? (
                        <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                          {m.cites.map((c) => {
                            const target = ITEMS.find((i) => i.title === c.title)
                            return (
                              <button
                                key={c.n}
                                type="button"
                                onClick={() => target && go('item', target.id)}
                                className="group flex items-start gap-2.5 px-3 py-2 text-left transition-all hover:-translate-y-[1px]"
                                style={{
                                  background: 'rgba(255,254,250,.52)',
                                  borderRadius: '10px 4px 12px 5px / 6px 11px 4px 10px',
                                  boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.06)',
                                }}
                              >
                                <span
                                  className="pigment flex h-[18px] w-[18px] shrink-0 items-center justify-center text-[10px] tabular-nums"
                                  style={{ background: 'rgba(74,111,165,.13)', color: TONE.indigo.deep }}
                                >
                                  {c.n}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[11px] leading-[1.6] text-ink-soft">{c.title}</span>
                                  <span className="mt-0.5 block text-[10px] tabular-nums text-ink-faint">{c.t} · 字幕</span>
                                </span>
                                <ChevronRight size={11} className="mt-[3px] shrink-0 text-ink-faint transition-all group-hover:translate-x-0.5 group-hover:text-indigo-ink" />
                              </button>
                            )
                          })}
                        </div>
                      ) : (
                        <div
                          className="mt-3 flex items-start gap-2 px-3 py-2.5 text-[11.5px] leading-[1.8]"
                          style={{
                            background: 'rgba(192,138,90,.10)',
                            borderRadius: '10px 4px 12px 5px / 6px 11px 4px 10px',
                            color: TONE.ochre.deep,
                          }}
                        >
                          <Pigment tone="ochre" className="mt-[5px] h-[4px] w-[4px]" />
                          <span>无出处 · 资料里没有相关内容</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-6">
              <Rule tone="indigo" className="mb-4 opacity-60" />
              <div className="flex gap-2.5">
                <Field
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="继续追问…"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setDraft('')
                  }}
                />
                <Btn primary type="button" onClick={() => setDraft('')}>
                  发送 <Send size={12} />
                </Btn>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-ink-faint">
                <span className="flex items-center gap-1.5"><CornerDownLeft size={10} />回车发送</span>
                <span>答案只引用收藏内容</span>
              </div>
            </div>
          </div>
        </Card>

        <aside className="hidden lg:block">
          <div className="sticky top-8 pt-6">
            <span className="eyebrow">SOURCE NOTES</span>
            <p className="serif mt-3 text-[19px] font-medium italic leading-[1.7] text-ink-soft">
              答案只依据你的收藏，<br />每条都带出处。
            </p>
            <Rule tone="indigo" className="my-5" />
            <div className="space-y-3 text-[11px] leading-[1.8] text-ink-mute">
              {[
                '引用会标到具体条目与时间点。',
                '没有依据时，直接说「资料里没有」。',
                '不用外部知识补全答案。',
              ].map((text, n) => (
                <div key={text} className="flex items-start gap-2.5">
                  <Pigment tone={toneAt(n)} className="mt-[5px] h-[4px] w-[4px]" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2">
              <Cluster tones={['indigo', 'ochre', 'sage', 'rouge']} />
              <span className="text-[10px] uppercase tracking-[0.14em] text-ink-faint">sourced, not guessed</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */
function OverviewPage({ go }) {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02。每组只留一句结论与一条阅读建议。"
        tone="sage"
        eyebrow="SYNTHESIS · 03 GROUPS"
        acts={
          <>
            <Btn onClick={() => {}}><RefreshCw size={12} />重新生成</Btn>
            <Btn onClick={() => {}}><Download size={12} />导出 Markdown</Btn>
          </>
        }
      />

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const tone = toneAt(n)
          const t = TONE[tone]
          return (
            <Card
              key={g.name}
              tone={tone}
              variant={n % 2 === 0 ? 'b' : 'c'}
              washClass="absolute -right-16 -top-16 h-[200px] w-[250px]"
              washOpacity={0.88}
            >
              <div className="flex gap-5 px-5 py-5 sm:px-6">
                <div className="hidden shrink-0 sm:block">
                  <div className="serif text-[40px] italic leading-none tabular-nums" style={{ color: t.deep, opacity: 0.5 }}>
                    0{n + 1}
                  </div>
                  <span
                    aria-hidden
                    className="mt-2 block h-[2px] w-8"
                    style={{ background: t.base, opacity: 0.35, borderRadius: '50%' }}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <h2 className="serif text-[19px] font-medium leading-[1.5] text-ink">{g.name}</h2>
                    <span className="flex items-center gap-1.5 text-[11px] text-ink-mute">
                      <Pigment tone={tone} className="h-[4px] w-[4px]" />
                      {g.ids.length} 条
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-[1.9] text-ink-soft">{g.one_line}</p>

                  <div
                    className="mt-3.5 flex items-start gap-2.5 px-3.5 py-2.5"
                    style={{
                      background: t.tint,
                      borderRadius: '10px 4px 12px 5px / 6px 11px 4px 10px',
                      boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.03)',
                    }}
                  >
                    <Pigment tone={tone} className="mt-[6px] h-[4px] w-[4px]" />
                    <p className="text-[12px] leading-[1.8] text-ink-soft">
                      <span className="font-semibold text-ink">建议 </span>{g.why}
                    </p>
                  </div>

                  <div className="mt-2">
                    {g.ids.map((id, k) => {
                      const it = ITEMS.find((x) => x.id === id)
                      if (!it) return null
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => go('item', id)}
                          className={cn(
                            'group flex w-full items-center gap-2.5 py-2.5 text-left text-[12.5px]',
                            k > 0 && 'border-t border-line/60'
                          )}
                        >
                          <span className="serif w-4 shrink-0 text-[10.5px] italic text-ink-faint">0{k + 1}</span>
                          <Plat p={it.platform} />
                          <span className="truncate text-ink-soft transition-colors group-hover:text-ink">{it.title}</span>
                          <span className="ml-auto hidden shrink-0 items-center gap-2 text-[10.5px] tabular-nums text-ink-faint sm:flex">
                            {it.duration}
                            <ChevronRight size={11} className="transition-all group-hover:translate-x-0.5 group-hover:text-ink-soft" />
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-ink-faint">
        <span className="flex items-center gap-2"><Pigment tone="sage" className="h-[3px] w-[3px]" />自动分组 · 相似主题优先</span>
        <span>4 条归入 3 组 · 可手动调整</span>
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */
const TASK_STATE = {
  ok: { tone: 'sage', label: '完成', Icon: Check },
  run: { tone: 'ochre', label: '进行中', Icon: Clock },
  fail: { tone: 'rouge', label: '失败', Icon: AlertTriangle },
}

function TasksPage() {
  const done = TASKS.filter((t) => t.s === 'ok').length
  const running = TASKS.filter((t) => t.s === 'run').length
  const failed = TASKS.filter((t) => t.s === 'fail').length

  return (
    <>
      <Head
        t="任务"
        sub="队列 1 个运行中，1 个失败。进度条是一道颜料痕，跑完会自然停在纸上。"
        tone="ochre"
        eyebrow="QUEUE · 04 TASKS"
        acts={<Btn onClick={() => {}}><RefreshCw size={12} />重试失败</Btn>}
      />

      <Card
        tone="indigo"
        variant="b"
        className="mb-5"
        washClass="absolute -right-16 -top-16 h-[190px] w-[240px]"
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
          {[
            ['队列', TASKS.length, 'indigo'],
            ['运行中', running, 'ochre'],
            ['已完成', done, 'sage'],
            ['失败', failed, 'rouge'],
          ].map(([label, value, tone], n) => (
            <div key={label} className="flex items-baseline gap-2">
              <span
                className="serif text-[30px] font-medium leading-none tabular-nums"
                style={{ color: n === 0 ? '#3a3a3a' : TONE[tone].deep }}
              >
                {value}
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-ink-mute">
                <Pigment tone={tone} className="h-[3px] w-[3px]" />{label}
              </span>
            </div>
          ))}
          <span className="ml-auto flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-ink-faint">
            <span className="h-[5px] w-[5px] rounded-full bg-ochre animate-pulse-soft" />
            队列运行中
          </span>
        </div>
      </Card>

      <Card
        tone="sage"
        variant="c"
        washClass="absolute -right-16 -top-16 h-[210px] w-[250px]"
        washOpacity={0.82}
      >
        <div className="flex items-center justify-between px-6 pb-1 pt-4">
          <span className="eyebrow">QUEUE / 队列</span>
          <span className="text-[10.5px] text-ink-faint">最近更新 2 小时前</span>
        </div>

        <div className="px-6">
          {TASKS.map((task, n) => {
            const st = TASK_STATE[task.s]
            const tone = st.tone
            const stTone = TONE[tone]
            const Icon = st.Icon
            return (
              <div
                key={n}
                className={cn('flex items-center gap-3 py-4', n > 0 && 'border-t border-line/60')}
              >
                <span
                  aria-hidden
                  className={cn('flex h-[18px] w-[18px] shrink-0 items-center justify-center', task.s === 'run' && 'animate-pulse-soft')}
                >
                  <span
                    className="pigment block h-[8px] w-[8px]"
                    style={{ background: stTone.base, opacity: 0.82 }}
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-ink">{task.n}</div>
                  <div className="mt-[2px] flex items-center gap-1.5 text-[10px] text-ink-faint">
                    <span>{task.s === 'ok' ? '已完成' : task.s === 'run' ? '抽帧与识别中' : '转写队列'}</span>
                    <span>·</span>
                    <span>{task.s === 'fail' ? '等待重试' : '2 小时前'}</span>
                  </div>
                </div>

                <Bar v={task.p} tone={tone} run={task.s === 'run'} className="hidden w-[148px] shrink-0 sm:block" />

                <span className="w-[86px] shrink-0 text-right text-[11px] tabular-nums" style={{ color: stTone.deep }}>
                  <span className="inline-flex items-center justify-end gap-1">
                    <Icon size={10} />{task.m}
                  </span>
                </span>
              </div>
            )
          })}
        </div>

        {failed > 0 && (
          <div
            className="mx-6 mb-4 flex items-start gap-2.5 px-3.5 py-2.5 text-[11.5px] leading-[1.8]"
            style={{
              background: 'rgba(201,138,138,.10)',
              borderRadius: '10px 4px 12px 5px / 6px 11px 4px 10px',
              color: TONE.rouge.deep,
            }}
          >
            <AlertTriangle size={12} className="mt-[4px] shrink-0" />
            <span>转写失败原因：asr_failed · 可以只重试失败的任务</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-6 py-3 text-[10.5px] text-ink-faint">
          <span className="flex items-center gap-1.5"><Clock size={10} />失败任务可单独重试</span>
          <span className="flex items-center gap-1.5">队列空闲时自动继续 <Pigment tone="sage" className="h-[3px] w-[3px]" /></span>
        </div>
      </Card>
    </>
  )
}

/* ---------------- 外壳 ---------------- */
export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen">
      <WatercolorDefs />

      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col overflow-hidden border-r border-line/60 bg-paper-2/70 px-3 py-5">
        <Wash
          tone="indigo"
          variant="b"
          opacity={0.38}
          className="absolute -left-24 -top-20 h-[250px] w-[300px]"
        />
        <Wash
          tone="rouge"
          variant="a"
          opacity={0.22}
          className="absolute -bottom-24 -right-20 h-[220px] w-[260px]"
        />

        <div className="relative z-[1] mb-6 flex items-center gap-2.5 px-2">
          <span className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center" aria-hidden>
            <Wash tone="indigo" variant="c" opacity={0.8} className="absolute -inset-2 h-[46px] w-[46px]" />
            <Pigment tone="ochre" className="relative h-[12px] w-[12px] translate-x-[3px] translate-y-[3px]" />
            <Pigment tone="rouge" className="absolute right-[4px] top-[5px] h-[8px] w-[8px]" />
            <Pigment tone="sage" className="absolute bottom-[4px] left-[3px] h-[6px] w-[6px]" />
          </span>
          <div className="min-w-0">
            <div className="serif truncate text-[14px] font-medium tracking-[0.01em] text-ink">收藏夹知识库</div>
            <div className="mt-[1px] text-[10px] uppercase tracking-[0.16em] text-ink-mute">watercolor notes</div>
          </div>
        </div>

        <div className="relative z-[1] mb-1.5 px-2.5 text-[10px] uppercase tracking-[0.18em] text-ink-faint">
          index / 目录
        </div>

        <nav className="relative z-[1] space-y-1" aria-label="主导航">
          {NAV.map(({ key, label, Icon }) => {
            const on = page === key || (page === 'item' && key === 'items')
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 px-2.5 py-[8px] text-[13px] transition-colors',
                  on ? 'font-medium text-indigo-ink' : 'text-ink-soft hover:text-ink'
                )}
                style={{
                  borderRadius: '9px 4px 10px 5px / 5px 10px 4px 9px',
                  background: on ? 'rgba(74,111,165,.085)' : 'transparent',
                  boxShadow: on ? 'inset 0 0 0 1px rgba(74,111,165,.08)' : 'none',
                }}
              >
                {on && (
                  <span
                    aria-hidden
                    className="absolute left-[1px] top-1/2 h-[15px] w-[2px] -translate-y-1/2"
                    style={{ background: TONE.indigo.base, opacity: 0.55, borderRadius: '60%' }}
                  />
                )}
                <span className="relative z-[1] flex w-full items-center gap-2.5">
                  <Icon
                    size={14}
                    strokeWidth={on ? 2 : 1.6}
                    className={on ? 'text-indigo-ink' : 'text-ink-faint group-hover:text-ink-mute'}
                  />
                  <span>{label}</span>
                  {on && <Pigment tone="indigo" className="ml-auto h-[3px] w-[3px]" />}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="relative z-[1] mt-auto pt-6">
          <div
            className="px-3 py-3"
            style={{
              background: 'rgba(255,254,250,.52)',
              borderRadius: '12px 4px 14px 5px / 6px 12px 4px 10px',
              boxShadow: 'inset 0 0 0 1px rgba(58,58,58,.055)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="eyebrow">PIGMENTS</span>
              <span className="serif text-[10px] italic text-ink-faint">04</span>
            </div>
            <div className="mt-2.5 flex items-end justify-between">
              {[
                ['indigo', '靛'],
                ['ochre', '赭'],
                ['sage', '绿'],
                ['rouge', '胭'],
              ].map(([tone, label], n) => (
                <span key={tone} className="flex flex-col items-center gap-1">
                  <Pigment
                    tone={tone}
                    className={cn('h-[13px] w-[13px]', n === 1 ? 'translate-y-[1px]' : '', n === 3 ? '-translate-y-[1px]' : '')}
                  />
                  <span className="text-[10px] text-ink-mute">{label}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-1.5 px-1 text-[10.5px] leading-[1.7] text-ink-mute">
            <div className="flex items-center gap-2">
              <BookOpen size={10} />4 条 · 2 收藏夹
            </div>
            <div className="flex items-center gap-1.5">
              网关 <span className="h-[5px] w-[5px] rounded-full bg-sage animate-pulse-soft" />
              <span className="text-sage-ink">在线</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 w-full max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page === 'item' ? `item-${itemId}` : page} className="page-enter">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => setPage('items')} go={go} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage go={go} />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}

