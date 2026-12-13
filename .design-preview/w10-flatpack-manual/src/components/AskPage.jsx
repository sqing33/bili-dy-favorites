import React from 'react'
import { AlertTriangle, Send } from 'lucide-react'
import { ASK, ITEMS } from '../data.js'
import { IsoBot } from './iso.jsx'
import { PageHead, Panel, Btn, Num, Qty, PartTag } from './flat.jsx'

function Question({ m }) {
  return (
    <div className="flex gap-3">
      <Num n="Q" size="md" className="mt-[1px]" />
      <div className="min-w-0 flex-1 border-l-2 border-brand pl-3">
        <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-brand">提问 / QUESTION</div>
        <p className="mt-1 text-[13px] leading-[1.75] text-ink">{m.text}</p>
      </div>
    </div>
  )
}

function Answer({ m }) {
  return (
    <div className="flex gap-3">
      <Num n="A" size="md" className="mt-[1px]" />
      <div className="min-w-0 flex-1 border-l-2 border-ink pl-3">
        <div className="flex items-center justify-between border-b border-dashed border-ink-faint pb-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
          <span className="text-ink">答案 / ANSWER</span>
          <span>×{m.paras.length} 段</span>
        </div>
        {m.paras.map((para, k) => (
          <p key={k} className="mt-2 text-[13px] leading-[1.85] text-ink-soft">
            <span className="mr-1.5 font-mono text-[9.5px] text-ink-faint">{String(k + 1).padStart(2, '0')}</span>
            {para}
          </p>
        ))}
        <div className="mt-3 border-t-2 border-dashed border-ink pt-2">
          {m.cites.length > 0 ? (
            <>
              <div className="mb-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
                <span>引用 / REFERENCES</span>
                <span>×{m.cites.length}</span>
              </div>
              <div>
                {m.cites.map(c => (
                  <div key={c.n} className="flex items-center gap-2 border border-transparent px-1 py-1 text-[11.5px] transition-colors hover:border-ink-faint">
                    <Num n={c.n} size="xs" />
                    <span className="truncate text-ink-soft">{c.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[9.5px] text-ink-mute">{c.t}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 border-2 border-ink px-2.5 py-1.5">
              <AlertTriangle size={14} strokeWidth={2} className="shrink-0 text-ink" fill="#ffdb00" />
              <span className="text-[11.5px] leading-[1.6] text-ink-soft">无出处 · 资料里没有相关内容</span>
              <Qty n={0} className="ml-auto" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AskPage({ go }) {
  return (
    <>
      <PageHead
        num="05"
        title="问答"
        sub="答案只依据你的收藏 · 每条都带出处"
        fig="05"
        acts={<span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">依据 4 件 · 字幕 4 条</span>}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <Panel>
            <div className="flex items-center justify-between border-b-2 border-ink px-3.5 py-2">
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
                <span className="bg-ink px-1.5 py-[1px] text-white">05</span>
                对话记录 / Q&amp;A
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">2 轮 · 4 处引用</span>
            </div>

            <div className="space-y-5 p-4">
              {ASK.map((m, n) => (
                m.role === 'user' ? <Question key={n} m={m} /> : <Answer key={n} m={m} />
              ))}
            </div>

            <div className="flex items-center gap-2 border-t-2 border-ink p-3">
              <input
                placeholder="继续追问…"
                className="min-w-0 flex-1 border-2 border-ink bg-white px-3 py-2 text-[13px] leading-[1.6] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-brand"
              />
              <Btn primary><Send size={12} />发送</Btn>
            </div>
          </Panel>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-mute">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 border border-ink bg-sun" />
              引用编号对应零件表
            </span>
            <span>·</span>
            <span>没有依据时会明确标注</span>
            <span className="ml-auto">W10 · Q&amp;A SHEET</span>
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Panel>
            <div className="flex items-center justify-between border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              <span>依据零件 / SOURCES</span>
              <Qty n={4} />
            </div>
            <div className="fp-grid flex items-center justify-center p-2">
              <IsoBot className="h-auto w-full max-w-[226px]" />
            </div>
            <div className="px-3 py-1">
              {ITEMS.map((i, n) => (
                <button
                  key={i.id}
                  onClick={() => go('item', i.id)}
                  className="group flex w-full items-center gap-2 border-b border-dashed border-ink-faint py-[6px] text-left transition-colors last:border-0 hover:bg-brand-soft"
                >
                  <PartTag code={String.fromCharCode(65 + n)} />
                  <span className="min-w-0 flex-1 truncate text-[10.5px] leading-[1.5] text-ink-soft transition-colors group-hover:text-brand">{i.title}</span>
                  <Qty n={1} className="shrink-0" />
                </button>
              ))}
            </div>
            <div className="border-t-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-mute">
              按编号引用 · 4 件
            </div>
          </Panel>

          <Panel>
            <div className="border-b-2 border-ink px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              说明 / NOTE
            </div>
            <div className="flex items-start gap-2.5 p-3">
              <span className="mt-[3px] h-3 w-3 shrink-0 border-2 border-ink bg-sun" />
              <p className="text-[12.5px] leading-[1.75] text-ink-soft">
                只回答收藏里有依据的部分；没有出处时会明确标注，不编造。编号可回到条目页核对原文。
              </p>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}
