import React, { useState } from 'react'
import {
  LayoutGrid, List, Search, MessageSquare, Layers, RefreshCw, ExternalLink, ArrowRight,
  AlertTriangle, Sparkles, Quote, ChevronRight, Check, Clock, CornerDownLeft, Activity,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Plate, Btn, Tag, Plat, Sec, Head, Bar, MediaFrame, Gauge, StatusMark, BrandMark, pad, PLAT,
} from './components/metal.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutGrid, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : c)) })()

const TIERS = [
  { cls: 'tier-hi', lv: '高' },
  { cls: 'tier-mid', lv: '中' },
  { cls: 'tier-lo', lv: '低' },
]

/* ---------------- 条目卡 ---------------- */

function ItemCard({ i, onClick, className }) {
  return (
    <Plate
      as="button"
      type="button"
      onClick={onClick}
      label="条目 / ENTRY"
      serial={'#' + pad(i.id)}
      className={cn('group flex h-full w-full flex-col text-left transition-all duration-200 hover:-translate-y-[2px] hover:shadow-lift', className)}
      bodyClass="flex flex-1 flex-col gap-2.5 p-4"
    >
      <div className="flex items-center gap-2">
        <Plat p={i.platform} />
        <span className="font-mono text-[10px] text-steel-500">{i.duration}</span>
        <ArrowRight size={13} className="ml-auto -translate-x-1 text-steel-500 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
      </div>
      <h3 className="engrave text-[14px] font-bold leading-[1.55] text-ink">{i.title}</h3>
      <p className="text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</p>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2 border-t border-steel-300/70 pt-2.5 font-mono text-[9.5px] text-steel-500">
        <span className="truncate">{i.author}</span>
        <span className="h-px w-3 shrink-0 bg-steel-400/80" />
        <span className="shrink-0">{i.added}</span>
        <span className="ml-auto shrink-0">{i.points.length} 要点</span>
      </div>
    </Plate>
  )
}

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      <Plate label="COLLECTION / 索引" serial="MP-00 · 04 条" className="mb-4" bodyClass="p-5 sm:p-6">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.2em] text-steel-500">
              <span
                className="h-[10px] w-[10px] shrink-0 border border-steel-500"
                style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(30,37,41,.55) 0 1px, rgba(30,37,41,0) 1px 3px)' }}
              />
              <span>收藏夹知识库 · 索引 2026</span>
            </div>
            <h1 className="engrave mt-3 text-[30px] font-bold leading-[1.24] tracking-tight text-ink sm:text-[34px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[616px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} />
                直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 flex items-center gap-1.5 font-mono text-[10px] text-steel-500">
                <span className="h-[6px] w-[6px] animate-led rounded-full bg-accent" />
                最近同步 2 小时前
              </span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">索引</span>
              <div className="well h-[10px] flex-1 overflow-hidden rounded-[2px]">
                <div className="slot-fill h-full w-full" />
              </div>
              <span className="shrink-0 font-mono text-[9.5px] text-steel-500">4 / 4 项已索引</span>
            </div>
          </div>
          <div className="hidden w-[214px] shrink-0 sm:block">
            <div className="well rounded-[3px] p-1.5">
              <Gauge value={62} />
            </div>
            <div className="mt-2 text-center font-mono text-[9px] tracking-[0.18em] text-steel-500">
              QUEUE / 队列占用
            </div>
          </div>
        </div>
      </Plate>

      <div className="mb-4 flex flex-col gap-4 lg:flex-row">
        <Plate
          label="最新入库 / LATEST"
          serial="01 / 04"
          className="flex flex-col lg:flex-[2]"
          bodyClass="flex flex-1 flex-col p-4"
        >
          <button type="button" onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <MediaFrame h={196} platform={first.platform} duration={first.duration} />
            <h3 className="engrave mt-4 text-[17px] font-bold leading-[1.5] text-ink">{first.title}</h3>
            <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</p>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {first.tags.map(t => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto flex items-center gap-1 font-mono text-[10px] text-steel-500 transition-colors group-hover:text-ink">
                {first.author} · {first.added}
                <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>
        </Plate>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          <Plate label="状态 / METRICS" serial="A-01" bodyClass="p-4">
            {[['条目', '04'], ['已生成卡片', '04'], ['待处理', '00']].map(([k, v], n, arr) => (
              <div
                key={k}
                className={cn('flex items-center justify-between gap-3 py-2.5', n < arr.length - 1 && 'border-b border-steel-300/70')}
              >
                <span className="text-[11.5px] text-ink-soft">{k}</span>
                <span className="font-mono text-[23px] font-bold leading-none tabular-nums text-ink">{v}</span>
              </div>
            ))}
            <div className="mt-3.5">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-steel-500">
                <span>队列</span>
                <span>62%</span>
              </div>
              <Bar v={62} />
            </div>
          </Plate>

          <Plate
            as="button"
            type="button"
            onClick={() => go('overview')}
            label="分组 / GROUPS"
            serial="A-02"
            className="group flex w-full flex-1 flex-col text-left transition-all duration-200 hover:-translate-y-[2px] hover:shadow-lift"
            bodyClass="flex flex-1 flex-col justify-between p-4"
          >
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[9.5px] tracking-[0.14em] text-steel-500">3 组 · 重复度高 → 低</span>
                <ChevronRight size={14} className="text-steel-500 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
              <p className="text-[12.5px] leading-[1.8] text-ink-soft">
                已分成
                <span className="mx-1 font-mono text-[20px] font-bold leading-none text-ink">3</span>
                组，重复度最高的一组建议先看第 2 条。
              </p>
            </div>
            <div className="mt-4 flex gap-1.5">
              {TIERS.map(t => (
                <span key={t.lv} className={cn('h-[10px] flex-1', t.cls)} />
              ))}
            </div>
          </Plate>
        </div>
      </div>

      <Plate label="图例 / LEGEND" serial="A-03" className="mb-4" bodyClass="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-4 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">符号</span>
        <Legend sym={<span className="h-[10px] w-[10px] border border-steel-600 bg-steel-800" />}>已入库条目</Legend>
        <Legend sym={<span className="well h-[10px] w-[10px] rounded-[1px]" />}>占位 / 未处理</Legend>
        <Legend sym={<span className="h-[10px] w-[10px] border border-accent bg-accent/80" />}>当前选中</Legend>
        <Legend sym={<span className="h-[10px] w-[10px] border border-steel-500" style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(30,37,41,.45) 0 1px, rgba(30,37,41,0) 1px 3px)' }} />}>可点元素</Legend>
        <span className="ml-auto font-mono text-[9.5px] text-steel-500">4 条 · 2 收藏夹 · 网关在线</span>
      </Plate>

      <Sec n="A" title="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

function Legend({ sym, children }) {
  return (
    <span className="flex items-center gap-2 text-[11.5px] text-ink-soft">
      {sym}
      {children}
    </span>
  )
}

/* ---------------- 条目列表 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  const Opt = ({ k, label }) => {
    const on = f === k
    return (
      <button
        type="button"
        onClick={() => setF(k)}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-[5px] text-[11.5px] font-medium transition-all duration-150 active:translate-y-[1px]',
          on
            ? 'bg-steel-800 text-steel-50 shadow-[inset_0_1px_0_rgba(255,255,255,.16)]'
            : 'btn-metal text-ink',
        )}
      >
        <span className={cn('h-[6px] w-[6px] rounded-full', on ? 'bg-accent' : 'border border-steel-500')} />
        {label}
      </button>
    )
  }
  return (
    <>
      <Head
        n="02"
        en="ITEMS / 条目"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序；每张卡片都带平台、时长与要点数量。'}
        acts={<Btn small onClick={() => setF('all')}>重置筛选</Btn>}
        rule="SECTION 02 · 04 ENTRIES"
      />
      <Plate label="筛选 / FILTER" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">来源</span>
        <div className="flex flex-wrap items-center gap-2">
          <Opt k="all" label="全部" />
          <Opt k="bili" label="B站" />
          <Opt k="dy" label="抖音" />
        </div>
        <span className="ml-auto font-mono text-[10px] tabular-nums text-steel-500">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
      </Plate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {list.map((i, n) => (
          <ItemCard
            key={i.id}
            i={i}
            onClick={() => go('item', i.id)}
            className={list.length > 2 && (n === 0 || n === list.length - 1) ? 'sm:col-span-2' : ''}
          />
        ))}
      </div>
      {list.length === 0 && (
        <div className="stamp-box mt-4 rounded-[3px] px-5 py-12 text-center">
          <span className="stamp-no px-2 font-mono text-[10px] tracking-[0.12em]">无匹配 / NO MATCH</span>
        </div>
      )}
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  return (
    <>
      <Head
        big
        n={pad(item.id)}
        en="DETAIL / 条目详情"
        title={item.title}
        sub={item.summary}
        acts={<Btn onClick={back}>返回列表</Btn>}
        rule={'SHEET ' + pad(item.id) + ' · ' + PLAT[item.platform] + ' · ' + item.duration}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-7">
            <Sec n="01" title="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Plate label="要点清单 / POINTS" serial={'PT-' + pad(item.points.length)} bodyClass="px-4 py-1">
              <ol>
                {item.points.map((pt, n) => (
                  <li key={n} className={cn('flex gap-3 py-3', n < item.points.length - 1 && 'border-b border-steel-300/70')}>
                    <span className="stamp-no mt-[2px] h-[20px] w-[20px] shrink-0 font-mono text-[10px]">{pad(n + 1)}</span>
                    <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Plate>
          </section>

          <section className="mb-7">
            <Sec n="02" title="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Plate label="工序 / STEPS" serial={'ST-' + pad(item.steps.length)} bodyClass="px-4 py-2">
              <ol className="relative">
                <span aria-hidden className="absolute bottom-[22px] left-[10px] top-[22px] w-px bg-steel-500/60" />
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3 py-2.5">
                    <span className="stamp-no relative z-[1] mt-[1px] h-[21px] w-[21px] shrink-0 font-mono text-[10px]">{n + 1}</span>
                    <span className="pt-[3px] text-[13px] leading-[1.75] text-ink-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </Plate>
          </section>

          <section className="mb-7">
            <Sec n="03" title="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <div className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <div key={n} className="well flex items-start gap-2.5 rounded-[3px] px-3 py-2.5">
                  <AlertTriangle size={13} className="mt-[4px] shrink-0 text-steel-600" />
                  <span className="text-[12.5px] leading-[1.8] text-ink-soft">{pt}</span>
                  <span className="ml-auto shrink-0 pt-[2px] font-mono text-[9px] tracking-[0.12em] text-steel-500">PIT-{pad(n + 1)}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <Sec n="04" title="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              item.quotes.map(q => (
                <Plate key={q.text} label="摘录 / QUOTE" serial={q.t} className="mb-3 last:mb-0" bodyClass="px-5 py-4">
                  <Quote size={26} className="absolute right-4 top-3 text-steel-300" fill="currentColor" />
                  <blockquote className="relative border-l-2 border-steel-400/70 pl-3.5 text-[14px] leading-[1.9] text-ink">
                    {q.text}
                  </blockquote>
                  <div className="mt-2.5 flex items-center gap-2 pl-3.5 font-mono text-[10px] text-steel-500">
                    <span className="h-px w-5 bg-steel-400" />
                    {q.t}
                  </div>
                </Plate>
              ))
            ) : (
              <div className="stamp-box rounded-[3px] px-5 py-10 text-center">
                <span className="stamp-no px-2 font-mono text-[10px] tracking-[0.12em]">无金句 / NO QUOTE</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Plate label="封面" serial="FRAME" bodyClass="p-2.5">
            <MediaFrame h={128} platform={item.platform} duration={item.duration} meta="预览" />
          </Plate>
          <Plate label="元数据" serial="META" bodyClass="px-4 py-1">
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[11.5px]', n < arr.length - 1 && 'border-b border-steel-300/70')}>
                <span className="text-steel-500">{k}</span>
                <span className="text-right font-mono text-ink-soft">{v}</span>
              </div>
            ))}
          </Plate>
          <Plate label="标签" serial={'TG-' + pad(item.tags.length)} bodyClass="p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </Plate>
          <a href="#" className="btn-metal flex w-full items-center justify-center gap-2 rounded-[3px] px-3.5 py-[9px] text-[12px] font-semibold active:translate-y-[1px]">
            在原站打开
            <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */

function Snippet({ i, q }) {
  const pool = [i.summary, ...i.points]
  const fromPoint = q ? pool.slice(1).find(t => t.includes(q)) : ''
  const text = fromPoint || i.summary
  const idx = q ? text.indexOf(q) : -1
  if (idx < 0) return <>{text}</>
  return (
    <>
      {fromPoint ? '…' : ''}
      {text.slice(0, idx)}
      <mark className="hit px-[2px]">{q}</mark>
      {text.slice(idx + q.length)}
      {fromPoint ? '…' : ''}
    </>
  )
}

function SearchPage() {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  const hot = ['显存', '塔防', '渲染', 'AI']
  return (
    <>
      <Head
        n="03"
        en="SEARCH / 检索"
        title="检索"
        sub="中文子串匹配，命中范围是标题、摘要与要点原文。"
        rule="SECTION 03 · 04 INDEXED"
      />
      <Plate label="查找 / FIND" serial="Q-03" className="mb-4" bodyClass="flex flex-wrap items-center gap-3 px-4 py-3.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">关键词</span>
        <div className="relative min-w-[220px] flex-1">
          <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-steel-600" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词，例如：显存"
            className="field h-[34px] w-full rounded-[3px] pl-9 pr-3 text-[12.5px]"
          />
        </div>
        <Btn primary><Search size={12} />搜索</Btn>
      </Plate>
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="font-mono text-[10px] tracking-[0.12em] text-steel-500">
          命中 <span className="text-accent">{pad(hits.length)}</span> 条
        </span>
        <span className="h-px w-[120px] bg-steel-400/70" />
        <span className="font-mono text-[9.5px] text-steel-500">试：</span>
        {hot.map(k => (
          <button
            key={k}
            type="button"
            onClick={() => setQ(k)}
            className={cn(
              'tag-etch rounded-[2px] px-1.5 py-[1px] font-mono text-[10px] transition-colors hover:border-steel-600 hover:text-ink',
              q === k && 'border-steel-600 bg-white/60 text-ink',
            )}
          >
            {k}
          </button>
        ))}
        <span className="ml-auto font-mono text-[9.5px] text-steel-500">范围：标题 + 摘要 + 要点</span>
      </div>
      <Plate label={'检索结果 / RESULTS'} serial={pad(hits.length) + ' HITS'} bodyClass="p-2.5">
        {hits.length ? (
          <div className="space-y-1.5">
            {hits.map((i, n) => (
              <button
                key={i.id}
                type="button"
                onClick={() => setSel(n)}
                className={cn('srow block w-full rounded-[2px] px-3 py-2.5 text-left transition-colors', sel === n && 'srow-on')}
              >
                <div className="flex items-center gap-2 font-mono text-[9.5px] text-steel-500">
                  <Plat p={i.platform} />
                  <span>{i.duration}</span>
                  <span className="h-px w-3 bg-steel-400/80" />
                  <span>摘录</span>
                  <span className="ml-auto">IT-{pad(i.id)}</span>
                </div>
                <div className="engrave mt-1.5 text-[13.5px] font-bold leading-[1.55] text-ink">{i.title}</div>
                <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                  <Snippet i={i} q={q} />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="stamp-box rounded-[3px] px-5 py-12 text-center">
            <span className="stamp-no px-2 font-mono text-[10px] tracking-[0.12em]">无匹配 / NO MATCH</span>
          </div>
        )}
      </Plate>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head
        n="04"
        en="ASK / 问答"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；找不到依据时会直接说明。"
        rule="SECTION 04 · 02 QA"
      />
      <div className="max-w-[780px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3">
            <span className={cn(
              'mt-[2px] flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[2px] border font-mono text-[10px] font-bold',
              m.role === 'ai' ? 'border-steel-400 bg-steel-200 text-steel-700' : 'stamp-no h-[26px] w-[26px] border-0 text-[10px]',
            )}>
              {m.role === 'user' ? '我' : 'AI'}
            </span>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Plate tone="dark" label={'提问 / Q-' + pad(QNO[n])} serial="USER" bodyClass="px-4 py-3">
                  <p className="engrave-light text-[13px] leading-[1.8] text-steel-50">{m.text}</p>
                </Plate>
              ) : (
                <Plate label={'回答 / A-' + pad(QNO[n])} serial={'CITE ' + pad(m.cites.length)} bodyClass="px-4 py-3.5">
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4">
                      <div className="mb-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">
                        <span>出处 / REFERENCES</span>
                        <span className="h-px flex-1 bg-steel-400/50" />
                      </div>
                      <div className="space-y-1.5">
                        {m.cites.map(c => (
                          <div key={c.n} className="srow flex items-center gap-2.5 rounded-[2px] px-3 py-2 text-[11.5px] transition-colors">
                            <span className="stamp-no h-[18px] w-[18px] shrink-0 font-mono text-[9.5px]">{c.n}</span>
                            <span className="truncate text-ink-soft">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10px] text-steel-500">{c.t}</span>
                            <ChevronRight size={12} className="-mr-1 shrink-0 text-steel-500" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="well mt-4 inline-flex items-center gap-2 rounded-[2px] px-2.5 py-1.5">
                      <span className="h-[10px] w-[10px] shrink-0 border border-steel-500" style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(30,37,41,.45) 0 1px, rgba(30,37,41,0) 1px 3px)' }} />
                      <span className="font-mono text-[10px] tracking-[0.1em] text-steel-700">无出处 · 资料里没有</span>
                    </div>
                  )}
                </Plate>
              )}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <CornerDownLeft size={12} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-steel-600" />
            <input placeholder="继续追问…" className="field h-[38px] w-full rounded-[3px] pl-9 pr-3 text-[12.5px]" />
          </div>
          <Btn primary className="h-[38px] px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage() {
  return (
    <>
      <Head
        n="05"
        en="OVERVIEW / 归纳"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn primary>导出 Markdown</Btn></>}
        rule="SECTION 05 · 03 GROUPS"
      />
      <Plate label="档位 / REPETITION" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-4 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel-500">重复度</span>
        {TIERS.map(t => (
          <span key={t.lv} className="flex items-center gap-2">
            <span className={cn('h-[12px] w-[12px]', t.cls)} />
            <span className="text-[11.5px] text-ink-soft">{t.lv}</span>
          </span>
        ))}
        <span className="ml-auto font-mono text-[9.5px] text-steel-500">3 组 / 4 条</span>
      </Plate>
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <Plate
              key={g.name}
              label={'组 ' + pad(n + 1) + ' / GROUP'}
              serial={'REP · ' + t.lv}
              bodyClass=""
            >
              <div className={cn('h-[4px] w-full', t.cls)} />
              <div className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="engrave text-[15px] font-bold tracking-tight text-ink">{g.name}</span>
                  <span className="ml-auto font-mono text-[9.5px] text-steel-500">{pad(g.ids.length)} 条</span>
                </div>
                <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                <div className="well mt-3.5 flex gap-2.5 rounded-[3px] px-3 py-2.5">
                  <span className="mt-[1px] shrink-0 self-start border border-steel-500/60 bg-steel-100 px-1.5 py-[1px] font-mono text-[9px] tracking-[0.1em] text-steel-700">建议</span>
                  <span className="text-[11.5px] leading-[1.75] text-ink-soft">{g.why}</span>
                </div>
                <div className="mt-3.5 border-t border-steel-300/70">
                  {g.ids.map((id, k) => {
                    const i = ITEMS.find(x => x.id === id)
                    return (
                      <div key={id} className="srow flex items-center gap-2.5 rounded-[2px] py-2.5 pr-2 text-[12px]">
                        <span className="w-4 shrink-0 font-mono text-[9.5px] text-steel-500">{pad(k + 1)}</span>
                        <Plat p={i.platform} />
                        <span className="truncate text-ink-soft">{i.title}</span>
                        <span className="ml-auto shrink-0 font-mono text-[10px] text-steel-500">{i.duration}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Plate>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

function TasksPage() {
  const stats = [
    { k: '完成', v: '02', Icon: Check },
    { k: '运行中', v: '01', Icon: Activity },
    { k: '失败', v: '01', Icon: AlertTriangle },
  ]
  return (
    <>
      <Head
        n="06"
        en="TASKS / 任务"
        title="任务"
        sub="队列 1 个运行中，1 个失败；失败任务可单独重试，不影响已完成项。"
        acts={<Btn primary>重试失败</Btn>}
        rule="SECTION 06 · 04 JOBS"
      />
      <Plate label="队列概览 / QUEUE" className="mb-4" bodyClass="flex flex-wrap items-center gap-4 px-4 py-3.5">
        {stats.map(s => (
          <div key={s.k} className="well w-[128px] shrink-0 rounded-[3px] px-3 py-2">
            <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-steel-500">
              <s.Icon size={10} strokeWidth={2.4} />
              {s.k}
            </div>
            <div className="mt-1 font-mono text-[22px] font-bold leading-none tabular-nums text-ink">{s.v}</div>
          </div>
        ))}
        <div className="min-w-[190px] flex-1">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-steel-500">
            <span>总进度</span>
            <span>62%</span>
          </div>
          <Bar v={62} />
        </div>
      </Plate>
      <Plate label="任务队列 / QUEUE" serial="04 JOBS" bodyClass="px-4 py-1">
        {TASKS.map((t, n) => (
          <div key={n} className={cn('flex items-center gap-3 py-3.5', n < TASKS.length - 1 && 'border-b border-steel-300/70')}>
            <StatusMark s={t.s} />
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{t.n}</span>
            <span className="hidden shrink-0 font-mono text-[9px] text-steel-500 sm:block">T-{pad(n + 1)}</span>
            <div className="hidden w-[120px] shrink-0 sm:block">
              <Bar v={t.p} tone={t.s === 'run' ? 'accent' : t.s === 'fail' ? 'hatch' : 'ink'} />
            </div>
            <span className={cn('w-[76px] shrink-0 text-right font-mono text-[10px]', t.s === 'fail' ? 'text-steel-500' : 'text-ink-soft')}>
              {t.m}
            </span>
          </div>
        ))}
      </Plate>
      <Plate label="备注 / NOTE" className="mt-4" bodyClass="flex flex-wrap items-center gap-3 px-4 py-3">
        <Clock size={13} className="shrink-0 text-steel-600" />
        <span className="text-[11.5px] leading-[1.7] text-ink-soft">失败任务可单独重试，不影响已完成项</span>
        <span className="ml-auto font-mono text-[9px] tracking-[0.12em] text-steel-500">QUEUE 04 / 04</span>
      </Plate>
    </>
  )
}

/* ---------------- 外壳 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const active = key => page === key || (key === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[216px] shrink-0 px-3 py-4 md:block">
        <div className="relative flex h-full flex-col">
          <Plate className="mb-3" bodyClass="p-3">
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <div className="min-w-0">
                <div className="engrave truncate text-[12.5px] font-bold leading-tight text-ink">收藏夹知识库</div>
                <div className="mt-1 font-mono text-[8.5px] tracking-[0.16em] text-steel-500">ASSET INDEX · 04</div>
              </div>
            </div>
          </Plate>
          <nav className="space-y-[3px]">
            {NAV.map(({ key, label, Icon, no }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={cn(
                  'navrow group flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-[7px] text-[12.5px] transition-colors duration-150',
                  active(key) && 'navrow-on',
                )}
              >
                <span className={cn('font-mono text-[9px] tracking-[0.1em]', active(key) ? 'text-steel-400' : 'text-steel-500')}>{no}</span>
                <Icon size={13} strokeWidth={2} />
                <span className="font-medium">{label}</span>
                <span className={cn('ml-auto h-[5px] w-[5px] rounded-full transition-colors', active(key) ? 'animate-led bg-accent' : 'bg-steel-400/60 group-hover:bg-steel-500')} />
              </button>
            ))}
          </nav>
          <div className="mt-auto space-y-2.5 pt-4">
            <div className="well rounded-[3px] px-2.5 py-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-ink-soft">4 条 · 2 收藏夹</span>
                <span className="flex items-center gap-1 font-mono text-[9px] text-steel-600">
                  <span className="h-[5px] w-[5px] animate-led rounded-full bg-accent" />在线
                </span>
              </div>
              <div className="mt-2">
                <div className="mb-1 flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] text-steel-500">
                  <span>队列</span>
                  <span>62%</span>
                </div>
                <Bar v={62} />
              </div>
            </div>
            <div className="flex items-center gap-2 px-1 font-mono text-[8.5px] tracking-[0.14em] text-steel-500">
              <span className="rail h-[9px] flex-1 opacity-60" />
              <span>812K 可用</span>
            </div>
          </div>
          <span aria-hidden className="rail absolute -right-2 top-0 h-full w-[3px] opacity-25" />
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 pb-16 pt-5 sm:px-7">
        <div className="mx-auto w-full max-w-[1120px]">
          <div key={page} className="animate-plate-in">
            {page === 'index' && <Index go={go} />}
            {page === 'items' && <ItemsPage go={go} />}
            {page === 'item' && <Item item={item} back={() => setPage('items')} />}
            {page === 'search' && <SearchPage />}
            {page === 'ask' && <AskPage />}
            {page === 'overview' && <OverviewPage />}
            {page === 'tasks' && <TasksPage />}
          </div>
        </div>
      </main>
    </div>
  )
}
