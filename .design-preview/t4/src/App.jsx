import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  Sparkles, ArrowRight, ArrowLeft, AlertTriangle, Quote, ChevronRight,
  ExternalLink, Clock,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Plate, Head, Section, Btn, Field, Tag, Bar, Stat, StatusMark, Thumb,
  LegendItem, Stamp, Marked, Medallion, Rosette, WaveArc, Signature,
  PLAT, pad,
} from './components/note.jsx'

/* ---------------- 导航 ---------------- */
const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

const QNO = (() => { let c = 0; return ASK.map((m) => (m.role === 'user' ? ++c : c)) })()

/* 三档重复度：靛墨 / 灰墨 / 砂色（纯墨色浓淡，不用彩色） */
const TIERS = [
  { c: '#232138', lv: '高' },
  { c: '#7d7788', lv: '中' },
  { c: '#c9c2b0', lv: '低' },
]

const HOT = ['显存', '碰撞', '薄雾', '量化', '塔防', '联机']
const RECENT = [
  { q: '显存', t: '2 分钟前' },
  { q: '塔防', t: '昨天' },
  { q: '薄雾', t: '11-20' },
]

const TASK_META = [
  { src: 'B 站 · 收藏夹', at: '11-20 14:02', stage: '增量同步' },
  { src: '本地 · 转写', at: '11-20 13:40', stage: 'ASR 完成' },
  { src: '抖音 · 抽帧', at: '11-20 13:22', stage: 'OCR 进行中' },
  { src: '本地 · 转写', at: '11-20 13:05', stage: 'ASR 失败' },
]

/* ---------------- 条目卡 ---------------- */
function ItemCard({ i, onClick }) {
  return (
    <Plate
      as="button"
      act
      onClick={onClick}
      t={'笔记 ' + pad(i.id)}
      serial={PLAT[i.platform]}
      rose={62}
      className="group h-full w-full"
      bodyClass="flex flex-col p-4"
    >
      <Thumb h={104} platform={i.platform} duration={i.duration} />
      <h3 className="mt-3.5 font-serif text-[14.5px] leading-[1.55]">{i.title}</h3>
      <p className="mt-2 text-[12px] leading-[1.8] text-ink-soft">{i.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-4 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">
        <span>{i.added}</span>
        <span className="h-px w-3 bg-ink/25" aria-hidden="true" />
        <span className="truncate">{i.author}</span>
        <ArrowRight
          size={12}
          className="ml-auto shrink-0 -translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
        />
      </div>
    </Plate>
  )
}

/* ---------------- 总览 ---------------- */
function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  return (
    <>
      <Plate className="mb-4" t="本票说明" serial={'№ 000000 · A'} rose={130} bodyClass="relative px-8 pb-5 pt-6 lg:pl-12">
        <span
          className="vmicro absolute bottom-8 left-3 top-12 hidden max-h-full items-center overflow-hidden lg:flex"
          aria-hidden="true"
        >
          Collection Note · 收藏票券
        </span>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="pt-mark" aria-hidden="true" />
              <span className="micro">收藏票券 · 第一版 · 知识储备</span>
            </div>
            <h1 className="mt-3 font-serif text-[33px] leading-[1.2] tracking-[-0.005em] sm:text-[38px]">
              四段收藏，一页读完
            </h1>
            <p className="mt-3.5 max-w-[520px] text-[13px] leading-[1.9] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} />直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <span className="live-dot" aria-hidden="true" />最近同步 2 小时前
              </span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-ink/10 pt-3">
              <span className="micro">面额 · 肆 条</span>
              <span className="ticks w-[70px]" aria-hidden="true" />
              <span className="micro">签发 二〇二六年十一月</span>
              <span className="ml-auto font-mono text-[9px] tracking-[0.16em] text-ochre">№ 000000 · A</span>
            </div>
          </div>
          <div className="hidden shrink-0 sm:block">
            <Medallion />
          </div>
        </div>
      </Plate>

      <div className="mb-4 flex flex-col gap-4 lg:flex-row">
        <Plate
          as="button"
          act
          onClick={() => go('item', first.id)}
          className="group flex min-w-0 flex-col lg:flex-1"
          t="最新入库"
          serial="№ 0001 / 04"
          bodyClass="flex flex-1 flex-col p-5"
        >
            <Thumb h={180} platform={first.platform} duration={first.duration} label="最新 · 程序化场景" />
            <h2 className="mt-4 font-serif text-[18px] leading-[1.5] transition-colors duration-150 group-hover:text-ink-soft">
              {first.title}
            </h2>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-soft">{first.summary}</p>
            <ul className="mt-3 space-y-1.5">
              {first.points.slice(0, 3).map((p, n) => (
                <li key={n} className="flex gap-2 text-[11.5px] leading-[1.75] text-ink-soft">
                  <span className="mt-[7px] h-[3px] w-[3px] shrink-0 bg-ochre" aria-hidden="true" />
                  <span className="truncate">{p}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {first.tags.map((t) => <Tag key={t}>{t}</Tag>)}
              <span className="ml-auto flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">
                {first.author} · {first.added}
                <ArrowRight
                  size={12}
                  className="-translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                />
              </span>
            </div>
        </Plate>

        <div className="flex flex-col gap-4 lg:w-[300px] lg:shrink-0">
          <Plate t="本票指标" serial="Stat" bodyClass="p-4">
            <div className="flex items-center justify-between">
              <span className="micro">状态</span>
              <Stamp>已验真</Stamp>
            </div>
            <div className="mt-2.5">
              <Stat k="条目" v="04" />
              <Stat k="已生成卡片" v="04" />
              <Stat k="待处理" v="00" />
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[10.5px] text-ink-mute">
                <span>同步队列</span>
                <span className="font-mono">62%</span>
              </div>
              <Bar v={62} />
            </div>
          </Plate>

          <Plate
            as="button"
            act
            onClick={() => go('overview')}
            t="归纳存根"
            serial="Groups"
            className="group flex-1"
            bodyClass="flex flex-col p-4"
          >
            <div className="flex items-end gap-2.5">
              <span className="font-serif text-[34px] leading-none text-seal">3</span>
              <span className="pb-1 text-[11.5px] text-ink-soft">组 · 4 条</span>
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">
              重复度最高的一组建议先看第 2 条。
            </p>
            <div className="mt-4 space-y-2">
              {TIERS.map((t) => (
                <div key={t.lv} className="flex items-center gap-2.5">
                  <span className="h-[7px] w-[26px] border border-ink/40" style={{ background: t.c }} aria-hidden="true" />
                  <span className="font-mono text-[9px] tracking-[0.14em] text-ink-mute">{t.lv}</span>
                </div>
              ))}
            </div>
            <div className="mt-auto flex items-center justify-between pt-4">
              <span className="micro">查看归纳</span>
              <ChevronRight size={14} className="text-ink-mute transition-transform duration-150 group-hover:translate-x-0.5" />
            </div>
          </Plate>
        </div>
      </div>

      <Plate t="图例" serial="Legend" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-7 gap-y-2.5 px-5 py-3">
        <span className="micro">记号</span>
        <LegendItem sym={<span className="h-[10px] w-[10px] bg-ink" aria-hidden="true" />}>已入库条目</LegendItem>
        <LegendItem sym={<span className="hatch h-[10px] w-[10px]" aria-hidden="true" />}>未处理</LegendItem>
        <LegendItem sym={<span className="h-[11px] w-[2px] bg-seal" aria-hidden="true" />}>当前页</LegendItem>
        <LegendItem sym={<span className="h-[10px] w-[10px] border border-ink/50" aria-hidden="true" />}>票面图样</LegendItem>
        <span className="ml-auto micro">4 条 · 2 收藏夹 · 网关在线</span>
      </Plate>

      <Section t="其余条目" no="A–02" aside="点击进入票面" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */
function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const featured = list[0]
  const rest = list.slice(1)
  return (
    <>
      <Head
        code="Plate 02 / Items"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序；每张票面可点开查看要点与步骤。'}
        acts={<Btn small onClick={() => setF('all')}>重置筛选</Btn>}
      />
      <Plate t="票面筛选" serial="Filter" className="mb-4" bodyClass="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-2.5">
        <span className="micro">来源</span>
        {[{ k: 'all', l: '全部' }, { k: 'bili', l: 'B 站' }, { k: 'dy', l: '抖音' }].map((o) => (
          <button
            key={o.k}
            type="button"
            onClick={() => setF(o.k)}
            className={cn('seg', f === o.k && 'seg-on')}
          >
            {o.l}
          </button>
        ))}
        <span className="ml-auto font-mono text-[10.5px] tabular-nums tracking-[0.1em] text-ink-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
      </Plate>

      {featured && (
        <Plate
          as="button"
          act
          onClick={() => go('item', featured.id)}
          t={'最新 · 笔记 ' + pad(featured.id)}
          serial={PLAT[featured.platform] + ' · ' + featured.duration}
          rose={80}
          className="group mb-4 w-full"
          bodyClass="flex flex-col gap-5 p-5 sm:flex-row"
        >
          <Thumb h={172} platform={featured.platform} duration={featured.duration} className="sm:w-[250px] sm:shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] text-ink-mute">
              <span>{featured.added}</span>
              <span className="h-px w-3 bg-ink/30" aria-hidden="true" />
              <span className="truncate">{featured.author}</span>
              <span className="ml-auto hidden sm:block">要点 {pad(featured.points.length)} · 步骤 {pad(featured.steps.length)}</span>
            </div>
            <h2 className="mt-2 font-serif text-[19px] leading-[1.5]">{featured.title}</h2>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-soft">{featured.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {featured.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
            <div className="mt-4 flex items-center gap-2 text-[11.5px] text-ink-soft">
              <span className="h-px w-5 bg-ink/40" aria-hidden="true" />查看票面
              <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </div>
          </div>
        </Plate>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
      {!list.length && (
        <Plate t="空票" serial="Void" bodyClass="px-6 py-12 text-center">
          <span className="micro-lg">无匹配票面 / No Note</span>
        </Plate>
      )}
    </>
  )
}

/* ---------------- 详情 ---------------- */
function Item({ item, back }) {
  return (
    <>
      <Head
        code={'Plate 03 / Note ' + pad(item.id)}
        title={item.title}
        size={26}
        sub={item.summary}
        acts={<Btn onClick={back}><ArrowLeft size={13} />返回条目</Btn>}
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0">
          <section className="mb-6">
            <Section t="核心要点" no="I" aside={pad(item.points.length) + ' 条'} />
            <Plate t="要点清单" serial="Points" bodyClass="px-4 py-1.5">
              <ol>
                {item.points.map((p, n) => (
                  <li
                    key={n}
                    className={cn('flex gap-3.5 py-3', n < item.points.length - 1 && 'border-b border-ink/10')}
                  >
                    <span className="mt-[3px] flex h-[19px] w-[19px] shrink-0 items-center justify-center border border-ink/35 font-mono text-[9.5px] text-ink-soft">
                      {pad(n + 1)}
                    </span>
                    <span className="text-[13px] leading-[1.85] text-ink-soft">{p}</span>
                  </li>
                ))}
              </ol>
            </Plate>
          </section>

          <section className="mb-6">
            <Section t="可执行步骤" no="II" aside={pad(item.steps.length) + ' 步'} />
            <Plate t="步骤顺序" serial="Steps" bodyClass="px-4 py-3">
              <ol>
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3.5 pb-3.5 last:pb-0">
                    {n < item.steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[9px] top-[22px] h-[calc(100%-16px)] w-px bg-ink/20"
                      />
                    )}
                    <span className="relative z-[1] mt-[2px] flex h-[19px] w-[19px] shrink-0 items-center justify-center border border-ink/40 bg-paper font-mono text-[9.5px]">
                      {n + 1}
                    </span>
                    <span className="pt-[1px] text-[13px] leading-[1.7] text-ink-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </Plate>
          </section>

          <section className="mb-6">
            <Section t="容易踩的坑" no="III" aside={pad(item.pitfalls.length) + ' 条'} />
            <ul className="space-y-2">
              {item.pitfalls.map((p, n) => (
                <li key={n} className="flex items-start gap-2.5 border border-ink/15 bg-ink/5 px-3 py-2.5">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-ink-soft" />
                  <span className="text-[12.5px] leading-[1.8] text-ink-soft">{p}</span>
                  <span className="ml-auto shrink-0 font-mono text-[9px] tracking-[0.14em] text-ink-mute">
                    Pit {pad(n + 1)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Section t="原文金句" no="IV" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <Plate key={q.text} t="原文摘录" serial={q.t} className="mb-3 last:mb-0" bodyClass="relative px-5 py-4">
                  <Quote size={26} className="absolute right-4 top-3 text-ochre/35" fill="currentColor" />
                  <blockquote className="relative font-serif text-[14.5px] leading-[1.9] text-ink">
                    {q.text}
                  </blockquote>
                  <div className="relative mt-2.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-ink-mute">
                    <span className="h-px w-5 bg-ink/40" aria-hidden="true" />
                    {q.t}
                  </div>
                </Plate>
              ))
            ) : (
              <div className="hatch-faint flex items-center justify-center border border-ink/20 px-5 py-10">
                <span className="micro-lg bg-paper px-3 py-1">无金句 / No Quote</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Plate t="票面图样" serial="Specimen" bodyClass="p-2.5">
            <Thumb h={124} platform={item.platform} duration={item.duration} label="票面样张" />
          </Plate>

          <Plate t="票面信息" serial="Meta" bodyClass="px-4 py-1">
            {[
              ['平台', PLAT[item.platform]],
              ['作者', item.author],
              ['时长', item.duration],
              ['收藏于', item.added],
            ].map(([k, v], n, arr) => (
              <div
                key={k}
                className={cn(
                  'flex justify-between gap-3 py-2.5 text-[11.5px]',
                  n < arr.length - 1 && 'border-b border-ink/10'
                )}
              >
                <span className="text-ink-mute">{k}</span>
                <span className="text-right font-mono tracking-[0.04em] text-ink-soft">{v}</span>
              </div>
            ))}
          </Plate>

          <Plate t="标签" serial="Tags" bodyClass="px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
          </Plate>

          <Btn primary className="w-full">
            在原站打开 <ExternalLink size={13} />
          </Btn>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 检索 ---------------- */
function hitText(i, q) {
  if (!q) return i.summary
  const pool = [i.summary, ...i.points]
  const found = pool.find((t) => t.includes(q))
  return found || i.summary
}

function SearchPage() {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const hits = ITEMS.filter(
    (i) =>
      !q ||
      i.title.includes(q) ||
      i.summary.includes(q) ||
      i.points.some((p) => p.includes(q))
  )
  const misses = ITEMS.filter((i) => !hits.some((h) => h.id === i.id))
  return (
    <>
      <Head code="Plate 04 / Search" title="检索" sub="中文子串匹配，结果为原文片段；范围覆盖标题、摘要与要点。" />

      <Plate t="关键词" serial="Query" className="mb-4" bodyClass="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
        <div className="relative min-w-[200px] flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <Field
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0) }}
            placeholder="输入关键词，如 显存 / 碰撞 / 雾"
            className="pl-9"
          />
        </div>
        <Btn primary className="sm:ml-1">搜索 <ArrowRight size={13} /></Btn>
      </Plate>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <div className="mb-2.5 flex items-center gap-3">
            <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">命中 {pad(hits.length)} 条</span>
            <span className="ticks min-w-[50px] flex-1" aria-hidden="true" />
            <span className="micro">扫描 04 张票面</span>
          </div>

          <Plate t={'检索结果 · ' + pad(hits.length) + ' 条'} serial="Hits" bodyClass="p-2">
            {hits.length ? (
              hits.map((i, n) => (
                <div
                  key={i.id}
                  onClick={() => setSel(n)}
                  className={cn('crow items-start', sel === n && 'crow-sel')}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">
                      <span>{PLAT[i.platform]}</span>
                      <span className="h-px w-3 bg-ink/30" aria-hidden="true" />
                      <span>字幕</span>
                      <span className="ml-auto">IT {pad(i.id)}</span>
                    </div>
                    <div className="mt-1.5 font-serif text-[13.5px] leading-[1.55]">{i.title}</div>
                    <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                      <Marked text={hitText(i, q)} q={q} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="hatch-faint flex flex-col items-center justify-center gap-2 py-14">
                <span className="micro-lg bg-paper px-3 py-1">无匹配 / No Match</span>
                <span className="text-[12px] text-ink-soft">换个词试试，例如「雾」「波次」「量化」</span>
              </div>
            )}
          </Plate>

          {misses.length > 0 && (
            <>
              <div className="mb-2.5 mt-4 flex items-center gap-3">
                <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-mute">
                  未命中 {pad(misses.length)} 条
                </span>
                <span className="h-px min-w-[40px] flex-1 bg-ink/10" aria-hidden="true" />
                <span className="micro">其余票面</span>
              </div>
              <Plate t="未命中票面" serial="No Hit" bodyClass="p-2">
                {misses.map((i) => (
                  <div key={i.id} className="flex items-center gap-2.5 px-2.5 py-2 text-[12px] text-ink-mute">
                    <span className="font-mono text-[9px] tracking-[0.12em]">IT {pad(i.id)}</span>
                    <span className="h-px w-3 bg-ink/20" aria-hidden="true" />
                    <span className="truncate">{i.title}</span>
                    <span className="ml-auto shrink-0 font-mono text-[9.5px]">{i.duration}</span>
                  </div>
                ))}
              </Plate>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <Plate t="相关标签" serial="Tags" bodyClass="px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {HOT.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setQ(t); setSel(0) }}
                  className={cn('tag', q === t && 'tag-on')}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-[1.7] text-ink-mute">
              点选标签即按该词过滤，命中处会以朱线标出。
            </p>
          </Plate>

          <Plate t="最近检索" serial="Recent" bodyClass="p-2">
            {RECENT.map((r) => (
              <button
                key={r.q}
                type="button"
                onClick={() => { setQ(r.q); setSel(0) }}
                className="crow w-full border-0 px-2.5 py-2 text-left"
              >
                <span className="font-mono text-[9px] tracking-[0.12em] text-ink-mute">Q</span>
                <span className="truncate text-[12px] text-ink">{r.q}</span>
                <span className="ml-auto shrink-0 font-mono text-[9px] text-ink-mute">{r.t}</span>
              </button>
            ))}
          </Plate>

          <Plate t="检索说明" serial="Scope" bodyClass="px-4 py-3.5">
            <p className="text-[12px] leading-[1.8] text-ink-soft">
              只搜本地已入库的转写正文，不联网；不区分大小写，英文按原样子串匹配。
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="ticks flex-1" aria-hidden="true" />
              <span className="micro">Local only</span>
            </div>
          </Plate>
        </aside>
      </div>
    </>
  )
}

/* ---------------- 问答 ---------------- */
function AskPage() {
  return (
    <>
      <Head code="Plate 05 / Ask" title="问答" sub="答案只依据你的收藏，每条都带出处；找不到依据时会直说。" />
      <div className="max-w-[800px] space-y-4">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3">
            <span className={cn('ask-badge', m.role === 'ai' && 'ask-badge-ai')}>
              {m.role === 'user' ? '我' : '答'}
            </span>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Plate t={'提问 · Q ' + pad(QNO[n])} serial="Question" bodyClass="px-4 py-3">
                  <p className="text-[13.5px] leading-[1.85] text-ink">{m.text}</p>
                </Plate>
              ) : (
                <Plate
                  t={'回答 · 引用 ' + pad(m.cites.length) + ' 条'}
                  serial="Response"
                  rose={70}
                  bodyClass="px-4 py-3.5"
                >
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-4">
                      <div className="mb-2 flex items-center gap-2.5">
                        <span className="micro">出处</span>
                        <span className="h-px flex-1 bg-ink/15" aria-hidden="true" />
                      </div>
                      <div className="space-y-1.5">
                        {m.cites.map((c) => (
                          <div key={c.n} className="crow border border-ink/15 px-2.5 py-2">
                            <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center bg-ink font-mono text-[10px] text-paper">
                              {c.n}
                            </span>
                            <span className="truncate text-[12px]">{c.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute">{c.t}</span>
                            <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-mute" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex items-start gap-2.5 border border-ink/20 bg-ink/5 px-3 py-2.5">
                      <Stamp>无出处</Stamp>
                      <span className="text-[11.5px] leading-[1.75] text-ink-soft">
                        资料里没有讲到，先补一条收藏再问更准。
                      </span>
                    </div>
                  )}
                </Plate>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <Field placeholder="继续追问…" className="flex-1" />
          <Btn primary>发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */
function OverviewPage({ go }) {
  return (
    <>
      <Head
        code="Plate 06 / Overview"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn primary>导出 Markdown</Btn></>}
      />

      <Plate t="重复度刻度" serial="Scale" className="mb-4" bodyClass="flex flex-wrap items-center gap-x-7 gap-y-2.5 px-5 py-3">
        <span className="micro">重复度</span>
        {TIERS.map((t) => (
          <span key={t.lv} className="flex items-center gap-2">
            <span className="h-[12px] w-[12px] border border-ink/40" style={{ background: t.c }} aria-hidden="true" />
            <span className="text-[11.5px] text-ink-soft">{t.lv}</span>
          </span>
        ))}
        <span className="ml-auto micro">3 组 / 4 条</span>
      </Plate>

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <Plate key={g.name} t={'归纳存根 ' + pad(n + 1)} serial={'重复度 ' + t.lv} bodyClass="p-0">
              <div className="flex">
                <span className="w-[5px] shrink-0" style={{ background: t.c }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3 border-b border-ink/15 px-5 py-3">
                    <span
                      className="flex h-[21px] w-[21px] shrink-0 items-center justify-center font-mono text-[10.5px] text-paper"
                      style={{ background: t.c }}
                    >
                      {n + 1}
                    </span>
                    <h3 className="font-serif text-[15.5px] leading-snug">{g.name}</h3>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute">
                      {pad(g.ids.length)} 条
                    </span>
                  </div>
                  <div className="px-5 py-4">
                    <p className="mb-3 text-[13px] leading-[1.85] text-ink-soft">{g.one_line}</p>
                    <div className="mb-4 flex items-start gap-2.5 border border-ink/15 bg-ink/5 px-3 py-2.5">
                      <span className="shrink-0 border border-ink/30 bg-paper px-1.5 py-[1px] font-mono text-[9px] tracking-[0.12em] text-ink-soft">
                        建议
                      </span>
                      <span className="text-[12.5px] leading-[1.75] text-ink-soft">{g.why}</span>
                    </div>
                    <div>
                      {g.ids.map((id, k) => {
                        const i = ITEMS.find((x) => x.id === id)
                        return (
                          <div
                            key={id}
                            onClick={() => go('item', id)}
                            className="crow border-b border-ink/10 px-1 text-[12.5px] last:border-0"
                          >
                            <span className="w-5 shrink-0 font-mono text-[10px] text-ink-mute">{pad(k + 1)}</span>
                            <span className="shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-ink-mute">
                              {PLAT[i.platform]}
                            </span>
                            <span className="truncate">{i.title}</span>
                            <span className="ml-auto shrink-0 font-mono text-[10px] text-ink-mute">{i.duration}</span>
                            <ChevronRight size={12} className="-mr-0.5 shrink-0 text-ink-mute" />
                          </div>
                        )
                      })}
                    </div>
                  </div>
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
  return (
    <>
      <Head
        code="Plate 07 / Tasks"
        title="任务"
        sub="队列 1 个运行中，1 个失败；失败任务可单独重试，不影响已完成项。"
        acts={<Btn primary>重试失败</Btn>}
      />

      <Plate t="队列指标" serial="Queue" className="mb-4" bodyClass="flex flex-wrap items-end gap-x-9 gap-y-4 px-5 py-4">
        {[
          ['完成', '02'],
          ['运行中', '01'],
          ['失败', '01'],
        ].map(([k, v], n) => (
          <div key={k} className={cn('pr-9', n < 2 && 'border-r border-ink/15')}>
            <div className="micro mb-1.5">{k}</div>
            <div className="font-serif text-[26px] leading-none tabular-nums">{v}</div>
          </div>
        ))}
        <div className="min-w-[160px] flex-1">
          <div className="mb-1.5 flex items-center justify-between text-[10.5px] text-ink-mute">
            <span>总进度</span>
            <span className="font-mono text-seal">62%</span>
          </div>
          <Bar v={62} />
        </div>
      </Plate>

      <Plate t="任务队列 · 04" serial="Run" bodyClass="px-4">
        {TASKS.map((t, n) => (
          <div
            key={n}
            className={cn('flex items-start gap-3.5 py-3.5', n < TASKS.length - 1 && 'border-b border-ink/10')}
          >
            <span className="mt-[1px]"><StatusMark s={t.s} /></span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12.5px] text-ink">{t.n}</div>
              <div className="mt-1 flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-ink-mute">
                <span>{TASK_META[n].src}</span>
                <span className="h-px w-2 bg-ink/25" aria-hidden="true" />
                <span>{TASK_META[n].at}</span>
                <span className="hidden sm:inline">· {TASK_META[n].stage}</span>
              </div>
            </div>
            <span className="hidden shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute sm:block">
              T {pad(n + 1)}
            </span>
            <Bar v={t.p} run={t.s === 'run'} className="mt-[5px] hidden w-[128px] shrink-0 sm:block" />
            <span className="w-[74px] shrink-0 text-right font-mono text-[10.5px] text-ink-soft">{t.m}</span>
          </div>
        ))}
      </Plate>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Plate t="重试记录" serial="Retry" bodyClass="px-4 py-1.5">
          {[
            ['11-20 14:10', '抽帧 OCR · T03', '已排队'],
            ['11-20 13:02', '转写 · T04', '失败 2 次'],
            ['11-19 22:41', '同步 · T01', '成功'],
          ].map(([at, what, res], n, arr) => (
            <div
              key={at}
              className={cn('flex items-center gap-3 py-2.5 text-[11.5px]', n < arr.length - 1 && 'border-b border-ink/10')}
            >
              <span className="shrink-0 font-mono text-[9.5px] tracking-[0.1em] text-ink-mute">{at}</span>
              <span className="min-w-0 truncate text-ink-soft">{what}</span>
              <span className="ml-auto shrink-0 font-mono text-[9.5px] text-ink-mute">{res}</span>
            </div>
          ))}
        </Plate>

        <Plate t="运行环境" serial="Env" bodyClass="px-4 py-1">
          {[
            ['网关', '本机 · 已连接'],
            ['并发', '2'],
            ['上次同步', '2 小时前'],
            ['转写引擎', 'faster-whisper'],
          ].map(([k, v], n, arr) => (
            <div
              key={k}
              className={cn('flex items-center justify-between gap-3 py-2.5 text-[11.5px]', n < arr.length - 1 && 'border-b border-ink/10')}
            >
              <span className="text-ink-mute">{k}</span>
              <span className="font-mono text-[10.5px] tracking-[0.04em] text-ink-soft">{v}</span>
            </div>
          ))}
        </Plate>
      </div>

      <Plate t="备注" serial="Note" className="mt-4" bodyClass="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <Clock size={13} className="shrink-0 text-ink-soft" />
        <span className="text-[12px] leading-[1.75] text-ink-soft">重试会复用已有转写缓存，不重复消耗上游额度</span>
        <span className="ml-auto micro">Queue 04 / 04</span>
      </Plate>
    </>
  )
}

/* ---------------- 外壳 ---------------- */
export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <Rosette size={620} rings={false} ticks={false} className="absolute -right-56 -top-52 text-ochre/5" />
        <Rosette size={500} rings={false} ticks={false} className="absolute -bottom-56 -left-44 text-ink/5" />
      </div>

      <aside className="sticky top-0 h-screen w-[216px] shrink-0 px-3 py-4">
        <div className="plate flex h-[calc(100vh-32px)] flex-col">
          <span className="plate-frame" aria-hidden="true" />
          <span className="pc pc-tl" aria-hidden="true" />
          <span className="pc pc-tr" aria-hidden="true" />
          <span className="pc pc-bl" aria-hidden="true" />
          <span className="pc pc-br" aria-hidden="true" />

          <div className="flex items-center gap-2.5 px-3 pb-1 pt-3">
            <Rosette size={34} rings={false} ticks={false} className="text-ink/70" />
            <div className="min-w-0">
              <div className="font-serif text-[14px] leading-tight tracking-[0.02em]">收藏票券</div>
              <div className="micro mt-[3px]">Collection Note</div>
            </div>
          </div>
          <div className="px-2 py-1">
            <WaveArc h={8} className="opacity-90" />
          </div>

          <nav className="mt-2 flex flex-col gap-[2px] px-1.5">
            {NAV.map(({ key, label, Icon, no }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={cn('nav-item', active(key) && 'nav-item-on')}
              >
                <span className="nav-no">{no}</span>
                <Icon size={13} />
                <span className="flex-1 text-left">{label}</span>
                {active(key) && <span className="h-[5px] w-[5px] rotate-45 bg-seal" aria-hidden="true" />}
              </button>
            ))}
          </nav>

          <div className="mt-5 px-3">
            <div className="mb-2 flex items-center gap-2">
              <span className="micro">版次</span>
              <span className="h-px flex-1 bg-ink/10" aria-hidden="true" />
            </div>
            {[
              ['版本', '第一版'],
              ['印次', '二〇二六 · 十一'],
              ['校验', '04 / 04'],
            ].map(([k, v], n, arr) => (
              <div
                key={k}
                className={cn('flex items-baseline justify-between gap-2 py-1.5', n < arr.length - 1 && 'border-b border-ink/10')}
              >
                <span className="text-[10.5px] text-ink-mute">{k}</span>
                <span className="font-mono text-[9.5px] tracking-[0.06em] text-ink-soft">{v}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto px-3 pb-3">
            <div className="mb-3 h-px w-full bg-ink/15" aria-hidden="true" />
            <div className="flex items-baseline justify-between">
              <span className="micro">持有</span>
              <span className="font-serif text-[15px] leading-none">4 条</span>
            </div>
            <div className="mt-2"><Bar v={62} /></div>
            <div className="mt-1.5 flex justify-between font-mono text-[9px] tracking-[0.12em] text-ink-mute">
              <span>同步队列</span><span>62%</span>
            </div>
            <Signature className="mt-2.5 h-[22px] w-[104px] text-ink/55" />
            <div className="mt-1 flex items-center justify-between border-t border-ink/10 pt-2">
              <span className="micro">№ 000000 A</span>
              <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.12em] text-ink-mute">
                <span className="live-dot" aria-hidden="true" />在线
              </span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-6 pb-20 pt-5 lg:px-9">
        <div className="mb-5 flex items-center gap-3">
          <span className="micro hidden md:inline">Collection Note · 第一版 · 二〇二六年十一月</span>
          <span className="hidden h-px flex-1 bg-ink/15 md:block" aria-hidden="true" />
          <span className="micro">4 条 · 2 收藏夹</span>
          <span className="live-dot" aria-hidden="true" />
        </div>

        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
