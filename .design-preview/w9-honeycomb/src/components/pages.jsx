import React, { useState } from 'react'
import {
  AlertTriangle, ArrowRight, Check, ChevronRight, Clock, ExternalLink,
  Hash, Layers, Play, Quote, Search, Sparkles,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from '../data.js'
import { cn } from '../lib/utils'
import { Bee, Btn, Head, Hex, PLAT, PlatformTag, SectionTitle, Tag, WaxCard } from './ui.jsx'

/* ================= 总览 ================= */

const CLUSTER_TONES = {
  cream: {
    outer: 'linear-gradient(155deg,rgba(217,154,43,.6),rgba(184,121,26,.38))',
    inner: 'linear-gradient(160deg,#fffdf6,#fdf2d6)',
    ink: '#7a4d14',
  },
  bark: {
    outer: 'linear-gradient(155deg,#5e4429,#24170d)',
    inner: 'linear-gradient(160deg,#4d3721,#302114)',
    ink: '#f6c453',
  },
  honey: {
    outer: 'linear-gradient(155deg,#e9b347,#9a6516)',
    inner: 'linear-gradient(160deg,#ffeeb4,#f6c453 55%,#e5a733)',
    ink: '#3b2a1a',
  },
  leaf: {
    outer: 'linear-gradient(155deg,#8aa96c,#4f6d38)',
    inner: 'linear-gradient(160deg,#e7f0d8,#c3d6aa)',
    ink: '#334924',
  },
}

function CombCell({ left, top, tone = 'cream', children }) {
  const t = CLUSTER_TONES[tone]
  return (
    <div
      className="hex-clip absolute"
      style={{ left, top, width: 80, height: 92, padding: 2, background: t.outer }}
    >
      <div
        className="hex-clip flex h-full w-full flex-col items-center justify-center text-center leading-none"
        style={{ background: t.inner, color: t.ink, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45)' }}
      >
        {children}
      </div>
    </div>
  )
}

function ClusterStat({ n, l }) {
  return (
    <>
      <span className="text-[19px] font-semibold leading-none tabular-nums">{n}</span>
      <span className="mt-[5px] text-[10px] opacity-70">{l}</span>
    </>
  )
}

/* 7 格真实拼合的蜂巢簇：hero 的视觉签名 */
function HoneyCluster() {
  return (
    <div className="relative mx-auto h-[232px] w-[246px]" aria-hidden="true">
      <CombCell left={2} top={69}>
        <ClusterStat n="2" l="平台" />
      </CombCell>
      <CombCell left={42} top={0} tone="bark">
        <ClusterStat n="4" l="条目" />
      </CombCell>
      <CombCell left={82} top={69} tone="honey">
        <Bee className="mb-[2px] h-5 w-7" />
        <span className="text-[20px] font-semibold leading-none">4</span>
        <span className="mt-[4px] text-[10px] opacity-70">条收藏</span>
      </CombCell>
      <CombCell left={122} top={0}>
        <ClusterStat n="3" l="分组" />
      </CombCell>
      <CombCell left={162} top={69}>
        <ClusterStat n="24" l="标签" />
      </CombCell>
      <CombCell left={42} top={138} tone="leaf">
        <ClusterStat n="4" l="卡片" />
      </CombCell>
      <CombCell left={122} top={138}>
        <ClusterStat n="0" l="待处理" />
      </CombCell>
    </div>
  )
}

const METRICS = [
  { k: '条目', v: 4, Icon: Hash, tone: 'cream', vc: 'text-bark' },
  { k: '已生成卡片', v: 4, Icon: Check, tone: 'leaf', vc: 'text-leaf-deep' },
  { k: '待处理', v: 0, Icon: Clock, tone: 'cream', vc: 'text-bark-mute' },
]

export function ItemCard({ i, onClick }) {
  return (
    <WaxCard
      hover
      className="group h-full overflow-hidden transition-transform duration-300 hover:-translate-y-[2px]"
    >
      <button
        type="button"
        onClick={onClick}
        className="flex h-full w-full flex-col gap-2.5 p-4 text-left active:translate-y-px"
      >
        <div className="flex items-center gap-2">
          <Hex size={23} tone={i.platform === 'bili' ? 'clay' : 'leaf'}>
            <Play size={9} fill="currentColor" className="ml-[1px]" />
          </Hex>
          <PlatformTag platform={i.platform} />
          <span className="font-mono text-[10.5px] text-bark-mute">{i.duration}</span>
          <ArrowRight
            size={13}
            className="ml-auto -translate-x-1 text-wax/40 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-honey-800 group-hover:opacity-100"
          />
        </div>
        <div className="text-[14px] font-semibold leading-[1.55] text-bark transition-colors group-hover:text-honey-800">
          {i.title}
        </div>
        <div className="text-[12.5px] leading-[1.8] text-bark-soft">{i.summary}</div>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-1.5 text-[10.5px] text-bark-mute">
          <span className="hex-clip h-[5px] w-[4px] bg-wax/50" />
          <span>{i.author}</span>
          <span className="text-wax/40">·</span>
          <span>{i.added}</span>
        </div>
      </button>
    </WaxCard>
  )
}

export function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：文案 + 蜂巢簇 */}
      <section className="wax-card relative mb-8 overflow-hidden px-7 py-8 sm:px-9">
        <span className="comb-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <span
          className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full"
          style={{ background: 'radial-gradient(circle,rgba(246,196,83,.35),rgba(246,196,83,0) 70%)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_286px]">
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-honey-800">
              <Hex size={15} tone="honey">
                <span className="h-[3px] w-[3px] rounded-full bg-bark" />
              </Hex>
              收藏夹知识库
            </div>
            <h1 className="gold-title font-serif text-[32px] font-semibold leading-[1.25] tracking-[-0.01em] sm:text-[38px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[560px] text-[13.5px] leading-[1.85] text-bark-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} />
                直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>
                看归纳
                <ArrowRight size={13} />
              </Btn>
              <span className="ml-1 text-[11.5px] text-bark-mute">最近同步 2 小时前</span>
            </div>
            <div className="mt-5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-bark-mute/70">
              <span className="hex-clip h-[6px] w-[5px] bg-honey/70" />
              <span className="h-px w-8 bg-wax/30" />
              honeycomb / 4 cells / 2026
            </div>
          </div>
          <div className="relative hidden justify-self-center lg:block">
            <HoneyCluster />
          </div>
        </div>
      </section>

      {/* bento：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <WaxCard className="min-w-0">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-bark-soft">
                <span className="hex-clip h-[7px] w-[6px] bg-honey" />
                最近入库
              </span>
              <span className="font-mono text-[10.5px] text-bark-mute">01 / 04</span>
            </div>
            <button type="button" onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="comb-honey relative mb-4 flex h-[205px] items-center justify-center overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_rgba(217,154,43,.30)]">
                <span className="comb-grid absolute inset-0 opacity-40" aria-hidden="true" />
                <Hex size={64} className="relative transition-transform duration-300 group-hover:scale-105">
                  <Play size={20} fill="currentColor" className="ml-0.5" />
                </Hex>
                <span className="absolute left-2.5 top-2.5">
                  <PlatformTag platform={first.platform} />
                </span>
                <span className="wax-chip absolute bottom-2.5 right-2.5 px-1.5 py-0.5 font-mono text-[10.5px] text-bark-soft">
                  {first.duration}
                </span>
                <Bee className="absolute bottom-3 left-4 h-7 w-9 opacity-70" />
                <span className="absolute right-4 top-3 flex gap-[3px]" aria-hidden="true">
                  <span className="hex-clip h-[8px] w-[7px] bg-wax/30" />
                  <span className="hex-clip h-[10px] w-[9px] bg-honey/70" />
                  <span className="hex-clip h-[8px] w-[7px] bg-wax/30" />
                </span>
              </div>
              <div className="text-[16px] font-semibold leading-[1.5] text-bark transition-colors group-hover:text-honey-800">
                {first.title}
              </div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-bark-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </button>
          </div>
        </WaxCard>

        <div className="flex flex-col gap-3">
          <WaxCard>
            <div className="flex flex-col px-3.5 py-2">
              {METRICS.map(({ k, v, Icon, tone, vc }, n, arr) => (
                <div
                  key={k}
                  className={cn('flex items-center justify-between gap-3 px-1 py-2.5', n < arr.length - 1 && 'border-b border-wax/15')}
                >
                  <span className="flex items-center gap-2 text-[11.5px] text-bark-soft">
                    <Hex size={21} tone={tone}><Icon size={10} /></Hex>
                    {k}
                  </span>
                  <span className={cn('text-[22px] font-semibold leading-none tabular-nums', vc)}>{v}</span>
                </div>
              ))}
            </div>
          </WaxCard>

          <WaxCard className="flex-1">
            <button
              type="button"
              onClick={() => go('overview')}
              className="group flex h-full w-full flex-col justify-between p-4 text-left"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-bark-soft">
                    <span className="hex-clip h-[7px] w-[6px] bg-honey" />
                    归纳
                  </span>
                  <Hex size={19} tone="cream">
                    <ChevronRight size={10} className="transition-transform group-hover:translate-x-[1px]" />
                  </Hex>
                </div>
                <div className="text-[13px] leading-[1.8] text-bark-soft">
                  已分成 <span className="font-semibold text-bark">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                {[
                  { c: '#4f6d38', soft: '#eef3e4' },
                  { c: '#b8791a', soft: '#fdf0c7' },
                  { c: '#8f3f2c', soft: '#f8e9e3' },
                ].map((g, k) => (
                  <span
                    key={k}
                    className="hex-clip flex h-[22px] w-[19px] items-center justify-center text-[10px] font-semibold"
                    style={{ background: g.soft, color: g.c }}
                  >
                    {k + 1}
                  </span>
                ))}
                <span className="ml-auto font-mono text-[10px] text-bark-mute">3 groups</span>
              </div>
            </button>
          </WaxCard>
        </div>
      </div>

      <SectionTitle t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ================= 条目 ================= */

export function ItemsPage({ go }) {
  return (
    <>
      <Head
        t="条目"
        sub="共 4 条"
        acts={(
          <>
            <Btn small primary>全部</Btn>
            <Btn small>B站</Btn>
            <Btn small>抖音</Btn>
          </>
        )}
      />
      <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-bark-mute">
        <span className="hex-clip h-[6px] w-[5px] bg-honey" />
        按收藏时间倒序 · 4 个蜂巢格
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map(i => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ================= 详情 ================= */

export function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head t={item.title} sub={item.summary} acts={<Btn onClick={back}>返回</Btn>} />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <SectionTitle t="核心要点" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3 border-b border-wax/15 py-2.5 last:border-0">
                  <Hex size={20} tone={n === 0 ? 'honey' : 'cream'} className="mt-[2px]">
                    <span className="font-mono text-[9px] font-semibold">{n + 1}</span>
                  </Hex>
                  <span className="text-[13.5px] leading-[1.8] text-bark-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SectionTitle t="可执行步骤" />
            <ol className="relative ml-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3 pb-3.5 pl-0.5 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span
                      className="absolute left-[12px] top-[25px] w-px"
                      style={{
                        height: 'calc(100% - 17px)',
                        backgroundImage: 'repeating-linear-gradient(to bottom, rgba(217,154,43,.5) 0 4px, transparent 4px 9px)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <Hex size={24} tone={n === 0 ? 'honey' : 'cream'} className="relative mt-[1px]">
                    <span className="font-mono text-[9px] font-semibold">{n + 1}</span>
                  </Hex>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-bark-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SectionTitle t="容易踩的坑" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li
                  key={n}
                  className="flex gap-2.5 rounded-lg border border-wax/25 bg-honey-soft/60 px-3 py-2.5 text-[13px] leading-[1.78] text-[#6d4a12]"
                >
                  <Hex size={20} tone="clay" className="mt-[1px]"><AlertTriangle size={10} /></Hex>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionTitle t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="wax-card relative my-3 overflow-hidden px-5 py-4">
                <span className="comb-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
                <Quote size={28} className="absolute right-3 top-2 text-honey/60" fill="currentColor" />
                <blockquote className="relative font-serif text-[14px] italic leading-[1.9] text-bark-soft">
                  {q.text}
                </blockquote>
                <figcaption className="relative mt-2 flex items-center gap-1.5 font-mono text-[10.5px] text-bark-mute">
                  <span className="hex-clip h-[6px] w-[5px] bg-honey" />— {q.t}
                </figcaption>
              </figure>
            )) : (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-wax/35 bg-honey-soft/25 px-3 py-3 text-[12.5px] text-bark-mute">
                <span className="hex-clip h-[6px] w-[5px] bg-wax/50" />
                这条没有提取到金句
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="comb-honey relative overflow-hidden rounded-xl p-2 shadow-[inset_0_0_0_1px_rgba(217,154,43,.30)]">
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg">
              <span className="comb-grid absolute inset-0 opacity-60" aria-hidden="true" />
              <Hex size={66} className="relative">
                <Play size={19} fill="currentColor" className="ml-0.5" />
              </Hex>
              <span className="absolute left-2 top-2"><PlatformTag platform={item.platform} /></span>
              <span className="wax-chip absolute bottom-2 left-2 px-1.5 py-0.5 text-[10px] text-bark-soft">封面 / 代表帧</span>
              <span className="wax-chip absolute bottom-2 right-2 px-1.5 py-0.5 font-mono text-[10.5px] text-bark-soft">{item.duration}</span>
              <Bee className="absolute right-3 top-3 h-5 w-6 opacity-70" />
            </div>
          </div>

          <WaxCard>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn('flex justify-between gap-3 py-2 text-[11.5px]', n < arr.length - 1 && 'border-b border-wax/15')}
                >
                  <span className="text-bark-mute">{k}</span>
                  <span className="text-right text-bark-soft">{v}</span>
                </div>
              ))}
            </div>
          </WaxCard>

          <WaxCard>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-bark-mute">
                <span className="hex-clip h-[6px] w-[5px] bg-wax/60" />
                标签
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </WaxCard>

          <a
            href="#"
            onClick={e => e.preventDefault()}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg border py-2 text-[12.5px] font-medium transition-all active:translate-y-px',
              p.btn
            )}
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ================= 检索 ================= */

export function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i =>
    !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q))
  )
  return (
    <>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2">
            <Hex size={22} tone="cream"><Search size={10} /></Hex>
          </span>
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="w-full rounded-lg border border-wax/35 bg-paper/80 py-2.5 pl-[46px] pr-3 text-[13px] text-bark outline-none placeholder:text-bark-mute/70 focus:border-wax/60 focus:ring-4 focus:ring-honey/25"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <WaxCard className="overflow-hidden">
        <div className="flex items-center gap-2 border-b border-wax/15 bg-honey-soft/40 px-4 py-2.5">
          <Hex size={18} tone="honey"><Search size={9} /></Hex>
          <span className="text-[11px] font-medium text-bark-soft">命中 {hits.length} 条</span>
          <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-bark-mute">substring · 中文子串</span>
        </div>
        <div className="px-3">
          {hits.length ? hits.map((i, n) => (
            <div
              key={i.id}
              className={cn(
                'group flex gap-3 rounded-lg px-1 py-3.5 transition-colors hover:bg-honey-soft/35',
                n < hits.length - 1 && 'border-b border-wax/15'
              )}
            >
              <Hex size={34} tone="cream" className="mt-0.5">
                <Play size={12} className="text-bark-soft" />
              </Hex>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2 text-[10px] text-bark-mute">
                  <PlatformTag platform={i.platform} />
                  <span className="font-mono">03:12</span>
                  <span className="text-wax/60">·</span>
                  <span>字幕</span>
                </div>
                <div className="text-[13.5px] font-medium leading-[1.6] text-bark">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.8] text-bark-soft">
                  …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
                </div>
              </div>
            </div>
          )) : (
            <div className="flex flex-col items-center gap-2 py-14 text-[12.5px] text-bark-mute">
              <Hex size={30} tone="cream"><Search size={12} /></Hex>
              没有匹配的内容
            </div>
          )}
        </div>
      </WaxCard>
    </>
  )
}

/* ================= 问答 ================= */

export function AskPage() {
  return (
    <>
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[760px] space-y-6">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            {m.role === 'user' ? (
              <Hex size={30} tone="cream" className="mt-0.5">
                <span className="text-[10.5px] font-semibold">我</span>
              </Hex>
            ) : (
              <Hex size={30} tone="honey" className="mt-0.5">
                <Bee className="h-[17px] w-[21px]" />
              </Hex>
            )}
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.8] text-bark">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((para, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-bark-soft last:mb-0">{para}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 space-y-1.5">
                      {m.cites.map(c => (
                        <button
                          key={c.n}
                          type="button"
                          className="group flex w-full items-center gap-2.5 rounded-lg border border-wax/20 bg-paper/65 px-3 py-2 text-left text-[12.5px] transition-colors hover:border-wax/45 hover:bg-paper active:translate-y-px"
                        >
                          <Hex size={19} tone="honey">
                            <span className="text-[8.5px] font-bold">{c.n}</span>
                          </Hex>
                          <span className="truncate text-bark-soft">{c.title}</span>
                          <span className="ml-auto shrink-0 font-mono text-[10.5px] text-bark-mute">{c.t}</span>
                          <ChevronRight
                            size={12}
                            className="-mr-1 shrink-0 text-wax/40 transition-all group-hover:translate-x-0.5 group-hover:text-honey-800"
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-dashed border-wax/40 bg-honey-soft/30 px-2.5 py-1 text-[11px] text-bark-mute">
                      <span className="hex-clip h-[6px] w-[5px] bg-wax/50" />
                      无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 border-t border-wax/15 pt-4">
          <input
            placeholder="继续追问…"
            className="flex-1 rounded-lg border border-wax/35 bg-paper/80 px-3 py-2.5 text-[13px] text-bark outline-none placeholder:text-bark-mute/70 focus:border-wax/60 focus:ring-4 focus:ring-honey/25"
          />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ================= 归纳 ================= */

const HUES = [
  { c: '#4f6d38', soft: '#eef3e4', line: '#c9d9b4', tone: 'leaf' },
  { c: '#8a5a13', soft: '#fdf0c7', line: '#edd18d', tone: 'honey' },
  { c: '#8f3f2c', soft: '#f8e9e3', line: '#e7c3b7', tone: 'clay' },
]

export function OverviewPage() {
  return (
    <>
      <Head
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={(
          <>
            <Btn>重新生成</Btn>
            <Btn>导出 Markdown</Btn>
          </>
        )}
      />

      <WaxCard className="mb-4 overflow-hidden">
        <div className="relative flex flex-wrap items-center gap-4 px-5 py-4">
          <span className="comb-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
          <Hex size={40} tone="honey"><Layers size={16} /></Hex>
          <div className="relative">
            <div className="text-[13.5px] font-semibold text-bark">蜂巢剖面 · 3 组 4 条</div>
            <div className="mt-0.5 text-[11.5px] text-bark-mute">按主题把收藏酿进不同的格子</div>
          </div>
          <div className="relative ml-auto flex flex-wrap items-center gap-1.5">
            {GROUPS.map((g, k) => (
              <span
                key={g.name}
                className="flex items-center gap-1.5 rounded-full bg-paper/70 px-2 py-1 text-[10px] text-bark-soft shadow-[inset_0_0_0_1px_rgba(217,154,43,.25)]"
              >
                <span className="hex-clip h-[6px] w-[5px]" style={{ background: HUES[k].c }} />
                {String(k + 1).padStart(2, '0')} · {g.ids.length} 条
              </span>
            ))}
          </div>
        </div>
      </WaxCard>

      <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-3">
        {GROUPS.map((g, n) => {
          const h = HUES[n % 3]
          return (
            <WaxCard
              key={g.name}
              className={cn('overflow-hidden', n === 1 && 'lg:mt-10', n === 2 && 'lg:mt-5')}
            >
              <div className="relative">
                <div
                  className="relative flex items-center gap-2.5 border-b px-4 py-3"
                  style={{ backgroundColor: h.soft, borderColor: h.line }}
                >
                  <span className="comb-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
                  <Hex size={27} tone={h.tone} className="relative">
                    <span className="font-mono text-[11px] font-bold">{n + 1}</span>
                  </Hex>
                  <h3 className="relative text-[13.5px] font-semibold leading-snug" style={{ color: h.c }}>{g.name}</h3>
                  <span className="relative ml-auto shrink-0 text-[10.5px] text-bark-mute">{g.ids.length} 条</span>
                </div>

                <div className="px-4 py-4">
                  <p className="mb-3 text-[12.5px] leading-[1.8] text-bark-soft">{g.one_line}</p>
                  <p
                    className="mb-3.5 rounded-r-md border-l-2 py-2 pl-2.5 pr-2 text-[12.5px] leading-[1.75] text-[#5a452e]"
                    style={{ borderColor: h.c, backgroundColor: h.soft }}
                  >
                    <span className="font-semibold">建议 </span>{g.why}
                  </p>
                  {g.ids.map((id, k) => {
                    const item = ITEMS.find(x => x.id === id)
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-2 border-b border-wax/15 py-2 text-[12.5px] last:border-0"
                      >
                        <span className="w-3 shrink-0 font-mono text-[9px] text-bark-mute/70">{k + 1}</span>
                        <PlatformTag platform={item.platform} />
                        <span className="truncate text-bark">{item.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[10px] text-bark-mute">{item.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </WaxCard>
          )
        })}
      </div>
    </>
  )
}

/* ================= 任务 ================= */

const ST = {
  ok: { tone: 'leaf', Icon: Check, bar: 'bg-leaf', txt: 'text-leaf-deep' },
  run: { tone: 'honey', Icon: Clock, bar: 'bg-gradient-to-r from-honey to-wax', txt: 'text-bark-mute' },
  fail: { tone: 'clay', Icon: AlertTriangle, bar: 'bg-clay', txt: 'text-clay' },
}

export function TasksPage() {
  return (
    <>
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-4 grid grid-cols-3 gap-2.5">
        {[
          { k: '完成', v: '2', tone: 'leaf', Icon: Check },
          { k: '运行中', v: '1', tone: 'honey', Icon: Clock },
          { k: '失败', v: '1', tone: 'clay', Icon: AlertTriangle },
        ].map(({ k, v, tone, Icon }) => (
          <WaxCard key={k}>
            <div className="flex items-center gap-2.5 px-3 py-2.5">
              <Hex size={25} tone={tone}><Icon size={11} /></Hex>
              <div>
                <div className="text-[10px] uppercase tracking-[0.12em] text-bark-mute">{k}</div>
                <div className="text-[16px] font-semibold leading-tight text-bark">{v}</div>
              </div>
            </div>
          </WaxCard>
        ))}
      </div>

      <WaxCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-wax/15 bg-honey-soft/35 px-4 py-2.5">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-bark-soft">
            <span className="hex-clip h-[7px] w-[6px] bg-honey" />
            处理队列
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-bark-mute">4 cells</span>
        </div>
        <div className="px-4">
          {TASKS.map((t, n) => {
            const s = ST[t.s]
            const SIcon = s.Icon
            return (
              <div
                key={n}
                className={cn(
                  'group flex items-center gap-3 py-3 text-[13px] transition-colors hover:bg-honey-soft/25',
                  n < TASKS.length - 1 && 'border-b border-wax/15'
                )}
              >
                <Hex size={26} tone={s.tone}><SIcon size={11} /></Hex>
                <span className="min-w-0 flex-1 truncate text-bark">{t.n}</span>
                <div className="hidden h-[7px] w-[112px] shrink-0 overflow-hidden rounded-full comb-track sm:block">
                  <div className={cn('h-full rounded-full', s.bar)} style={{ width: `${t.p}%` }} />
                </div>
                <span className={cn('w-[62px] shrink-0 text-right font-mono text-[10.5px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </WaxCard>
    </>
  )
}
