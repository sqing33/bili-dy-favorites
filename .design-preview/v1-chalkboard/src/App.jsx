import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, ArrowLeft, AlertTriangle, Check, Clock,
  Sparkles, Play, Quote, ChevronRight, Hash, BookOpen,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  ChalkDefs, BoardTexture, Card, ChalkFrame, Rule, VRule, Btn, Sec, Head,
  Chip, Tag, Field, Bar, Cover, ChalkTray,
} from './components/chalk.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

/* 三块黑板上轮流用三个粉笔框种子，避免框长得一模一样 */
const SEEDS = ['a', 'b', 'c']

/* ---------------- 条目卡 ---------------- */

function ItemCard({ i, onClick, n = 0, large = false }) {
  return (
    <Card
      as="button" type="button" seed={SEEDS[n % 3]} onClick={onClick}
      className="is-link group flex h-full w-full flex-col gap-2.5 p-4 text-left"
    >
      <div className="flex items-center gap-2">
        <Chip p={i.platform} />
        <span className="font-mono text-[11px] text-chalk-faint">{i.duration}</span>
        <ArrowRight
          size={13}
          className="ml-auto text-chalk/20 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-chalk-mute"
        />
      </div>
      <div className={cn('font-kai leading-[1.6] text-chalk', large ? 'text-[17px]' : 'text-[14.5px]')}>
        {i.title}
      </div>
      <p className={cn('text-chalk-mute', large ? 'text-[13px] leading-[1.85]' : 'text-[12.5px] leading-[1.8]')}>
        {i.summary}
      </p>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2 text-[11px] text-chalk-faint">
        <span>{i.author}</span>
        <span className="text-chalk/20">·</span>
        <span>{i.added}</span>
      </div>
    </Card>
  )
}

/* ---------------- 总览：bento ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  const metrics = [
    { k: '条目', v: ITEMS.length, Icon: Hash },
    { k: '已生成卡片', v: ITEMS.length, Icon: Check },
    { k: '待处理', v: 0, Icon: Clock },
  ]
  return (
    <div className="animate-page-in">
      {/* HERO：直接写在黑板上，斜向擦痕从字后面穿过 */}
      <Card className="relative mb-4 overflow-hidden px-7 py-7 sm:px-9 sm:py-8">
        <span aria-hidden className="eraser-wipe pointer-events-none absolute inset-0" />
        <div className="relative flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-[600px]">
            <div className="flex items-center gap-2.5">
              <Rule className="w-5 shrink-0" color="rgba(242,217,139,.85)" dash="4 2 2 3" />
              <span className="text-[10.5px] font-medium tracking-[0.24em] text-chalk-mute">收藏夹知识库</span>
            </div>
            <h1 className="mt-3 font-kai text-[34px] font-semibold leading-[1.32] text-chalk sm:text-[38px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[560px] text-[13.5px] leading-[1.9] text-chalk-soft/90">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳<ArrowRight size={13} /></Btn>
              <span className="ml-1 text-[11.5px] text-chalk-faint">最近同步 2 小时前</span>
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <VRule className="h-[96px] w-[5px]" color="rgba(243,239,228,.18)" />
            <div className="pb-1 text-right">
              <div className="text-[10px] tracking-[0.22em] text-chalk-faint">本期粉笔笔记</div>
              <div className="mt-1.5 flex items-baseline justify-end gap-1.5">
                <span className="font-kai text-[46px] font-semibold leading-none tabular-nums text-chalky-yellow">04</span>
                <span className="text-[12px] text-chalk-mute">条</span>
              </div>
              <div className="mt-2.5 flex items-center justify-end gap-1.5">
                <Chip p="bili" /><span className="font-mono text-[11px] text-chalk-faint">2</span>
                <span className="px-0.5 text-chalk/20">/</span>
                <Chip p="dy" /><span className="font-mono text-[11px] text-chalk-faint">2</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* bento：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Card className="p-5 lg:flex-[2]">
          <div className="mb-3.5 flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-[0.18em] text-chalk-mute">最近入库</span>
            <span className="font-mono text-[11px] text-chalk-faint">01 / 04</span>
          </div>
          <button
            type="button" onClick={() => go('item', first.id)}
            className="group flex w-full flex-1 flex-col text-left"
          >
            <Cover item={first} height={200} />
            <div className="mt-4 font-kai text-[17px] leading-[1.55] text-chalk">{first.title}</div>
            <p className="mt-1.5 text-[12.5px] leading-[1.8] text-chalk-mute">{first.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
            <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-chalk-faint">
              <span className="flex items-center gap-1.5 text-chalk-mute"><Play size={11} />{first.duration}</span>
              <span className="text-chalk/20">·</span>
              <span>{first.author}</span>
              <span className="text-chalk/20">·</span>
              <span>{first.added}</span>
            </div>
          </button>
        </Card>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          <Card className="p-4">
            <div>
              {metrics.map(({ k, v, Icon }, n, arr) => (
                <div
                  key={k}
                  className={cn('flex items-baseline justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-chalk/10')}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] text-chalk-mute"><Icon size={11} />{k}</span>
                  <span className={cn('text-[24px] font-semibold leading-none tabular-nums', k === '条目' ? 'text-chalky-yellow' : 'text-chalk')}>
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card
            as="button" type="button" seed="c" onClick={() => go('overview')}
            className="is-link group flex flex-1 flex-col justify-between p-4 text-left"
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium tracking-[0.18em] text-chalk-mute">归纳</span>
                <ChevronRight size={13} className="text-chalk/25 transition-all group-hover:translate-x-0.5 group-hover:text-chalk-mute" />
              </div>
              <div className="text-[12.5px] leading-[1.85] text-chalk-soft">
                已分成 <span className="font-semibold text-chalk">3 组</span>，重复度最高的一组建议先看第
                <span className="font-mono text-[12px] text-chalky-yellow"> 2 </span>条。
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {GROUPS.map((g, n) => (
                <div key={g.name} className="flex items-center gap-2">
                  <span
                    className={cn('bar-fill h-[3px] shrink-0 rounded-full', ['bar-y', 'bar-b', 'bar-r'][n % 3])}
                    style={{ width: `${26 + g.ids.length * 16}px` }}
                  />
                  <span className="truncate text-[10.5px] text-chalk-faint">{g.name}</span>
                  <span className="ml-auto shrink-0 font-mono text-[10.5px] text-chalk-faint">{g.ids.length}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Sec t="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i, n) => (
          <ItemCard key={i.id} i={i} n={n + 1} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </div>
  )
}

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <div className="animate-page-in">
      <Head
        t="条目" sub="共 4 条"
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </div>
  )
}

/* ---------------- 条目详情 ---------------- */

function ItemPage({ item, back }) {
  return (
    <div className="animate-page-in">
      <Head
        t={item.title} sub={item.summary}
        acts={<Btn onClick={back}><ArrowLeft size={13} />返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-chalk/10 py-3 last:border-0">
                  <span className="mt-[3px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[3px] border border-chalky-yellow/40 font-mono text-[10px] font-semibold text-chalky-yellow">
                    {String(n + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[13.5px] leading-[1.85] text-chalk-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" />
            <ol className="mt-1">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 && (
                    <span className="absolute bottom-1 left-[10px] top-[26px] w-[4px]">
                      <VRule className="h-full w-full" />
                    </span>
                  )}
                  <span
                    className="relative z-[1] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full bg-board font-mono text-[10px] text-chalk-mute"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(243,239,228,.24)' }}
                  >
                    {n + 1}
                  </span>
                  <span className="pt-[1px] text-[13.5px] leading-[1.8] text-chalk-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li
                  key={n}
                  className="flex gap-2.5 rounded-[5px] border border-chalky-red/30 bg-chalky-red/5 px-3 py-2.5 text-[13px] leading-[1.8] text-chalk-soft"
                >
                  <AlertTriangle size={13} className="mt-[5px] shrink-0 text-chalky-red" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text} className="relative my-3 border-l-2 border-chalky-yellow/45 py-1 pl-4 pr-2">
                <Quote size={24} className="absolute right-0 top-0 text-chalk/10" fill="currentColor" />
                <blockquote className="font-kai text-[15.5px] leading-[1.9] text-chalk-soft">{q.text}</blockquote>
                <figcaption className="mt-2 font-mono text-[11px] text-chalk-faint">— {q.t}</figcaption>
              </figure>
            )) : (
              <p className="text-[13px] text-chalk-faint">这条没有提取到金句</p>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Cover item={item} height={150} />

          <Card className="px-4 py-2">
            {[
              ['平台', item.platform === 'bili' ? 'B站' : '抖音'],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div
                key={k}
                className={cn('flex justify-between gap-3 py-2 text-[12px]', n < arr.length - 1 && 'border-b border-chalk/10')}
              >
                <span className="text-chalk-faint">{k}</span>
                <span className="text-right text-chalk-soft">{v}</span>
              </div>
            ))}
          </Card>

          <Card className="px-4 py-3">
            <div className="mb-2 text-[10.5px] tracking-[0.16em] text-chalk-faint">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </Card>

          <a href="#" className="chalk-btn btn-md w-full">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </div>
  )
}

/* ---------------- 检索 ---------------- */

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <div className="animate-page-in">
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />

      <div className="mb-6 flex gap-2">
        <Field
          icon={<Search size={14} />} value={q}
          onChange={e => setQ(e.target.value)} placeholder="输入关键词"
        />
        <Btn primary>搜索</Btn>
      </div>

      <Card className="px-5">
        {hits.length ? hits.map((i, n) => (
          <button
            type="button" key={i.id} onClick={() => go('item', i.id)}
            className={cn(
              'group block w-full px-2 py-4 text-left transition-colors hover:bg-white/5',
              n < hits.length - 1 && 'border-b border-chalk/10',
            )}
          >
            <div className="mb-1.5 flex items-center gap-2 text-[11px] text-chalk-faint">
              <Chip p={i.platform} />
              <span className="font-mono">03:12</span>
              <span className="text-chalk/20">·</span>
              <span>字幕</span>
              <ArrowRight
                size={12}
                className="ml-auto text-chalk-mute opacity-0 transition-opacity group-hover:opacity-100"
              />
            </div>
            <div className="font-kai text-[14px] leading-[1.6] text-chalk">{i.title}</div>
            <div className="mt-1 text-[12.5px] leading-[1.8] text-chalk-mute">
              …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
            </div>
          </button>
        )) : (
          <div className="py-14 text-center text-[13px] text-chalk-faint">没有匹配的内容</div>
        )}
      </Card>
    </div>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage({ go }) {
  return (
    <div className="animate-page-in">
      <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />

      <div className="max-w-[740px] space-y-7">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <div
              className={cn(
                'mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-[4px] text-[11px] font-semibold',
                m.role === 'user'
                  ? 'border border-chalk/20 text-chalk-mute'
                  : 'border border-chalky-yellow/40 bg-chalky-yellow/10 text-chalky-yellow',
              )}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </div>

            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <p className="pt-1 text-[13.5px] leading-[1.85] text-chalk">{m.text}</p>
              ) : (
                <>
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-chalk-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {m.cites.map(c => {
                        const target = ITEMS.find(x => x.title === c.title)
                        return (
                          <button
                            type="button" key={c.n}
                            onClick={() => target && go('item', target.id)}
                            className="group flex w-full items-center gap-2.5 rounded-[4px] border border-chalk/15 px-3 py-2 text-left text-[12px] transition-colors hover:border-chalk/35 hover:bg-white/5"
                          >
                            <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border border-chalky-yellow/40 font-mono text-[10px] font-bold text-chalky-yellow">
                              {c.n}
                            </span>
                            <span className="truncate text-chalk-soft">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[11px] text-chalk-faint">{c.t}</span>
                            <ChevronRight
                              size={12}
                              className="-mr-1 shrink-0 text-chalk/20 transition-all group-hover:translate-x-0.5 group-hover:text-chalk-mute"
                            />
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-[4px] border border-dashed border-chalk/25 px-2.5 py-1 text-[11.5px] text-chalk-faint">
                      <span className="h-1 w-1 rounded-full bg-chalk-mute" />无出处 · 资料里没有
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <Field placeholder="继续追问…" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </div>
  )
}

/* ---------------- 归纳 ---------------- */

const GROUP_BADGE = [
  'border-chalky-yellow/45 text-chalky-yellow',
  'border-chalky-blue/45 text-chalky-blue',
  'border-chalky-red/45 text-chalky-red',
]

function OverviewPage({ go }) {
  return (
    <div className="animate-page-in">
      <Head
        t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />

      <div className="space-y-4">
        {GROUPS.map((g, n) => (
          <Card key={g.name} seed={SEEDS[n % 3]} className="px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border font-mono text-[10.5px] font-semibold',
                  GROUP_BADGE[n % 3],
                )}
              >
                {n + 1}
              </span>
              <h3 className="font-kai text-[16px] leading-[1.5] text-chalk">{g.name}</h3>
              <span className="ml-auto shrink-0 text-[11.5px] text-chalk-faint">{g.ids.length} 条</span>
            </div>

            <Rule className="my-3" color="rgba(243,239,228,.15)" />

            <p className="text-[13px] leading-[1.85] text-chalk-soft">{g.one_line}</p>
            <p className="mt-3 border-l border-chalk/20 pl-3 text-[12.5px] leading-[1.8] text-chalk-mute">
              <span className="font-semibold text-chalk-soft">建议 </span>{g.why}
            </p>

            <div className="mt-3">
              {g.ids.map((id, k) => {
                const i = ITEMS.find(x => x.id === id)
                return (
                  <button
                    type="button" key={id} onClick={() => go('item', i.id)}
                    className={cn(
                      'group flex w-full items-center gap-2.5 py-2 text-left text-[12.5px]',
                      k < g.ids.length - 1 && 'border-b border-chalk/10',
                    )}
                  >
                    <span className="w-4 shrink-0 font-mono text-[11px] text-chalk-faint">{k + 1}</span>
                    <Chip p={i.platform} />
                    <span className="truncate text-chalk-soft transition-colors group-hover:text-chalk">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-chalk-faint">{i.duration}</span>
                  </button>
                )
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

/* ---------------- 任务 ---------------- */

const TASK_TONE = {
  ok: { dot: 'bg-chalky-blue', bar: 'b', msg: 'text-chalk-mute' },
  run: { dot: 'bg-chalky-yellow animate-pulse-dot', bar: 'y', msg: 'text-chalk-soft' },
  fail: { dot: 'bg-chalky-red', bar: 'r', msg: 'text-chalky-red' },
}

function TasksPage() {
  return (
    <div className="animate-page-in">
      <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <Card className="px-5">
        <div className="flex items-center gap-3 border-b border-chalk/10 py-2.5 text-[10px] tracking-[0.16em] text-chalk-faint">
          <span className="w-[7px] shrink-0" />
          <span className="flex-1">队列</span>
          <span className="hidden w-[112px] shrink-0 sm:block">进度</span>
          <span className="w-[62px] shrink-0 text-right">状态</span>
        </div>

        {TASKS.map((t, n) => {
          const s = TASK_TONE[t.s]
          return (
            <div
              key={n}
              className={cn('flex items-center gap-3 py-3 text-[13px]', n < TASKS.length - 1 && 'border-b border-chalk/10')}
            >
              <span className={cn('h-[7px] w-[7px] shrink-0 rounded-full', s.dot)} />
              <span className="min-w-0 flex-1 truncate text-chalk-soft">{t.n}</span>
              <Bar v={t.p} tone={s.bar} className="hidden h-[9px] w-[112px] shrink-0 sm:block" />
              <span className={cn('w-[62px] shrink-0 text-right font-mono text-[11px]', s.msg)}>{t.m}</span>
            </div>
          )
        })}
      </Card>
    </div>
  )
}

/* ---------------- 外壳 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo({ top: 0 })
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]

  return (
    <div className="relative min-h-screen">
      <ChalkDefs />
      <BoardTexture />

      <div className="relative z-10 flex min-h-screen">
        <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col px-3 py-5">
          {/* 侧栏右边沿用粉笔短虚线，而不是 CSS 实线 */}
          <span aria-hidden className="pointer-events-none absolute right-0 top-0 h-full w-[5px]">
            <VRule className="h-full w-full" color="rgba(243,239,228,.16)" />
          </span>

          <button
            type="button" onClick={() => go('index')}
            className="group mb-7 flex items-center gap-2.5 px-1 text-left"
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
              <ChalkFrame tone="y" seed="b" ghost={false} />
              <BookOpen size={14} className="text-chalky-yellow" />
            </span>
            <span className="min-w-0">
              <span className="block font-kai text-[15px] leading-none text-chalk">收藏夹知识库</span>
              <span className="mt-1.5 block text-[9.5px] tracking-[0.2em] text-chalk-faint">CHALK NOTES</span>
            </span>
          </button>

          <nav className="flex flex-col gap-1">
            {NAV.map(({ key, label, Icon }) => {
              const active = page === key || (page === 'item' && key === 'items')
              return (
                <button
                  key={key} type="button" onClick={() => go(key)}
                  className={cn('nav-btn', active && 'is-on')}
                >
                  <Icon
                    size={15} strokeWidth={1.8}
                    className={active ? 'text-chalky-yellow' : 'text-chalk-faint'}
                  />
                  <span className="relative">
                    {label}
                    {active && (
                      <span aria-hidden className="absolute -bottom-[7px] left-0 right-0">
                        <Rule color="rgba(242,217,139,.8)" dash="6 3 3 4" />
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="mt-auto pb-3">
            <div className="px-1.5 text-[11px] leading-[1.9] text-chalk-faint">
              <div className="flex items-center gap-1.5">
                网关
                <span className="h-1.5 w-1.5 rounded-full bg-chalky-yellow/80" />
                <span className="text-chalk-mute">在线</span>
              </div>
              <div className="mt-1">4 条 · 2 收藏夹</div>
            </div>
          </div>

          <ChalkTray className="-mx-3 -mb-5" />
        </aside>

        <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => go('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage go={go} />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </main>
      </div>
    </div>
  )
}
