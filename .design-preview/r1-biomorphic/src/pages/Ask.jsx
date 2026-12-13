import React from 'react'
import { Sparkles, Send, ChevronRight, CornerDownRight, MessageSquare } from 'lucide-react'
import { ASK, ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { PageHead, Pebble, Panel, Btn, Chip, Plat, Eyebrow, Divider } from '../components/pebble.jsx'

const pad = (n) => String(n).padStart(2, '0')
const QNO = (() => { let c = 0; return ASK.map((m) => (m.role === 'user' ? ++c : c)) })()

export default function AskPage() {
  return (
    <>
      <PageHead
        code="PAGE 04 / ASK"
        t="问答"
        sub="答案只依据你收藏的 4 条视频。有依据就标出处，没依据就直说没有。"
        acts={<Btn variant="ghost" small><Sparkles size={12} /> 新建对话</Btn>}
      />

      <Pebble tone="moss" shape={2} className="mb-5" bodyClass="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
        <Eyebrow>CONTEXT</Eyebrow>
        <span className="flex items-center gap-1.5 text-[11.5px] text-forest-mid">
          <MessageSquare size={12} /> 已加载 4 条收藏 · 全文字幕
        </span>
        <span className="hidden h-4 w-px bg-forest/20 sm:block" />
        <span className="hidden text-[11px] text-forest-mid/80 sm:block">回答可追溯到具体时间点</span>
        <span className="ml-auto text-[10px] font-semibold tracking-[0.16em] text-forest-mid/70">RAG · LOCAL</span>
      </Pebble>

      <div className="max-w-[820px] space-y-4">
        {ASK.map((m, n) => {
          const isUser = m.role === 'user'
          return (
            <div key={n} className={cn('flex gap-3', isUser && 'justify-end')}>
              {!isUser && (
                <span className="dot mt-1 h-8 w-8 shrink-0 bg-forest text-cream shadow-[0_8px_14px_-10px_rgba(30,44,32,.9)]">
                  <Sparkles size={13} />
                </span>
              )}

              {isUser ? (
                <>
                  <Pebble tone="sand" shape={n + 1} className="max-w-[78%]" bodyClass="px-4 py-3">
                    <p className="text-[13px] leading-[1.9] text-ink">{m.text}</p>
                  </Pebble>
                  <span className="dot mt-1 h-8 w-8 shrink-0 bg-sand-deep/60 text-[11px] font-bold text-forest-deep">我</span>
                </>
              ) : (
                <Panel
                  tone="cream"
                  shape={n}
                  className="min-w-0 flex-1"
                  title={`回答 · 引用 ${pad(m.cites.length)} 条`}
                  eyebrow="ANSWER"
                  right={<Chip>Q-{pad(QNO[n])}</Chip>}
                  bodyClass="px-5 pb-4 pt-2"
                >
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13px] leading-[1.95] text-ink-soft last:mb-0">{p}</p>
                  ))}

                  {m.cites.length > 0 ? (
                    <>
                      <Divider className="mt-3" />
                      <div className="mt-2 space-y-1">
                        {m.cites.map((c) => (
                          <button key={c.n} type="button" className="rowp group gap-2.5">
                            <span className="dot h-[19px] w-[19px] shrink-0 bg-forest/85 text-[10px] font-bold tabular-nums text-cream">
                              {c.n}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-[12px] text-ink-soft">{c.title}</span>
                            <span className="shrink-0 text-[10.5px] tabular-nums text-ink-mute">{c.t}</span>
                            <ChevronRight size={12} className="shrink-0 text-ink-mute/60 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="flex items-center gap-1.5 rounded-[14px_10px_16px_11px] bg-clay-pale/70 px-2.5 py-1.5 text-[10.5px] font-semibold text-clay-deep">
                        <CornerDownRight size={11} /> 无出处 · 资料里没有
                      </span>
                      <span className="text-[11px] text-ink-mute">可以换个问法，或先补一条相关视频</span>
                    </div>
                  )}
                </Panel>
              )}
            </div>
          )
        })}

        {/* 追问 */}
        <Pebble tone="cream" shape={5} bodyClass="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
          <span className="hidden shrink-0 items-center gap-1.5 text-[11px] text-ink-mute sm:flex">
            <MessageSquare size={12} /> 追问
          </span>
          <input className="fieldp flex-1" placeholder="继续追问，例如「塔防的波次数值怎么配？」" />
          <Btn variant="primary"><Send size={13} /> 发送</Btn>
        </Pebble>

        <p className="px-1 text-[10.5px] leading-[1.8] text-ink-mute">
          演示数据：4 条收藏 · 2 个来源 · 最近同步 2 小时前
        </p>
      </div>
    </>
  )
}
