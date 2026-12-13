import React, { useState } from 'react'
import {
  AlertTriangle, ArrowLeft, ArrowUpRight, ChevronRight, Disc, ExternalLink,
  Quote, RotateCw, Search,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from '../data.js'
import {
  TONES, toneKeyFor, catalogFor, SleeveCover, CoverArt,
} from './record.jsx'
import {
  Btn, PlatformPill, Tag, PageHead, SectionRule, TrackList, splitDuration, Highlight, MiniCover,
} from './ui.jsx'

/* ---------------- 详情：左大封套 / 右曲目与说明 ---------------- */

export function ItemPage({ item, back }) {
  const key = toneKeyFor(item)
  const tone = TONES[key]
  const cat = catalogFor(item)
  const aTimes = splitDuration(item.duration, item.points.length)
  const bTimes = splitDuration(item.duration, item.steps.length)

  return (
    <>
      <PageHead
        t={item.title}
        sub={item.summary}
        kicker={`${cat} · SIDE A/B · ${item.author}`}
        tone={key}
        acts={<Btn onClick={back}><ArrowLeft size={12} />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
          <div className="vinyl-card group">
            <SleeveCover item={item} tone={key} gutter={64} showTitle />
            <div className="mt-6 flex items-end justify-between border-t border-ink/20 pt-3">
              <div>
                <div className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-ink-mute">CATALOG</div>
                <div className="mt-0.5 font-mono text-[20px] font-semibold tracking-[0.04em] text-ink">{cat}</div>
              </div>
              <div className="text-right font-mono text-[8.5px] uppercase leading-[1.9] tracking-[0.14em] text-ink-mute">
                <div>SIDE A / {item.points.length} TRACKS</div>
                <div>SIDE B / {item.steps.length} TRACKS</div>
              </div>
            </div>
          </div>

          <div className="paper-card mt-3 px-4 py-1">
            {[
              ['平台', item.platform === 'bili' ? 'B站' : '抖音'],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div
                key={k}
                className={`flex justify-between gap-3 py-2 text-[11.5px] ${n < arr.length - 1 ? 'border-b border-dotted border-ink/25' : ''}`}
              >
                <span className="font-mono uppercase tracking-[0.1em] text-ink-mute">{k}</span>
                <span className="text-right text-ink-soft">{v}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
          </div>

          <a
            href="#"
            className="mt-3 flex items-center justify-center gap-1.5 border border-ink/30 px-3 py-2 text-[12px] font-medium text-ink-soft transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper"
          >
            在原站打开 <ExternalLink size={11} />
          </a>
        </div>

        <div className="min-w-0">
          <div className="paper-card relative mb-7 px-5 py-4">
            <div className="absolute inset-y-0 left-0 w-[4px]" style={{ background: tone.hex }} />
            <div className="mb-1.5 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
              <span>内页说明 / LINER NOTES</span>
              <span className="tracking-[0.1em]">A&amp;R · 2026</span>
            </div>
            <p className="text-[13px] leading-[1.85] text-ink-soft">
              来自 {item.author} 的一手录音，已按「要点 / 步骤 / 压片备注 / 金句」压成两面。
              左侧是编号 {cat} 的封套，右面是曲目表与内页。
            </p>
          </div>

          <section className="mb-8">
            <SectionRule t="SIDE A · 曲目表" aside={`${item.points.length} TRACKS`} tone={key} />
            <TrackList
              wrap
              rows={item.points.map((p, n) => ({ no: `A${n + 1}`, title: p, time: aTimes[n] }))}
              tone={tone.hex}
            />
          </section>

          <section className="mb-8">
            <SectionRule t="SIDE B · 可执行步骤" aside={`${item.steps.length} TRACKS`} tone={key} />
            <ol className="relative ml-1">
              {item.steps.map((s, n) => (
                <li key={n} className="relative flex items-baseline gap-3.5 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[11px] top-[24px] h-[calc(100%-16px)] w-px bg-ink/20" />
                  )}
                  <span className="relative mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-ink/30 bg-paper-cream font-mono text-[8.5px] text-ink-soft">
                    B{n + 1}
                  </span>
                  <span className="flex-1 pt-[1px] text-[13px] leading-[1.75] text-ink-soft">{s}</span>
                  <span className="shrink-0 font-mono text-[9px] text-ink-mute">{bTimes[n]}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-8">
            <SectionRule t="压片备注 · 容易踩的坑" aside="PRESSING NOTES" tone={key} />
            <ul className="space-y-2">
              {item.pitfalls.map((p) => (
                <li
                  key={p}
                  className="flex gap-2.5 border border-ink/15 border-l-2 bg-paper-cream px-3 py-2.5"
                  style={{ borderLeftColor: tone.hex }}
                >
                  <AlertTriangle size={13} className="mt-[3px] shrink-0" style={{ color: tone.deep }} />
                  <span className="text-[12.5px] leading-[1.75] text-ink-soft">{p}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionRule t="内页金句 · 原文" aside="LINER QUOTE" tone={key} />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <figure key={q.text} className="paper-card relative overflow-hidden px-5 py-4">
                  <Quote size={28} className="absolute right-3 top-2 text-ink/10" fill="currentColor" />
                  <blockquote
                    className="relative text-[14px] italic leading-[1.9] text-ink-soft"
                    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
                  >
                    {q.text}
                  </blockquote>
                  <figcaption className="relative mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                    — {q.t} · {cat}
                  </figcaption>
                </figure>
              ))
            ) : (
              <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-mute">这条没有提取到金句 / NO QUOTE</p>
            )}
          </section>
        </div>
      </div>
    </>
  )
}

/* ---------------- 检索：目录卡查询 ---------------- */

function snippetFor(item, q) {
  if (!q) return item.summary
  const pool = [item.summary, ...item.points, ...item.steps]
  return pool.find((t) => t.includes(q)) || item.summary
}

export function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const hits = ITEMS.filter(
    (i) =>
      !q ||
      i.title.includes(q) ||
      i.summary.includes(q) ||
      i.tags.some((t) => t.includes(q)) ||
      i.points.some((p) => p.includes(q)) ||
      i.steps.some((s) => s.includes(q))
  )

  return (
    <>
      <PageHead
        t="检索"
        sub="中文子串匹配，结果为原文片段"
        kicker="KOL–200 · CATALOG LOOKUP"
        tone="mustard"
        acts={<span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">INDEX · 4 TRACKS</span>}
      />

      <div className="mb-5 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词，如：显存 / 游戏 / AI"
            className="w-full border border-ink/25 bg-paper-cream py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-mute/60 focus:border-ink/60 focus:ring-2 focus:ring-sleeve-mustard/40"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="sleeve-card flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
            <span>SEARCH RESULTS / 检索结果</span>
            <span>{hits.length} HITS · SORT BY RELEVANCE</span>
          </div>
          <div className="flex-1 px-5">
            {hits.length ? (
              hits.map((i, n) => (
                <button
                  key={i.id}
                  onClick={() => go('item', i.id)}
                  className="group flex w-full items-start gap-3 border-b border-dotted border-ink/20 py-4 text-left transition-colors duration-200 last:border-0 hover:bg-paper-cream/70 focus:outline-none"
                >
                  <span className="mt-[2px] w-6 shrink-0 font-mono text-[9.5px]" style={{ color: '#8f7216' }}>
                    A{n + 1}
                  </span>
                  <MiniCover item={i} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <PlatformPill platform={i.platform} />
                      <span className="truncate text-[13px] font-medium text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-ink-mute">{i.duration}</span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-mute">
                      <span className="text-ink-mute/60">…</span>
                      <Highlight text={snippetFor(i, q)} q={q} />
                    </p>
                  </div>
                  <ChevronRight size={13} className="mt-1 shrink-0 text-ink/20 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-ink/50" />
                </button>
              ))
            ) : (
              <div className="py-16 text-center">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">NO PRESSING FOUND</div>
                <p className="mt-2 text-[12.5px] text-ink-mute">没有匹配的曲目，换个关键词试试。</p>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 px-5 py-2.5 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
            <span>SHOWING {hits.length} OF 4 TRACKS</span>
            <span>PRESS ENTER TO SEARCH</span>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="sleeve-card overflow-hidden">
            <div className="border-b border-ink/15 px-4 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
              热门索引 / INDEX
            </div>
            <div className="px-4 py-1">
              {[
                ['显存', 1],
                ['游戏', 2],
                ['AI', 2],
                ['Three.js', 1],
              ].map(([k, n]) => (
                <button
                  key={k}
                  onClick={() => setQ(k)}
                  className="group flex w-full items-center justify-between border-b border-dotted border-ink/20 py-2 text-left last:border-0"
                >
                  <span className="text-[12px] text-ink-soft transition-colors group-hover:text-ink">{k}</span>
                  <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-ink-mute">{n} TRK</span>
                </button>
              ))}
            </div>
            <div className="border-t border-ink/15 px-4 py-2 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
              CLICK TO RETRIEVE
            </div>
          </div>

          <div className="paper-card p-4">
            <div className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink-mute">检索说明 / HOW IT WORKS</div>
            <p className="mt-1 text-[11.5px] leading-[1.75] text-ink-mute">
              中文子串匹配，不做分词。标题、摘要、标签、要点与步骤都在索引内。
            </p>
            <p className="mt-2 text-[11.5px] leading-[1.75] text-ink-mute">
              试试「显存」「游戏」「AI」或「Three.js」，命中的片段会以芥黄标出。
            </p>
            <div className="mt-3 flex items-center gap-2 border-t border-ink/15 pt-2">
              <span className="cover-inner h-[34px] w-[34px] shrink-0 overflow-hidden" style={{ background: '#c9a227' }}>
                <CoverArt variant="comp" hex="#c9a227" />
              </span>
              <span className="font-mono text-[8px] uppercase leading-[1.8] tracking-[0.14em] text-ink-mute">
                SIDE B · 33⅓ RPM<br />CATALOG LOOKUP
              </span>
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-5">
        <SectionRule t="另见 / ALSO ON THIS SHELF" aside="4 TITLES" tone="mustard" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ITEMS.map((i) => (
            <div key={i.id} className="flex items-center gap-2.5 border border-ink/15 bg-paper-cream/60 p-2">
              <MiniCover item={i} size={38} />
              <div className="min-w-0">
                <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink-mute">{catalogFor(i)}</div>
                <div className="truncate text-[11px] leading-[1.5] text-ink-soft">{i.title}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-mute/80">
        <span>在 4 条字幕 / 卡片中检索 · 支持重复关键词</span>
        <span>CATALOG · 33⅓ RPM</span>
      </div>
    </>
  )
}

/* ---------------- 问答：录音日志 ---------------- */

export function AskPage({ go }) {
  return (
    <>
      <PageHead
        t="问答"
        sub="答案只依据你的收藏，每条都带出处"
        kicker="KOL–300 · SESSION LOG"
        tone="blue"
        acts={<span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">TRANSCRIPT · 04:12</span>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_236px]">
        <div className="min-w-0">
          <div className="sleeve-card relative p-5 pl-7">
            <div className="absolute inset-y-0 left-0 w-[5px] bg-sleeve-blue" />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-2 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
              <span>SESSION LOG / 录音日志</span>
              <span>SIDE A · 33⅓ RPM · 2 QUESTIONS</span>
            </div>

            <div className="space-y-6">
              {ASK.map((m, n) =>
                m.role === 'user' ? (
                  <div key={n} className="flex items-start gap-3">
                    <span className="mt-[1px] flex h-[24px] w-[24px] shrink-0 items-center justify-center border border-ink/30 bg-paper-cream font-mono text-[9px] text-ink-soft">
                      Q
                    </span>
                    <div className="min-w-0">
                      <div className="mb-1 font-mono text-[8px] uppercase tracking-[0.2em] text-ink-mute">提问 · SIDE A</div>
                      <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                    </div>
                  </div>
                ) : (
                  <div key={n} className="flex items-start gap-3">
                    <span className="mt-[1px] flex h-[24px] w-[24px] shrink-0 items-center justify-center bg-sleeve-blue">
                      <Disc size={12} className="text-paper" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-[8px] uppercase tracking-[0.2em] text-ink-mute">
                        <span>内页说明 · LINER NOTES</span>
                        <span className="text-ink/25">/</span>
                        <span>TRACK A{n}</span>
                      </div>
                      {m.paras.map((p, k) => (
                        <p key={k} className="mb-2.5 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                      ))}
                      {m.cites.length > 0 ? (
                        <div className="mt-3 border-y border-ink/15">
                          {m.cites.map((c) => (
                            <button
                              key={c.n}
                              onClick={() => {
                                const hit = ITEMS.find((x) => x.title === c.title)
                                if (hit) go('item', hit.id)
                              }}
                              className="group flex w-full items-center gap-2.5 border-b border-dotted border-ink/20 py-2 text-left last:border-0"
                            >
                              <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-ink/25 font-mono text-[8.5px] text-ink-soft">
                                {c.n}
                              </span>
                              <span className="truncate text-[12px] text-ink-soft">{c.title}</span>
                              <span className="ml-auto shrink-0 font-mono text-[9px] tracking-[0.08em] text-ink-mute">{c.t}</span>
                              <ChevronRight size={11} className="shrink-0 text-ink/20 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-ink/50" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-3 inline-flex items-center gap-1.5 border border-dashed border-ink/30 px-2.5 py-1 text-[10.5px] text-ink-mute">
                          <span className="h-1 w-1 rounded-full bg-ink/40" />无出处 · 资料里没有
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <input
              placeholder="继续追问…"
              className="flex-1 border border-ink/25 bg-paper-cream px-3 py-2.5 text-[13px] outline-none transition-colors placeholder:text-ink-mute/60 focus:border-ink/60 focus:ring-2 focus:ring-sleeve-blue/40"
            />
            <Btn primary>发送</Btn>
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-mute/80">
            <span>回答仅引用已收藏内容</span>
            <span>TAPES · 02</span>
          </div>
        </div>

        <aside className="space-y-3">
          <div className="sleeve-card overflow-hidden">
            <div className="border-b border-ink/15 px-3.5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-mute">
              引用架 / REFERENCES
            </div>
            <div className="px-3.5 py-1">
              {ITEMS.map((i) => (
                <div key={i.id} className="flex items-center gap-2 border-b border-dotted border-ink/20 py-2 last:border-0">
                  <MiniCover item={i} size={30} />
                  <div className="min-w-0">
                    <div className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-ink-mute">{catalogFor(i)}</div>
                    <div className="truncate text-[10.5px] leading-[1.5] text-ink-soft">{i.title}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-ink/15 px-3.5 py-2 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
              4 TITLES · SIDE A/B
            </div>
          </div>

          <div className="paper-card p-4">
            <div className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink-mute">回答规则 / RULES</div>
            <ul className="mt-1.5 space-y-1.5 text-[11.5px] leading-[1.7] text-ink-mute">
              <li>只引用已收藏内容；</li>
              <li>没有依据时明确说「没有」；</li>
              <li>每条答案都落回可点的音轨。</li>
            </ul>
            <div className="mt-3 border-t border-ink/15 pt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
              33⅓ RPM · STEREO
            </div>
          </div>

          <div className="sleeve-card relative overflow-hidden p-4">
            <div className="absolute inset-y-0 left-0 w-[4px] bg-sleeve-green" />
            <div className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink-mute">录制提示 / TIP</div>
            <p className="mt-1 text-[11.5px] leading-[1.75] text-ink-soft">先问「怎么做」，再追问「为什么」。答案会越问越具体。</p>
          </div>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 归纳：三张合辑 ---------------- */

export function OverviewPage() {
  const groupTones = ['orange', 'blue', 'mustard']
  return (
    <>
      <PageHead
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        kicker="KOL–400 · COMPILATION"
        tone="green"
        acts={<><Btn small>重新生成</Btn><Btn small>导出 Markdown</Btn></>}
      />

      <div className="space-y-3">
        {GROUPS.map((g, n) => {
          const key = groupTones[n % groupTones.length]
          const tone = TONES[key]
          const gitem = { id: `G0${n + 1}`, platform: 'bili', title: g.name, art: 'comp' }
          return (
            <article key={g.name} className="vinyl-card sleeve-card group grid overflow-hidden sm:grid-cols-[188px_minmax(0,1fr)]">
              <div className="relative p-3 pb-0 sm:pb-3">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
                  <span>COMP. 0{n + 1}</span>
                  <span>{g.ids.length} TRK</span>
                </div>
                <SleeveCover item={gitem} tone={key} gutter={30} catalog={`KOL–G0${n + 1}`} />
              </div>

              <div className="min-w-0 p-5 sm:pl-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
                  <span style={{ color: tone.deep }}>SIDE A</span>
                  <span className="text-ink/25">/</span>
                  <span>COMPILATION</span>
                  <span className="ml-auto flex items-center gap-1">MASTERED <ArrowUpRight size={10} /></span>
                </div>
                <h3 className="mt-1 text-[16px] font-bold leading-[1.4] text-ink">{g.name}</h3>
                <p className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">{g.one_line}</p>

                <div className="mt-3">
                  <TrackList
                    rows={g.ids.map((id, k) => {
                      const it = ITEMS.find((x) => x.id === id)
                      return { no: `A${k + 1}`, title: it.title, time: it.duration }
                    })}
                    tone={tone.hex}
                  />
                </div>

                <div className="mt-3 border-l-2 pl-2.5" style={{ borderColor: tone.hex }}>
                  <div className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">建议 / NOTE</div>
                  <p className="mt-0.5 text-[12.5px] leading-[1.7] text-ink-soft">{g.why}</p>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-mute/80">
        <span>3 COMPILATIONS · 4 TRACKS · MASTERED 2026-11-20</span>
        <span>SEQUENCED BY 收藏夹唱片</span>
      </div>
    </>
  )
}

/* ---------------- 任务：压片工单 ---------------- */

const ST = {
  ok: { label: '完成', color: '#3f7d5a' },
  run: { label: '运行中', color: '#d95f2b' },
  fail: { label: '失败', color: '#a63c28' },
}

export function TasksPage() {
  return (
    <>
      <PageHead
        t="任务"
        sub="队列 1 个运行中，1 个失败"
        kicker="KOL–500 · PRESSING ORDER"
        tone="orange"
        acts={<Btn primary><RotateCw size={12} />重试失败</Btn>}
      />

      <div className="sleeve-card relative overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/20 px-5 py-4">
          <div>
            <div className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-ink-mute">PRESSING PLANT / 压片工单</div>
            <div className="mt-1 text-[18px] font-bold tracking-[-0.01em] text-ink">ORDER #KOL–042</div>
          </div>
          <div className="text-right font-mono text-[8.5px] uppercase leading-[1.9] tracking-[0.14em] text-ink-mute">
            <div>QUEUE · 4 TRACKS</div>
            <div>2026-11-20 14:02</div>
          </div>
        </div>

        <div className="px-5">
          <div className="hidden grid-cols-[44px_minmax(0,1fr)_88px_140px_76px] gap-3 border-b border-ink/15 py-2 font-mono text-[8px] uppercase tracking-[0.18em] text-ink-mute sm:grid">
            <span>TRACK</span>
            <span>任务 / JOB</span>
            <span>状态 / STATUS</span>
            <span>进度 / GROOVE</span>
            <span className="text-right">备注</span>
          </div>

          {TASKS.map((t, n) => {
            const s = ST[t.s]
            const side = n < 2 ? 'A' : 'B'
            return (
              <div
                key={n}
                className="grid grid-cols-[44px_minmax(0,1fr)_88px] items-center gap-3 border-b border-dotted border-ink/20 py-3.5 last:border-0 sm:grid-cols-[44px_minmax(0,1fr)_88px_140px_76px]"
              >
                <span className="font-mono text-[9.5px] text-ink-mute">{side}{n + 1}</span>
                <span className="min-w-0 truncate text-[13px] text-ink">{t.n}</span>
                <span
                  className="stamp inline-flex w-[66px] justify-center px-1.5 py-1 font-mono text-[8px] uppercase"
                  style={{ color: s.color, transform: 'rotate(-2deg)' }}
                >
                  {s.label}
                </span>
                <div className="hidden items-center gap-2 sm:flex">
                  <div className="groove-track relative h-[6px] flex-1 overflow-hidden">
                    <div className="absolute inset-y-0 left-0" style={{ width: `${t.p}%`, background: s.color }} />
                  </div>
                </div>
                <span className="hidden text-right font-mono text-[9.5px] tracking-[0.06em] sm:block" style={{ color: s.color }}>
                  {t.m}
                </span>
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/20 bg-paper-cream px-5 py-3 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">
          <span>2 / 4 PRESSED · 1 RUNNING · 1 REJECTED</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-sleeve-green" />
            PRESS ONLINE · 33⅓ RPM
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { k: '已压片 / PRESSED', v: 2, trk: 'A1–A2', color: '#3f7d5a' },
          { k: '运行中 / RUNNING', v: 1, trk: 'B1', color: '#d95f2b' },
          { k: '失败 / REJECTED', v: 1, trk: 'B2', color: '#a63c28' },
        ].map((s) => (
          <div key={s.k} className="sleeve-card p-4">
            <div className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">{s.k}</div>
            <div className="mt-1.5 flex items-end justify-between">
              <span className="text-[26px] font-bold leading-none tabular-nums text-ink">{s.v}</span>
              <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.1em]" style={{ color: s.color }}>
                <span className="h-1.5 w-1.5" style={{ background: s.color }} />
                {s.trk}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['转速 / SPEED', '33⅓ RPM'],
          ['片重 / WEIGHT', '180 g'],
          ['母盘 / LACQUER', '#A · 2026'],
          ['质检 / QC', 'PASS 3 / 4'],
        ].map(([k, v]) => (
          <div key={k} className="paper-card px-4 py-3">
            <div className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink-mute">{k}</div>
            <div className="mt-1 text-[14px] font-semibold tracking-[0.02em] text-ink">{v}</div>
          </div>
        ))}
      </div>
    </>
  )
}
