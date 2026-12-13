import React from 'react'
import { Aperture, ArrowRight, ChevronRight, Film, Sparkles } from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import {
  Btn, FilmStrip, Grease, ItemCard, MiniFrame, NegFrame, Paper, PlatChip,
  RoomCard, Tag, frameNo,
} from './film.jsx'

const STATS = [
  { k: '条目', en: 'FRAMES', v: 4 },
  { k: '已冲印', en: 'PRINTED', v: 4 },
  { k: '待处理', en: 'QUEUE', v: 0 },
]

export default function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)

  return (
    <div className="page-in">
      {/* ---------- hero：接触印相表 ---------- */}
      <Paper className="relative mb-6 overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(192,57,43,.16),transparent_70%)]" aria-hidden="true" />
        <div className="relative px-5 pb-5 pt-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-ink-mute">
            <span>CONTACT SHEET · ROLL 001 · 2026.11</span>
            <span className="inline-flex items-center gap-1.5 text-safelight-deep">
              <span className="h-[5px] w-[5px] animate-safe-flicker rounded-full bg-safelight" />
              DARKROOM · SAFELIGHT ON
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
            <div className="min-w-0 max-w-[640px]">
              <h1 className="font-serif text-[31px] font-semibold leading-[1.22] tracking-[-0.01em] text-ink sm:text-[36px]">
                四段收藏，一页读完
              </h1>
              <p className="mt-2.5 max-w-[590px] text-[13.5px] leading-[1.8] text-ink-soft">
                每条收藏都已冲印成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 pb-1">
              <div className="flex items-center gap-2">
                <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
                <Btn onClick={() => go('overview')}>看归纳</Btn>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">LAST SYNC · 2H AGO · 4 EXPOSURES</span>
            </div>
          </div>
        </div>

        <div className="relative px-5 pb-5 sm:px-7">
          <FilmStrip
            tone="paper"
            top="ROLL 001 · 2026.11.20"
            bottom="KODAK 400TX · D-76 1:1 · 20°C"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ITEMS.map((it, idx) => (
                <div key={it.id} className="relative">
                  <NegFrame
                    idx={idx}
                    onClick={() => go('item', it.id)}
                    mark={idx === 0 ? 'circle' : idx === 2 ? 'check' : idx === 3 ? 'x' : undefined}
                    ratio="aspect-[3/2]"
                  >
                    <span className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-1.5 pb-1 pt-5 text-[9.5px] leading-[1.35] text-paper/90 opacity-0 transition-opacity duration-300 group-hover/neg:opacity-100">
                      {it.title}
                    </span>
                    {idx === 0 && (
                      <span className="absolute right-1.5 top-1.5 z-10 rotate-[-3deg] font-hand text-[13px] leading-none text-safelight drop-shadow-[0_1px_1px_rgba(0,0,0,.4)]">先看这条</span>
                    )}
                  </NegFrame>
                  <div className="mt-1 flex items-center justify-between px-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-white/40">
                    <span>{frameNo(idx)}</span>
                    <span>{it.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </FilmStrip>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-mute">
            <span className="inline-flex items-center gap-1.5"><Aperture size={10} className="text-safelight" />4 EXPOSURES · ALL PRINTED</span>
            <span className="text-ink-faint">RED CHINA MARKER = SELECTED</span>
          </div>
        </div>
      </Paper>

      {/* ---------- bento：大卡 + 窄列 ---------- */}
      <div className="mb-7 flex flex-col gap-3 lg:flex-row">
        <Paper className="group relative p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift lg:flex-[2]">
          <button type="button" onClick={() => go('item', first.id)} className="flex h-full w-full flex-col gap-3 text-left sm:flex-row">
            <div className="min-w-0 sm:w-[53%] sm:shrink-0">
              <FilmStrip tone="paper" top={`SELECTED · FRAME ${frameNo(0)}`} bottom="ENLARGEMENT · 8×10">
                <NegFrame idx={0} mark="circle" ratio="aspect-[3/2]" />
              </FilmStrip>
              <div className="mt-1.5 flex items-center justify-between px-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-faint">
                <span>ROLL 001 / 12</span><span>SHOT 2026.11.03</span>
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-safelight">
                  <span className="h-[4px] w-[4px] rounded-full bg-safelight" />01 / 最近入库
                </span>
                <PlatChip tone={first.platform} />
              </div>
              <div className="text-[16.5px] font-semibold leading-[1.5] text-ink transition-colors group-hover:text-safelight-deep">
                {first.title}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{first.summary}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {first.tags.map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
              <div className="mt-auto flex items-center gap-2 pt-4 font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-faint">
                <span className="truncate">{first.author}</span>
                <span className="text-ink/20">/</span>
                <span>{first.duration}</span>
                <ArrowRight size={14} className="ml-auto -translate-x-1 text-ink-faint transition-all duration-300 group-hover:translate-x-0 group-hover:text-safelight" />
              </div>
            </div>
          </button>
        </Paper>

        <div className="flex flex-col gap-3 lg:w-[320px] lg:shrink-0">
          <RoomCard className="p-4">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-ash">PRINT COUNTER / 冲印台</span>
              <Film size={12} className="text-safelight-bright" />
            </div>
            <div>
              {STATS.map(({ k, en, v }, n) => (
                <div key={k} className={`flex items-baseline justify-between gap-3 py-2.5 ${n < STATS.length - 1 ? 'border-b border-white/10' : ''}`}>
                  <span className="text-[11.5px] leading-none text-bone">
                    {k}<span className="ml-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ash/70">{en}</span>
                  </span>
                  <span className={`font-mono text-[25px] font-semibold leading-none tabular-nums ${v === 0 ? 'text-ash' : 'text-cream'}`}>{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="h-[3px] flex-1 bg-safelight/80" />
              <span className="h-[3px] flex-1 bg-safelight/60" />
              <span className="h-[3px] flex-1 bg-safelight/40" />
              <span className="h-[3px] flex-1 bg-safelight/20" />
              <span className="h-[3px] flex-1 bg-white/10" />
            </div>
          </RoomCard>

          <Paper className="flex-1">
            <button type="button" onClick={() => go('overview')} className="group flex h-full w-full flex-col justify-between p-4 text-left">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink-mute">SHEET 03 / 归纳</span>
                  <ChevronRight size={14} className="text-ink-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-safelight" />
                </div>
                <div className="mt-2 text-[13px] leading-[1.75] text-ink-soft">
                  已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
                </div>
              </div>
              <div className="mt-3 flex gap-1.5">
                {GROUPS.map((g, n) => (
                  <span key={g.name} className="relative block h-9 flex-1 overflow-hidden bg-room-deep">
                    <MiniFrame idx={n} className="h-full w-full opacity-80" />
                    <span className="absolute bottom-0.5 left-1 font-mono text-[7.5px] text-white/60">0{n + 1}</span>
                  </span>
                ))}
              </div>
            </button>
          </Paper>
        </div>
      </div>

      {/* ---------- 其余条目 ---------- */}
      <div className="mb-3 flex items-baseline gap-3">
        <span className="font-mono text-[10px] tracking-[0.2em] text-safelight-bright">SHEET 02</span>
        <h2 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.18em] text-bone">其余条目</h2>
        <span className="h-px flex-1 bg-white/15" />
        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-ash">点击进入详情</span>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((it, n) => (
          <ItemCard key={it.id} i={it} idx={n + 1} onClick={() => go('item', it.id)} />
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.2em] text-ash/60">
        <span>W5 · CONTACT SHEET / DARKROOM</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="relative inline-block h-3 w-3 shrink-0">
            <Grease type="check" size={14} className="left-0 top-0" />
          </span>
          ALL FRAMES DEVELOPED
        </span>
      </div>
    </div>
  )
}
