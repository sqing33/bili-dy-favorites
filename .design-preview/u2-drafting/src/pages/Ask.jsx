import React from 'react'
import { Send, MessageSquare, Sparkles, ChevronRight } from 'lucide-react'
import { ASK } from '../data.js'
import { Card, Btn, PageHead, DimH, pad } from '../components/draft.jsx'

const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

export default function AskPage() {
  return (
    <div className="animate-rise">
      <PageHead
        kicker="SHEET 04 / ASK"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；找不到依据时会直接说没有。"
        acts={
          <Btn>
            <Sparkles size={13} strokeWidth={1.6} />
            新会话
          </Btn>
        }
      />

      <div className="max-w-[820px] space-y-4">
        {ASK.map((m, n) =>
          m.role === 'user' ? (
            <div key={n} className="flex flex-col items-end gap-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-ink-mute">
                Q-{pad(QNO[n])}
                <span aria-hidden className="h-px w-4 bg-line/50" />
                我
              </span>
              <div className="dcard relative max-w-[560px] px-3.5 py-2.5">
                <span aria-hidden className="cmark cmark-tl" />
                <span aria-hidden className="cmark cmark-br" />
                <p className="text-[13px] leading-[1.85] text-ink">{m.text}</p>
              </div>
            </div>
          ) : (
            <Card
              key={n}
              tab={'ANS-' + pad(QNO[n])}
              sub={m.cites.length ? '引用 ' + pad(m.cites.length) + ' 条' : '无引用'}
              right={
                <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">
                  {m.cites.length ? 'CITED' : 'NO REF'}
                </span>
              }
              bodyClass="px-3.5 py-3.5"
            >
              {m.paras.map((p, k) => (
                <p key={k} className="mb-3 text-[13px] leading-[1.95] text-ink-soft last:mb-0">
                  {p}
                </p>
              ))}

              {m.cites.length ? (
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-ink-mute">REFERENCES</span>
                    <span aria-hidden className="hatch-fine h-[8px] flex-1 border-y border-line/25" />
                  </div>
                  <div className="space-y-1.5">
                    {m.cites.map((c) => (
                      <button
                        key={c.n}
                        type="button"
                        className="drow-btn group flex w-full items-center gap-2.5 border border-line/35 bg-white/40 px-2.5 py-1.5"
                      >
                        <span className="flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-line/55 bg-white/60 font-mono text-[10.5px] text-line-hi">
                          {c.n}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink">{c.title}</span>
                        <span className="shrink-0 font-mono text-[10px] text-ink-mute">{c.t}</span>
                        <ChevronRight
                          size={12}
                          className="shrink-0 text-line/60 transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex w-fit items-center gap-2 border border-dashed border-line/55 px-2.5 py-1.5">
                  <span aria-hidden className="hatch-wide h-[12px] w-[12px] shrink-0 border border-line/40" />
                  <span className="font-mono text-[10.5px] tracking-[0.1em] text-ink-soft">
                    无出处 · 资料里没有
                  </span>
                </div>
              )}
            </Card>
          ),
        )}

        <DimH label="820" className="pt-1" />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[240px] flex-1">
            <MessageSquare
              size={15}
              strokeWidth={1.6}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-line/60"
            />
            <input placeholder="继续追问，例如：塔防的波次数值怎么配？" className="dinput py-2.5 pl-9 pr-3 text-[12.5px]" />
          </div>
          <Btn kind="mark">
            <Send size={12} strokeWidth={1.8} />
            发送
          </Btn>
        </div>
        <p className="font-mono text-[10px] tracking-[0.1em] text-ink-mute">
          回答基于 4 条收藏 · 不联网补写 · 引用编号对应上文出处
        </p>
      </div>
    </div>
  )
}
