import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, ArrowUpRight, AlertTriangle, Check, Clock,
  Play, Quote, ChevronRight, CornerDownLeft,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { RuleGrid, Cell } from './components/texture.jsx'
import { cn } from './lib/utils.js'

/* =========================================================
   M1 · Bento × 瑞士国际主义网格
   规则：零圆角 / 零阴影 / 全无衬线 / 单一信号红 #e0301e
   信号红只出现在：当前导航项、主按钮、关键数字（+ 检索高亮、引用标记）
   ========================================================= */

const NAV = [
  { key: 'index', label: '总览', en: 'INDEX', Icon: LayoutDashboard },
  { key: 'items', label: '条目', en: 'ITEMS', Icon: List },
  { key: 'search', label: '检索', en: 'SEARCH', Icon: Search },
  { key: 'ask', label: '问答', en: 'ASK', Icon: MessageSquare },
  { key: 'overview', label: '归纳', en: 'GROUPS', Icon: Layers },
  { key: 'tasks', label: '任务', en: 'TASKS', Icon: RefreshCw },
]

const PLAT = { bili: 'B站', dy: '抖音' }

/* 平台标记：黑=实心方块 / 抖音=空心方块，不用彩色 */
const Plat = ({ p }) => (
  <span className="inline-flex items-center gap-1.5 border border-line px-1.5 py-[2px] text-[11px] leading-none text-ink-soft">
    <span className={cn('h-[6px] w-[6px] shrink-0', p === 'bili' ? 'bg-ink' : 'border border-ink')} />
    {PLAT[p]}
  </span>
)

const Tag = ({ children }) => (
  <span className="border border-line px-1.5 py-[1px] text-[11px] leading-[1.5] text-ink-soft">{children}</span>
)

const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 border text-[13px] font-medium leading-none transition-colors duration-150',
      small ? 'px-2.5 py-[6px]' : 'px-3.5 py-[9px]',
      primary
        ? 'border-accent bg-accent text-white hover:border-accent-deep hover:bg-accent-deep active:bg-[#8f1d14]'
        : 'border-line bg-paper text-ink hover:border-ink active:bg-ghost',
      className,
    )}
  >
    {children}
  </button>
)

/* 微标签：11px 大写 tracking-[0.16em] 灰 */
const Micro = ({ children, className = '' }) => (
  <span className={cn('text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-mute', className)}>{children}</span>
)

const Head = ({ t, sub, acts, kicker, size = 34 }) => (
  <div className="mb-8 border-b-2 border-ink pb-5">
    <div className="flex items-end justify-between gap-8">
      <div className="min-w-0">
        {kicker && <div className="mb-2.5"><Micro>{kicker}</Micro></div>}
        <h1 className="font-semibold leading-[1.14] tracking-[-0.02em] text-ink" style={{ fontSize: size }}>{t}</h1>
        <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.7] text-ink-soft">{sub}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-1">{acts}</div>
    </div>
  </div>
)

const Sec = ({ t, aside }) => (
  <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-2">
    <Micro>{t}</Micro>
    {aside && <span className="text-[11px] tabular-nums text-ink-mute">{aside}</span>}
  </div>
)

/* 补齐末行空格：栏线网格靠容器底色露出 1px 细线，缺格时会漏出灰底 */
const Fill = ({ n = 2 }) => (
  <>
    {Array.from({ length: n }).map((_, k) => (
      <div key={k} className="hidden bg-paper lg:block" />
    ))}
  </>
)

/* ---------------- 卡片：条目 ---------------- */

const ItemCard = ({ i, onClick, large }) => (
  <Cell onClick={onClick} className="h-full w-full" inner="flex h-full flex-col gap-2.5 p-5">
    <div className="flex items-center gap-2">
      <Plat p={i.platform} />
      <span className="text-[11px] tabular-nums text-ink-mute">{i.duration}</span>
      <ArrowRight size={13} className="ml-auto text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
    </div>
    <div className={cn('font-semibold leading-[1.5] tracking-[-0.01em] text-ink', large ? 'text-[16px]' : 'text-[14.5px]')}>{i.title}</div>
    <div className={cn('leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
    </div>
    <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-ink-mute">
      <span>{i.author}</span>
      <span className="text-[#d9d9d9]">/</span>
      <span className="tabular-nums">{i.added}</span>
    </div>
  </Cell>
)

/* ---------------- 总览：bento + 可见栏线 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* 报头 masthead：左文 + 右关键数字 */}
      <RuleGrid className="mb-8 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_224px]">
        <Cell hover={false} inner="px-7 py-8">
          <div className="mb-3.5 flex items-center gap-2.5">
            <span className="h-[9px] w-[9px] bg-ink" />
            <Micro>收藏夹知识库 / Knowledge Base</Micro>
          </div>
          <h1 className="text-[30px] font-semibold leading-[1.14] tracking-[-0.02em] text-ink sm:text-[38px]">
            四段收藏，一页读完
          </h1>
          <p className="mt-3.5 max-w-[560px] text-[13.5px] leading-[1.8] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Btn primary onClick={() => go('ask')}>直接提问</Btn>
            <Btn onClick={() => go('overview')}>看归纳</Btn>
            <span className="ml-2 text-[11px] text-ink-mute">最近同步 2 小时前</span>
          </div>
        </Cell>

        <Cell hover={false} inner="flex h-full flex-col justify-center gap-6 px-6 py-8">
          {[
            { k: '条目', v: 4, hot: true },
            { k: '收藏夹', v: 2 },
          ].map(({ k, v, hot }) => (
            <div key={k}>
              <div className={cn('text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums', hot ? 'text-accent' : 'text-ink')}>
                {String(v).padStart(2, '0')}
              </div>
              <div className="mt-2 border-t border-line pt-2"><Micro>{k}</Micro></div>
            </div>
          ))}
        </Cell>
      </RuleGrid>

      {/* bento：大卡（跨两行）+ 右侧窄列两块，栏线可见 */}
      <RuleGrid className="mb-8 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_auto]">
        <Cell
          n="01"
          onClick={() => go('item', first.id)}
          className="lg:row-span-2"
          inner="flex h-full flex-col px-5 pb-5 pt-[62px]"
        >
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <Micro>最近入库</Micro>
            <span className="text-[11px] tabular-nums text-ink-mute">01 / 04</span>
          </div>
          <div className="tex-grid relative mb-4 flex h-[196px] items-center justify-center border border-line">
            <span className="flex h-11 w-11 items-center justify-center bg-ink transition-transform duration-200 group-hover:scale-105">
              <Play size={15} className="ml-0.5 text-white" fill="currentColor" />
            </span>
            <span className="absolute left-2.5 top-2.5"><Plat p={first.platform} /></span>
            <span className="absolute bottom-2.5 right-2.5 border border-line bg-paper px-1.5 py-0.5 text-[11px] tabular-nums text-ink-soft">
              {first.duration}
            </span>
          </div>
          <div className="text-[17px] font-semibold leading-[1.45] tracking-[-0.015em] text-ink">{first.title}</div>
          <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
            {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
            <span className="ml-auto flex items-center gap-1.5 text-[11px] text-ink-mute">
              {first.author}
              <ArrowUpRight size={12} className="text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
            </span>
          </div>
        </Cell>

        {/* 窄列 02：指标 */}
        <Cell n="02" hover={false} inner="flex h-full flex-col justify-between px-5 pb-5 pt-[62px]">
          {[
            { k: '已生成卡片', v: 4, Icon: Check },
            { k: '归纳分组', v: 3, Icon: Layers },
            { k: '待处理', v: 0, Icon: Clock },
          ].map(({ k, v, Icon }, idx, arr) => (
            <div key={k} className={cn('flex items-baseline justify-between gap-3 py-2.5', idx < arr.length - 1 && 'border-b border-line')}>
              <span className="flex items-center gap-1.5 text-[11.5px] text-ink-mute"><Icon size={11} />{k}</span>
              <span className="text-[28px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">{v}</span>
            </div>
          ))}
        </Cell>

        {/* 窄列 03：归纳摘要 */}
        <Cell n="03" onClick={() => go('overview')} inner="flex h-full flex-col justify-between px-5 pb-5 pt-[62px]">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <Micro>归纳</Micro>
              <ChevronRight size={13} className="text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
            </div>
            <div className="text-[13px] leading-[1.75] text-ink-soft">
              已分成 <span className="font-semibold text-ink">3 组</span>，重复度最高的一组建议先看第 2 条。
            </div>
          </div>
          <div className="mt-4 flex gap-1">
            <span className="h-[3px] flex-1 bg-accent" />
            <span className="h-[3px] flex-1 bg-ink" />
            <span className="h-[3px] flex-1 bg-ink-mute" />
          </div>
        </Cell>
      </RuleGrid>

      {/* 底部三列：不等宽拼贴 */}
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-2">
        <Micro>其余条目</Micro>
        <span className="text-[11px] text-ink-mute">点击进入详情</span>
      </div>
      <RuleGrid className="mb-8 grid-cols-1 md:grid-cols-3 lg:grid-cols-[1.45fr_1fr_1.2fr]">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </RuleGrid>

      {/* 底部快捷条 */}
      <RuleGrid className="grid-cols-1 md:grid-cols-[1.2fr_1fr_1.4fr]">
        <Cell onClick={() => go('search')} inner="flex h-full flex-col gap-2 p-5">
          <div className="flex items-center justify-between">
            <Micro>检索</Micro>
            <ArrowUpRight size={13} className="text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
          </div>
          <div className="text-[13px] leading-[1.7] text-ink-soft">按关键词找原文片段，结果标出高亮。</div>
        </Cell>
        <Cell onClick={() => go('ask')} inner="flex h-full flex-col gap-2 p-5">
          <div className="flex items-center justify-between">
            <Micro>问答</Micro>
            <ArrowUpRight size={13} className="text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
          </div>
          <div className="text-[13px] leading-[1.7] text-ink-soft">答案只依据你的收藏，每条都带出处。</div>
        </Cell>
        <Cell onClick={() => go('tasks')} inner="flex h-full flex-col gap-2.5 p-5">
          <div className="flex items-center justify-between">
            <Micro>任务队列</Micro>
            <ArrowUpRight size={13} className="text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
          </div>
          <div className="flex items-center gap-4 text-[12px] text-ink-soft">
            <span className="flex items-center gap-1.5"><span className="h-[7px] w-[7px] animate-blink bg-ink" />1 个运行中</span>
            <span className="flex items-center gap-1.5"><span className="tex-hatch h-[7px] w-[7px]" />1 个失败</span>
          </div>
        </Cell>
      </RuleGrid>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <Head
        kicker={`条目详情 / ${PLAT[item.platform]}`}
        t={item.title}
        sub={item.summary}
        size={30}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" aside={`${item.points.length} 条`} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-line py-3 last:border-0">
                  <span className="mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center bg-ink text-[10.5px] font-bold leading-none text-white tabular-nums">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" aside={`${item.steps.length} 步`} />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && <span className="absolute left-[9px] top-[24px] h-[calc(100%-18px)] w-px bg-line" />}
                  <span className="relative mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center border border-ink bg-paper text-[10px] font-bold leading-none text-ink tabular-nums">
                    {n + 1}
                  </span>
                  <span className="text-[13.5px] leading-[1.7] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" aside={`${item.pitfalls.length} 条`} />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, n) => (
                <li key={n} className="flex gap-2.5 border border-line border-l-2 border-l-ink bg-paper px-3.5 py-2.5 text-[13px] leading-[1.75] text-ink-soft">
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-ink" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" aside={item.quotes.length ? `${item.quotes.length} 段` : '无'} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative mb-3 border border-line bg-paper px-5 py-4">
                <Quote size={30} className="absolute right-3 top-2 text-ghost" fill="currentColor" />
                <blockquote className="relative border-l-2 border-ink pl-4 text-[14px] leading-[1.85] text-ink">{q.text}</blockquote>
                <figcaption className="mt-2.5 pl-4 text-[11px] tabular-nums text-ink-mute">— {q.t}</figcaption>
              </figure>
            )) : <p className="text-[13px] leading-[1.7] text-ink-mute">这条没有提取到金句</p>}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="tex-grid relative flex aspect-video items-center justify-center border border-line">
            <span className="flex h-10 w-10 items-center justify-center bg-ink">
              <Play size={14} className="ml-0.5 text-white" fill="currentColor" />
            </span>
            <span className="absolute left-2.5 top-2.5"><Plat p={item.platform} /></span>
            <span className="absolute bottom-2.5 right-2.5 border border-line bg-paper px-1.5 py-0.5 text-[11px] tabular-nums text-ink-soft">
              {item.duration}
            </span>
          </div>

          <RuleGrid className="grid-cols-1">
            <Cell hover={false} inner="px-4 py-1">
              {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b border-line')}>
                  <span className="text-ink-mute">{k}</span>
                  <span className="text-right text-ink-soft">{v}</span>
                </div>
              ))}
            </Cell>
          </RuleGrid>

          <RuleGrid className="grid-cols-1">
            <Cell hover={false} inner="px-4 py-3.5">
              <div className="mb-2.5"><Micro>标签</Micro></div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </Cell>
          </RuleGrid>

          <a
            href="#"
            className="flex items-center justify-center gap-1.5 border border-line bg-paper py-2.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink active:bg-ghost"
          >
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Head kicker="Search / 检索" t="检索" sub="中文子串匹配，结果为原文片段" />

      <div className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="w-full border border-line bg-paper py-3 pl-10 pr-3 text-[13px] text-ink outline-none transition-colors duration-150 placeholder:text-[#b5b5b5] focus:border-ink"
          />
        </div>
        <Btn primary>搜索</Btn>
      </div>

      <div className="mb-3 flex items-baseline gap-2.5">
        <Micro>结果</Micro>
        <span className="text-[15px] font-semibold leading-none text-accent tabular-nums">{hits.length}</span>
        <span className="text-[11px] text-ink-mute">条 · 关键词「{q || '—'}」</span>
      </div>

      <RuleGrid className="grid-cols-1">
        {hits.length ? hits.map(i => (
          <Cell key={i.id} hover={false} inner="px-5 py-4">
            <div className="mb-1.5 flex items-center gap-2 text-[11px] text-ink-mute">
              <Plat p={i.platform} />
              <span className="tabular-nums">{i.duration}</span>
              <span className="text-[#d9d9d9]">/</span>
              <span>字幕</span>
            </div>
            <div className="text-[13.5px] font-semibold leading-[1.5] text-ink">{i.title}</div>
            <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </Cell>
        )) : (
          <Cell hover={false} inner="px-5 py-14 text-center">
            <span className="text-[13px] text-ink-mute">没有匹配的内容</span>
          </Cell>
        )}
      </RuleGrid>
    </>
  )
}

/* ---------------- 问答 ---------------- */

/* 把段落里的 [1] 渲染成红色引用标记 */
const withCites = (text) =>
  text.split(/(\[\d+\])/g).map((seg, k) =>
    /^\[\d+\]$/.test(seg)
      ? <sup key={k} className="ml-0.5 text-[11px] font-bold text-accent tabular-nums">{seg}</sup>
      : <React.Fragment key={k}>{seg}</React.Fragment>,
  )

function AskPage() {
  return (
    <>
      <Head kicker="Ask / 问答" t="问答" sub="答案只依据你的收藏，每条都带出处" />

      <div className="max-w-[740px]">
        {ASK.map((m, n) => (
          <div key={n} className="mb-8 flex gap-4">
            <div className={cn(
              'mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center text-[11px] font-semibold leading-none',
              m.role === 'user' ? 'border border-ink bg-paper text-ink' : 'bg-ink text-white',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </div>

            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1.5 text-[14px] font-medium leading-[1.7] text-ink">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3.5 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{withCites(p)}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4">
                      <div className="mb-2"><Micro>出处</Micro></div>
                      <RuleGrid className="grid-cols-1">
                        {m.cites.map(c => (
                          <Cell key={c.n} inner="flex items-center gap-3 px-3.5 py-2.5">
                            <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center bg-accent text-[10px] font-bold leading-none text-white tabular-nums">
                              {c.n}
                            </span>
                            <span className="truncate text-[12.5px] text-ink-soft">{c.title}</span>
                            <span className="ml-auto shrink-0 text-[11px] tabular-nums text-ink-mute">{c.t}</span>
                            <ChevronRight size={12} className="shrink-0 text-[#c9c9c9] transition-colors duration-150 group-hover:text-ink" />
                          </Cell>
                        ))}
                      </RuleGrid>
                    </div>
                  ) : (
                    <div className="mt-3.5 inline-flex items-center gap-2 border border-dashed border-line px-3 py-1.5 text-[11.5px] text-ink-mute">
                      <span className="h-[6px] w-[6px] bg-[#c9c9c9]" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 border-t border-line pt-6">
          <div className="relative flex-1">
            <CornerDownLeft size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
            <input
              placeholder="继续追问…"
              className="w-full border border-line bg-paper py-3 pl-10 pr-3 text-[13px] text-ink outline-none transition-colors duration-150 placeholder:text-[#b5b5b5] focus:border-ink"
            />
          </div>
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

/* 三档：红 / 黑 / 灰，不引入其它彩色 */
const TIERS = [
  { c: '#e0301e' },
  { c: '#111111' },
  { c: '#9a9a9a' },
]

function OverviewPage() {
  return (
    <>
      <Head
        kicker="Groups / 归纳"
        t="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <RuleGrid key={g.name} className="grid-cols-1">
              <Cell n={`0${n + 1}`} hover={false} inner="px-6 pb-6 pt-[62px]">
                <span className="absolute inset-x-0 top-0 h-[3px]" style={{ background: t.c }} />
                <div className="mb-4 flex items-center gap-3 border-b border-line pb-3">
                  <span
                    className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[11px] font-bold leading-none text-white tabular-nums"
                    style={{ background: t.c }}
                  >
                    {n + 1}
                  </span>
                  <h3 className="text-[16px] font-semibold leading-[1.4] tracking-[-0.015em] text-ink">{g.name}</h3>
                  <span className="ml-auto shrink-0 text-[11px] tabular-nums text-ink-mute">{g.ids.length} 条</span>
                </div>

                <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>

                <p className="mb-4 border-l-2 py-1 pl-3.5 text-[12.5px] leading-[1.75] text-ink-soft" style={{ borderColor: t.c }}>
                  <span className="font-semibold text-ink">建议 </span>{g.why}
                </p>

                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b border-line py-2.5 text-[12.5px] last:border-0">
                      <span className="w-4 shrink-0 text-[11px] tabular-nums text-ink-mute">{k + 1}</span>
                      <Plat p={i.platform} />
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 text-[11px] tabular-nums text-ink-mute">{i.duration}</span>
                    </div>
                  )
                })}
              </Cell>
            </RuleGrid>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

/* 状态全黑白灰：实心=完成 / 闪烁=运行中 / 斜纹=失败 */
const ST = {
  ok: { box: 'bg-ink', bar: 'bg-ink', txt: 'text-ink-soft' },
  run: { box: 'bg-ink animate-blink', bar: 'tex-run', txt: 'text-accent' },
  fail: { box: 'tex-hatch', bar: 'tex-hatch-soft', txt: 'text-ink' },
}

function TasksPage() {
  const running = TASKS.filter(t => t.s === 'run').length
  const failed = TASKS.filter(t => t.s === 'fail').length
  return (
    <>
      <Head
        kicker="Tasks / 任务"
        t="任务"
        sub={`队列 ${running} 个运行中，${failed} 个失败`}
        acts={<Btn>重试失败</Btn>}
      />

      <RuleGrid className="grid-cols-1">
        {TASKS.map((t, n) => {
          const s = ST[t.s]
          return (
            <Cell key={n} hover={false} inner="flex items-center gap-3 px-5 py-3.5">
              <span className={cn('h-[8px] w-[8px] shrink-0', s.box)} />
              <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
              <div className="hidden h-[3px] w-[112px] shrink-0 bg-line sm:block">
                <div className={cn('h-full origin-left animate-sweep', s.bar)} style={{ width: `${t.p}%` }} />
              </div>
              <span className={cn('w-[68px] shrink-0 text-right text-[11px] tabular-nums', s.txt)}>{t.m}</span>
            </Cell>
          )
        })}
      </RuleGrid>

      <div className="mt-4 flex flex-wrap items-center gap-5 text-[11px] text-ink-mute">
        <span className="flex items-center gap-1.5"><span className="h-[8px] w-[8px] bg-ink" />完成</span>
        <span className="flex items-center gap-1.5"><span className="h-[8px] w-[8px] animate-blink bg-ink" />运行中</span>
        <span className="flex items-center gap-1.5"><span className="tex-hatch h-[8px] w-[8px]" />失败</span>
      </div>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-line bg-paper px-3 py-5">
        <div className="mb-7 px-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-[22px] w-[22px] items-center justify-center bg-ink">
              <span className="h-[8px] w-[8px] bg-paper" />
            </span>
            <span className="text-[13px] font-semibold tracking-[-0.01em] text-ink">收藏夹知识库</span>
          </div>
          <div className="mt-2.5"><Micro>M1 · Swiss Grid</Micro></div>
        </div>

        <nav className="space-y-px">
          {NAV.map(({ key, label, en, Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn(
                'flex w-full items-center gap-2.5 border-l-[3px] py-2 pl-[9px] pr-2.5 text-[13px] transition-colors duration-150',
                page === key
                  ? 'border-accent bg-ghost font-semibold text-ink'
                  : 'border-transparent text-ink-soft hover:border-line hover:bg-[#fafafa] hover:text-ink',
              )}
            >
              <Icon size={14} className={page === key ? 'text-ink' : 'text-ink-mute'} />
              {label}
              <span className="ml-auto text-[10.5px] uppercase tracking-[0.12em] text-ink-mute">{en}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-2 border-t border-line px-2.5 pt-4 text-[11px] leading-[1.7] text-ink-mute">
          <div className="flex items-center justify-between"><span>条目</span><span className="tabular-nums text-ink-soft">04</span></div>
          <div className="flex items-center justify-between"><span>收藏夹</span><span className="tabular-nums text-ink-soft">02</span></div>
          <div className="flex items-center justify-between">
            <span>网关</span>
            <span className="flex items-center gap-1.5 text-ink-soft"><span className="h-[7px] w-[7px] bg-ink" />在线</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-9">
        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && (
            <>
              <Head
                kicker="Items / 条目"
                t="条目"
                sub="共 4 条"
                acts={<><Btn small>全部</Btn><Btn small>B站</Btn><Btn small>抖音</Btn></>}
              />
              <RuleGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
                <Fill />
              </RuleGrid>
            </>
          )}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
