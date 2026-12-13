import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search as SearchIcon, MessageSquare, Layers, RefreshCw,
  ExternalLink, ChevronRight, Sparkles, AlertTriangle, Quote,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import {
  Starfield, Plate, PageHead, Sec, StarMark, Constellation, CONSTELLATIONS,
  MoonPhase, MoonStrip, HeroChart, SidebarMark, SpecimenChart, GoldDivider,
  BAYER, MAGS,
} from './components/celestial.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: SearchIcon },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const PLAT = {
  bili: {
    label: 'B站',
    cls: 'border-mist/35 bg-mist/10 text-mist',
    link: 'border-mist/35 bg-mist/10 text-mist hover:bg-mist/15',
  },
  dy: {
    label: '抖音',
    cls: 'border-gold/35 bg-gold/10 text-gold',
    link: 'border-gold/35 bg-gold/10 text-gold hover:bg-gold/15',
  },
}

const GROUP_LATIN = ['LUDUS ARTIFICIALIS', 'SCAENA PROCEDURALIS', 'MACHINA LOCALIS']

const Pill = ({ children, tone }) => (
  <span className={`inline-flex items-center rounded-[2px] border px-2 py-[1px] text-[10.5px] font-medium tracking-[0.04em] ${PLAT[tone]?.cls || 'border-gold/25 bg-gold/5 text-ink-mute'}`}>
    {children}
  </span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-[2px] border text-[12.5px] font-medium transition-all duration-200 active:translate-y-px
    ${small ? 'px-2.5 py-1' : 'px-3.5 py-[7px]'}
    ${primary
      ? 'border-gold/70 bg-gold text-night-950 shadow-[0_0_26px_-10px_rgba(212,175,106,0.65)] hover:border-gold-bright hover:bg-gold-bright'
      : 'border-gold/25 bg-night-800/40 text-ink-soft hover:border-gold/50 hover:bg-night-700/50 hover:text-gold-bright'}
    ${className}`}>
    {children}
  </button>
)

const SerifH = ({ children, className = '' }) => (
  <h1 className={`font-serif font-semibold tracking-[-0.005em] ${className}`}
    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,Georgia,serif' }}>
    {children}
  </h1>
)

/* ---------------- 条目卡片 ---------------- */

const ItemCard = ({ i, onClick, large, index = 0 }) => (
  <Plate className="group h-full min-h-[204px] transition-all duration-300 hover:-translate-y-[2px] hover:border-gold/80 hover:shadow-[0_0_34px_-16px_rgba(212,175,106,0.4)]">
    <button onClick={onClick} className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
      <div className="flex items-center gap-2">
        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
        <span className="coord text-[10px] text-ink-faint">{i.duration}</span>
        <span className="coord ml-auto flex items-center gap-1 text-[9px] uppercase tracking-[0.1em] text-gold/80">
          <StarMark size={7} /> {BAYER[index % 4]} · mag {MAGS[index % 4]}
        </span>
      </div>
      <div className={`font-serif font-semibold leading-[1.5] text-ink transition-colors group-hover:text-gold-bright ${large ? 'text-[16px]' : 'text-[14px]'}`}>{i.title}</div>
      <div className={`leading-[1.7] text-ink-soft ${large ? 'text-[13px]' : 'text-[12.5px]'}`}>{i.summary}</div>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => (
          <span key={t} className="rounded-[2px] border border-gold/15 bg-night-900/50 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2.5 border-t border-gold/10 pt-2 text-[11px] text-ink-mute/80">
        <span>{i.author}</span><span className="text-gold/30">·</span><span className="coord">{i.added}</span>
        <ChevronRight size={12} className="ml-auto shrink-0 -translate-x-1 text-gold/70 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
      </div>
    </button>
  </Plate>
)

/* ---------------- 归纳缩略星图 ---------------- */

function MiniSynthesis() {
  return (
    <svg viewBox="0 0 260 70" fill="none" aria-hidden="true" className="h-[68px] w-full">
      <g stroke="#d4af6a" strokeOpacity="0.35" strokeWidth="0.8" strokeLinecap="round">
        <line x1="30" y1="44" x2="58" y2="24" />
        <line x1="58" y1="24" x2="82" y2="40" />
        <line x1="132" y1="36" x2="152" y2="20" />
        <line x1="132" y1="36" x2="156" y2="52" />
        <line x1="204" y1="26" x2="228" y2="44" />
      </g>
      <g stroke="#d4af6a" strokeOpacity="0.18" strokeDasharray="1 3">
        <line x1="104" y1="10" x2="104" y2="58" />
        <line x1="178" y1="10" x2="178" y2="58" />
      </g>
      <g fill="#eef2ff">
        <circle cx="30" cy="44" r="1.1" opacity="0.7" />
        <circle cx="58" cy="24" r="2.4" />
        <circle cx="82" cy="40" r="1.1" opacity="0.7" />
        <circle cx="132" cy="36" r="2.2" />
        <circle cx="152" cy="20" r="0.9" opacity="0.6" />
        <circle cx="156" cy="52" r="0.9" opacity="0.6" />
        <circle cx="204" cy="26" r="1.8" />
        <circle cx="228" cy="44" r="1" opacity="0.7" />
      </g>
      <g fill="#d4af6a" fillOpacity="0.5" fontFamily="ui-monospace, monospace" fontSize="5.5">
        <text x="18" y="64">I</text><text x="120" y="64">II</text><text x="194" y="64">III</text>
      </g>
    </svg>
  )
}

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* hero：收藏星图 */}
      <Plate hot className="relative mb-8 overflow-hidden"
        coordTop="α 03ʰ 12ᵐ · δ +18°" coordBottom="Tabula I · MMXXVI">
        <div aria-hidden="true" className="pointer-events-none absolute inset-[6px] border border-gold/10" />
        <div className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(640px 320px at 82% 44%, rgba(212,175,106,.07), transparent 70%)' }} />
        <div className="relative flex items-center gap-6 px-8 py-8">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-px w-7 bg-gold/50" />
              <span className="latin text-[9.5px] text-gold/75">Atlas Caelestis · 收藏星图</span>
            </div>
            <SerifH className="text-[32px] leading-[1.24] text-ink sm:text-[38px]">
              四段<span className="text-gold-bright">收藏</span>，一页读完
            </SerifH>
            <p className="mt-3 max-w-[560px] text-[13.5px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-2 flex items-center gap-1.5 text-[11px] text-ink-faint">
                <span className="h-1 w-1 rounded-full bg-gold/80" /><span className="coord">LAST SYNC 2H</span>
              </span>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-gold/15 pt-3.5">
              <MoonStrip size={15} />
              <span className="coord text-[9px] uppercase tracking-[0.18em] text-ink-faint">Lunar Phases · 2026.11</span>
              <span className="ml-auto hidden text-[10px] italic text-ink-faint/80 md:inline">月相 · 上弦至望</span>
            </div>
          </div>
          <div className="hidden w-[340px] shrink-0 items-center justify-center self-stretch lg:flex">
            <HeroChart className="h-[332px] w-[340px]" />
          </div>
        </div>
      </Plate>

      {/* bento：左大卡 + 右窄列 */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row">
        <Plate className="group lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.16em] text-gold/80">
                <StarMark size={8} className="text-gold/70" />最近入库
              </span>
              <span className="coord text-[9px] text-ink-faint">TABULA 01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <div className="relative mb-4 h-[198px] overflow-hidden rounded-[2px] border border-gold/20">
                <SpecimenChart index={0} className="absolute inset-0 h-full w-full" />
                <span className="absolute left-2 top-2 z-10"><Pill tone={first.platform}>{PLAT[first.platform].label}</Pill></span>
                <span className="latin absolute right-3 top-2.5 z-10 text-[7.5px] text-gold/55">Currus</span>
                <span className="coord absolute bottom-2 right-2 z-10 rounded-[2px] border border-gold/25 bg-night-950/85 px-1.5 py-0.5 text-[10px] text-gold/85">{first.duration}</span>
              </div>
              <div className="font-serif text-[16px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-gold-bright">{first.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.7] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {first.tags.map(t => (
                  <span key={t} className="rounded-[2px] border border-gold/15 bg-night-900/50 px-1.5 py-[1px] text-[10.5px] text-ink-mute">{t}</span>
                ))}
                <span className="coord ml-auto flex items-center gap-1 text-[9px] text-gold/80"><StarMark size={6} /> α · MAG 2.1</span>
              </div>
            </button>
          </div>
        </Plate>

        <div className="flex flex-col gap-3 lg:w-[318px] lg:shrink-0">
          <Plate>
            <div className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10.5px] uppercase tracking-[0.16em] text-gold/80">星表</span>
                <span className="latin text-[7.5px] text-ink-faint/70">Catalogus</span>
              </div>
              {[
                { k: '条目', v: '04' },
                { k: '已生成卡片', v: '04' },
                { k: '待处理', v: '00' },
              ].map(({ k, v }, n, arr) => (
                <div key={k} className={`flex items-baseline justify-between gap-3 py-2 ${n < arr.length - 1 ? 'border-b border-gold/10' : ''}`}>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><StarMark size={7} className="text-gold/55" />{k}</span>
                  <span className="font-serif text-[23px] leading-none tabular-nums text-gold-bright">{v}</span>
                </div>
              ))}
            </div>
          </Plate>

          <Plate className="group flex-1">
            <button onClick={() => go('overview')} className="flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[10.5px] uppercase tracking-[0.16em] text-gold/80">归纳</span>
                  <span className="latin text-[7.5px] text-ink-faint/70">Synthesis</span>
                </div>
                <MiniSynthesis />
                <div className="mt-2 text-[12.5px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-medium text-gold-bright">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-gold/10 pt-2">
                <span className="coord text-[9px] text-ink-faint">03 GROUPS · 04 STELLAE</span>
                <ChevronRight size={12} className="text-gold/50 transition-transform group-hover:translate-x-0.5 group-hover:text-gold" />
              </div>
            </button>
          </Plate>
        </div>
      </div>

      <Sec t="其余条目" latin="Catalogus Minor" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} index={n + 1} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  const idx = Math.max(0, ITEMS.findIndex(x => x.id === item.id))
  const c = CONSTELLATIONS[idx % CONSTELLATIONS.length]
  return (
    <>
      <PageHead
        t={item.title}
        sub={item.summary}
        latin={`Stella ${BAYER[idx % 4]} · ${c.name}`}
        acts={<Btn onClick={back}><ChevronRight size={12} className="rotate-180" />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-8">
            <Sec t="核心要点" latin="Puncta" />
            <div className="border-t border-gold/10">
              {item.points.map((pt, n) => (
                <div key={n} className="group flex gap-3.5 border-b border-gold/10 py-3 transition-colors hover:bg-gold/5">
                  <span className="coord mt-[2px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/5 text-[9.5px] text-gold transition-colors group-hover:border-gold/60">{String(n + 1).padStart(2, '0')}</span>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <Sec t="可执行步骤" latin="Ordo" />
            <ol className="relative ml-[10px] mt-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-3.5 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[8px] top-[21px] h-[calc(100%-13px)] w-px bg-gradient-to-b from-gold/40 to-gold/10" />
                  )}
                  <span className="relative z-10 mt-[2px] flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border border-gold/45 bg-night-900">
                    <span className="h-[4px] w-[4px] rounded-full bg-gold/80" />
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <Sec t="容易踩的坑" latin="Cave" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 rounded-[2px] border border-mars/25 bg-mars/5 px-3 py-2 text-[13px] leading-[1.75] text-[#e6c4bb]">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-mars" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" latin="Dictum" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 overflow-hidden rounded-[2px] border border-gold/20 bg-night-800/50 px-5 py-4">
                <Quote size={26} className="absolute right-3 top-2 text-gold/15" fill="currentColor" />
                <StarMark size={9} className="mb-2 text-gold/60" />
                <blockquote className="relative text-[14.5px] italic leading-[1.9] text-ink"
                  style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,Georgia,serif' }}>
                  {q.text}
                </blockquote>
                <figcaption className="coord relative mt-2.5 flex items-center gap-2 text-[10px] text-gold/60">
                  — {q.t}<span className="h-px w-6 bg-gold/25" />ORIGO
                </figcaption>
              </figure>
            )) : <p className="text-[13px] text-ink-mute/70">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Plate className="overflow-hidden">
            <SpecimenChart index={idx} className="aspect-[16/11] w-full" />
            <span className="absolute left-2 top-2 z-10"><Pill tone={item.platform}>{p.label}</Pill></span>
            <span className="coord absolute right-2 top-2 z-10 text-[9px] text-gold/70">MAG {MAGS[idx % 4]}</span>
            <span className="coord absolute bottom-2 right-2 z-10 rounded-[2px] border border-gold/25 bg-night-950/85 px-1.5 py-0.5 text-[10px] text-gold-bright">{item.duration}</span>
          </Plate>

          <Plate>
            <div className="px-4 py-1.5">
              <div className="flex items-center justify-between border-b border-gold/10 py-2">
                <span className="text-[10.5px] uppercase tracking-[0.14em] text-gold/75">星表记录</span>
                <span className="latin text-[7.5px] text-ink-faint/70">Record</span>
              </div>
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-gold/10' : ''}`}>
                  <span className="text-ink-mute">{k}</span><span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
              <div className="coord flex justify-between border-t border-gold/10 py-2 text-[9px] text-ink-faint">
                <span>RA 03ʰ 12ᵐ</span><span>DEC +18°</span>
              </div>
            </div>
          </Plate>

          <Plate>
            <div className="px-4 py-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10.5px] uppercase tracking-[0.14em] text-gold/75">标签</span>
                <span className="latin text-[7.5px] text-ink-faint/70">Notae</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => (
                  <span key={t} className="rounded-[2px] border border-gold/20 bg-night-900/60 px-1.5 py-[1px] text-[11px] text-ink-soft">{t}</span>
                ))}
              </div>
            </div>
          </Plate>

          <a href="#" className={`flex items-center justify-center gap-1.5 rounded-[2px] border py-2 text-[12.5px] font-medium transition-colors ${p.link}`}>
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 星空索引条 ---------------- */

const CATALOG_STARS = [[150, 68], [382, 38], [612, 80], [852, 48]]
const CATALOG_LINKS = [[0, 1], [1, 2], [2, 3]]

function CatalogStrip({ go }) {
  return (
    <Plate className="mb-4 overflow-hidden">
      <div className="flex items-center gap-3 border-b border-gold/15 px-5 py-2.5">
        <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-gold/80">
          <StarMark size={8} className="text-gold" />星空索引
        </span>
        <span className="latin hidden text-[8px] text-ink-faint/70 sm:inline">Catalogus Pictus</span>
        <span className="coord ml-auto text-[9px] text-ink-faint">04 STELLAE · ORDO I</span>
      </div>
      <div className="px-6 pb-4 pt-3">
        <svg viewBox="0 0 1000 108" fill="none" aria-hidden="true" className="w-full">
          <g stroke="#d4af6a" strokeOpacity="0.2">
            <line x1="20" y1="94" x2="980" y2="94" />
            {Array.from({ length: 49 }, (_, i) => {
              const x = 20 + i * 20
              const major = i % 5 === 0
              return <line key={i} x1={x} y1="94" x2={x} y2={major ? 86 : 90} />
            })}
            <ellipse cx="500" cy="50" rx="430" ry="44" strokeOpacity="0.1" strokeDasharray="3 7" />
            <ellipse cx="500" cy="50" rx="300" ry="28" strokeOpacity="0.1" strokeDasharray="2 6" />
          </g>
          <g stroke="#d4af6a" strokeWidth="1.1" strokeOpacity="0.7" strokeLinecap="round">
            {CATALOG_LINKS.map(([a, b], i) => (
              <line key={i} x1={CATALOG_STARS[a][0]} y1={CATALOG_STARS[a][1]} x2={CATALOG_STARS[b][0]} y2={CATALOG_STARS[b][1]} />
            ))}
          </g>
          {CATALOG_STARS.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={i === 0 || i === 2 ? 13 : 9} fill="#eef2ff" opacity="0.05" />
              <circle cx={x} cy={y} r={i === 0 || i === 2 ? 3.2 : 2.3} fill={i === 0 || i === 2 ? '#eef2ff' : '#d4af6a'} />
              {i === 0 || i === 2 ? (
                <g stroke="#eef2ff" strokeWidth="0.7" opacity="0.4">
                  <line x1={x - 8} y1={y} x2={x + 8} y2={y} />
                  <line x1={x} y1={y - 8} x2={x} y2={y + 8} />
                </g>
              ) : null}
              <text x={x + 10} y={y - 8} fill="#d4af6a" fillOpacity="0.9" fontFamily="Georgia, serif" fontStyle="italic" fontSize="10">{BAYER[i]}</text>
            </g>
          ))}
          <g fill="#d4af6a" fillOpacity="0.45" fontFamily="ui-monospace, monospace" fontSize="6.5" letterSpacing="1">
            <text x="20" y="106">RA 03ʰ</text>
            <text x="500" y="106" textAnchor="middle">ECLIPTICA · CATALOGUS</text>
            <text x="980" y="106" textAnchor="end">DEC +18°</text>
          </g>
        </svg>
        <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {ITEMS.map((i, n) => (
            <button key={i.id} onClick={() => go('item', i.id)} className="group flex min-w-0 items-start gap-1.5 text-left">
              <span className="coord mt-[1px] shrink-0 text-[9px] text-gold/70">{BAYER[n]}</span>
              <span className="truncate text-[12px] leading-[1.6] text-ink-mute transition-colors group-hover:text-gold-bright">{i.title}</span>
            </button>
          ))}
        </div>
      </div>
    </Plate>
  )
}

/* ---------------- 检索 ---------------- */

function Highlight({ text, q }) {
  if (!q) return text
  const parts = String(text).split(q)
  return parts.map((p, i) => (
    <React.Fragment key={i}>
      {p}
      {i < parts.length - 1 && <mark className="rounded-[1px] bg-gold/20 px-[1px] text-gold-bright">{q}</mark>}
    </React.Fragment>
  ))
}

function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const hits = ITEMS.filter(i => !q
    || i.title.includes(q)
    || i.summary.includes(q)
    || i.points.some(p => p.includes(q))
    || i.tags.some(t => t.includes(q)))
  return (
    <>
      <PageHead t="检索" sub="中文子串匹配，结果为原文片段" latin="Quaestio · Fons"
        acts={<span className="coord flex items-center gap-1.5 text-[10px] text-gold/60"><StarMark size={8} />{hits.length} STELLAE</span>} />

      <div className="mb-2 flex gap-2">
        <div className="relative flex-1">
          <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gold/50" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词，如「显存」"
            className="field-night w-full py-2.5 pl-9 pr-3 text-[13px]" />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-1.5">
        <span className="latin mr-1 text-[8.5px] text-gold/55">Quaere</span>
        {['AI', '游戏', '显存', '雾'].map(s => (
          <button key={s} onClick={() => setQ(s)}
            className={`rounded-[2px] border px-2 py-[2px] text-[10.5px] transition-colors ${q === s
              ? 'border-gold/50 bg-gold/10 text-gold-bright'
              : 'border-gold/15 text-ink-mute hover:border-gold/35 hover:text-ink'}`}>{s}</button>
        ))}
        <span className="coord ml-auto hidden text-[9px] text-ink-faint/70 sm:inline">TITLE · SUBTITLE · PUNCTA · NOTAE</span>
      </div>

      <Plate className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-gold/15 px-5 py-2.5">
          <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-gold/75">
            <StarMark size={7} className="text-gold/70" />匹配片段
          </span>
          <span className="coord text-[9px] text-ink-faint">{hits.length} / 04</span>
        </div>
        {hits.length ? hits.map((i, k) => {
          const idx = ITEMS.findIndex(x => x.id === i.id)
          const snippet = i.points.find(p => q && p.includes(q)) || i.summary
          return (
            <button key={i.id} onClick={() => go('item', i.id)}
              className="group flex w-full items-start gap-3.5 border-b border-gold/10 px-5 py-3.5 text-left transition-colors last:border-0 hover:bg-gold/5">
              <span className="mt-0.5 flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold/5">
                <StarMark size={10} className="text-gold/80" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2 text-[10.5px] text-ink-faint">
                  <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                  <span className="coord">字幕 · {i.duration}</span>
                  <span className="text-gold/30">·</span>
                  <span>{i.tags[0]}</span>
                  <span className="coord ml-auto hidden items-center gap-1 text-[9px] text-gold/45 sm:flex">
                    <StarMark size={6} />{BAYER[idx % 4]}
                  </span>
                </div>
                <div className="text-[13.5px] font-medium text-ink transition-colors group-hover:text-gold-bright">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft"><Highlight text={snippet} q={q} /></div>
              </div>
              <ChevronRight size={13} className="mt-1 shrink-0 text-gold/30 transition-all group-hover:translate-x-0.5 group-hover:text-gold/80" />
            </button>
          )
        }) : (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <StarMark size={18} className="text-gold/30" />
            <div className="text-[13px] text-ink-mute">没有匹配的内容</div>
            <div className="text-[11.5px] text-ink-faint">换一个关键词，或到「条目」里直接翻卡片</div>
          </div>
        )}
      </Plate>

      <Plate className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-gold/15 px-5 py-2.5">
          <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-gold/75">
            <StarMark size={7} className="text-gold/70" />继续探索
          </span>
          <button onClick={() => go('overview')}
            className="group flex items-center gap-1 text-[10.5px] text-ink-mute transition-colors hover:text-gold-bright">
            按归纳查看<ChevronRight size={11} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3">
          {GROUPS.map((g, n) => (
            <button key={g.name} onClick={() => go('overview')}
              className="group flex items-center gap-3 border-t border-gold/10 px-4 py-3 text-left transition-colors first:border-t-0 hover:bg-gold/5 sm:border-l sm:border-t-0 sm:first:border-l-0">
              <Constellation stars={CONSTELLATIONS[n % 3].stars} links={CONSTELLATIONS[n % 3].links}
                className="h-[28px] w-[38px] shrink-0" lineWidth={0.6} lineOpacity={0.7} starScale={1.2} />
              <div className="min-w-0">
                <div className="truncate text-[12px] text-ink-soft transition-colors group-hover:text-gold-bright">{g.name}</div>
                <div className="latin mt-0.5 truncate text-[7px] text-gold/50">{GROUP_LATIN[n]}</div>
              </div>
              <span className="coord ml-auto shrink-0 text-[9px] text-ink-faint">{g.ids.length}</span>
            </button>
          ))}
        </div>
      </Plate>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage({ go }) {
  const cited = ASK.flatMap(m => (m.cites || []).map(c => c.title))
    .filter((t, i, arr) => arr.indexOf(t) === i)
    .map(t => ITEMS.find(x => x.title === t))
    .filter(Boolean)
  return (
    <>
      <PageHead t="问答" sub="答案只依据你的收藏，每条都带出处" latin="Quaestio · Responsum" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_258px]">
        <div className="min-w-0">
        <div className="mb-7 flex items-center gap-3">
          <span className="latin text-[8.5px] text-gold/60">Colloquium</span>
          <span className="h-px flex-1 bg-gradient-to-r from-gold/25 to-transparent" />
          <MoonPhase phase={2} size={14} className="opacity-70" />
        </div>

        <div className="space-y-6">
          {ASK.map((m, n) => m.role === 'user' ? (
            <div key={n} className="flex gap-3.5">
              <span className="mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border border-mist/35 bg-mist/10 text-[10.5px] text-mist">我</span>
              <div className="min-w-0 flex-1 pt-1">
                <div className="latin mb-1 text-[7.5px] text-ink-faint">Observator</div>
                <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
              </div>
            </div>
          ) : (
            <div key={n} className="flex gap-3.5">
              <span className="mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10">
                <StarMark size={11} className="text-gold" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="latin text-[8px] text-gold/65">Catalogus</span>
                  <span className="h-px w-6 bg-gold/25" />
                  <span className="coord text-[8.5px] text-ink-faint">FONS EX COLLECTIS</span>
                </div>
                {m.paras.map((p, k) => (
                  <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                ))}
                {m.cites.length > 0 ? (
                  <div className="mt-4 border-t border-gold/10 pt-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-ink-faint">
                      <StarMark size={7} className="text-gold/60" />出处 · Fons
                    </div>
                    <div className="space-y-1.5">
                      {m.cites.map(c => {
                        const target = ITEMS.find(x => x.title === c.title)
                        return (
                          <button key={c.n} onClick={() => target && go('item', target.id)}
                            className="group flex w-full items-center gap-2.5 rounded-[2px] border border-gold/15 bg-night-900/40 px-3 py-2 text-left text-[12px] transition-colors hover:border-gold/40 hover:bg-gold/5">
                            <span className="coord flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border border-gold/40 text-[9px] text-gold">{c.n}</span>
                            <span className="truncate text-ink-soft">{c.title}</span>
                            <span className="coord ml-auto shrink-0 text-[10px] text-ink-faint">{c.t}</span>
                            <ChevronRight size={12} className="shrink-0 text-gold/30 transition-all group-hover:translate-x-0.5 group-hover:text-gold/80" />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-[2px] border border-dashed border-gold/25 px-2.5 py-1 text-[11.5px] text-ink-mute">
                    <StarMark size={8} className="text-gold/40" />无出处 · 资料里没有
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 border-t border-gold/15 pt-4">
          <div className="flex gap-2">
            <input placeholder="继续追问…" className="field-night flex-1 px-3 py-2.5 text-[13px]" />
            <Btn primary>发送</Btn>
          </div>
          <div className="coord mt-2 flex items-center justify-between text-[8.5px] uppercase tracking-[0.14em] text-ink-faint/70">
            <span>Only from your 4 collected items</span>
            <span>Answers cite sources</span>
          </div>
        </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-3">
            <Plate>
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10.5px] uppercase tracking-[0.16em] text-gold/80">出处星表</span>
                  <span className="latin text-[7.5px] text-ink-faint/70">Fons</span>
                </div>
                {cited.map(i => {
                  const idx = ITEMS.findIndex(x => x.id === i.id)
                  return (
                    <button key={i.id} onClick={() => go('item', i.id)}
                      className="group/row block w-full border-t border-gold/10 py-2.5 text-left">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="coord text-[9px] text-gold/60">{BAYER[idx % 4]}</span>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="coord ml-auto text-[9px] text-ink-faint">{i.duration}</span>
                      </div>
                      <div className="text-[12px] leading-[1.65] text-ink-soft transition-colors group-hover/row:text-gold-bright">{i.title}</div>
                    </button>
                  )
                })}
                <div className="coord mt-2 flex items-center gap-1.5 border-t border-gold/10 pt-2 text-[8.5px] uppercase tracking-[0.12em] text-ink-faint">
                  <StarMark size={6} className="text-gold/50" />{cited.length} sources cited
                </div>
              </div>
            </Plate>

            <Plate>
              <div className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10.5px] uppercase tracking-[0.16em] text-gold/80">观测提示</span>
                  <span className="latin text-[7.5px] text-ink-faint/70">Nota</span>
                </div>
                <Constellation stars={CONSTELLATIONS[3].stars} links={CONSTELLATIONS[3].links}
                  className="mb-1 h-[46px] w-full opacity-70" lineWidth={0.7} lineOpacity={0.7} />
                <MoonStrip size={12} className="mb-2.5" />
                <p className="text-[12px] leading-[1.7] text-ink-mute">答案只使用已收藏的 4 条内容；没有依据时会直接说明，不编造出处。</p>
                <div className="coord mt-3 flex justify-between border-t border-gold/10 pt-2 text-[8.5px] text-ink-faint">
                  <span>4 STELLAE</span><span>03 GROUPS</span>
                </div>
              </div>
            </Plate>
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
      <PageHead t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02" latin="Synthesis · Constellatio"
        acts={<><Btn primary>重新生成</Btn><Btn>导出 Markdown</Btn></>} />

      <div className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-2 border-y border-gold/10 py-2.5">
        {[
          { k: '星座', v: '03', cls: 'coord' },
          { k: '星数', v: '04', cls: 'coord' },
          { k: '最高重复', v: GROUP_LATIN[0], cls: 'latin text-[9px]' },
        ].map(({ k, v, cls }) => (
          <span key={k} className="flex items-baseline gap-2">
            <span className="text-[10px] uppercase tracking-[0.14em] text-ink-faint">{k}</span>
            <span className={`text-gold-bright ${cls}`}>{v}</span>
          </span>
        ))}
        <span className="coord ml-auto hidden items-center gap-1.5 text-[9px] text-ink-faint md:flex">
          <StarMark size={7} className="text-gold/50" />AUTO-CLUSTERED
        </span>
      </div>

      <div className="space-y-3.5">
        {GROUPS.map((g, n) => {
          const c = CONSTELLATIONS[n % CONSTELLATIONS.length]
          return (
            <Plate key={g.name} className="group overflow-hidden">
              <div className="relative flex items-center gap-3 border-b border-gold/15 bg-gradient-to-r from-gold/10 via-transparent to-transparent px-5 py-3">
                <span aria-hidden="true" className="absolute left-0 top-0 h-full w-[2px] bg-gold/60" />
                <span className="coord shrink-0 text-[10px] text-gold/55">{String(n + 1).padStart(2, '0')}</span>
                <Constellation stars={c.stars} links={c.links} className="h-[36px] w-[78px] shrink-0" lineWidth={0.5} lineOpacity={0.75} starScale={1.15} />
                <div className="min-w-0">
                  <h3 className="font-serif text-[14.5px] font-semibold leading-tight text-ink">{g.name}</h3>
                  <div className="latin mt-0.5 text-[7.5px] text-gold/55">{GROUP_LATIN[n]}</div>
                </div>
                <span className="coord ml-auto flex shrink-0 items-center gap-1.5 text-[10px] text-ink-mute">
                  <StarMark size={8} className="text-gold/60" />{g.ids.length} 颗
                </span>
              </div>
              <div className="px-5 py-4">
                <p className="mb-3 text-[13px] leading-[1.75] text-ink-soft">{g.one_line}</p>
                <p className="mb-4 border-l border-gold/50 bg-gold/5 py-2 pl-3 pr-2 text-[12.5px] leading-[1.75] text-ink-soft">
                  <span className="font-medium text-gold">建议 </span>{g.why}
                </p>
                <div className="border-t border-gold/10">
                  {g.ids.map(id => {
                    const i = ITEMS.find(x => x.id === id)
                    const idx = ITEMS.findIndex(x => x.id === id)
                    return (
                      <button key={id} onClick={() => go('item', id)}
                        className="group/row flex w-full items-center gap-2.5 border-b border-gold/10 py-2.5 text-left transition-colors last:border-0 hover:bg-gold/5">
                        <span className="coord w-4 shrink-0 text-[9px] text-ink-faint">{BAYER[idx % 4]}</span>
                        <Pill tone={i.platform}>{PLAT[i.platform].label}</Pill>
                        <span className="truncate text-[12.5px] text-ink transition-colors group-hover/row:text-gold-bright">{i.title}</span>
                        <span className="coord ml-auto shrink-0 text-[10px] text-ink-faint">{i.duration}</span>
                        <ChevronRight size={12} className="shrink-0 text-gold/25 transition-all group-hover/row:translate-x-0.5 group-hover/row:text-gold/70" />
                      </button>
                    )
                  })}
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
  ok: { ring: 'border-starlight/25', dot: 'bg-starlight', bar: 'bg-starlight/60', txt: 'text-ink-mute' },
  run: { ring: 'border-gold/50', dot: 'bg-gold animate-pulse-gold', bar: 'bg-gold', txt: 'text-gold' },
  fail: { ring: 'border-mars/40', dot: 'bg-mars', bar: 'bg-mars/80', txt: 'text-mars' },
}

function TasksPage() {
  const stats = [
    { k: '已完成', v: '02', cls: 'text-ink' },
    { k: '运行中', v: '01', cls: 'text-gold-bright' },
    { k: '失败', v: '01', cls: 'text-mars' },
  ]
  return (
    <>
      <PageHead t="任务" sub="队列 1 个运行中，1 个失败" latin="Observationes · Census"
        acts={<Btn primary>重试失败</Btn>} />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map(({ k, v, cls }) => (
          <Plate key={k}>
            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-ink-faint">{k}</div>
                <div className={`mt-1 font-serif text-[22px] leading-none tabular-nums ${cls}`}>{v}</div>
              </div>
              <StarMark size={14} className="text-gold/25" />
            </div>
          </Plate>
        ))}
      </div>

      <Plate className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-gold/15 px-5 py-3">
          <span className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.16em] text-gold/80">
            <StarMark size={8} className="text-gold/70" />观测日志
          </span>
          <span className="coord text-[9px] text-ink-faint">04 RECORDS · LAST SYNC 2H</span>
        </div>
        {TASKS.map((t, n) => {
          const s = ST[t.s]
          return (
            <div key={n}
              className={`group flex items-center gap-3 border-b border-gold/10 px-5 py-3.5 transition-colors hover:bg-gold/5 ${t.s === 'run' ? 'bg-gold/5' : ''}`}>
              <span className={`relative flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border ${s.ring}`}>
                <span className={`h-[4px] w-[4px] rounded-full ${s.dot}`} />
              </span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] leading-[1.7] text-ink-soft transition-colors group-hover:text-ink">{t.n}</span>
              <div className="hidden w-[132px] shrink-0 sm:block">
                <div className="relative h-[6px] w-full overflow-hidden border border-gold/20 bg-night-900/80">
                  <div className={`h-full ${s.bar}`} style={{ width: `${t.p}%` }} />
                  <div className="pointer-events-none absolute inset-0"
                    style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 10px, rgba(7,11,28,0.85) 10px 11px)' }} />
                </div>
              </div>
              <span className={`coord w-[72px] shrink-0 text-right text-[10px] ${s.txt}`}>{t.m}</span>
            </div>
          )
        })}
        <div className="flex items-center justify-between px-5 py-2.5">
          <span className="coord text-[9px] text-ink-faint">TRANSCRIPTIO · ASR · OCR</span>
          <span className="flex items-center gap-1.5 text-[10px] text-ink-mute">
            <span className="h-1 w-1 rounded-full bg-mars" />1 项需要处理
          </span>
        </div>
      </Plate>

      <div className="mt-4 flex items-start gap-2 text-[10.5px] leading-[1.7] text-ink-faint">
        <StarMark size={7} className="mt-[3px] shrink-0 text-gold/40" />
        转写失败后可重试；抽帧 OCR 支持断点续跑，不重复消耗额度。
      </div>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo(0, 0)
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="relative flex min-h-screen">
      <Starfield />

      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-gold/15 bg-night-950/75 px-3 py-5 backdrop-blur-sm">
        <div aria-hidden="true" className="chart-edge pointer-events-none absolute right-0 top-0 h-full w-[5px] opacity-40" />
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-full w-px bg-gold/15" />

        <div className="mb-7 flex items-center gap-2.5 px-2">
          <SidebarMark size={34} className="shrink-0" />
          <div className="min-w-0">
            <div className="text-[13px] font-medium tracking-[0.04em] text-ink">收藏星图</div>
            <div className="latin mt-0.5 text-[7.5px] text-gold/60">Atlas Caelestis</div>
          </div>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => go(key)}
              className={`group/nav relative flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-[7px] text-[13px] transition-all duration-200 active:translate-y-px
                ${page === key
                  ? 'bg-gold/10 font-medium text-gold-bright shadow-[inset_0_0_0_1px_rgba(212,175,106,0.18)]'
                  : 'text-ink-mute hover:bg-gold/5 hover:text-ink'}`}>
              {page === key && <span className="absolute left-0 top-1/2 h-3.5 w-[2px] -translate-y-1/2 bg-gold" />}
              <Icon size={14} className={page === key ? 'text-gold' : 'text-ink-faint transition-colors group-hover/nav:text-gold/70'} />
              {label}
              {page === key && <StarMark size={7} className="ml-auto text-gold/60" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-2 px-2.5">
          <GoldDivider className="mb-3" />
          <div className="flex items-center gap-2">
            <MoonPhase phase={2} size={16} />
            <span className="coord text-[9px] uppercase tracking-[0.14em] text-ink-faint">Lunar · 上弦</span>
          </div>
          <div className="coord text-[9px] text-ink-faint">RA 03ʰ 12ᵐ · DEC +18°</div>
          <div className="text-[11px] leading-relaxed text-ink-mute">4 条 · 2 收藏夹</div>
          <div className="flex items-center gap-1.5 text-[11px]">
            网关 <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80 animate-twinkle" />
            <span className="text-emerald-300/90">在线</span>
          </div>
          <div className="latin pt-1 text-[7px] text-ink-faint/60">Tabula II · Star Chart</div>
        </div>
      </aside>

      <main className="flex min-h-screen min-w-0 max-w-[1120px] flex-1 flex-col px-8 pb-20 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && (
          <>
            <PageHead t="条目" sub="共 4 条" latin="Catalogus · 04 Stellae"
              acts={<><Btn small primary>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>} />
            <CatalogStrip go={go} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map((i, n) => <ItemCard key={i.id} i={i} index={n} onClick={() => go('item', i.id)} />)}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-gold/10 pt-3">
              <span className="coord text-[9px] uppercase tracking-[0.14em] text-gold/55">04 Stellae</span>
              <span className="flex items-center gap-1.5 text-[10.5px] text-ink-mute"><span className="h-1 w-1 rounded-full bg-mist" />B站 2</span>
              <span className="flex items-center gap-1.5 text-[10.5px] text-ink-mute"><span className="h-1 w-1 rounded-full bg-gold" />抖音 2</span>
              <span className="coord ml-auto text-[9px] text-ink-faint">MAG 2.1 — 3.6</span>
            </div>
          </>
        )}
        {page === 'item' && <Item item={item} back={() => go('items')} />}
        {page === 'search' && <SearchPage go={go} />}
        {page === 'ask' && <AskPage go={go} />}
        {page === 'overview' && <OverviewPage go={go} />}
        {page === 'tasks' && <TasksPage />}

        <footer className="mt-auto flex items-center gap-3 pt-14" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/20" />
          <StarMark size={7} className="text-gold/50" />
          <span className="coord text-[9px] uppercase tracking-[0.18em] text-ink-faint/70">Atlas Caelestis · W2</span>
          <StarMark size={7} className="text-gold/50" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/20" />
        </footer>
      </main>
    </div>
  )
}
