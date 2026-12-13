import React from 'react'
import { Send, Sparkles, MessageSquare, Quote, ChevronRight, Info } from 'lucide-react'
import { ASK } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Card, Btn, PageHead, Hand, KeyNum, CornerObj, Rule, pad,
} from '../components/graphite.jsx'

/* 提问序号（只数 user 消息） */
const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

export default function AskPage() {
  return (
    <div className="animate-draw-in">
      <PageHead
        kicker="Sheet 05 / Ask"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；找不到依据时会直接说没有。"
        acts={
          <Btn>
            <Sparkles size={12} strokeWidth={1.9} />
            新会话
          </Btn>
        }
      />

      <div className="max-w-[840px] space-y-4">
        {ASK.map((m, n) =>
          m.role === 'user' ? (
            /* 提问：手写便条，右对齐 */
            <div key={n} className="flex flex-col items-end gap-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.14em] text-graph-400">
                Q-{pad(QNO[n])}
                <span aria-hidden className="h-px w-3 bg-graph-300" />
                我
              </span>
              <div className="relative max-w-[560px] rounded-[4px] px-3.5 py-2.5">
                <span aria-hidden className="absolute inset-0 rounded-[4px] bg-graph-100/55" />
                <span aria-hidden className="gph-shade gph-shade-soft" />
                <span aria-hidden className="gph-line gph-line-soft" />
                <span aria-hidden className="gph-line2" />
                <p className="relative text-[13px] leading-[1.85] text-graph-800">{m.text}</p>
              </div>
            </div>
          ) : (
            /* 回答：一张完整的卡片 */
            <Card
              key={n}
              seed={41 + n}
              shade={n % 2 === 0 ? 'r' : 'l'}
              tab={'ANSWER ' + pad(QNO[n])}
              icon={<MessageSquare size={14} strokeWidth={1.8} />}
              no="A"
              sub={m.cites.length ? '引用 ' + pad(m.cites.length) + ' 条' : '无引用'}
              right={
                m.cites.length ? (
                  <KeyNum className="text-[15px] leading-none">{pad(m.cites.length)}</KeyNum>
                ) : null
              }
              bodyClass="px-3.5 py-3.5"
            >
              {m.paras.map((p, k) => (
                <p key={k} className="mb-3 text-[13px] leading-[1.95] text-graph-700 last:mb-0">
                  {p}
                </p>
              ))}

              {m.cites.length ? (
                <div className="mt-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="font-mono text-[9.5px] tracking-[0.16em] text-graph-400">
                      REFERENCES
                    </span>
                    <span aria-hidden className="hatch-a h-[7px] flex-1 rounded-[2px] opacity-70" />
                  </div>
                  <div className="space-y-1.5">
                    {m.cites.map((c) => (
                      <button
                        key={c.n}
                        type="button"
                        className="gph-pick group relative flex w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 text-left"
                      >
                        <span aria-hidden className="gph-line gph-line-faint" />
                        <span className="relative flex h-[21px] w-[21px] shrink-0 items-center justify-center">
                          <Hand className="relative z-10 text-[13px] leading-none text-graph-700">
                            {c.n}
                          </Hand>
                          <span aria-hidden className="gph-line gph-line-faint" />
                        </span>
                        <span className="relative min-w-0 flex-1 truncate text-[11.5px] text-graph-700">
                          {c.title}
                        </span>
                        <Hand className="relative shrink-0 text-[13px] text-graph-500">{c.t}</Hand>
                        <ChevronRight
                          size={12}
                          strokeWidth={1.8}
                          className="relative shrink-0 text-graph-400 transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="relative mt-4 flex w-fit items-center gap-2 rounded-[4px] px-2.5 py-1.5">
                  <span aria-hidden className="absolute inset-0 rounded-[4px] hatch-b opacity-40" />
                  <span aria-hidden className="gph-line gph-line-faint gph-line-dash" />
                  <Info size={12} strokeWidth={1.9} className="relative shrink-0 text-graph-600" />
                  <span className="relative font-mono text-[10px] tracking-[0.1em] text-graph-700">
                    无出处 · 资料里没有
                  </span>
                </div>
              )}
            </Card>
          ),
        )}

        {/* 追问输入 */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <div className="relative min-w-[240px] flex-1">
            <MessageSquare
              size={15}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-graph-400"
            />
            <input
              placeholder="继续追问，例如：塔防的波次数值怎么配？"
              className="gph-input py-2.5 pl-9 pr-3 text-[12.5px]"
            />
            <span aria-hidden className="gph-line gph-line-soft" />
            <span aria-hidden className="gph-line2" />
          </div>
          <Btn kind="red">
            <Send size={12} strokeWidth={2} />
            发送
          </Btn>
        </div>
        <p className="font-mono text-[9.5px] leading-[1.8] tracking-[0.1em] text-graph-400">
          回答基于 4 条收藏 · 不联网补写 · 引用编号对应上文出处
        </p>

        <Rule className="mt-2" soft />

        {/* 引用体例说明 */}
        <div className="relative flex items-start gap-2.5 rounded-[4px] px-3 py-2.5">
          <span aria-hidden className="absolute inset-0 rounded-[4px] bg-graph-100/35" />
          <span aria-hidden className="gph-line gph-line-faint" />
          <Quote size={13} strokeWidth={1.8} className="relative mt-[3px] shrink-0 text-graph-500" />
          <span className="relative text-[11.5px] leading-[1.8] text-graph-600">
            引用编号指向下方出处列表；同一段里出现多个编号时，按出现顺序对应。
          </span>
        </div>
      </div>

      <div className="relative mt-8 h-[46px]">
        <CornerObj kind="pencil" className="right-4 top-0 h-[32px] w-[112px] opacity-90" />
        <span className="absolute left-0 top-[14px] font-mono text-[9.5px] tracking-[0.16em] text-graph-300">
          ASK · 2 TURNS · 2 CITES
        </span>
      </div>
    </div>
  )
}
