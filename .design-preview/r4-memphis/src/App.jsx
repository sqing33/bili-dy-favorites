import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ArrowRight, ArrowUpRight, ExternalLink, AlertTriangle, Quote, ChevronRight,
  Sparkles, Play, Send, Folder, Check, Clock, X, Video, RotateCcw,
  Download, Lightbulb, Hash, CheckCircle2, XCircle, Loader,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import { Card, Tape, Btn, Tag, Plat, Motif, Wave, PageHead, Sec, Bar, PlayStack } from './components/memphis.jsx'

const pad = n => String(n).padStart(2, '0')
const PLAT = { bili: 'B站', dy: '抖音' }
const TILE = ['bg-pink text-white', 'bg-blue text-white', 'bg-yellow text-ink', 'bg-mint text-ink']
const MOTIFS = ['dots', 'checker', 'wave', 'tri', 'ring', 'burst']
const TONES = ['pink', 'blue', 'yellow', 'mint']
const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : c)) })()

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

/* ============ 小零件 ============ */

function FolderTile({ tone = 'pink', children }) {
  const bg = { pink: 'bg-pink', blue: 'bg-blue', yellow: 'bg-yellow', mint: 'bg-mint' }[tone] || 'bg-pink'
  return (
    <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border-[2.5px] border-ink text-ink shadow-slab-sm', bg)}>
      {children}
    </span>
  )
}

function ItemCard({ i, n, onClick }) {
  return (
    <Card
      as="button"
      type="button"
      onClick={onClick}
      className="group card-act h-full w-full text-left"
      bodyClass="flex h-full flex-col p-4"
      motif={MOTIFS[n % MOTIFS.length]}
      motifTone={TONES[n % TONES.length]}
    >
      <div className="flex items-center gap-2">
        <Plat p={i.platform} />
        <span className="text-[11px] font-extrabold tabular-nums text-ink-mute">{i.duration}</span>
        <ArrowRight size={14} className="ml-auto -translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100" />
      </div>
      <h3 className="mt-3 text-[14.5px] font-black leading-[1.5] tracking-tight text-ink group-hover:underline group-hover:decoration-pink group-hover:decoration-[3px] group-hover:underline-offset-4">
        {i.title}
      </h3>
      <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-soft">{i.summary}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-3.5">
        {i.tags.map((t, k) => <Tag key={t} tone={['pink', 'blue', 'yellow', 'mint'][k % 4]}>{t}</Tag>)}
      </div>
      <div className="mt-3 flex items-center gap-2 border-t-2 border-dashed border-ink/15 pt-2.5 text-[11px] font-bold text-ink-mute">
        <span className="truncate">{i.author}</span>
        <span className="h-[3px] w-[3px] shrink-0 rounded-full bg-ink/35" />
        <span className="tabular-nums">{i.added}</span>
        <span className="ml-auto shrink-0 tabular-nums">{i.points.length} 要点</span>
      </div>
    </Card>
  )
}

function Hl({ text, q }) {
  if (!q) return text
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-yellow px-[2px] text-ink">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

/* ============ 总览 ============ */

function Index({ go }) {
  const first = ITEMS[0]
  return (
    <div className="animate-pop">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          bodyClass="p-6 sm:p-7"
          motif="dots"
          motifTone="pink"
          overlay={
            <>
              <span className="absolute -right-20 top-6 h-[204px] w-[204px] rounded-full border-[3px] border-ink bg-pink" />
              <span className="absolute right-[38px] top-[148px] h-0 w-0 border-b-[98px] border-l-[54px] border-r-[54px] border-b-mint border-l-transparent border-r-transparent" />
              <span className="absolute right-[22px] bottom-[14px] h-[48px] w-[48px] rotate-[18deg] border-[3px] border-ink checker-bw" />
            </>
          }
        >
          <div className="max-w-[560px]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rotate-45 border-2 border-ink bg-blue" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-ink-mute">收藏夹知识库 · 04 条已入库</span>
            </div>
            <h1 className="mt-4 text-[34px] font-black leading-[1.18] tracking-tight text-ink sm:text-[42px]">
              <span className="relative inline-block">
                <span className="absolute inset-x-[-8px] inset-y-[3px] -rotate-1 border-[3px] border-ink bg-yellow" />
                <span className="relative">四段收藏</span>
              </span>
              <br />
              一页读完
            </h1>
            <p className="mt-4 max-w-[420px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>

            <div className="mt-6 flex flex-wrap items-end gap-x-7 gap-y-3">
              {[['04', '已收藏视频'], ['04', '已整理笔记'], ['00', '待处理']].map(([n, label], k) => (
                <React.Fragment key={label}>
                  {k > 0 ? <span className="mb-2 text-[24px] font-black leading-none text-ink/20">/</span> : null}
                  <div>
                    <span className={cn('block text-[42px] font-black leading-none tabular-nums', k === 2 ? 'text-ink' : 'text-pink')}>{n}</span>
                    <span className="mt-1.5 block text-[11.5px] font-extrabold text-ink-soft">{label}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn tone="pink" onClick={() => go('items')}>
                <Play size={13} fill="#fff" /> 添加视频到知识库
              </Btn>
              <Btn onClick={() => go('items')}>
                <Video size={13} /> 查看全部收藏
              </Btn>
              <span className="text-[11px] font-bold text-ink-mute">最近同步 2 小时前</span>
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card
            as="button"
            type="button"
            onClick={() => go('items')}
            className="group card-act w-full text-left"
            bodyClass="flex items-start justify-between gap-2 p-5"
            motif="checker"
            motifTone="ink"
          >
            <div className="min-w-0">
              <Tape tone="mint">我的收藏</Tape>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-[46px] font-black leading-none tabular-nums text-pink">04</span>
                <span className="pb-1 text-[12px] font-extrabold text-ink">个视频</span>
              </div>
              <p className="mt-2 text-[11px] font-bold leading-[1.7] text-ink-mute">B站 2 · 抖音 2</p>
            </div>
            <PlayStack className="shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:rotate-3" />
          </Card>

          <Card
            as="button"
            type="button"
            onClick={() => go('ask')}
            className="group card-act w-full flex-1 text-left"
            bodyClass="flex h-full flex-col p-5"
            motif="wave"
            motifTone="blue"
          >
            <Tape tone="yellow">知识问答</Tape>
            <p className="mt-4 text-[12.5px] leading-[1.8] text-ink-soft">
              基于你收藏的内容快速提问，答案标出处，不编造。
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="h-[10px] w-[10px] rotate-12 border-2 border-ink checker-pink" />
              <Wave className="h-[10px] flex-1" stroke="#2C5FD4" />
              <span className="h-[10px] w-[10px] rounded-full border-2 border-ink bg-mint" />
            </div>
            <div className="mt-auto flex items-center gap-3 pt-4">
              <span className="btn btn-pink btn-sm">立即提问 <ArrowRight size={12} /></span>
              <span className="ml-auto flex h-9 w-9 rotate-6 items-center justify-center rounded-full border-[3px] border-ink bg-pink text-[15px] font-black text-white transition-transform duration-200 group-hover:rotate-12">
                ?
              </span>
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-5" motif="tri" motifTone="mint" bodyClass="p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Tape tone="blue">3 个分组 · 知识一目了然</Tape>
          <span className="text-[11.5px] font-bold text-ink-mute">重复度最高的一组建议先看第 2 条</span>
          <button
            type="button"
            onClick={() => go('overview')}
            className="group ml-auto flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-paper px-3 py-1 text-[11px] font-extrabold transition hover:bg-yellow hover:shadow-slab-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            看归纳 <ChevronRight size={12} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {GROUPS.map((g, n) => (
            <button
              key={g.name}
              type="button"
              onClick={() => go('overview')}
              className="group flex items-center gap-3 rounded-[12px] border-[2.5px] border-ink bg-cream px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:bg-yellow-soft hover:shadow-slab-sm active:translate-y-0 active:shadow-none"
            >
              <FolderTile tone={TONES[n % 4]}><Folder size={14} /></FolderTile>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-extrabold leading-[1.5] text-ink">{g.name}</span>
                <span className="mt-0.5 block text-[11px] font-bold text-ink-mute">{g.ids.length} 条 · 点击查看</span>
              </span>
            </button>
          ))}
        </div>
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Card motif="dots" motifTone="blue" bodyClass="flex h-full flex-col p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Tape tone="yellow">已收藏的视频</Tape>
            <button
              type="button"
              onClick={() => go('items')}
              className="group flex items-center gap-1 text-[11px] font-extrabold text-ink-mute transition hover:text-ink"
            >
              查看全部 <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
          <div className="space-y-1">
            {ITEMS.map((i, n) => (
              <button
                key={i.id}
                type="button"
                onClick={() => go('item', i.id)}
                className="group flex w-full items-center gap-2.5 rounded-[9px] border-2 border-transparent px-1.5 py-1.5 text-left transition hover:border-ink hover:bg-yellow-soft active:translate-x-[1px]"
              >
                <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border-2 border-ink text-[11px] font-black tabular-nums', TILE[n % 4])}>
                  {pad(n + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-extrabold leading-[1.5] text-ink">{i.title}</span>
                  <span className="mt-0.5 block text-[11px] font-bold text-ink-mute">{PLAT[i.platform]} · {i.duration}</span>
                </span>
                <ChevronRight size={13} className="shrink-0 opacity-30 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go('items')}
            className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-[9px] border-[2.5px] border-ink bg-paper py-1.5 text-[11.5px] font-extrabold text-ink transition hover:bg-pink-soft hover:shadow-slab-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            全部 04 条 <ArrowUpRight size={12} />
          </button>
        </Card>

        <Card motif="wave" motifTone="pink" bodyClass="flex h-full flex-col p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Tape tone="pink">知识问答</Tape>
            <span className="text-[11px] font-bold text-ink-mute">最近一条</span>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border-2 border-ink bg-ink text-[11px] font-black text-paper">我</span>
              <p className="rounded-[10px] rounded-tl-none border-[2.5px] border-ink bg-blue-soft px-2.5 py-1.5 text-[12px] font-bold leading-[1.7] text-ink">
                {ASK[0].text}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border-2 border-ink bg-pink text-[11px] font-black text-white">AI</span>
              <div className="rounded-[10px] rounded-tl-none border-[2.5px] border-ink bg-paper px-2.5 py-1.5">
                <p className="text-[12px] leading-[1.75] text-ink-soft">{ASK[1].paras[0].slice(0, 58)}…</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {ASK[1].cites.map(c => (
                    <span key={c.n} className="flex h-[17px] w-[17px] items-center justify-center rounded-full border-2 border-ink bg-yellow text-[11px] font-black text-ink">{c.n}</span>
                  ))}
                  <span className="text-[11px] font-bold text-ink-mute">2 条出处</span>
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => go('ask')}
            className="mt-auto flex items-center gap-2 rounded-[9px] border-[2.5px] border-ink bg-paper px-2.5 py-1.5 text-left text-[11.5px] font-bold text-ink-mute transition hover:bg-pink-soft hover:text-ink hover:shadow-slab-sm"
          >
            继续提问… <Send size={12} className="ml-auto" />
          </button>
        </Card>

        <Card motif="ring" motifTone="yellow" bodyClass="flex h-full flex-col p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Tape tone="mint">归纳洞察</Tape>
            <button
              type="button"
              onClick={() => go('overview')}
              className="flex items-center gap-1 text-[11px] font-extrabold text-ink-mute transition hover:text-ink"
            >
              展开 <ChevronRight size={12} />
            </button>
          </div>
          <ul className="space-y-2.5">
            {[
              { Icon: Video, k: '内容主题', v: 'AI 做游戏 2 条 · 程序化场景 · 本地部署', tone: 'bg-pink' },
              { Icon: Hash, k: '高频关键词', v: '碰撞判定 · 显存 · 状态机 · 量化', tone: 'bg-blue' },
              { Icon: Lightbulb, k: '可延展问题', v: '联机同步怎么做？波次数值怎么配？', tone: 'bg-yellow' },
            ].map(({ Icon, k, v, tone }) => (
              <li key={k} className="flex items-start gap-2.5">
                <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border-2 border-ink text-ink', tone)}>
                  <Icon size={12} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] font-extrabold text-ink">{k}</span>
                  <span className="mt-0.5 block text-[11.5px] leading-[1.7] text-ink-soft">{v}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center gap-1.5 pt-3">
            {['bg-pink', 'bg-blue', 'bg-yellow'].map(c => <span key={c} className={cn('h-[7px] flex-1 rounded-full border-2 border-ink', c)} />)}
            <span className="ml-1 text-[11px] font-bold text-ink-mute">重复度</span>
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ============ 条目 ============ */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <div className="animate-pop">
      <PageHead
        kicker="SHEET 02 / ITEMS"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都已切成要点、步骤、坑与金句。'}
        actions={<Btn onClick={() => setF('all')}><RotateCcw size={13} /> 重置筛选</Btn>}
      />
      <Card className="mb-5" motif="burst" motifTone="yellow" bodyClass="flex flex-wrap items-center gap-2.5 px-4 py-3">
        <span className="mr-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-mute">来源</span>
        {[['all', '全部'], ['bili', 'B站'], ['dy', '抖音']].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setF(k)}
            className={cn(
              'rounded-full border-[2.5px] border-ink px-3 py-1 text-[11.5px] font-extrabold transition active:translate-y-[1px]',
              f === k ? 'bg-pink text-white shadow-slab-sm' : 'bg-paper text-ink hover:bg-yellow-soft hover:shadow-slab-sm',
            )}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto pr-8 text-[11px] font-bold tabular-nums text-ink-mute">{pad(list.length)} / {pad(ITEMS.length)} 条</span>
      </Card>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i, n) => <ItemCard key={i.id} i={i} n={n} onClick={() => go('item', i.id)} />)}
      </div>
    </div>
  )
}

/* ============ 详情 ============ */

function Item({ item, back }) {
  return (
    <div className="animate-pop">
      <PageHead
        kicker={'SHEET ' + pad(item.id) + ' / DETAIL'}
        title={item.title}
        sub={item.summary}
        actions={<Btn onClick={back}><ArrowRight size={13} className="rotate-180" /> 返回条目</Btn>}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0">
          <section className="mb-7">
            <Sec no="01" title="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card motif="dots" motifTone="pink" bodyClass="px-4 py-1">
              <ol>
                {item.points.map((pt, n) => (
                  <li key={n} className={cn('flex gap-3 py-3', n < item.points.length - 1 && 'border-b-2 border-dashed border-ink/15')}>
                    <span className={cn('mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] border-[2.5px] border-ink text-[11px] font-black tabular-nums', TILE[n % 4])}>
                      {pad(n + 1)}
                    </span>
                    <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-7">
            <Sec no="02" title="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card motif="checker" motifTone="blue" bodyClass="px-4 py-2">
              <ol>
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-3 py-2.5">
                    {n < item.steps.length - 1 ? (
                      <span aria-hidden className="absolute left-[13px] top-[30px] h-[calc(100%-24px)] w-[2px] border-l-2 border-dashed border-ink/30" />
                    ) : null}
                    <span className="relative mt-[1px] flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-mint text-[11.5px] font-black tabular-nums text-ink">
                      {n + 1}
                    </span>
                    <span className="pt-[3px] text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section className="mb-7">
            <Sec no="03" title="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <div className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <div key={n} className="flex items-start gap-2.5 rounded-[12px] border-[3px] border-ink border-l-[10px] border-l-pink bg-pink-soft px-3 py-2.5 shadow-slab-sm">
                  <AlertTriangle size={14} className="mt-[3px] shrink-0 text-ink" />
                  <span className="text-[12.5px] leading-[1.75] text-ink">{pt}</span>
                  <span className="ml-auto shrink-0 text-[11px] font-black tracking-wider text-ink-mute">PIT-{pad(n + 1)}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <Sec no="04" title="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              item.quotes.map(q => (
                <Card key={q.text} motif="wave" motifTone="yellow" bodyClass="relative px-5 py-4" className="mb-3 last:mb-0">
                  <Quote size={26} className="absolute right-3 top-2 text-pink" fill="currentColor" strokeWidth={1} />
                  <blockquote className="relative pr-8 text-[14px] font-bold leading-[1.9] text-ink">{q.text}</blockquote>
                  <figcaption className="relative mt-2.5 flex items-center gap-2 text-[11px] font-bold text-ink-mute">
                    <span className="h-[3px] w-6 bg-pink" />
                    {q.t}
                  </figcaption>
                </Card>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center rounded-[16px] border-[3px] border-dashed border-ink/35 bg-cream-deep px-5 py-10">
                <span className="rounded-full border-[2.5px] border-ink bg-paper px-3 py-1 text-[11.5px] font-extrabold text-ink">无金句 / NO QUOTE</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card motif="checker" motifTone="blue" bodyClass="p-3">
            <div className="relative flex h-[124px] items-center justify-center overflow-hidden rounded-[10px] border-[3px] border-ink bg-blue">
              <span className="absolute -left-6 -top-7 h-[88px] w-[88px] rounded-full border-[3px] border-ink bg-yellow" />
              <span className="absolute -right-3 -bottom-4 h-[76px] w-[76px] rounded-full border-[3px] border-ink bg-pink" />
              <span className="absolute left-2 top-2 text-[11px] font-black text-paper">{PLAT[item.platform]}</span>
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink bg-paper shadow-slab-sm">
                <Play size={15} fill="#141414" />
              </span>
              <span className="absolute bottom-2 right-2 rounded-full border-2 border-ink bg-paper px-2 py-[1px] text-[11px] font-extrabold tabular-nums text-ink">{item.duration}</span>
            </div>
          </Card>

          <Card motif="dots" motifTone="mint" bodyClass="px-4 py-1.5">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex items-center justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b-2 border-dashed border-ink/15')}>
                <span className="font-bold text-ink-mute">{k}</span>
                <span className="text-right font-extrabold text-ink">{v}</span>
              </div>
            ))}
          </Card>

          <Card motif="tri" motifTone="pink" bodyClass="px-4 py-3.5">
            <div className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-mute">标签</div>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t, k) => <Tag key={t} tone={['pink', 'blue', 'yellow', 'mint'][k % 4]}>{t}</Tag>)}
            </div>
          </Card>

          <a href="#" className="btn btn-ink w-full">
            在原站打开 <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </div>
  )
}

/* ============ 检索 ============ */

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const [sel, setSel] = useState(0)
  const hits = ITEMS.filter(i =>
    !q || i.title.includes(q) || i.summary.includes(q) || i.tags.some(t => t.includes(q)) || i.points.some(p => p.includes(q)),
  )
  return (
    <div className="animate-pop">
      <PageHead kicker="SHEET 03 / SEARCH" title="检索" sub="中文子串匹配，命中标题、摘要、标签与要点，结果为原文片段。" />

      <Card motif="dots" motifTone="blue" className="mb-5" bodyClass="flex flex-wrap items-center gap-3 px-4 py-3.5">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-mute">关键词</span>
        <div className="relative min-w-[220px] flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink" />
          <input
            value={q}
            onChange={e => { setQ(e.target.value); setSel(0) }}
            placeholder="输入关键词，例如：显存 / 碰撞 / Three.js"
            className="field pl-9"
          />
        </div>
        <Btn tone="pink" onClick={() => setSel(0)}>搜索</Btn>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_262px]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-mute">命中 {pad(hits.length)} 条</span>
            <Wave className="h-[9px] w-[92px]" stroke="#FF3D7F" />
            <span className="text-[11px] font-bold text-ink-mute">范围：标题 + 摘要 + 标签 + 要点</span>
          </div>

          <div className="space-y-2.5">
            {hits.length ? hits.map((i, n) => {
              const hitPoint = i.points.find(p => q && p.includes(q))
              const snippet = hitPoint || i.summary
              return (
                <div
                  key={i.id}
                  className={cn(
                    'relative rounded-[14px] border-[3px] p-3.5 transition',
                    sel === n ? 'border-ink bg-pink-soft shadow-slab-sm' : 'border-ink/15 bg-paper hover:border-ink hover:bg-yellow-soft',
                  )}
                >
                  {sel === n ? <span aria-hidden className="absolute inset-y-2 left-0 w-[5px] rounded-full bg-pink" /> : null}
                  <div className="flex items-center gap-2">
                    <Plat p={i.platform} />
                    <span className="text-[11px] font-bold tabular-nums text-ink-mute">{i.duration}</span>
                    <span className="h-[3px] w-[3px] rounded-full bg-ink/30" />
                    <span className="text-[11px] font-bold text-ink-mute">IT-{pad(i.id)}</span>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); go('item', i.id) }}
                      className="ml-auto flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2 py-[1px] text-[11px] font-extrabold text-ink transition hover:bg-pink hover:text-white"
                    >
                      打开 <ArrowRight size={11} />
                    </button>
                  </div>
                  <button type="button" onClick={() => setSel(n)} className="mt-1.5 block w-full text-left">
                    <span className="block text-[13.5px] font-extrabold leading-[1.55] text-ink">
                      <Hl text={i.title} q={q} />
                    </span>
                    <span className="mt-1 block text-[12px] leading-[1.8] text-ink-soft">
                      …<Hl text={snippet} q={q} />…
                    </span>
                  </button>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11px] font-bold text-ink-mute">出处 {PLAT[i.platform]} · 字幕</span>
                    <span className="ml-auto text-[11px] font-bold text-ink-mute">{i.tags.join(' / ')}</span>
                  </div>
                </div>
              )
            }) : (
              <div className="flex flex-col items-center rounded-[16px] border-[3px] border-dashed border-ink/35 bg-cream-deep px-5 py-14">
                <span className="h-[46px] w-[46px] rotate-12 border-[3px] border-ink checker-pink" />
                <span className="mt-4 rounded-full border-[2.5px] border-ink bg-paper px-3 py-1 text-[11.5px] font-extrabold text-ink">无匹配 / NO MATCH</span>
                <span className="mt-2 text-[12px] leading-[1.7] text-ink-soft">试试「显存」「碰撞」或「Three.js」</span>
              </div>
            )}
          </div>

          <Card className="mt-5" motif="dots" motifTone="mint" bodyClass="p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Tape tone="mint">最近检索</Tape>
              <span className="text-[11px] font-bold text-ink-mute">本机记录，保留 7 天</span>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {[['显存 不够', '01 条'], ['碰撞 判定', '01 条'], ['Three.js 渲染', '01 条'], ['NPC 人设', '01 条']].map(([term, cnt]) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => { setQ(term.split(' ')[0]); setSel(0) }}
                  className="group flex items-center gap-2 rounded-[9px] border-2 border-ink/15 bg-cream px-2.5 py-1.5 text-left transition hover:border-ink hover:bg-yellow-soft active:translate-x-[1px]"
                >
                  <Clock size={11} className="shrink-0 text-ink-mute" />
                  <span className="text-[11.5px] font-bold text-ink">{term}</span>
                  <span className="ml-auto text-[11px] font-bold tabular-nums text-ink-mute">{cnt}</span>
                  <ArrowUpRight size={11} className="shrink-0 text-ink-mute transition group-hover:text-ink" />
                </button>
              ))}
            </div>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card motif="burst" motifTone="pink" bodyClass="p-4">
            <Tape tone="pink">快捷词</Tape>
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {['显存', '碰撞', 'Three.js', '状态机', '量化', '波次'].map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => { setQ(k); setSel(0) }}
                  className={cn(
                    'rounded-full border-2 border-ink px-2.5 py-[2px] text-[11px] font-extrabold transition active:translate-y-[1px]',
                    q === k ? 'bg-pink text-white' : 'bg-paper text-ink hover:bg-yellow-soft',
                  )}
                >
                  {k}
                </button>
              ))}
            </div>
          </Card>

          <Card motif="ring" motifTone="mint" bodyClass="p-4">
            <Tape tone="mint">检索范围</Tape>
            <ul className="mt-3.5 space-y-2 text-[11.5px] font-bold leading-[1.7] text-ink-soft">
              <li className="flex items-center gap-2"><Check size={12} className="shrink-0 text-ink" /> 条目标题与摘要</li>
              <li className="flex items-center gap-2"><Check size={12} className="shrink-0 text-ink" /> 标签与要点全文</li>
              <li className="flex items-center gap-2"><X size={12} className="shrink-0 text-ink-mute" /> 视频画面与音频</li>
            </ul>
            <p className="mt-3 border-t-2 border-dashed border-ink/15 pt-3 text-[11px] leading-[1.7] text-ink-mute">
              检索仅在本机索引上进行，不会上传你的收藏。
            </p>
          </Card>

          <Card motif="wave" motifTone="yellow" bodyClass="p-4">
            <Tape tone="yellow">索引状态</Tape>
            <div className="mt-3.5 flex items-end justify-between">
              <span className="text-[26px] font-black leading-none tabular-nums text-pink">04</span>
              <span className="pb-1 text-[11px] font-extrabold text-ink-soft">/ 04 条已索引</span>
            </div>
            <Bar v={100} tone="ok" className="mt-2.5" />
            <p className="mt-2.5 text-[11px] font-bold leading-[1.7] text-ink-mute">索引每日 02:00 自动重建</p>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* ============ 问答 ============ */

function AskPage({ go }) {
  return (
    <div className="animate-pop">
      <PageHead kicker="SHEET 04 / ASK" title="问答" sub="答案只依据你的收藏，每条都带出处；资料里没有的，会直接说没有。" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_256px]">
        <div className="min-w-0 space-y-4">
          {ASK.map((m, n) => (
            <div key={n} className="flex gap-3">
              <span
                className={cn(
                  'mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border-[2.5px] border-ink text-[11.5px] font-black shadow-slab-sm',
                  m.role === 'user' ? 'bg-ink text-paper' : 'bg-pink text-white',
                )}
              >
                {m.role === 'user' ? '我' : 'AI'}
              </span>
              <div className="min-w-0 flex-1">
                {m.role === 'user' ? (
                  <Card motif="wave" motifTone="blue" bodyClass="px-4 py-3">
                    <div className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-mute">提问 Q-{pad(QNO[n])}</div>
                    <p className="text-[13px] font-bold leading-[1.8] text-ink">{m.text}</p>
                  </Card>
                ) : (
                  <Card motif="checker" motifTone="pink" bodyClass="px-4 py-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-mute">
                      <Sparkles size={11} className="text-pink" />
                      回答 · 引用 {pad(m.cites.length)} 条
                    </div>
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-2.5 text-[13px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-3.5">
                        <div className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-mute">出处 / REFERENCES</div>
                        <div className="space-y-1.5">
                          {m.cites.map(c => (
                            <button
                              key={c.n}
                              type="button"
                              className="group flex w-full items-center gap-2.5 rounded-[9px] border-2 border-ink/15 bg-cream px-2.5 py-1.5 text-left text-[12px] font-bold text-ink transition hover:border-ink hover:bg-yellow-soft active:translate-x-[1px]"
                            >
                              <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pink text-[11px] font-black text-white">{c.n}</span>
                              <span className="truncate">{c.title}</span>
                              <span className="ml-auto shrink-0 text-[11px] tabular-nums text-ink-mute">{c.t}</span>
                              <ChevronRight size={12} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-[9px] border-2 border-dashed border-ink/30 bg-cream px-2.5 py-2">
                        <span className="h-[10px] w-[10px] shrink-0 border-2 border-ink checker-pink" />
                        <span className="text-[11.5px] font-extrabold text-ink">无出处 · 资料里没有</span>
                        <span className="ml-auto text-[11px] font-bold text-ink-mute">可补一条相关视频</span>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            </div>
          ))}

          <Card motif="dots" motifTone="mint" bodyClass="flex flex-wrap items-center gap-2.5 p-3">
            <input className="field flex-1" placeholder="继续追问…" />
            <Btn tone="pink"><Send size={13} /> 发送</Btn>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card motif="burst" motifTone="yellow" bodyClass="p-4">
            <Tape tone="yellow">可以这样问</Tape>
            <div className="mt-3.5 space-y-1.5">
              {['碰撞检测怎么写比较省事？', '显存不够先降什么？', 'NPC 人设怎么兜住边界？'].map(t => (
                <button
                  key={t}
                  type="button"
                  className="block w-full rounded-[9px] border-2 border-ink bg-paper px-2.5 py-1.5 text-left text-[11.5px] font-bold leading-[1.6] text-ink transition hover:bg-blue-soft hover:shadow-slab-sm active:translate-x-[1px]"
                >
                  {t}
                </button>
              ))}
            </div>
          </Card>
          <Card motif="tri" motifTone="pink" bodyClass="p-4">
            <Tape tone="pink">依据</Tape>
            <p className="mt-3.5 text-[11.5px] leading-[1.75] text-ink-soft">
              回答只读取已入库的 4 条卡片与转写文本，不联网补内容。找不到依据时会直说「资料中未找到」。
            </p>
            <button type="button" onClick={() => go('overview')} className="mt-3 flex items-center gap-1 text-[11px] font-extrabold text-ink transition hover:text-pink">
              看归纳分组 <ArrowRight size={11} />
            </button>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* ============ 归纳 ============ */

const TIERS = [
  { c: 'bg-pink', label: '高', text: 'text-pink' },
  { c: 'bg-blue', label: '中', text: 'text-blue' },
  { c: 'bg-yellow', label: '低', text: 'text-ink' },
]

function OverviewPage({ go }) {
  return (
    <div className="animate-pop">
      <PageHead
        kicker="SHEET 05 / OVERVIEW"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        actions={<><Btn><RotateCcw size={13} /> 重新生成</Btn><Btn tone="pink"><Download size={13} /> 导出 Markdown</Btn></>}
      />

      <Card className="mb-5" motif="burst" motifTone="blue" bodyClass="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-3">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-mute">重复度</span>
        {TIERS.map(t => (
          <span key={t.label} className="flex items-center gap-2">
            <span className={cn('h-[13px] w-[13px] rotate-45 border-2 border-ink', t.c)} />
            <span className="text-[11.5px] font-bold text-ink-soft">{t.label}</span>
          </span>
        ))}
        <span className="ml-auto pr-8 text-[11px] font-bold tabular-nums text-ink-mute">3 组 / 4 条</span>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          const big = n === 0
          return (
            <Card
              key={g.name}
              className={big ? 'lg:col-span-2' : ''}
              motif={MOTIFS[(n + 3) % MOTIFS.length]}
              motifTone={TONES[n % 4]}
              bodyClass="p-0"
            >
              <div className="flex">
                <span aria-hidden className={cn('w-[8px] shrink-0 self-stretch rounded-l-[16px]', t.c)} />
                <div className="min-w-0 flex-1 p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={cn('flex h-7 w-7 shrink-0 -rotate-3 items-center justify-center border-[2.5px] border-ink text-[12px] font-black shadow-slab-sm', t.label === '低' ? 'bg-yellow text-ink' : 'bg-ink text-paper')}>
                      {n + 1}
                    </span>
                    <h3 className="text-[16px] font-black tracking-tight text-ink">{g.name}</h3>
                    <span className={cn('rounded-full border-2 border-ink px-2 py-[1px] text-[11px] font-extrabold text-ink', t.label === '低' ? 'bg-yellow' : t.label === '高' ? 'bg-pink-soft' : 'bg-blue-soft')}>
                      重复度{t.label}
                    </span>
                    <span className="ml-auto pr-8 text-[11px] font-bold tabular-nums text-ink-mute">{pad(g.ids.length)} 条</span>
                  </div>
                  <p className="mt-3 text-[12.5px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                  <div className="mt-3 flex items-start gap-2.5 rounded-[10px] border-2 border-dashed border-ink/30 bg-cream px-3 py-2">
                    <span className="mt-[2px] shrink-0 rounded-[5px] border-2 border-ink bg-paper px-1.5 text-[11px] font-black tracking-wider text-ink">建议</span>
                    <span className="text-[12px] leading-[1.75] text-ink-soft">{g.why}</span>
                  </div>
                  <div className={cn('mt-3', big && 'grid gap-x-6 sm:grid-cols-2')}>
                    {g.ids.map((id, k) => {
                      const it = ITEMS.find(x => x.id === id)
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => go('item', id)}
                          className="group flex w-full items-center gap-2.5 border-b-2 border-dashed border-ink/15 py-2 text-left text-[12.5px] last:border-0"
                        >
                          <span className="w-4 shrink-0 text-[11px] font-black tabular-nums text-ink-mute">{pad(k + 1)}</span>
                          <Plat p={it.platform} />
                          <span className="truncate font-extrabold text-ink transition group-hover:text-pink">{it.title}</span>
                          <span className="ml-auto shrink-0 text-[11px] font-bold tabular-nums text-ink-mute">{it.duration}</span>
                          <ChevronRight size={12} className="shrink-0 text-ink-mute transition group-hover:translate-x-0.5 group-hover:text-ink" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="mt-5" motif="dots" motifTone="pink" bodyClass="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Lightbulb size={14} className="shrink-0 text-ink" />
        <span className="text-[12px] leading-[1.7] text-ink-soft">分组由重复度与主题相似度共同决定，可手动合并或拆分。</span>
        <span className="ml-auto pr-8 text-[11px] font-bold tracking-[0.12em] text-ink-mute">GROUPS 03 / 04 ITEMS</span>
      </Card>
    </div>
  )
}

/* ============ 任务 ============ */

const TASK_ICON = {
  ok: { Icon: CheckCircle2, tile: 'bg-mint' },
  run: { Icon: Loader, tile: 'bg-yellow' },
  fail: { Icon: XCircle, tile: 'bg-pink' },
}

function TasksPage() {
  return (
    <div className="animate-pop">
      <PageHead
        kicker="SHEET 06 / TASKS"
        title="任务"
        sub="队列 1 个运行中，1 个失败。失败任务可单独重试，不影响已完成项。"
        actions={<Btn tone="pink"><RotateCcw size={13} /> 重试失败</Btn>}
      />

      <Card className="mb-5" motif="tri" motifTone="blue" bodyClass="flex flex-wrap items-stretch gap-3 p-4">
        {[
          { k: '完成', v: '02', Icon: Check, tone: 'bg-mint' },
          { k: '运行中', v: '01', Icon: Loader, tone: 'bg-yellow' },
          { k: '失败', v: '01', Icon: X, tone: 'bg-pink' },
        ].map(({ k, v, Icon, tone }) => (
          <div key={k} className="flex min-w-[132px] flex-1 items-center gap-3 rounded-[12px] border-[2.5px] border-ink bg-cream px-3 py-2.5 transition hover:-translate-y-0.5 hover:shadow-slab-sm">
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border-[2.5px] border-ink text-ink', tone)}>
              <Icon size={14} />
            </span>
            <span>
              <span className="block text-[24px] font-black leading-none tabular-nums text-ink">{v}</span>
              <span className="mt-1 block text-[11px] font-extrabold text-ink-mute">{k}</span>
            </span>
          </div>
        ))}
        <div className="flex min-w-[220px] flex-[1.4] flex-col justify-center rounded-[12px] border-[2.5px] border-ink bg-cream py-2.5 pl-3.5 pr-9">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-ink-mute">总进度</span>
            <span className="text-[11px] font-black tabular-nums text-ink">62%</span>
          </div>
          <Bar v={62} tone="run" />
        </div>
      </Card>

      <Card motif="checker" motifTone="yellow" bodyClass="px-4 py-1">
        {TASKS.map((t, n) => {
          const { Icon, tile } = TASK_ICON[t.s] || TASK_ICON.ok
          return (
            <div
              key={n}
              className={cn(
                'group flex items-center gap-3 py-3 transition',
                n < TASKS.length - 1 && 'border-b-2 border-dashed border-ink/15',
              )}
            >
              <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border-[2.5px] border-ink text-ink', tile)}>
                <Icon size={14} className={t.s === 'run' ? 'animate-tick' : ''} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-extrabold leading-[1.5] text-ink">{t.n}</span>
                <span className="mt-0.5 block text-[11px] font-bold text-ink-mute">
                  {t.s === 'ok' ? '已完成' : t.s === 'run' ? '运行中 · 等待抽帧' : '失败 · asr_failed'}
                </span>
              </span>
              <span className="hidden shrink-0 text-[11px] font-black tracking-wider text-ink-mute sm:block">T-{pad(n + 1)}</span>
              <div className="hidden w-[132px] shrink-0 sm:block"><Bar v={t.p} tone={t.s} /></div>
              <span className="w-[76px] shrink-0 text-right text-[11px] font-extrabold tabular-nums text-ink">{t.m}</span>
              <button
                type="button"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border-2 border-ink/20 text-ink-mute transition hover:border-ink hover:bg-yellow hover:text-ink"
                aria-label="重试"
              >
                <RotateCcw size={11} />
              </button>
            </div>
          )
        })}
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card motif="dots" motifTone="mint" className="md:col-span-2" bodyClass="flex items-center gap-2.5 px-4 py-3">
          <Clock size={14} className="shrink-0 text-ink" />
          <span className="text-[12px] leading-[1.7] text-ink-soft">队列空闲时会自动补跑失败项；重试只影响失败的那一条。</span>
          <span className="ml-auto pr-8 text-[11px] font-bold tracking-[0.12em] text-ink-mute">QUEUE 04 / 04</span>
        </Card>
        <Card motif="wave" motifTone="pink" bodyClass="flex items-center gap-2.5 px-4 py-3">
          <span className="h-[10px] w-[10px] shrink-0 animate-tick rounded-full border-2 border-ink bg-mint" />
          <span className="text-[12px] font-extrabold text-ink">网关在线</span>
          <span className="ml-auto text-[11px] font-bold text-ink-mute">2 小时前同步</span>
        </Card>
      </div>

      <Card className="mt-5" motif="checker" motifTone="pink" bodyClass="p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <Tape tone="pink">处理管道</Tape>
          <span className="text-[11.5px] font-bold text-ink-mute">当前队列停在「抽帧 OCR」阶段</span>
          <span className="ml-auto pr-8 text-[11px] font-bold tabular-nums text-ink-mute">03 / 03 阶段</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { no: '01', name: '下载原片', st: '完成', tone: 'bg-mint', w: 100 },
            { no: '02', name: '抽帧 OCR', st: '进行中', tone: 'bg-yellow', w: 62 },
            { no: '03', name: '写入索引', st: '等待', tone: 'bg-paper', w: 0 },
          ].map(s => (
            <div key={s.no} className="rounded-[10px] border-[2.5px] border-ink bg-cream px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black tabular-nums text-ink-mute">{s.no}</span>
                <span className="text-[12px] font-extrabold text-ink">{s.name}</span>
                <span className={cn('ml-auto rounded-full border-2 border-ink px-2 text-[11px] font-extrabold text-ink', s.tone)}>{s.st}</span>
              </div>
              <Bar v={s.w} tone={s.w === 100 ? 'ok' : 'run'} className="mt-2" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}/* ============ 外壳 ============ */

function Logo() {
  return (
    <span className="relative block h-11 w-11 shrink-0">
      <span className="absolute left-0 top-0 h-8 w-8 rounded-full border-[3px] border-ink bg-pink" />
      <span className="absolute bottom-0 left-1 h-6 w-6 rotate-12 border-[3px] border-ink bg-blue" />
      <span className="absolute bottom-0 right-0 h-0 w-0 border-b-[22px] border-l-[14px] border-r-[14px] border-b-yellow border-l-transparent border-r-transparent" />
    </span>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const active = key => page === key || (key === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      <aside className="sticky top-0 h-screen w-[216px] shrink-0 px-3 py-4">
        <div className="card relative flex h-full flex-col overflow-hidden p-3.5">
          <span aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-[52px] w-[52px] rotate-12 border-[3px] border-ink checker-pink" />

          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="min-w-0">
              <span className="block text-[13px] font-black leading-tight tracking-tight text-ink">收藏夹知识库</span>
              <span className="mt-0.5 block text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-mute">MEMPHIS ED.</span>
            </span>
          </div>

          <Wave className="mt-3 h-[9px] w-full" stroke="#FF3D7F" />

          <nav className="mt-3 space-y-1.5">
            {NAV.map(({ key, label, Icon, no }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-[10px] border-[2.5px] px-2.5 py-[7px] text-left text-[12.5px] font-extrabold transition',
                  active(key)
                    ? 'translate-x-[2px] border-ink bg-pink text-white shadow-slab-sm'
                    : 'border-transparent text-ink hover:translate-x-[2px] hover:border-ink hover:bg-yellow-soft',
                )}
              >
                <span className={cn('text-[11px] tabular-nums', active(key) ? 'text-white/70' : 'text-ink-mute')}>{no}</span>
                <Icon size={14} />
                {label}
                {active(key) ? <span className="ml-auto h-[8px] w-[8px] rotate-45 border-2 border-ink bg-yellow" /> : null}
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-2.5 pt-4">
            <div className="rounded-[12px] border-[2.5px] border-ink bg-cream px-2.5 py-2">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-ink-soft">
                <span>4 条 · 2 收藏夹</span>
                <span className="flex items-center gap-1 text-ink">
                  <span className="h-[7px] w-[7px] animate-tick rounded-full bg-mint" />在线
                </span>
              </div>
              <Bar v={62} tone="run" className="mt-2" />
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-ink-mute">
                <span>队列</span>
                <span className="tabular-nums">62%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.1em] text-ink-mute">
              <span className="h-[9px] w-[9px] rotate-45 border-2 border-ink bg-blue" />
              v1.4 · 本地优先
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-6 pb-16 pt-6 lg:px-8">
        <div className="mx-auto w-full max-w-[1120px]">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage go={go} />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
