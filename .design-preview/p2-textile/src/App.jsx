import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Check, Clock, Sparkles,
  Quote, ChevronRight, Hash, Scissors, Ruler, Shirt,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Cloth, StitchLine, ClothTag, Chip, Swatch, Badge, Btn, Sec, Head,
  MediaFrame, Bar, LegendItem, Quilt, Cut,
} from './components/textile.jsx'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

const PLAT = {
  bili: { label: 'B站', st: 'var(--st-r)', tilt: -1.8 },
  dy: { label: '抖音', st: 'var(--st-g)', tilt: 1.5 },
}

const pad = (n) => String(n).padStart(2, '0')

/* 提问序号（只数 user 消息）*/
const QNO = (() => { let c = 0; return ASK.map(m => (m.role === 'user' ? ++c : c)) })()

/* ---------------- 条目卡 ---------------- */

const ItemCard = ({ i, onClick }) => (
  <Cloth
    as="button"
    hov
    onClick={onClick}
    st={PLAT[i.platform].st}
    className="group flex h-full w-full flex-col gap-2.5 p-4 text-left"
  >
    <div className="flex items-center gap-2">
      <ClothTag st={PLAT[i.platform].st} tilt={PLAT[i.platform].tilt} className="text-[10.5px] font-medium text-ink">
        {PLAT[i.platform].label}
      </ClothTag>
      <span className="font-mono text-[10.5px] text-ink-soft">{i.duration}</span>
      <ArrowRight
        size={13}
        className="ml-auto -translate-x-1 text-ink-soft opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
      />
    </div>
    <div className="text-[14px] font-semibold leading-[1.55] text-ink">{i.title}</div>
    <div className="text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</div>
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {i.tags.map(t => <Chip key={t} className="text-[10.5px] text-ink-soft">{t}</Chip>)}
    </div>
    <StitchLine className="mt-auto" st={PLAT[i.platform].st} />
    <div className="flex items-center gap-2 text-[11px] text-ink-soft">
      <span>{i.author}</span>
      <span className="h-[3px] w-[3px] rounded-full bg-ink-soft/50" />
      <span className="font-mono">{i.added}</span>
      <span className="ml-auto font-mono text-[10.5px]">{i.points.length} 要点</span>
    </div>
  </Cloth>
)

/* ---------------- 总览：bento 拼布 ---------------- */

function Index({ go }) {
  const [first, ...rest] = ITEMS
  return (
    <>
      {/* HERO：一块缝出来的布面横幅，底边毛边 */}
      <Cloth weave="coarse" fray="b" st="var(--st-r)" className="mb-8">
        <div className="flex flex-col gap-8 p-7 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-3.5 flex items-center gap-3">
              <ClothTag st="var(--st-r)" tilt={-1.8} className="text-[11px] font-medium text-ink">收藏夹知识库</ClothTag>
              <span className="font-mono text-[10px] tracking-[0.18em] text-ink-soft">FAVORITES · KB</span>
            </div>
            <h1 className="text-[32px] font-semibold leading-[1.24] tracking-tight text-ink">四段收藏，一页读完</h1>
            <p className="mt-3.5 max-w-[560px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 text-[11.5px] text-ink-soft">最近同步 2 小时前</span>
            </div>
            <div className="mt-7 flex max-w-[560px] items-center gap-3">
              <StitchLine className="flex-1" st="var(--st-r)" />
              <span className="font-mono text-[10px] tracking-[0.12em] text-ink-soft">1120 × 297</span>
            </div>
          </div>
          <div className="hidden w-[252px] shrink-0 sm:block">
            <Quilt className="w-full" />
            <div className="mt-3 flex items-center justify-end gap-3">
              <Cut />
              <span className="flex items-center gap-1.5 text-[10.5px] text-ink-soft"><Ruler size={11} />拼布 6 片</span>
            </div>
          </div>
        </div>
      </Cloth>

      {/* BENTO：左侧大卡 + 右侧窄列 */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Cloth weave="fine" className="lg:flex-[2]">
          <div className="flex h-full flex-col p-5">
            <div className="mb-4 flex items-center justify-between">
              <ClothTag st="var(--st-r)" tilt={-1.5} className="text-[11px] font-medium text-ink">最近入库</ClothTag>
              <span className="font-mono text-[11px] text-ink-soft">01 / 04</span>
            </div>
            <button onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
              <MediaFrame platform={first.platform} duration={first.duration} h={208} />
              <div className="mt-4 text-[16.5px] font-semibold leading-[1.5] text-ink transition-colors duration-150 group-hover:text-stitch-r">
                {first.title}
              </div>
              <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
                {first.tags.map(t => <Chip key={t} className="text-[10.5px] text-ink-soft">{t}</Chip>)}
                <span className="ml-auto font-mono text-[10.5px] text-ink-soft">{first.author} · {first.added}</span>
              </div>
            </button>
          </div>
        </Cloth>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          {/* 拼布三格：砖红 / 靛绿 / 芥末 */}
          <Cloth weave="fine" fray="b" className="overflow-hidden">
            <div className="flex items-center justify-between px-4 pb-2.5 pt-3.5">
              <span className="text-[11px] font-semibold tracking-[0.14em] text-ink-soft">指标 · 拼布三格</span>
              <Scissors size={12} className="text-ink-soft" />
            </div>
            {[
              { k: '条目', v: '04', Icon: Hash, cls: 'patch-r wv-coarse', st: 'var(--st-r)' },
              { k: '已生成卡片', v: '04', Icon: Check, cls: 'patch-g wv-twill', st: 'var(--st-g)' },
              { k: '待处理', v: '00', Icon: Clock, cls: 'patch-y wv-fine', st: 'var(--st-y)' },
            ].map(({ k, v, Icon, cls, st }, n) => (
              <div key={k}>
                {n > 0 ? <StitchLine st="var(--ink)" o={0.5} /> : null}
                <div className={cn('flex items-center justify-between gap-3 px-4 py-3', cls)}>
                  <span className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                    <Icon size={11} style={{ color: st }} />{k}
                  </span>
                  <span className="font-mono text-[24px] font-semibold leading-none tabular-nums" style={{ color: st }}>{v}</span>
                </div>
              </div>
            ))}
          </Cloth>

          {/* 归纳摘要 */}
          <Cloth
            as="button"
            hov
            weave="coarse"
            onClick={() => go('overview')}
            className="group flex-1 text-left"
          >
            <div className="flex h-full flex-col justify-between p-4">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <ClothTag st="var(--st-g)" tilt={1.4} className="text-[11px] font-medium text-ink">归纳</ClothTag>
                  <ChevronRight size={14} className="text-ink-soft transition-all duration-150 group-hover:translate-x-0.5" />
                </div>
                <p className="text-[13px] leading-[1.8] text-ink-soft">
                  已分成 <span className="text-[19px] font-semibold text-stitch-g">3</span> 组，重复度最高的一组建议先看第 2 条。
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                {[
                  ['patch-r wv-fine', 'var(--st-r)'],
                  ['patch-g wv-twill', 'var(--st-g)'],
                  ['patch-y wv-coarse', 'var(--st-y)'],
                ].map(([cls, st], n) => (
                  <Swatch key={n} cls={cn('h-[26px] flex-1', cls)} st={st} />
                ))}
              </div>
            </div>
          </Cloth>
        </div>
      </div>

      {/* 布料图例条 */}
      <Cloth weave="fine" className="mb-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-ink-soft">布料图例</span>
          <LegendItem cls="wv-coarse" st="var(--ink)">粗麻 6px</LegendItem>
          <LegendItem cls="wv-fine" st="var(--ink)">细棉 3px</LegendItem>
          <LegendItem cls="wv-twill" st="var(--ink)">斜纹</LegendItem>
          <LegendItem cls="wv-fine patch-r" st="var(--st-r)">砖红拼布</LegendItem>
          <LegendItem cls="wv-twill patch-g" st="var(--st-g)">靛绿拼布</LegendItem>
          <LegendItem cls="wv-coarse patch-y" st="var(--st-y)">芥末拼布</LegendItem>
          <span className="flex items-center gap-2">
            <Shirt size={13} className="text-ink-soft" />
            <span className="text-[11.5px] text-ink-soft">布标 = 缝上去的洗标</span>
          </span>
          <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-soft">4 条 · 2 收藏夹</span>
        </div>
      </Cloth>

      <Sec t="其余条目" no="A-02" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 条目 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter(i => i.platform === f)
  return (
    <>
      <Head
        t="条目" code="SHEET-02 / ITEMS" sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序'}
        acts={
          <>
            <Btn small primary={f === 'all'} onClick={() => setF('all')}>全部</Btn>
            <Btn small primary={f === 'bili'} onClick={() => setF('bili')}>B站</Btn>
            <Btn small primary={f === 'dy'} onClick={() => setF('dy')}>抖音</Btn>
          </>
        }
      />
      <div className="mb-5 flex items-center gap-3">
        <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-soft">
          {f === 'all' ? 'ALL' : f.toUpperCase()} · {pad(list.length)} 条
        </span>
        <StitchLine className="w-[180px]" st="var(--st-r)" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </>
  )
}

/* ---------------- 详情 ---------------- */

function Item({ item, back }) {
  const p = PLAT[item.platform]
  return (
    <>
      <Head
        t={item.title} size={26} code={'SHEET-' + pad(item.id) + ' / DETAIL'}
        sub={item.summary} st={p.st}
        acts={<Btn onClick={back}>返回</Btn>}
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0">
          <section className="mb-9">
            <Sec t="核心要点" no="01" aside={pad(item.points.length) + ' 条'} st={p.st} />
            <ol>
              {item.points.map((pt, n) => (
                <li key={n} className="flex gap-3.5 border-b border-ink/10 py-3 last:border-0">
                  <Badge st={p.st} className="mt-[2px] h-[20px] w-[20px] shrink-0 font-mono text-[10.5px] text-ink-soft">
                    {pad(n + 1)}
                  </Badge>
                  <span className="text-[13.5px] leading-[1.8] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="可执行步骤" no="02" aside={pad(item.steps.length) + ' 步'} st={p.st} />
            <ol className="relative">
              {item.steps.map((pt, n) => (
                <li key={n} className="relative flex gap-3.5 pb-4 last:pb-0">
                  {n < item.steps.length - 1 ? (
                    <span className="absolute left-[9px] top-[24px] h-[calc(100%-24px)]">
                      <StitchLine vertical className="h-full" st="var(--ink)" />
                    </span>
                  ) : null}
                  <Badge st={p.st} className="relative mt-[1px] h-[20px] w-[20px] shrink-0 font-mono text-[10px] text-ink-soft">
                    {n + 1}
                  </Badge>
                  <span className="pt-[2px] text-[13.5px] leading-[1.75] text-ink-soft">{pt}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-9">
            <Sec t="容易踩的坑" no="03" aside={pad(item.pitfalls.length) + ' 条'} st="var(--st-y)" />
            <ul className="space-y-2.5">
              {item.pitfalls.map((pt, n) => (
                <li key={n}>
                  <Cloth weave="coarse" patch="y" st="var(--st-y)" className="flex items-start gap-2.5 px-3.5 py-2.5">
                    <AlertTriangle size={13} className="mt-[3px] shrink-0 text-stitch-r" />
                    <span className="text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                    <span className="ml-auto shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-ink-soft">PIT-{pad(n + 1)}</span>
                  </Cloth>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <Sec t="原文金句" no="04" aside={pad(item.quotes.length) + ' 条'} st={p.st} />
            {item.quotes.length ? item.quotes.map(q => (
              <figure key={q.text}>
                <Cloth weave="fine" st={p.st} className="mb-3 px-5 py-4 last:mb-0">
                  <Quote size={26} className="absolute right-4 top-3 text-ink/15" fill="currentColor" />
                  <blockquote
                    className="relative text-[14px] leading-[1.9] text-ink"
                    style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}
                  >
                    {q.text}
                  </blockquote>
                  <StitchLine className="mt-3 w-[120px]" st={p.st} />
                  <figcaption className="mt-2 font-mono text-[10.5px] text-ink-soft">— {q.t}</figcaption>
                </Cloth>
              </figure>
            )) : (
              <Cloth weave="coarse" st="var(--ink)" className="px-5 py-9 text-center">
                <span className="text-[12.5px] text-ink-soft">这条没有提取到金句</span>
              </Cloth>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Cloth weave="fine" st={p.st} className="p-2.5">
            <MediaFrame platform={item.platform} duration={item.duration} h={132} label="封面 / 代表帧" />
          </Cloth>

          <Cloth weave="fine" st={p.st}>
            <div className="px-4 py-1.5">
              {[['平台', p.label], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <div key={k} className={cn('flex justify-between gap-3 py-2.5 text-[12px]', n < arr.length - 1 && 'border-b border-ink/10')}>
                  <span className="text-ink-soft">{k}</span>
                  <span className="text-right font-mono text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Cloth>

          <Cloth weave="coarse" st={p.st}>
            <div className="px-4 py-3.5">
              <div className="mb-2.5 text-[11px] tracking-[0.12em] text-ink-soft">标签</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t, n) => (
                  <ClothTag key={t} st={p.st} tilt={n % 2 ? 1.3 : -1.5} className="text-[10.5px] text-ink-soft">{t}</ClothTag>
                ))}
              </div>
            </div>
          </Cloth>

          <a
            href="#"
            className="btn px-3.5 py-[9px] text-[12.5px]"
            style={{ '--st': p.st }}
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
      <Head t="检索" code="SHEET-03 / SEARCH" sub="中文子串匹配，结果为原文片段" />
      <div className="mb-5 flex gap-2.5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stitch-r" />
          <input
            value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词"
            className="inp w-full py-2.5 pl-9 pr-3 text-[13px]"
          />
        </div>
        <Btn primary className="px-5">搜索</Btn>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <span className="font-mono text-[10.5px] tracking-[0.12em] text-ink-soft">命中 {pad(hits.length)} 条</span>
        <StitchLine className="w-[200px]" st="var(--st-r)" />
      </div>

      <Cloth weave="fine">
        <div className="px-5">
          {hits.length ? hits.map((i, n) => (
            <div key={i.id} className={cn('py-4', n < hits.length - 1 && 'border-b border-ink/10')}>
              <div className="mb-1.5 flex items-center gap-2">
                <ClothTag st={PLAT[i.platform].st} tilt={PLAT[i.platform].tilt} className="text-[10.5px] font-medium text-ink">
                  {PLAT[i.platform].label}
                </ClothTag>
                <span className="font-mono text-[10.5px] text-ink-soft">03:12</span>
                <span className="h-[3px] w-[3px] rounded-full bg-ink-soft/50" />
                <span className="text-[10.5px] text-ink-soft">字幕</span>
                <span className="ml-auto font-mono text-[10.5px] text-ink-soft">IT-{pad(i.id)}</span>
              </div>
              <div className="text-[13.5px] font-semibold leading-[1.55] text-ink">{i.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-[1.8] text-ink-soft">
                …这一段讲<mark>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…
              </div>
            </div>
          )) : (
            <div className="py-12 text-center">
              <ClothTag st="var(--ink)" tilt={-1.5} className="text-[11.5px] text-ink-soft">没有匹配的内容</ClothTag>
            </div>
          )}
        </div>
      </Cloth>

      <Cloth weave="coarse" st="var(--ink)" className="mt-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 px-5 py-3.5">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-ink-soft">检索范围</span>
          {[['标题', 'var(--st-r)', -1.6], ['摘要', 'var(--st-g)', 1.3], ['核心要点', 'var(--st-y)', -1.2]].map(([t, st, tilt]) => (
            <ClothTag key={t} st={st} tilt={tilt} className="text-[10.5px] text-ink-soft">{t}</ClothTag>
          ))}
          <span className="text-[11.5px] text-ink-soft">中文子串匹配，不分词</span>
          <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-soft">SCOPE 03</span>
        </div>
      </Cloth>
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage() {
  return (
    <>
      <Head t="问答" code="SHEET-04 / ASK" sub="答案只依据你的收藏，每条都带出处" />
      <div className="max-w-[740px] space-y-5">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <Badge
              st={m.role === 'user' ? 'var(--ink)' : 'var(--st-r)'}
              className={cn(
                'mt-0.5 h-[28px] w-[28px] shrink-0 font-mono text-[11px] font-semibold',
                m.role === 'user' ? 'text-ink-soft' : 'text-stitch-r',
              )}
            >
              {m.role === 'user' ? 'Q' : 'A'}
            </Badge>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Cloth weave="coarse" st="var(--ink)" style={{ backgroundColor: 'var(--deep)' }}>
                  <div className="flex items-center gap-2.5 px-4 pb-2 pt-3">
                    <ClothTag st="var(--ink)" tilt={-1.6} className="font-mono text-[9.5px] tracking-[0.12em] text-ink-soft">
                      提问 Q-{pad(QNO[n])}
                    </ClothTag>
                    <StitchLine className="flex-1" st="var(--ink)" />
                  </div>
                  <p className="px-4 pb-3.5 text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </Cloth>
              ) : (
                <Cloth weave="fine" st="var(--st-r)">
                  <div className="px-4 py-3.5">
                    {m.paras.map((p, k) => (
                      <p key={k} className="mb-3 text-[13.5px] leading-[1.9] text-ink-soft last:mb-0">{p}</p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-4">
                        <div className="mb-2.5 flex items-center gap-2.5">
                          <span className="font-mono text-[9.5px] tracking-[0.14em] text-ink-soft">出处</span>
                          <StitchLine className="flex-1" st="var(--st-r)" />
                        </div>
                        <div className="space-y-2">
                          {m.cites.map(c => (
                            <div
                              key={c.n}
                              className="group flex cursor-pointer items-center gap-2.5 rounded-[3px] border border-ink/15 bg-white/40 px-3 py-2 text-[12px] transition-colors duration-150 hover:border-ink/30 hover:bg-white/70"
                            >
                              <Badge st="var(--st-r)" className="h-[18px] w-[18px] shrink-0 font-mono text-[10px] text-stitch-r">
                                {c.n}
                              </Badge>
                              <span className="truncate text-ink-soft">{c.title}</span>
                              <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-soft">{c.t}</span>
                              <ChevronRight size={12} className="-mr-1 shrink-0 text-ink-soft transition-all duration-150 group-hover:translate-x-0.5" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4">
                        <ClothTag st="var(--ink)" tilt={-1.4} className="gap-2 text-[11.5px] text-ink-soft">
                          <span className="h-[6px] w-[6px] rounded-full bg-ink-soft/60" />无出处 · 资料里没有
                        </ClothTag>
                      </div>
                    )}
                  </div>
                </Cloth>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2.5 pt-1">
          <input placeholder="继续追问…" className="inp flex-1 px-3 py-2.5 text-[13px]" />
          <Btn primary className="px-5">发送</Btn>
        </div>
      </div>
    </>
  )
}

/* ---------------- 归纳 ---------------- */

const GC = [
  { patch: 'patch-r', weave: 'coarse', st: 'var(--st-r)', cls: 'text-stitch-r', lv: '高' },
  { patch: 'patch-g', weave: 'twill', st: 'var(--st-g)', cls: 'text-stitch-g', lv: '低' },
  { patch: 'patch-y', weave: 'fine', st: 'var(--st-y)', cls: 'text-stitch-y', lv: '中' },
]

function OverviewPage() {
  return (
    <>
      <Head
        t="归纳" code="SHEET-05 / OVERVIEW"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn>重新生成</Btn><Btn>导出 Markdown</Btn></>}
      />
      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const h = GC[n % 3]
          return (
            <Cloth key={g.name} weave="fine" st={h.st} className="overflow-hidden">
              {/* 拼布标题带 */}
              <div className={cn('flex items-center gap-3 px-5 py-3', h.patch, h.weave === 'twill' ? 'wv-twill' : h.weave === 'coarse' ? 'wv-coarse' : 'wv-fine')}>
                <Badge st={h.st} className={cn('h-[21px] w-[21px] shrink-0 font-mono text-[11px] font-semibold', h.cls)}>
                  {n + 1}
                </Badge>
                <h3 className="text-[15px] font-semibold text-ink">{g.name}</h3>
                <ClothTag st={h.st} tilt={1.3} className="ml-auto font-mono text-[10px] tracking-[0.1em] text-ink-soft">
                  {pad(g.ids.length)} 条 · 重复度{h.lv}
                </ClothTag>
              </div>
              <StitchLine st={h.st} o={0.55} />

              <div className="px-5 py-4">
                <p className="mb-3.5 text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>

                <Cloth weave="fine" patch="y" st="var(--st-y)" fray="r" className="mb-4 flex gap-2.5 px-3.5 py-2.5">
                  <ClothTag st="var(--st-y)" tilt={-1.6} className="shrink-0 text-[10px] font-medium text-ink-soft">建议</ClothTag>
                  <span className="text-[12.5px] leading-[1.75] text-ink-soft">{g.why}</span>
                </Cloth>

                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <div key={id} className="flex items-center gap-2.5 border-b border-ink/10 py-2.5 text-[12.5px] last:border-0">
                      <span className="w-5 shrink-0 font-mono text-[10.5px] text-ink-soft">{pad(k + 1)}</span>
                      <ClothTag st={PLAT[i.platform].st} tilt={PLAT[i.platform].tilt} className="text-[10px] font-medium text-ink">
                        {PLAT[i.platform].label}
                      </ClothTag>
                      <span className="truncate text-ink">{i.title}</span>
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-ink-soft">{i.duration}</span>
                    </div>
                  )
                })}
              </div>
            </Cloth>
          )
        })}
      </div>
    </>
  )
}

/* ---------------- 任务 ---------------- */

const STT = {
  ok: { sw: 'wv-fine patch-g', st: 'var(--st-g)', txt: 'text-ink-soft', tone: 'ok' },
  run: { sw: 'wv-coarse patch-y', st: 'var(--st-y)', txt: 'text-stitch-y', tone: 'run' },
  fail: { sw: 'wv-twill patch-r', st: 'var(--st-r)', txt: 'text-stitch-r', tone: 'fail' },
}

function TasksPage() {
  return (
    <>
      <Head t="任务" code="SHEET-06 / TASKS" sub="队列 1 个运行中，1 个失败" acts={<Btn>重试失败</Btn>} />

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
        {[['完成', '02', STT.ok], ['运行中', '01', STT.run], ['失败', '01', STT.fail]].map(([k, v, s]) => (
          <span key={k} className="flex items-center gap-2">
            <Swatch cls={cn('h-[16px] w-[16px]', s.sw)} st={s.st} />
            <span className="text-[12px] text-ink-soft">{k}</span>
            <span className={cn('font-mono text-[13px] font-semibold', s.txt)}>{v}</span>
          </span>
        ))}
        <StitchLine className="ml-auto w-[200px]" st="var(--ink)" />
      </div>

      <Cloth weave="fine">
        <div className="px-5">
          {TASKS.map((t, n) => {
            const s = STT[t.s]
            return (
              <div key={n} className={cn('flex items-center gap-3.5 py-3.5', n < TASKS.length - 1 && 'border-b border-ink/10')}>
                <Swatch cls={cn('h-[13px] w-[13px] shrink-0', s.sw)} st={s.st} />
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
                <span className="hidden shrink-0 font-mono text-[10px] text-ink-soft sm:block">T-{pad(n + 1)}</span>
                <div className="hidden w-[128px] shrink-0 sm:block"><Bar v={t.p} tone={s.tone} /></div>
                <span className={cn('w-[74px] shrink-0 text-right font-mono text-[10.5px]', s.txt)}>{t.m}</span>
              </div>
            )
          })}
        </div>
      </Cloth>

      <Cloth weave="coarse" st="var(--ink)" className="mt-4">
        <div className="flex flex-wrap items-center gap-3 px-5 py-3.5">
          <Clock size={13} className="shrink-0 text-stitch-r" />
          <span className="text-[12.5px] leading-[1.7] text-ink-soft">失败任务可单独重试，不影响已完成项</span>
          <span className="ml-auto font-mono text-[10px] tracking-[0.12em] text-ink-soft">QUEUE 04 / 04</span>
        </div>
      </Cloth>
    </>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const active = (key) => page === key || (key === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen">
      <aside
        className="seam-r sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-ink/25 px-3 py-5"
        style={{ backgroundColor: '#d3c7b0' }}
      >
        <div className="mb-6 flex items-center gap-2.5 px-1.5">
          <span className="relative flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[4px] border border-ink/25"
            style={{ backgroundColor: 'var(--canvas)' }}>
            <span className="h-[8px] w-[8px] rounded-[1px]" style={{ backgroundColor: 'var(--st-r)' }} />
            <span aria-hidden className="absolute inset-[3px] rounded-[2px] border border-dashed border-stitch-r/50" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold tracking-tight text-ink">收藏夹知识库</span>
            <span className="block font-mono text-[9px] tracking-[0.14em] text-ink-soft">TEXTILE-KB</span>
          </span>
        </div>

        <nav className="space-y-1">
          {NAV.map(({ key, label, Icon, no }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={cn('nav-i text-[13px]', active(key) && 'nav-i-on')}
            >
              <span className={cn('font-mono text-[10px] tracking-[0.1em]', active(key) ? 'text-stitch-r' : 'text-ink-soft')}>{no}</span>
              <Icon size={14} className={active(key) ? 'text-stitch-r' : 'text-ink-soft'} />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto">
          <Cloth weave="fine" st="var(--st-r)" className="overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-[11.5px] text-ink-soft">4 条 · 2 收藏夹</span>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-stitch-g">
                <span className="h-[6px] w-[6px] rounded-full bg-stitch-g" />在线
              </span>
            </div>
            <StitchLine st="var(--st-r)" />
            <div className="flex">
              {[['布料', '亚麻'], ['缝线', '三色'], ['针脚', '4mm']].map(([k, v], n, arr) => (
                <div key={k} className={cn('min-w-0 flex-1 px-2.5 py-2', n < arr.length - 1 && 'border-r border-ink/10')}>
                  <div className="truncate font-mono text-[9px] tracking-[0.12em] text-ink-soft">{k}</div>
                  <div className="truncate text-[10.5px] text-ink">{v}</div>
                </div>
              ))}
            </div>
          </Cloth>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-20 pt-8">
        <div key={page} className="animate-rise">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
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
