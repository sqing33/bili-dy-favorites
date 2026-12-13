import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ArrowRight, ArrowUpRight, ChevronRight, Quote, AlertTriangle,
  ExternalLink, Bookmark, Gamepad2, Box, Cpu, Send, RotateCw, Download,
  Leaf, Clock, Hash,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Card, CardHead, SecHead, Btn, Field, Plat, Tag, Rake, StoneCluster,
  Pebble, StoneMark, Bar, StatusMark, Donut, Garden, Empty, PLAT,
} from './components/zen.jsx'

/* =========================================================
   骨架
   ========================================================= */

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

const META = {
  index: { cn: '总览', code: 'SHEET 01 / INDEX' },
  items: { cn: '条目', code: 'SHEET 02 / ITEMS' },
  item: { cn: '条目详情', code: 'SHEET 02·D / DETAIL' },
  search: { cn: '检索', code: 'SHEET 03 / SEARCH' },
  ask: { cn: '问答', code: 'SHEET 04 / ASK' },
  overview: { cn: '归纳', code: 'SHEET 05 / OVERVIEW' },
  tasks: { cn: '任务', code: 'SHEET 06 / TASKS' },
}

const pad = (n) => String(n).padStart(2, '0')

/* 提问序号（只数 user 消息） */
const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

/* ---------- 页头 ---------- */
function PageHead({ title, en, sub, acts }) {
  return (
    <div className="mb-8 flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2.5">
          <StoneMark className="h-[11px] w-[26px] shrink-0 text-rock" />
          <span className="font-mono text-[9px] tracking-[0.28em] text-char-mute">{en}</span>
        </div>
        <h1 className="mt-3 font-serif text-[26px] leading-[1.35] tracking-[0.12em] text-char">{title}</h1>
        {sub ? <p className="mt-2 text-[12px] leading-[1.9] tracking-[0.04em] text-char-mute">{sub}</p> : null}
      </div>
      {acts ? <div className="flex items-center gap-2.5 pb-1">{acts}</div> : null}
    </div>
  )
}

/* ---------- 关键词高亮 ---------- */
function Hi({ text, q }) {
  if (!q) return <>{text}</>
  const parts = String(text).split(q)
  return (
    <>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p}
          {i < parts.length - 1 ? (
            <mark className="rounded-[2px] bg-sand-400/60 px-[2px] text-char">{q}</mark>
          ) : null}
        </React.Fragment>
      ))}
    </>
  )
}

/* =========================================================
   01 · 总览
   ========================================================= */

function Index({ go }) {
  const first = ITEMS[0]
  const latest = ITEMS[1]
  const asks = ['这 4 个视频的核心观点是什么？', '它们之间有什么关联？', '可以推荐相关的扩展学习吗？']

  return (
    <div className="animate-rise">
      {/* ---------- ROW A：大卡 + 窄列 ---------- */}
      <div className="grid grid-cols-12 gap-4">
        {/* HERO：整块枯山水 */}
        <Card className="col-span-12 lg:col-span-8" bodyClass="relative flex h-full min-h-[344px] flex-col p-7 sm:p-9">
          <div className="pointer-events-none absolute inset-0">
            <Rake className="inset-0 opacity-80" style={{ '--rx': '76%', '--ry': '60%', '--rg': '6px', '--ra': '.14' }} />
            <Rake className="inset-0 opacity-50" style={{ '--rx': '12%', '--ry': '100%', '--rg': '5px', '--ra': '.13' }} />
            <StoneCluster className="absolute bottom-[15%] right-[11%] h-[112px] w-[188px] text-rock" />
            <Pebble className="absolute right-[34%] top-[10%] h-[18px] w-[26px] text-rock/40" />
          </div>

          <div className="flex items-center gap-2.5">
            <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-moss" />
            <span className="text-[10.5px] tracking-[0.22em] text-char-mute">知识沉淀 · 灵感收藏 · 随时提问</span>
          </div>

          <h1 className="mt-6 font-serif text-[38px] leading-[1.22] tracking-[0.1em] text-char sm:text-[42px]">
            收藏夹知识库
          </h1>
          <p className="mt-4 max-w-[362px] text-[13px] leading-[2] tracking-[0.03em] text-char-soft">
            把值得反复观看与思考的内容，整理成属于你的可用知识。
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Btn variant="primary" onClick={() => go('items')}>
              <Bookmark size={13} strokeWidth={1.6} />
              添加收藏
              <ArrowRight size={13} strokeWidth={1.6} className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Btn>
            <Btn variant="quiet" onClick={() => go('ask')}>直接提问</Btn>
            <span className="ml-1 text-[10.5px] tracking-[0.1em] text-char-mute">最近同步 2 小时前</span>
          </div>

          <div className="mt-auto flex items-center gap-3 pt-10">
            <span className="shrink-0 font-mono text-[9px] tracking-[0.22em] text-char-mute">4 条 · 3 组 · 2 平台</span>
            <span className="zn-hair h-px flex-1" />
            <span className="shrink-0 font-mono text-[9px] tracking-[0.22em] text-char-mute">2026.11</span>
          </div>
        </Card>

        {/* 窄列 */}
        <div className="col-span-12 flex flex-col gap-4 lg:col-span-4">
          <Card bodyClass="flex flex-col">
            <CardHead
              label="收藏统计"
              right={
                <button
                  type="button"
                  onClick={() => go('items')}
                  className="group flex items-center gap-1 text-[11px] text-char-mute transition-colors hover:text-moss-deep"
                >
                  查看详情
                  <ChevronRight size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              }
            />
            <div className="grid grid-cols-3">
              {[
                { n: '04', k: '已收藏' },
                { n: '04', k: '视频内容' },
                { n: '00', k: '待整理' },
              ].map((s, i) => (
                <div
                  key={s.k}
                  className={cn('flex flex-col items-center gap-1.5 py-5', i > 0 && 'border-l border-hairline/70')}
                >
                  <span className="font-serif text-[28px] leading-none tracking-[0.04em] tabular-nums text-char">{s.n}</span>
                  <span className="text-[10.5px] tracking-[0.14em] text-char-mute">{s.k}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex-1" rake={{ x: '-10%', y: '110%' }} bodyClass="flex h-full flex-col">
            <CardHead
              label="最近入库"
              en="LATEST"
              right={<span className="font-mono text-[9px] tracking-[0.14em] text-char-mute">01 / 04</span>}
            />
            <button
              type="button"
              onClick={() => go('item', latest.id)}
              className="group flex flex-1 flex-col p-4 text-left transition-colors hover:bg-sand-50/40"
            >
              <Garden seed={Number(latest.id) - 1} h={92} className="w-full">
                <span className="absolute bottom-1.5 right-1.5 rounded-full border border-hairline bg-sand-50/90 px-1.5 py-[1px] font-mono text-[9px] text-char-soft">
                  {latest.duration}
                </span>
              </Garden>
              <div className="mt-3.5 flex items-start gap-2">
                <span className="min-w-0 flex-1 font-serif text-[13.5px] leading-[1.65] tracking-[0.02em] text-char">
                  {latest.title}
                </span>
                <ArrowUpRight
                  size={13}
                  className="mt-1 shrink-0 text-rock-mute transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </div>
              <div className="mt-auto flex items-center gap-2 pt-3">
                <Plat p={latest.platform} />
                <span className="text-[10px] text-char-mute">{latest.added}</span>
                <span className="ml-auto text-[10px] text-char-mute">{latest.points.length} 要点</span>
              </div>
            </button>
          </Card>
        </div>
      </div>

      {/* ---------- ROW B：概览条 ---------- */}
      <Card className="mt-4" rake={{ x: '112%', y: '-30%' }} bodyClass="flex flex-wrap items-stretch">
        {[
          { Icon: Layers, t: '收藏概览', d: '当前共 4 条，已整理为 3 组。' },
          { Icon: Gamepad2, t: 'AI 做游戏', d: '2 条 · 核心循环与手感' },
          { Icon: Box, t: '程序化渲染', d: '1 条 · 光照明暗层次' },
          { Icon: Cpu, t: '本地部署', d: '1 条 · 显存与量化取舍' },
        ].map(({ Icon, t, d }, i) => (
          <div
            key={t}
            className={cn(
              'flex min-w-[190px] flex-1 items-start gap-3 px-5 py-4',
              i > 0 && 'border-l border-hairline/70',
            )}
          >
            <Icon size={16} strokeWidth={1.25} className="mt-[3px] shrink-0 text-rock" />
            <div className="min-w-0">
              <div className="font-serif text-[13.5px] tracking-[0.1em] text-char">{t}</div>
              <div className="mt-1 text-[11px] leading-[1.8] text-char-mute">{d}</div>
            </div>
          </div>
        ))}
      </Card>

      {/* ---------- ROW C：三列不等宽 ---------- */}
      <div className="mt-4 grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-5" rake={{ x: '-8%', y: '-12%' }}>
          <CardHead
            label="已收藏的条目"
            right={
              <button
                type="button"
                onClick={() => go('items')}
                className="group flex items-center gap-1 text-[11px] text-char-mute transition-colors hover:text-moss-deep"
              >
                全部 {ITEMS.length} 条
                <ArrowRight size={11} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            }
          />
          <div className="p-2">
            {ITEMS.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => go('item', i.id)}
                className="group flex w-full items-center gap-3 rounded-[9px] px-2.5 py-2.5 text-left transition-colors hover:bg-sand-50/80"
              >
                <Garden seed={Number(i.id) - 1} h={44} className="w-[70px] shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-serif text-[12.5px] tracking-[0.02em] text-char">{i.title}</span>
                  <span className="mt-1 block font-mono text-[9.5px] tracking-[0.08em] text-char-mute">
                    {PLAT[i.platform]} · {i.duration} · {i.added}
                  </span>
                </span>
                <ChevronRight
                  size={13}
                  className="shrink-0 text-rock-mute transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-4" rake={{ x: '104%', y: '108%' }}>
          <CardHead
            label="分组概览"
            right={
              <button
                type="button"
                onClick={() => go('overview')}
                className="group flex items-center gap-1 text-[11px] text-char-mute transition-colors hover:text-moss-deep"
              >
                归纳
                <ArrowRight size={11} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            }
          />
          <div className="flex items-center gap-5 px-5 py-6">
            <div className="relative shrink-0">
              <Donut
                size={112}
                segs={[
                  { p: 50, c: '#7d8c6a' },
                  { p: 25, c: '#6b6b66' },
                  { p: 25, c: '#c3b89f' },
                ]}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-[24px] leading-none tabular-nums text-char">4</span>
                <span className="mt-1 text-[9px] tracking-[0.16em] text-char-mute">视频总数</span>
              </div>
            </div>
            <ul className="min-w-0 flex-1 space-y-3">
              {GROUPS.map((g, i) => (
                <li key={g.name} className="flex items-center gap-2">
                  <span
                    className="h-[7px] w-[7px] shrink-0 rounded-full"
                    style={{ background: ['#7d8c6a', '#6b6b66', '#c3b89f'][i] }}
                  />
                  <span className="min-w-0 flex-1 text-[10.5px] leading-[1.55] text-char-soft">{g.name}</span>
                  <span className="shrink-0 font-mono text-[9.5px] text-char-mute">{pad(g.ids.length)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-3" rake={{ x: '50%', y: '118%' }} bodyClass="flex h-full flex-col">
          <CardHead label="快速提问" />
          <div className="flex flex-col gap-1 p-3">
            {asks.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => go('ask')}
                className="group flex items-start gap-2 rounded-[8px] px-2 py-2.5 text-left transition-colors hover:bg-sand-50/80"
              >
                <Search size={12} strokeWidth={1.4} className="mt-[3px] shrink-0 text-rock-mute transition-colors group-hover:text-moss-deep" />
                <span className="text-[11px] leading-[1.75] text-char-soft transition-colors group-hover:text-char">{t}</span>
              </button>
            ))}
          </div>
          <div className="mt-auto p-3 pt-1">
            <button
              type="button"
              onClick={() => go('ask')}
              className="group flex w-full items-center gap-2 rounded-[9px] border border-hairline bg-sand-50/60 px-3 py-2.5 text-left transition-colors hover:border-rock/40 hover:bg-sand-50"
            >
              <span className="text-[10.5px] tracking-[0.08em] text-char-mute transition-colors group-hover:text-char">
                基于收藏继续提问
              </span>
              <ArrowRight size={11} className="ml-auto shrink-0 text-rock-mute transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}

/* =========================================================
   02 · 条目
   ========================================================= */

const SPAN = ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-2', 'lg:col-span-4']

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)

  const Opt = ({ k, label }) => {
    const on = f === k
    return (
      <button
        type="button"
        onClick={() => setF(k)}
        className={cn(
          'group flex items-center gap-2 rounded-full border px-3 py-[5px] text-[11.5px] tracking-[0.08em] transition-all duration-200',
          on
            ? 'border-hairline bg-sand-50 text-char shadow-quiet'
            : 'border-transparent text-char-mute hover:border-hairline/70 hover:bg-sand-50/60 hover:text-char',
        )}
      >
        <span
          className={cn(
            'h-[5px] w-[5px] rounded-full transition-colors duration-200',
            on ? 'bg-moss' : 'bg-rock-mute/40 group-hover:bg-rock-mute',
          )}
        />
        {label}
      </button>
    )
  }

  return (
    <div className="animate-rise">
      <PageHead
        title="条目"
        en="ITEMS · 04"
        sub={'共 ' + ITEMS.length + ' 条收藏，按入库时间倒序。每一条都被拆成要点、步骤与坑。'}
        acts={<Btn size="sm" variant="quiet" onClick={() => setF('all')}>重置筛选</Btn>}
      />

      <Card className="mb-5" bodyClass="flex flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2.5">
        <span className="ml-1 mr-1 text-[10px] tracking-[0.2em] text-char-mute">来源</span>
        <Opt k="all" label="全部" />
        <Opt k="bili" label="B站" />
        <Opt k="dy" label="抖音" />
        <span className="ml-auto mr-1 font-mono text-[10px] tracking-[0.12em] tabular-nums text-char-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {list.map((i, n) => (
          <Card
            as="button"
            type="button"
            key={i.id}
            onClick={() => go('item', i.id)}
            rake={{ x: n % 2 ? '-10%' : '110%', y: n % 2 ? '110%' : '-10%' }}
            className={cn(
              'group text-left transition-all duration-300 hover:-translate-y-[2px] hover:border-rock/35 hover:shadow-lift',
              SPAN[n % SPAN.length],
            )}
            bodyClass="flex h-full flex-col"
          >
            <CardHead
              label={PLAT[i.platform] + ' · ' + i.duration}
              right={
                <ArrowUpRight
                  size={12}
                  className="text-rock-mute transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              }
            />
            <div className="flex flex-1 flex-col p-4">
              <Garden seed={Number(i.id) - 1} h={n < 2 ? 84 : 70} className="mb-3.5 w-full" />
              <div className="font-serif text-[14.5px] leading-[1.65] tracking-[0.03em] text-char">{i.title}</div>
              <p className="mt-2 text-[12px] leading-[1.85] text-char-soft">{i.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {i.tags.map((t) => (
                  <Tag key={t} className="group-hover:border-hairline/40">
                    {t}
                  </Tag>
                ))}
              </div>
              <div className="mt-auto flex items-center gap-2 pt-4 text-[10px] text-char-mute">
                <span className="truncate">{i.author}</span>
                <span className="h-px w-3 shrink-0 bg-hairline" />
                <span className="shrink-0 font-mono">{i.added}</span>
                <span className="ml-auto shrink-0">{i.points.length} 要点</span>
              </div>
            </div>
          </Card>
        ))}

      </div>
    </div>
  )
}

/* =========================================================
   04 · 条目详情
   ========================================================= */

function ItemPage({ item, back, go }) {
  return (
    <div className="animate-rise">
      <div className="mb-8 flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <Plat p={item.platform} />
            <span className="font-mono text-[10px] tracking-[0.12em] text-char-mute">{item.duration}</span>
            <span className="h-px w-4 bg-hairline" />
            <span className="font-mono text-[10px] tracking-[0.16em] text-char-mute">ITEM {pad(item.id)}</span>
          </div>
          <h1 className="mt-4 max-w-[720px] font-serif text-[26px] leading-[1.5] tracking-[0.05em] text-char">
            {item.title}
          </h1>
          <p className="mt-2.5 max-w-[600px] text-[12.5px] leading-[1.95] text-char-soft">{item.summary}</p>
        </div>
        <Btn variant="quiet" className="mb-1" onClick={back}>
          <ChevronRight size={13} className="rotate-180" />
          返回条目
        </Btn>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_276px]">
        <div className="min-w-0">
          {/* 要点 */}
          <section className="mb-7">
            <SecHead no={1} title="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card rake={{ x: '-8%', y: '-14%' }} bodyClass="px-5">
              <ol>
                {item.points.map((pt, n) => (
                  <li
                    key={n}
                    className={cn(
                      'group flex gap-4 py-3.5 transition-colors hover:bg-sand-50/50',
                      n < item.points.length - 1 && 'border-b border-hairline/70',
                    )}
                  >
                    <span className="mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full border border-hairline bg-sand-50/60 font-serif text-[10.5px] leading-none text-char-soft transition-colors group-hover:border-moss/50">
                      {n + 1}
                    </span>
                    <span className="text-[13px] leading-[1.9] text-char-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* 步骤 */}
          <section className="mb-7">
            <SecHead no={2} title="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card rake={{ x: '108%', y: '112%' }} bodyClass="px-5 py-4">
              <ol className="relative">
                <span aria-hidden className="absolute bottom-4 left-[10px] top-4 w-px bg-hairline" />
                {item.steps.map((pt, n) => (
                  <li key={n} className="group relative flex items-start gap-4 py-2">
                    <span className="relative z-[1] mt-[5px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full border border-hairline bg-sand-50 font-mono text-[9.5px] leading-none text-char-soft transition-colors group-hover:border-moss/60 group-hover:text-char">
                      {n + 1}
                    </span>
                    <span className="pt-[3px] text-[12.5px] leading-[1.85] text-char-soft transition-colors group-hover:text-char">
                      {pt}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* 坑 */}
          <section className="mb-7">
            <SecHead no={3} title="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li
                  key={n}
                  className="group flex items-start gap-3 rounded-[12px] border border-hairline/80 bg-sand-50/50 px-4 py-3 transition-colors hover:border-hairline hover:bg-sand-50"
                >
                  <AlertTriangle size={13} strokeWidth={1.4} className="mt-[3px] shrink-0 text-rock" />
                  <span className="text-[12.5px] leading-[1.85] text-char-soft">{pt}</span>
                  <span className="ml-auto shrink-0 pt-[2px] font-mono text-[9px] tracking-[0.14em] text-rock-mute">
                    PIT-{pad(n + 1)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 摘录 */}
          <section>
            <SecHead no={4} title="原文摘录" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              <div className="space-y-3">
                {item.quotes.map((q) => (
                  <Card key={q.text} rake={{ x: '50%', y: '120%' }} bodyClass="relative px-6 py-5">
                    <Quote size={30} strokeWidth={1} className="absolute right-4 top-3 text-sand-400" />
                    <blockquote className="relative font-serif text-[15px] leading-[2] tracking-[0.04em] text-char">
                      {q.text}
                    </blockquote>
                    <div className="relative mt-3 flex items-center gap-2.5">
                      <span className="zn-moss-tick h-[9px] w-[2px] rounded-full" />
                      <span className="font-mono text-[10px] tracking-[0.14em] text-char-mute">{q.t}</span>
                      <span className="zn-hair h-px w-10" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="rounded-[12px] border border-dashed border-hairline bg-sand-50/30">
                <Empty label="这条没有摘录" sub="NO QUOTE" />
              </div>
            )}
          </section>
        </div>

        {/* 侧栏 */}
        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <Card rake={{ x: '104%', y: '-10%' }} bodyClass="p-3">
            <Garden seed={Number(item.id) - 1} h={132} className="w-full">
              <span className="absolute bottom-2 right-2 rounded-full border border-hairline bg-sand-50/90 px-2 py-[1px] font-mono text-[9.5px] text-char-soft">
                {item.duration}
              </span>
              <span className="absolute left-2 top-2 rounded-full border border-hairline bg-sand-50/90 px-2 py-[1px] text-[9.5px] tracking-[0.1em] text-char-soft">
                {PLAT[item.platform]}
              </span>
            </Garden>
          </Card>

          <Card rake={{ x: '-12%', y: '110%' }}>
            <CardHead label="元数据" dense />
            <div className="px-4 py-1">
              {[
                ['平台', PLAT[item.platform]],
                ['作者', item.author],
                ['时长', item.duration],
                ['收藏于', item.added],
              ].map(([k, v], n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-baseline justify-between gap-3 py-2.5 text-[11.5px]',
                    n < arr.length - 1 && 'border-b border-hairline/70',
                  )}
                >
                  <span className="shrink-0 tracking-[0.1em] text-char-mute">{k}</span>
                  <span className="truncate text-right font-mono text-char-soft">{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card rake={{ x: '110%', y: '0%' }}>
            <CardHead label="标签" dense />
            <div className="flex flex-wrap gap-1.5 px-4 py-3.5">
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </Card>

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="zn-btn zn-btn-moss w-full"
          >
            <ExternalLink size={13} strokeWidth={1.6} />
            在原站打开
          </a>
        </aside>
      </div>
    </div>
  )
}

/* =========================================================
   03 · 检索
   ========================================================= */

function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const [sel, setSel] = useState(0)
  const hits = ITEMS.filter((i) =>
    !q || [i.title, i.summary, ...i.points, ...i.tags].some((t) => String(t).includes(q)),
  )

  return (
    <div className="animate-rise">
      <PageHead title="检索" en="SEARCH · 03" sub="中文子串匹配，命中的是原文片段，不是摘要改写。" />

      <Card className="mb-5" rake={{ x: '112%', y: '-30%' }} bodyClass="flex flex-wrap items-center gap-3 px-4 py-3.5">
        <span className="shrink-0 text-[10px] tracking-[0.2em] text-char-mute">关键词</span>
        <div className="relative min-w-[220px] flex-1">
          <Search size={13} strokeWidth={1.4} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-rock-mute" />
          <Field
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词，如 显存 / 碰撞 / 量化"
            className="w-full pl-9"
          />
        </div>
        <Btn variant="primary" className="shrink-0">
          <Search size={13} strokeWidth={1.6} />
          搜索
        </Btn>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="font-mono text-[10px] tracking-[0.16em] text-char-mute">命中 {pad(hits.length)} 条</span>
        <span className="zn-hair h-px w-[120px]" />
        <span className="text-[10.5px] tracking-[0.06em] text-char-mute">范围：标题 + 摘要 + 要点 + 标签</span>
        <span className="ml-auto text-[10.5px] text-char-mute">共 {ITEMS.length} 条索引</span>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_248px]">
        <Card rake={{ x: '-8%', y: '112%' }} bodyClass="p-2.5">
          {hits.length ? (
            <div className="space-y-1">
              {hits.map((i, n) => (
                <div
                  key={i.id}
                  onClick={() => setSel(n)}
                  className={cn(
                    'group relative cursor-pointer rounded-[10px] border px-4 py-3.5 transition-colors',
                    sel === n
                      ? 'border-hairline bg-sand-50/90'
                      : 'border-transparent hover:border-hairline/70 hover:bg-sand-50/50',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'absolute left-0 top-1/2 h-[22px] w-[2px] -translate-y-1/2 rounded-full bg-moss transition-opacity duration-200',
                      sel === n ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] text-char-mute">
                    <Plat p={i.platform} />
                    <span>{i.duration}</span>
                    <span className="h-px w-3 bg-hairline" />
                    <span>字幕</span>
                    <span className="ml-auto">IT-{pad(i.id)}</span>
                  </div>
                  <div className="mt-1.5 font-serif text-[13.5px] leading-[1.65] tracking-[0.03em] text-char">
                    {i.title}
                  </div>
                  <p className="mt-1.5 text-[12px] leading-[1.9] text-char-soft">
                    <Hi text={i.points[0]} q={q} />
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] text-char-mute">{i.added}</span>
                    <span className="h-px w-3 bg-hairline" />
                    <span className="text-[10px] text-char-mute">{i.tags.join(' · ')}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        go('item', i.id)
                      }}
                      className="ml-auto flex shrink-0 items-center gap-1 rounded-full border border-transparent px-2 py-[2px] text-[10px] text-char-mute transition-colors hover:border-hairline hover:bg-sand-100 hover:text-char"
                    >
                      进入详情
                      <ArrowRight size={10} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty label="没有匹配的收藏" sub="NO MATCH · 换个更短的词试试" />
          )}
          <div className="mt-1 flex items-center gap-2 border-t border-hairline/60 px-2 py-2.5">
            <span className="font-mono text-[9.5px] tracking-[0.14em] text-char-mute">
              {pad(hits.length)} / {pad(ITEMS.length)} 条命中
            </span>
            <span className="h-px flex-1 bg-hairline/50" />
            <span className="text-[10px] text-char-mute">点击任意一条可选中，右侧进入详情</span>
          </div>
        </Card>

        <aside className="space-y-4">
          <Card rake={{ x: '110%', y: '-12%' }}>
            <CardHead label="检索说明" dense />
            <div className="space-y-3 px-4 py-4">
              {[
                ['匹配方式', '原文子串，精确'],
                ['可搜字段', '标题 / 摘要 / 要点 / 标签'],
                ['排序', '收藏时间倒序'],
              ].map(([k, v], n) => (
                <div key={k} className={cn('pb-3', n < 2 && 'border-b border-hairline/70')}>
                  <div className="text-[10px] tracking-[0.16em] text-char-mute">{k}</div>
                  <div className="mt-1 text-[11.5px] leading-[1.7] text-char-soft">{v}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card rake={{ x: '-12%', y: '112%' }}>
            <CardHead label="试试这些" dense />
            <div className="flex flex-wrap gap-1.5 px-4 py-3.5">
              {['显存', '碰撞', '量化', 'NPC', '雾'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setQ(t)
                    setSel(0)
                  }}
                  className={cn(
                    'rounded-full border px-2.5 py-[3px] text-[10.5px] tracking-[0.06em] transition-colors',
                    q === t
                      ? 'border-moss/50 bg-sand-50 text-char'
                      : 'border-hairline bg-sand-50/40 text-char-soft hover:border-rock/40 hover:text-char',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* =========================================================
   04 · 问答
   ========================================================= */

function AskPage() {
  return (
    <div className="animate-rise">
      <PageHead
        title="问答"
        en="ASK · 04"
        sub="答案只依据你的收藏，每条结论后面跟着出处。没有依据时会直说。"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_248px]">
        <div className="min-w-0 max-w-[760px] space-y-5">
          {ASK.map((m, n) =>
            m.role === 'user' ? (
              <div key={n} className="flex gap-3.5">
                <span className="mt-[3px] flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-hairline bg-sand-50 font-serif text-[10.5px] leading-none text-char-soft">
                  问
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] tracking-[0.16em] text-char-mute">Q-{pad(QNO[n])}</span>
                    <span className="zn-hair h-px w-8" />
                  </div>
                  <p className="mt-2 text-[13.5px] leading-[1.9] tracking-[0.02em] text-char">{m.text}</p>
                </div>
              </div>
            ) : (
              <div key={n} className="flex gap-3.5">
                <span className="mt-[3px] flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-moss/50 bg-sand-50">
                  <StoneMark className="h-[10px] w-[18px] text-rock" />
                </span>
                <Card className="min-w-0 flex-1" rake={{ x: '108%', y: '112%' }}>
                  <CardHead
                    label="回答"
                    en={
                      m.cites.length
                        ? 'CITED · ' + pad(m.cites.length)
                        : 'NO SOURCE'
                    }
                    right={
                      <span className="font-mono text-[9px] tracking-[0.14em] text-char-mute">
                        {m.cites.length ? '引用 ' + pad(m.cites.length) + ' 条' : '无引用'}
                      </span>
                    }
                  />
                  <div className="px-5 py-4">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13px] leading-[2] tracking-[0.02em] text-char-soft last:mb-0">
                        {p}
                      </p>
                    ))}

                    {m.cites.length ? (
                      <div className="mt-5">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="text-[9.5px] tracking-[0.2em] text-char-mute">出处</span>
                          <span className="zn-hair h-px flex-1" />
                        </div>
                        <div className="space-y-1.5">
                          {m.cites.map((c) => (
                            <div
                              key={c.n}
                              className="group flex items-center gap-2.5 rounded-[8px] border border-transparent px-2 py-2 transition-colors hover:border-hairline hover:bg-sand-50/70"
                            >
                              <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border border-moss/50 font-mono text-[9px] leading-none text-moss-deep">
                                {c.n}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-[11.5px] text-char-soft">{c.title}</span>
                              <span className="shrink-0 font-mono text-[9.5px] text-char-mute">{c.t}</span>
                              <ChevronRight size={11} className="shrink-0 text-rock-mute transition-transform duration-200 group-hover:translate-x-0.5" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 flex items-center gap-2.5 rounded-[8px] border border-dashed border-hairline bg-sand-50/50 px-3 py-2.5">
                        <span className="h-[6px] w-[6px] shrink-0 rounded-full border border-rock-mute/70" />
                        <span className="text-[10.5px] tracking-[0.1em] text-char-mute">
                          资料里没有依据 · 建议先补一条相关收藏
                        </span>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            ),
          )}

          <div className="flex items-center gap-3 pt-1">
            <Field placeholder="继续追问，比如「塔防的波次数值怎么配」" className="flex-1" />
            <Btn variant="primary" className="shrink-0">
              <Send size={13} strokeWidth={1.6} />
              发送
            </Btn>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <Card rake={{ x: '112%', y: '-10%' }}>
            <CardHead label="本次对话" dense />
            <div className="space-y-2.5 px-4 py-4">
              {[
                ['提问', pad(QNO[ASK.length - 1]) + ' 轮'],
                ['引用', pad(2) + ' 条'],
                ['未找到依据', '1 次'],
              ].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex items-baseline justify-between gap-3 pb-2.5', n < arr.length - 1 && 'border-b border-hairline/70')}>
                  <span className="text-[10.5px] tracking-[0.1em] text-char-mute">{k}</span>
                  <span className="font-mono text-[11px] text-char-soft">{v}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card rake={{ x: '-10%', y: '112%' }}>
            <CardHead label="可以这样问" dense />
            <div className="flex flex-col gap-1 px-2.5 py-2.5">
              {['这 4 个视频的核心观点是什么？', '装配顺序应该怎么排？', '有哪些值得记录的关键点？'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className="group flex items-start gap-2 rounded-[8px] px-2 py-2 text-left transition-colors hover:bg-sand-50/80"
                >
                  <Leaf size={11} strokeWidth={1.4} className="mt-[4px] shrink-0 text-rock-mute transition-colors group-hover:text-moss-deep" />
                  <span className="text-[11px] leading-[1.75] text-char-soft transition-colors group-hover:text-char">{t}</span>
                </button>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* =========================================================
   05 · 归纳
   ========================================================= */

const TIERS = [
  { label: '高', c: 'bg-char', w: 'w-[26px]' },
  { label: '中', c: 'bg-rock', w: 'w-[18px]' },
  { label: '低', c: 'bg-rock-mute', w: 'w-[10px]' },
]

function GroupBody({ g, n, wide }) {
  const items = g.ids.map((id) => ITEMS.find((x) => x.id === id)).filter(Boolean)
  return (
    <div className={cn('p-5', wide && 'sm:p-6')}>
      <div className="flex items-start gap-4">
        <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border border-hairline bg-sand-50 font-serif text-[13px] leading-none text-char">
          {['一', '二', '三', '四'][n]}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-[16px] leading-[1.5] tracking-[0.08em] text-char">{g.name}</h3>
          <p className="mt-1.5 text-[12px] leading-[1.9] text-char-soft">{g.one_line}</p>
        </div>
        <div className="hidden shrink-0 flex-col items-end gap-1.5 pt-1 sm:flex">
          <span className="font-mono text-[9px] tracking-[0.14em] text-char-mute">重复度</span>
          <div className="flex items-center gap-1.5">
            {TIERS.map((t) => (
              <span
                key={t.label}
                className={cn('h-[3px] rounded-full', t.c, t.w, t.label === TIERS[n % 3].label ? 'opacity-100' : 'opacity-25')}
              />
            ))}
            <span className="ml-1 font-mono text-[9.5px] text-char-mute">{TIERS[n % 3].label}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-[9px] border border-hairline/70 bg-sand-50/50 px-3 py-2.5">
        <span className="zn-moss-tick mt-[2px] h-[14px] w-[2px] shrink-0 rounded-full" />
        <span className="shrink-0 pt-[1px] text-[10px] tracking-[0.12em] text-char-mute">建议</span>
        <span className="text-[11.5px] leading-[1.8] text-char-soft">{g.why}</span>
      </div>

      <div className={cn('mt-4 space-y-1', wide && 'sm:grid sm:grid-cols-2 sm:gap-2 sm:space-y-0')}>
        {items.map((i, k) => (
          <div
            key={i.id}
            className="group flex items-center gap-2.5 rounded-[8px] border border-transparent px-2 py-2 transition-colors hover:border-hairline hover:bg-sand-50/70"
          >
            <span className="w-4 shrink-0 font-mono text-[9.5px] text-rock-mute">{pad(k + 1)}</span>
            <Plat p={i.platform} />
            <span className="min-w-0 flex-1 truncate text-[11.5px] text-char-soft">{i.title}</span>
            <span className="shrink-0 font-mono text-[9.5px] text-char-mute">{i.duration}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function OverviewPage() {
  const spans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-12']
  return (
    <div className="animate-rise">
      <PageHead
        title="归纳"
        en="OVERVIEW · 05"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={
          <>
            <Btn size="sm" variant="quiet">
              <RotateCw size={12} strokeWidth={1.6} />
              重新生成
            </Btn>
            <Btn size="sm" variant="primary">
              <Download size={12} strokeWidth={1.6} />
              导出 Markdown
            </Btn>
          </>
        }
      />

      <Card className="mb-5" rake={{ x: '112%', y: '-28%' }} bodyClass="flex flex-wrap items-center gap-x-7 gap-y-3 px-5 py-3">
        <span className="text-[10px] tracking-[0.2em] text-char-mute">重复度</span>
        {TIERS.map((t) => (
          <span key={t.label} className="flex items-center gap-2">
            <span className={cn('h-[9px] w-[9px] rounded-full', t.c)} />
            <span className="text-[11px] tracking-[0.08em] text-char-soft">{t.label}</span>
          </span>
        ))}
        <span className="zn-hair h-px w-10" />
        <span className="text-[10.5px] text-char-mute">共 3 组 · 4 条</span>
        <span className="ml-auto flex items-center gap-2 text-[10.5px] text-char-mute">
          <Clock size={11} strokeWidth={1.4} />
          最近一次归纳 2 天前
        </span>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {GROUPS.map((g, n) => (
          <Card
            key={g.name}
            className={cn('transition-all duration-300 hover:-translate-y-[2px] hover:border-rock/30 hover:shadow-lift', spans[n])}
            rake={{ x: n % 2 ? '-10%' : '110%', y: n % 2 ? '112%' : '-10%' }}
          >
            <CardHead
              label={'组 ' + pad(n + 1)}
              right={
                <span className="font-mono text-[9px] tracking-[0.14em] text-char-mute">{g.ids.length} 条 · {TIERS[n % 3].label}重复</span>
              }
            />
            <GroupBody g={g} n={n} wide={n === 2} />
          </Card>
        ))}
      </div>
    </div>
  )
}

/* =========================================================
   06 · 任务
   ========================================================= */

function TasksPage() {
  const done = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length

  return (
    <div className="animate-rise">
      <PageHead
        title="任务"
        en="TASKS · 06"
        sub={'队列中 ' + run + ' 个运行中，' + fail + ' 个失败。失败任务可单独重试。'}
        acts={
          <Btn size="sm" variant="primary">
            <RotateCw size={12} strokeWidth={1.6} />
            重试失败
          </Btn>
        }
      />

      <Card className="mb-5" rake={{ x: '-10%', y: '-14%' }} bodyClass="flex flex-wrap items-center gap-x-8 gap-y-4 px-5 py-4">
        <div className="flex items-baseline gap-2.5">
          <span className="font-serif text-[26px] leading-none tabular-nums text-char">{pad(done)}</span>
          <span className="text-[10.5px] tracking-[0.14em] text-char-mute">完成</span>
        </div>
        <span className="hidden h-7 w-px bg-hairline sm:block" />
        <div className="flex items-baseline gap-2.5">
          <span className="font-serif text-[26px] leading-none tabular-nums text-char">{pad(run)}</span>
          <span className="text-[10.5px] tracking-[0.14em] text-char-mute">运行中</span>
        </div>
        <span className="hidden h-7 w-px bg-hairline sm:block" />
        <div className="flex items-baseline gap-2.5">
          <span className="font-serif text-[26px] leading-none tabular-nums text-char">{pad(fail)}</span>
          <span className="text-[10.5px] tracking-[0.14em] text-char-mute">失败</span>
        </div>
        <div className="ml-auto flex min-w-[180px] flex-1 items-center gap-3">
          <span className="shrink-0 text-[10px] tracking-[0.14em] text-char-mute">总进度</span>
          <Bar v={62} className="flex-1" />
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-char-mute">62%</span>
        </div>
      </Card>

      <Card rake={{ x: '108%', y: '112%' }}>
        <CardHead label="任务队列" en="QUEUE · 04" right={<span className="font-mono text-[9px] tracking-[0.14em] text-char-mute">04 / 04</span>} />
        <div className="px-5">
          {TASKS.map((t, n) => (
            <div
              key={n}
              className={cn(
                'group flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 transition-colors hover:bg-sand-50/50',
                n < TASKS.length - 1 && 'border-b border-hairline/70',
              )}
            >
              <StatusMark s={t.s} />
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-char">{t.n}</span>
              <span className="hidden shrink-0 font-mono text-[9px] tracking-[0.14em] text-rock-mute sm:block">T-{pad(n + 1)}</span>
              <div className="hidden w-[120px] shrink-0 sm:block">
                <Bar v={t.p} tone={t.s} />
              </div>
              <span
                className={cn(
                  'w-[76px] shrink-0 text-right font-mono text-[10px] tracking-[0.06em]',
                  t.s === 'fail' ? 'text-rock-mute' : 'text-char-mute',
                )}
              >
                {t.m}
              </span>
              {t.s === 'fail' ? (
                <button
                  type="button"
                  className="flex shrink-0 items-center gap-1 rounded-full border border-hairline px-2.5 py-[3px] text-[10px] text-char-mute transition-colors hover:border-rock/40 hover:bg-sand-50 hover:text-char"
                >
                  <RotateCw size={10} strokeWidth={1.6} />
                  重试
                </button>
              ) : (
                <span className="w-[46px] shrink-0" />
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4" rake={{ x: '-12%', y: '114%' }} bodyClass="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Clock size={13} strokeWidth={1.4} className="shrink-0 text-rock" />
        <span className="text-[11.5px] leading-[1.75] text-char-soft">
          失败任务可单独重试，不影响已完成项；转写失败的条目会留在队列里等下一次扫描。
        </span>
        <span className="ml-auto font-mono text-[9px] tracking-[0.16em] text-rock-mute">QUEUE 04 / 04</span>
      </Card>
    </div>
  )
}

/* =========================================================
   外壳
   ========================================================= */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="relative min-h-screen font-sans text-char">
      {/* 整页沙面：一层极淡的直耙纹 + 一片同心圆 */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-sand" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(107,107,102,.055) 0 1px, transparent 1px 7px)',
          }}
        />
        <Rake
          className="-right-[260px] -top-[320px] h-[1180px] w-[1180px] rounded-full opacity-70"
          style={{ '--rx': '50%', '--ry': '50%', '--rg': '7px' }}
        />
        <Rake
          className="-bottom-[420px] -left-[220px] h-[900px] w-[900px] rounded-full opacity-50"
          style={{ '--rx': '50%', '--ry': '50%', '--rg': '6px' }}
        />
        <StoneCluster className="absolute -bottom-4 left-[4%] h-[92px] w-[150px] text-rock/85" />
        <Pebble className="absolute bottom-[46px] left-[22%] h-[26px] w-[36px] text-rock/60" />
        <Pebble className="absolute bottom-[130px] right-[6%] h-[28px] w-[38px] text-rock/55" />
      </div>

      {/* ---------- 侧栏 ---------- */}
      <aside className="fixed left-0 top-0 z-30 flex h-screen w-[216px] flex-col border-r border-hairline/70 bg-[#e4ddcd] px-5 pb-6 pt-7">
        <div className="relative">
          <StoneCluster className="h-[38px] w-[64px] text-rock" />
        </div>
        <div className="mt-3 font-serif text-[15px] tracking-[0.16em] text-char">收藏夹知识库</div>
        <div className="mt-1.5 font-mono text-[9.5px] tracking-[0.22em] text-char-mute">ZEN GARDEN · R2</div>
        <span className="zn-hair mt-5 h-px w-full" />

        <nav className="mt-4 space-y-1">
          {NAV.map(({ key, label, Icon, no }) => (
            <button
              key={key}
              type="button"
              onClick={() => go(key)}
              className={cn('zn-nav relative w-full text-left', active(key) && 'zn-nav-on')}
            >
              <span
                aria-hidden
                className={cn(
                  'zn-moss-tick absolute left-0 top-1/2 h-[17px] w-[2px] -translate-y-1/2 rounded-full transition-opacity duration-200',
                  active(key) ? 'opacity-100' : 'opacity-0',
                )}
              />
              <Icon size={14} strokeWidth={1.4} className="shrink-0 opacity-70" />
              <span className="text-[12px] tracking-[0.12em]">{label}</span>
              <span className="ml-auto font-mono text-[9px] tracking-[0.12em] opacity-45">{no}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-3 pt-6">
          <span className="zn-hair h-px w-full" />
          <div className="flex items-center justify-between text-[10px] tracking-[0.06em] text-char-mute">
            <span>4 条 · 3 组</span>
            <span className="flex items-center gap-1.5">
              <span className="h-[5px] w-[5px] animate-breathe rounded-full bg-moss" />
              在线
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-[9px] tracking-[0.1em] text-char-mute">同步</span>
            <Bar v={100} tone="ok" className="flex-1" />
          </div>
          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.16em] text-rock-mute">
            <span>砂 · 石 · 苔</span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>

      {/* ---------- 主区 ---------- */}
      <div className="relative z-10 pl-[216px]">
        <main className="mx-auto w-full max-w-[1120px] px-10 pb-24 pt-9">
          <div className="mb-7 flex items-center gap-3">
            <span className="font-mono text-[9px] tracking-[0.26em] text-char-mute">ZEN GARDEN</span>
            <span className="zn-hair h-px w-7" />
            <span className="text-[10.5px] tracking-[0.2em] text-char-mute">{META[page].cn}</span>
            <span className="ml-auto font-mono text-[9px] tracking-[0.16em] text-char-mute">{META[page].code}</span>
          </div>

          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <ItemPage item={item} back={() => go('items')} go={go} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage />}
          {page === 'tasks' && <TasksPage />}

          <footer className="mt-14 flex items-center gap-3">
            <span className="zn-hair h-px flex-1" />
            <span className="shrink-0 font-mono text-[9px] tracking-[0.2em] text-rock-mute">
              枯山水 · 以砂为水 · 以石为岛
            </span>
            <span className="zn-hair h-px w-10" />
          </footer>
        </main>
      </div>
    </div>
  )
}
