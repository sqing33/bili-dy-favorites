import React, { useState } from 'react'
import { Sparkles, ArrowRight, Quote, CornerDownLeft } from 'lucide-react'
import { ASK } from '../data.js'
import { Card, Cap, Head, Btn, pad } from '../components/album.jsx'

const QNO = (() => { let c = 0; return ASK.map((m) => (m.role === 'user' ? ++c : c)) })()

export default function AskPage() {
  const [draft, setDraft] = useState('')
  const submit = (e) => { e.preventDefault() }
  return (
    <div className="animate-fadeup">
      <Head
        code="LEAF 04 · ASK"
        t="问答"
        sub="答案只依据本册收藏，每条都带出处；没有依据时会直接说没有。"
        acts={<Btn small>清空会话</Btn>}
      />

      <div className="max-w-[820px] space-y-4">
        {ASK.map((m, n) => {
          const isUser = m.role === 'user'
          return (
            <div key={n} className={isUser ? 'ml-auto max-w-[620px]' : 'mr-auto max-w-full'}>
              <Card
                bodyClass="p-4"
                pmClass={isUser ? '-right-3 -top-5 h-[76px] w-[122px] rotate-[-5deg]' : '-right-3 -top-5 h-[76px] w-[122px] rotate-[-8deg]'}
              >
                <Cap right={isUser ? '2026-11-20 14:02' : '引用 ' + pad(m.cites ? m.cites.length : 0) + ' 条'}>
                  {isUser ? '寄出 / QUESTION ' + pad(QNO[n]) : '回函 / ANSWER ' + pad(QNO[n])}
                </Cap>
                {isUser ? (
                  <p className="font-serif text-[14px] leading-[1.9] text-ink">{m.text}</p>
                ) : (
                  <div>
                    {m.paras.map((p, k) => (
                      <p key={k} className={'text-[13px] leading-[1.9] text-soft ' + (k < m.paras.length - 1 ? 'mb-3' : '')}>{p}</p>
                    ))}
                    {m.cites.length ? (
                      <div className="mt-4 border-t border-ink/15 pt-3">
                        <div className="mb-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                          <Quote size={11} />
                          出处 / REFERENCES
                        </div>
                        <div className="space-y-1.5">
                          {m.cites.map((c) => (
                            <div key={c.n} className="group flex items-center gap-2.5 border border-ink/15 bg-paper2/60 px-3 py-2 transition-colors hover:border-ink/35">
                              <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-verm/50 font-mono text-[10px] text-verm">{c.n}</span>
                              <span className="min-w-0 truncate text-[12px] text-soft group-hover:text-ink">{c.title}</span>
                              <span className="ml-auto shrink-0 font-mono text-[10px] text-mute">{c.t}</span>
                              <ArrowRight size={11} className="shrink-0 text-mute transition-transform duration-150 group-hover:translate-x-0.5" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="panel-soft mt-4 inline-flex items-center gap-2 px-2.5 py-1.5">
                        <span className="h-[7px] w-[7px] border border-ink/50" />
                        <span className="font-mono text-[10px] tracking-[0.1em] text-soft">无出处 · 资料里没有</span>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </div>
          )
        })}

        <Card className="mt-2" bodyClass="p-4">
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] text-mute">
                <Sparkles size={11} />
                继续追问 / FOLLOW-UP
              </div>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="就本册内容继续提问…"
                className="field"
              />
            </div>
            <Btn primary type="submit" className="sm:mb-[2px]">
              寄出
              <CornerDownLeft size={12} />
            </Btn>
          </form>
        </Card>
      </div>
    </div>
  )
}
