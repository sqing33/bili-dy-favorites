import React from 'react'
import { AlertTriangle, ArrowLeft, ExternalLink, Quote } from 'lucide-react'
import { Btn, Grease, Paper, PlatChip, RoomCard, SecHead, Stamp, Still, Tag, Tape, frameNo } from './film.jsx'

export default function Item({ item, idx, back }) {
  const p = item.platform
  const noteTime = item.quotes[0]?.t || item.duration

  return (
    <div className="page-in">
      <header className="mb-6 flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-safelight-bright">
            <span className="inline-flex items-center gap-1.5"><span className="h-[4px] w-[4px] rounded-full bg-safelight-bright" />ENLARGEMENT · FRAME {frameNo(idx)}</span>
            <span className="text-ash/60">/</span>
            <PlatChip tone={p} dark />
            <span className="text-ash">{item.duration}</span>
          </div>
          <h1 className="max-w-[780px] font-serif text-[26px] font-semibold leading-[1.32] tracking-[-0.01em] text-cream">{item.title}</h1>
          <p className="mt-2 max-w-[720px] text-[13px] leading-[1.8] text-bone">{item.summary}</p>
        </div>
        <div className="shrink-0 pt-1">
          <Btn dark onClick={back}><ArrowLeft size={13} />返回</Btn>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0">
          {/* 放大样张：白边相纸 + 红蜡笔 + 手写说明 */}
          <Paper className="relative mb-4 p-3 pb-3.5">
            <Tape className="-top-2 left-8 rotate-[-5deg]" />
            <Tape className="-top-2 right-10 rotate-[3deg]" />
            <div className="relative bg-paper-white p-[10px] shadow-photomat">
              <div className="relative aspect-[16/9] overflow-hidden bg-room-deep">
                <Still variant={idx} />
                <span className="pointer-events-none absolute inset-0 grain-bg opacity-30 mix-blend-overlay" aria-hidden="true" />
                <Grease type="circle" size={92} className="left-[40%] top-[54%] -translate-x-1/2 -translate-y-1/2" />
                <span className="absolute left-2 top-2 font-mono text-[9px] tracking-[0.14em] text-white/70">{frameNo(idx)}</span>
                <Stamp className="absolute right-2 top-2 -rotate-3 bg-paper-white/75">SELECTED</Stamp>
              </div>
              <div className="flex items-end justify-between gap-3 px-1 pb-0.5 pt-2.5">
                <span className="rotate-[-1deg] font-hand text-[15px] leading-none text-safelight">这张要留 · 先看 {noteTime}</span>
                <span className="hidden font-mono text-[8px] uppercase tracking-[0.16em] text-ink-faint sm:block">KODAK 400TX · ENLARGEMENT 8×10</span>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">ROLL 001 / FRAME {frameNo(idx)} / {item.added}</span>
              <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-faint">D-76 1:1 · 20°C</span>
            </div>
          </Paper>

          <Paper className="mb-3.5 p-5">
            <SecHead no="01" t="核心要点" aside="KEY POINTS" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3 border-b border-ink/10 py-2.5 last:border-0">
                  <span className="mt-[2px] flex h-[21px] w-[26px] shrink-0 items-center justify-center border border-safelight/40 font-mono text-[9px] text-safelight">
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </Paper>

          <Paper className="mb-3.5 p-5">
            <SecHead no="02" t="可执行步骤" aside={`${item.steps.length} STEPS`} />
            <ol>
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3 pb-3.5 pl-1 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute left-[10px] top-[22px] h-[calc(100%-14px)] w-px bg-ink/15" aria-hidden="true" />
                  )}
                  <span className="relative mt-[1px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border border-ink/25 bg-paper-white font-mono text-[9px] text-ink-mute">
                    {n + 1}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </Paper>

          <Paper className="relative mb-3.5 overflow-hidden p-5">
            <div className="pointer-events-none absolute right-4 top-4 rotate-[-4deg] font-hand text-[13px] text-safelight/55">注意</div>
            <SecHead no="03" t="容易踩的坑" aside="PITFALLS" />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 border-l-2 border-safelight/70 bg-safelight/5 px-3 py-2">
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-safelight" />
                  <span className="text-[12.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ul>
          </Paper>

          <Paper className="relative overflow-hidden p-5">
            <SecHead no="04" t="原文金句" aside="CONTACT NOTES" />
            {item.quotes.length ? item.quotes.map((q) => (
              <figure key={q.text} className="relative border-t border-ink/10 pt-3 first:border-0 first:pt-0">
                <Quote size={22} className="absolute right-0 top-2 text-ink/10" fill="currentColor" />
                <blockquote className="relative pr-6 font-hand text-[16px] leading-[1.9] text-ink">{q.text}</blockquote>
                <figcaption className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">— {q.t} / FRAME {frameNo(idx)}</figcaption>
              </figure>
            )) : (
              <p className="font-hand text-[14px] leading-[1.8] text-ink-mute">这条没有提取到金句</p>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-2 font-mono text-[8px] uppercase tracking-[0.18em] text-ink-faint">
              <span>TRANSCRIBED FROM CAPTIONS</span>
              <span className="text-safelight/70">RED PENCIL ONLY</span>
            </div>
          </Paper>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <RoomCard className="p-4">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em]">
              <span className="text-ash">FILE CARD</span>
              <span className="text-safelight-bright">35MM</span>
            </div>
            {[
              ['平台', p === 'bili' ? 'B站' : '抖音'],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div key={k} className={`flex justify-between gap-3 py-2 text-[12px] ${n < arr.length - 1 ? 'border-b border-white/10' : ''}`}>
                <span className="text-ash">{k}</span>
                <span className="text-right text-bone">{v}</span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ash/70">
              <span>FRAME {frameNo(idx)}</span>
              <span>ISO 400</span>
            </div>
          </RoomCard>

          <Paper className="p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.18em] text-ink-faint">
              <span>TAGS / 标签</span><span>{String(item.tags.length).padStart(2, '0')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
          </Paper>

          <a href="#" className="flex items-center justify-center gap-1.5 rounded-[2px] border border-safelight/60 bg-safelight/10 py-2 text-[12.5px] font-medium text-safelight-bright transition-colors hover:border-safelight hover:bg-safelight/20">
            在原站打开 <ExternalLink size={12} />
          </a>

          <div className="px-1 font-mono text-[8px] uppercase leading-[1.9] tracking-[0.16em] text-ash/50">
            <div>ROLL 001 · 2026.11</div>
            <div>CONTACT PRINT / NOT FOR REPRODUCTION</div>
          </div>
        </aside>
      </div>
    </div>
  )
}
