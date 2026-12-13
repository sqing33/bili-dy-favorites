import React from 'react'
import {
  ArrowLeft, ExternalLink, AlertTriangle, Quote, ChevronRight,
} from 'lucide-react'
import { cn } from '../lib/utils.js'
import { PageHead, Panel, Pebble, Btn, Chip, Thumb, Eyebrow } from '../components/pebble.jsx'

const pad = (n) => String(n).padStart(2, '0')
const PLAT = { bili: 'B站', dy: '抖音' }

/* 卵石分隔线（细线，只用于行间） */
function Hair({ className }) {
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-x-3 bottom-0 h-px bg-gradient-to-r from-moss/50 via-moss/22 to-transparent', className)}
    />
  )
}

export default function ItemPage({ item, back, go }) {
  return (
    <>
      <PageHead
        small
        code={`DETAIL / ${pad(item.id)} · ${PLAT[item.platform]}`}
        t={item.title}
        sub={item.summary}
        acts={<Btn variant="ghost" small onClick={back}><ArrowLeft size={13} /> 返回条目</Btn>}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0 space-y-5">
          {/* 要点 */}
          <Panel
            title="核心要点"
            eyebrow="CORE POINTS"
            shape={0}
            tone="cream"
            right={<span className="text-[11px] tabular-nums text-ink-mute">{pad(item.points.length)} 条</span>}
            bodyClass="pb-4 pt-1"
          >
            <ol className="px-4">
              {item.points.map((p, n) => (
                <li key={n} className="relative flex gap-3.5 px-1 py-3">
                  {n < item.points.length - 1 && <Hair />}
                  <span className="dot mt-[2px] h-[22px] w-[22px] bg-moss/45 text-[11px] font-bold tabular-nums text-forest-deep">
                    {n + 1}
                  </span>
                  <span className="text-[13px] leading-[1.9] text-ink-soft">{p}</span>
                </li>
              ))}
            </ol>
          </Panel>

          {/* 步骤 */}
          <Panel
            title="可执行步骤"
            eyebrow="STEPS"
            shape={3}
            tone="sand"
            right={<span className="text-[11px] tabular-nums text-ink-mute">{pad(item.steps.length)} 步</span>}
            bodyClass="pb-4 pt-1"
          >
            <ol className="px-4">
              {item.steps.map((s, n) => (
                <li key={n} className="relative flex gap-3.5 py-2.5">
                  {n < item.steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[11px] top-[32px] h-[calc(100%-24px)] w-px"
                      style={{ backgroundImage: 'repeating-linear-gradient(180deg, rgba(46,70,52,.32) 0 4px, transparent 4px 8px)' }}
                    />
                  )}
                  <span className="dot mt-[3px] h-[23px] w-[23px] border border-forest/20 bg-cream-light/80 text-[10.5px] font-bold tabular-nums text-forest">
                    {n + 1}
                  </span>
                  <span className="pt-[3px] text-[13px] leading-[1.85] text-ink-soft">{s}</span>
                </li>
              ))}
            </ol>
          </Panel>

          {/* 坑 */}
          <Panel
            title="容易踩的坑"
            eyebrow="PITFALLS"
            shape={4}
            tone="clay"
            right={<span className="text-[11px] tabular-nums text-ink-mute">{pad(item.pitfalls.length)} 条</span>}
            bodyClass="px-4 pb-4 pt-1"
          >
            <ul className="space-y-2">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="flex items-start gap-3 rounded-[18px_13px_20px_14px] bg-white/45 px-3.5 py-3">
                  <AlertTriangle size={13} strokeWidth={2.2} className="mt-[3px] shrink-0 text-clay-deep" />
                  <span className="text-[12.5px] leading-[1.85] text-ink-soft">{p}</span>
                  <span className="ml-auto shrink-0 pt-[2px] text-[9.5px] font-semibold tracking-[0.14em] text-ink-mute">PIT-{pad(n + 1)}</span>
                </li>
              ))}
            </ul>
          </Panel>

          {/* 金句 */}
          <Panel
            title="原文金句"
            eyebrow="QUOTES"
            shape={5}
            tone="moss"
            right={<span className="text-[11px] tabular-nums text-ink-mute">{pad(item.quotes.length)} 条</span>}
            bodyClass="px-5 pb-5 pt-1"
          >
            {item.quotes.length ? item.quotes.map((q) => (
              <figure key={q.text} className="relative">
                <Quote size={24} className="mb-2 text-forest/25" fill="currentColor" strokeWidth={0} />
                <blockquote className="font-serif text-[15px] leading-[1.95] text-forest-deep">{q.text}</blockquote>
                <figcaption className="mt-3 flex items-center gap-2 text-[10.5px] tracking-[0.1em] text-ink-mute">
                  <span className="h-px w-6 bg-forest/30" />{q.t}
                </figcaption>
              </figure>
            )) : (
              <div className="flex items-center gap-2.5 py-3">
                <span className="dot h-2 w-2 bg-forest/35" />
                <span className="text-[12px] leading-[1.8] text-ink-soft">这条没有摘录金句，直接看要点即可</span>
              </div>
            )}
          </Panel>
        </div>

        {/* 侧栏 */}
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Pebble tone="cream" shape={2} bodyClass="p-2.5">
            <Thumb i={item} h={128} />
          </Pebble>

          <Panel title="元数据" eyebrow="META" shape={1} tone="cream" bodyClass="px-4 pb-4 pt-1">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className="relative flex items-center justify-between gap-3 py-2.5">
                <span className="text-[11.5px] text-ink-mute">{k}</span>
                <span className="text-right text-[11.5px] tabular-nums text-ink-soft">{v}</span>
                {n < arr.length - 1 && <Hair className="inset-x-0" />}
              </div>
            ))}
          </Panel>

          <Panel title="标签" eyebrow="TAGS" shape={5} tone="sand" bodyClass="px-4 pb-4 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Chip key={t}>{t}</Chip>)}
            </div>
          </Panel>

          <a href="#detail" className="btnp btnp-primary w-full">
            在原站打开 <ExternalLink size={13} />
          </a>

          <Pebble tone="pale" shape={3} bodyClass="px-4 py-3.5">
            <Eyebrow>NEXT</Eyebrow>
            <p className="mt-1.5 text-[11.5px] leading-[1.7] text-ink-soft">这条已归入对应分组，归纳页能看到同组关系</p>
            <button type="button" onClick={() => go('overview')} className="linkp linkp-flat mt-1">
              去归纳页 <ChevronRight size={11} />
            </button>
          </Pebble>
        </aside>
      </div>
    </>
  )
}