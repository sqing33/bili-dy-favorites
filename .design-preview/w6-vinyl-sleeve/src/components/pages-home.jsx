import React from 'react'
import { Sparkles, ArrowUpRight, ChevronRight } from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import { TONES, toneFor, toneKeyFor, catalogFor, SleeveCover, VinylDisc, CoverArt } from './record.jsx'
import { Btn, PlatformPill, Tag, TrackList, SectionRule, splitDuration } from './ui.jsx'

/* ---------------- 总览 ---------------- */

export function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      <Hero go={go} />
      <div className="mb-8 mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Featured item={first} go={go} />
        <div className="flex flex-col gap-3">
          <StatCard />
          <DigestCard go={go} />
        </div>
      </div>
      <SectionRule t="其余条目 / MORE PRESSINGS" aside="点击封套进入详情" tone="blue" className="mb-3.5" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => <ItemCard key={i.id} item={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* 大门幅：橙色封套 + 纸色内套 + 探出的黑胶 */
function Hero({ go }) {
  return (
    <section className="relative mb-4 overflow-hidden border border-ink/25 bg-sleeve-orange">
      <svg className="pointer-events-none absolute -bottom-32 -left-24 h-[360px] w-[360px] opacity-10" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="92" fill="none" stroke="#1b1712" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="74" fill="none" stroke="#1b1712" strokeWidth="1" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="#1b1712" strokeWidth="1" />
        <circle cx="100" cy="100" r="38" fill="none" stroke="#1b1712" strokeWidth="1" />
        <line x1="8" y1="100" x2="192" y2="100" stroke="#1b1712" strokeWidth="1" />
        <line x1="100" y1="8" x2="100" y2="192" stroke="#1b1712" strokeWidth="1" />
      </svg>

      <div className="relative grid items-center gap-9 px-9 py-9 md:grid-cols-[minmax(0,1fr)_300px] md:py-10">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2.5 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-ink">
            <span className="h-[3px] w-7 shrink-0 bg-ink" />
            SIDE A · 收藏夹唱片 2026
          </div>
          <h1 className="text-[33px] font-bold leading-[1.16] tracking-[-0.02em] text-ink sm:text-[38px]">
            四段收藏，<br className="hidden sm:block" />一页读完
          </h1>
          <p className="mt-3.5 max-w-[560px] text-[13px] leading-[1.85] text-ink">
            每条收藏都已压成一张唱片：封面、曲目、内页说明。需要时再问它，答案会标出音轨出处。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Btn
              primary
              onClick={() => go('ask')}
              className="!border-ink !bg-ink !text-paper !shadow-[0_2px_0_rgba(27,23,18,.3)] hover:!bg-[#3b342b] hover:!text-paper"
            >
              <Sparkles size={13} />直接提问
            </Btn>
            <Btn
              onClick={() => go('overview')}
              className="!border-ink/50 !text-ink hover:!border-ink hover:!bg-ink hover:!text-paper"
            >
              看归纳
            </Btn>
            <span className="ml-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink">
              4 TRACKS · 2 PLANTS · 33⅓ RPM
            </span>
          </div>
        </div>

        <div className="relative hidden h-[286px] md:block" aria-hidden="true">
          <div className="vinyl-card absolute inset-0">
            <div className="absolute right-1 top-1/2 z-0 w-[230px]" style={{ transform: 'translateY(-50%)' }}>
              <VinylDisc label="#c9a227" />
            </div>
            <div
              className="absolute left-0 top-1/2 z-10 w-[196px] -translate-y-1/2 -rotate-3 border border-ink/35 shadow-[0_20px_32px_-18px_rgba(27,23,18,.6)]"
              style={{ background: '#f2ead9' }}
            >
              <div className="relative aspect-square overflow-hidden">
                <CoverArt variant="horizon" hex="#f2ead9" paper="#d95f2b" ink="#1b1712" />
                <div className="absolute inset-y-0 left-0 w-[20px] bg-sleeve-orange">
                  <span className="spine-text absolute left-[5px] top-2 font-mono text-[7px] uppercase tracking-[0.18em] text-paper-cream">
                    KOL–001 · SIDE A
                  </span>
                </div>
                <span className="absolute right-1.5 top-1.5 border border-ink/25 px-1 py-[1px] font-mono text-[7px] tracking-[0.14em] text-ink/70">
                  INSERT
                </span>
                <div className="absolute inset-x-0 bottom-0 h-[42%]" style={{ background: 'linear-gradient(to top, rgba(27,23,18,.62), rgba(27,23,18,0))' }} />
                <div className="absolute bottom-2 left-[26px] right-2">
                  <div className="font-mono text-[7px] uppercase tracking-[0.18em] text-paper/70">33⅓ · STEREO</div>
                  <div className="mt-0.5 text-[10px] font-semibold leading-[1.45] text-paper">用 Three.js 纯代码渲染薄雾电车街角</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-between gap-3 border-t border-ink/30 bg-ink px-9 py-2 font-mono text-[8.5px] uppercase tracking-[0.16em] text-paper/70">
        <span>KOL–2026 · LONG PLAYING</span>
        <span className="hidden sm:inline">A &amp; R · 收藏夹唱片</span>
        <span>℗ 2026</span>
      </div>
    </section>
  )
}

/* bento 大卡：主打唱片 */
function Featured({ item, go }) {
  const tone = toneFor(item)
  const key = toneKeyFor(item)
  const times = splitDuration(item.duration, item.points.length)
  return (
    <article className="vinyl-card sleeve-card relative flex flex-col p-4">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-ink/15 pb-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0" style={{ background: tone.hex }} />
          最近入库 / NOW SPINNING
        </span>
        <span className="tracking-[0.12em]">KOL–001 · SIDE A</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-[250px_minmax(0,1fr)]">
        <button onClick={() => go('item', item.id)} className="block text-left focus:outline-none">
          <SleeveCover
            item={item}
            tone={key}
            gutter={44}
            showTitle
            coverClassName="transition-transform duration-300 group-hover:-translate-y-0.5"
          />
        </button>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2">
            <PlatformPill platform={item.platform} />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">{item.duration}</span>
            <span className="ml-auto font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute/80">A1–A4</span>
          </div>
          <button
            onClick={() => go('item', item.id)}
            className="mt-2 text-left text-[20px] font-bold leading-[1.42] tracking-[-0.01em] text-ink transition-colors duration-200 hover:text-[#a8421a] focus:outline-none"
          >
            {item.title}
          </button>
          <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">{item.summary}</p>

          <div className="mt-3.5">
            <TrackList dense rows={item.points.map((p, n) => ({ no: `A${n + 1}`, title: p, time: times[n] }))} tone={tone.hex} />
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-[10px] text-ink-mute">
            <span>{item.author}</span>
            <span className="text-ink/25">·</span>
            <span>{item.added}</span>
            <span className="ml-auto flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

function StatCard() {
  const rows = [
    { no: 'A1', k: '条目', v: 4 },
    { no: 'A2', k: '已生成卡片', v: 4 },
    { no: 'A3', k: '待处理', v: 0 },
  ]
  return (
    <article className="sleeve-card relative overflow-hidden p-4">
      <div className="absolute inset-y-0 left-0 w-[4px] bg-sleeve-mustard" />
      <div className="flex items-center justify-between border-b border-ink/15 pb-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
        <span>统计 / STATS</span>
        <span className="tracking-[0.12em]">KOL–042</span>
      </div>
      <div className="mt-1">
        {rows.map(({ no, k, v }, n) => (
          <div key={k} className={`flex items-baseline gap-2 ${n < rows.length - 1 ? 'border-b border-dotted border-ink/25' : ''}`}>
            <span className="w-[22px] shrink-0 font-mono text-[9px]" style={{ color: '#8f7216' }}>{no}</span>
            <span className="text-[11.5px] text-ink-mute">{k}</span>
            <span className="mx-1 flex-1 translate-y-[-4px] border-b border-dotted border-ink/20" />
            <span className="pb-1 text-[24px] font-bold leading-none tabular-nums text-ink">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-ink/15 pt-2 font-mono text-[8px] uppercase tracking-[0.12em] text-ink-mute">
        <span>4 条 · 2 收藏夹</span>
        <span>SYNCED 2H AGO</span>
      </div>
    </article>
  )
}

function DigestCard({ go }) {
  return (
    <article className="vinyl-card sleeve-card group flex-1">
      <button onClick={() => go('overview')} className="flex h-full w-full flex-col p-4 text-left focus:outline-none">
        <div className="flex items-center justify-between border-b border-ink/15 pb-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
          <span>归纳 / COMPILATION</span>
          <ArrowUpRight size={12} className="text-ink-mute/70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
        <div className="mt-3 flex gap-3">
          <span className="cover-inner relative h-[52px] w-[52px] shrink-0 overflow-hidden" style={{ background: '#3f7d5a' }}>
            <CoverArt variant="comp" hex="#3f7d5a" />
          </span>
          <p className="text-[12.5px] leading-[1.75] text-ink-soft">
            已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
          </p>
        </div>
        <div className="mt-auto pt-3">
          <div className="flex gap-1">
            {['#d95f2b', '#2e5fa3', '#c9a227'].map((c) => (
              <span key={c} className="h-1 flex-1" style={{ background: c, opacity: 0.85 }} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-ink-mute">
            <span>SIDE B · {GROUPS.length} GROUPS</span>
            <span className="flex items-center gap-1">打开 <ChevronRight size={10} /></span>
          </div>
        </div>
      </button>
    </article>
  )
}

/* 唱片架收尾：封底 / SIDE B，补满第二行 */
export function ShelfEnd() {
  return (
    <div className="sleeve-card relative flex flex-col overflow-hidden p-5 sm:col-span-2">
      <div className="flex items-center justify-between border-b border-ink/15 pb-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
        <span>封底 / SIDE B</span>
        <span>KOL–2026</span>
      </div>

      <div className="relative z-10 mt-4 max-w-[320px]">
        <h3 className="text-[20px] font-bold leading-[1.4] tracking-[-0.01em] text-ink">封套已全部上架</h3>
        <p className="mt-2 text-[12.5px] leading-[1.75] text-ink-mute">
          4 张唱片、2 个来源。悬停任意封套，黑胶会从右侧滑出；点击封套进入曲目与内页。
        </p>
      </div>

      <div className="relative z-10 mt-5 max-w-[340px]">
        {ITEMS.map((it, n) => (
          <div key={it.id} className="flex items-baseline gap-2.5 border-b border-dotted border-ink/25 py-[5px] last:border-0">
            <span className="w-[20px] shrink-0 font-mono text-[9px]" style={{ color: toneFor(it).hex }}>{`A${n + 1}`}</span>
            <span className="truncate text-[11.5px] text-ink-soft">{it.title}</span>
            <span className="ml-auto shrink-0 font-mono text-[8.5px] tracking-[0.08em] text-ink-mute">{catalogFor(it)}</span>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute right-[-60px] top-1/2 h-[380px] w-[380px] -translate-y-1/2" aria-hidden="true">
        <VinylDisc label="#c9a227" />
      </div>

      <div className="relative z-10 mt-auto flex items-center justify-between gap-2 border-t border-ink/15 pt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
        <span>END OF SIDE A · 4 TRACKS</span>
        <span>33⅓ RPM · STEREO</span>
      </div>
    </div>
  )
}

/* ---------------- 条目卡：封套 + 滑出的黑胶 ---------------- */

export function ItemCard({ item, onClick }) {
  const tone = toneFor(item)
  const key = toneKeyFor(item)
  return (
    <button
      onClick={onClick}
      className="vinyl-card group relative block h-full w-full text-left focus:outline-none"
    >
      <div className="sleeve-card sleeve-card-lift flex h-full flex-col p-2.5">
        <div className="mb-2 flex items-center justify-between px-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
          <span>{catalogFor(item)}</span>
          <span>33⅓ · STEREO</span>
        </div>

        <SleeveCover item={item} tone={key} gutter={38} />

        <div className="flex flex-1 flex-col px-0.5 pt-3">
          <div className="flex items-center gap-2">
            <PlatformPill platform={item.platform} />
            <span className="ml-auto font-mono text-[9.5px] tracking-[0.1em] text-ink-mute">{item.duration}</span>
          </div>
          <h3 className="mt-2 text-[14.5px] font-semibold leading-[1.5] text-ink transition-colors duration-200 group-hover:text-[#a8421a]">
            {item.title}
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-[1.7] text-ink-mute line-clamp-2">{item.summary}</p>

          <div className="mt-3 border-t border-dotted border-ink/25 pt-1.5">
            {item.points.slice(0, 2).map((p, n) => (
              <div key={n} className="flex items-baseline gap-2 py-[3px]">
                <span className="shrink-0 font-mono text-[8.5px]" style={{ color: tone.hex }}>{`A${n + 1}`}</span>
                <span className="truncate text-[11.5px] leading-[1.6] text-ink-soft">{p}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
            {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-ink/15 pt-2 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute/80">
            <span>{item.author}</span>
            <span>{item.added}</span>
          </div>
        </div>
      </div>
    </button>
  )
}
