import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  ExternalLink, ArrowRight, AlertTriangle, Sparkles, Quote, ChevronRight,
  ChevronLeft, Clock, Activity,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Strip, Stamp, Barcode, Scope, Meter, Btn, Field, Chip, Leader,
  BAY, PLAT, pad,
} from './components/tower.jsx'

const NAV = [
  { key: 'index', label: '总览', no: '01', Icon: LayoutDashboard },
  { key: 'items', label: '条目', no: '02', Icon: List },
  { key: 'search', label: '检索', no: '03', Icon: Search },
  { key: 'ask', label: '问答', no: '04', Icon: MessageSquare },
  { key: 'overview', label: '归纳', no: '05', Icon: Layers },
  { key: 'tasks', label: '任务', no: '06', Icon: RefreshCw },
]

const QNO = (() => { let c = 0; return ASK.map((m) => (m.role === 'user' ? ++c : c)) })()

const bayOf = (p) => (p === 'bili' ? 'steel' : 'ochre')

/* ---------------- 通用件 ---------------- */

function PageHead({ code, title, sub, acts }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line2 pb-3.5">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="h-[7px] w-[7px] shrink-0 bg-sig" />
          <span className="mono-label">{code}</span>
        </div>
        <h1 className="mt-1.5 text-[30px] font-bold leading-[1.2] tracking-[-0.025em] text-ink">{title}</h1>
        {sub && <p className="mt-1.5 text-[12.5px] leading-[1.7] text-soft">{sub}</p>}
      </div>
      {acts && <div className="flex flex-wrap items-center gap-2.5 pb-1">{acts}</div>}
    </div>
  )
}

function TowerMark() {
  return (
    <span className="relative flex h-[30px] w-[30px] shrink-0 items-center justify-center border border-[#3A464B] bg-[#1B2227]">
      <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" aria-hidden="true">
        <circle cx="12" cy="10.5" r="6.6" fill="none" stroke="#8FA3A0" strokeWidth="1.1" />
        <circle cx="12" cy="10.5" r="3" fill="none" stroke="#8FA3A0" strokeWidth="1.1" />
        <line x1="12" y1="4" x2="12" y2="17" stroke="#8FA3A0" strokeWidth="0.9" opacity=".65" />
        <line x1="5.4" y1="10.5" x2="18.6" y2="10.5" stroke="#8FA3A0" strokeWidth="0.9" opacity=".65" />
        <path d="M9.2 17.2 L7.3 21 M14.8 17.2 L16.7 21" stroke="#BE3A1B" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="12" cy="10.5" r="1.5" fill="#BE3A1B" />
      </svg>
    </span>
  )
}

function ItemCard({ i, onClick }) {
  return (
    <Strip
      as="button"
      type="button"
      onClick={onClick}
      className="stripwrap-act h-full text-left"
      blind={bayOf(i.platform)}
      code={'IT-' + pad(i.id) + ' · ' + PLAT[i.platform]}
      right={<Barcode seed={i.id} bars={13} />}
      bodyClass="flex h-full flex-col gap-2.5 px-4 py-3.5"
    >
      <div className="flex items-center gap-2 text-mute">
        <span className="mono-xs">{i.duration}</span>
        <Leader />
        <span className="mono-xs">{pad(i.points.length)} 要点</span>
        <ArrowRight size={12} className="act-arrow" />
      </div>
      <h3 className="text-[14px] font-bold leading-[1.55] tracking-[-0.01em] text-ink">{i.title}</h3>
      <p className="text-[12.5px] leading-[1.8] text-soft">{i.summary}</p>
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {i.tags.map((t) => <Chip key={t}>{t}</Chip>)}
      </div>
      <div className="mt-auto flex items-center gap-2 pt-2.5 text-mute">
        <span className="mono-xs">{i.author}</span>
        <span className="h-[3px] w-[3px] bg-line2" />
        <span className="mono-xs">{i.added}</span>
      </div>
    </Strip>
  )
}

/* ---------------- 01 总览 ---------------- */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  return (
    <div className="page-in">
      <Strip
        blind="sig"
        code="TW-00 · INDEX / 总览"
        right={<Barcode seed="console" bars={18} />}
        stamp="INDEXED"
        stampTone="ink"
        className="mb-4"
        bodyClass="p-0"
      >
        <div className="flex flex-col gap-7 px-6 py-6 sm:flex-row sm:items-stretch">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-[7px] w-[7px] bg-sig" />
              <span className="mono-label">收藏夹知识库 · TOWER LOG 2026</span>
            </div>
            <h1 className="text-[36px] font-bold leading-[1.18] tracking-[-0.03em] text-ink">四段收藏，一页读完</h1>
            <p className="mt-3.5 max-w-[560px] text-[13px] leading-[1.85] text-soft">
              每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳<ArrowRight size={13} /></Btn>
              <span className="mono-xs ml-1 text-mute">最近同步 2 小时前</span>
            </div>
            <div className="mt-7 flex items-end gap-2">
              {ITEMS.map((it, n) => (
                <span key={it.id} className="flex flex-1 flex-col gap-1.5">
                  <span
                    className="h-[3px] w-full"
                    style={{ background: BAY[bayOf(it.platform)], opacity: 1 - n * 0.16 }}
                  />
                  <span className="mono-xs text-[9.5px] tracking-[0.08em] text-mute">IT-{pad(it.id)}</span>
                </span>
              ))}
              <span className="mono-xs mb-[3px] ml-1 shrink-0 text-ink">
                <span className="text-sig">04</span> / 04 已索引
              </span>
            </div>
          </div>
          <div className="hidden w-[236px] shrink-0 sm:block">
            <Scope seed="console" h={152} label="TOWER 01" right="040°" read="CLR · RWY 04" />
            <div className="mt-2 flex items-center justify-between">
              <span className="mono-label">GATE</span>
              <span className="mono-xs text-soft">2026-11-20 14:02</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line bg-face2/60 px-6 py-2">
          <span className="mono-label">STATUS</span>
          <span className="mono-xs text-soft">4 条已入库</span>
          <span className="h-[3px] w-[3px] bg-line2" />
          <span className="mono-xs text-soft">2 个收藏夹</span>
          <span className="h-[3px] w-[3px] bg-line2" />
          <span className="mono-xs text-soft">网关在线</span>
          <span className="mono-xs ml-auto text-mute">STRIP 001 — 004</span>
        </div>
      </Strip>

      {/* bento：大卡 + 窄列 */}
      <div className="mb-4 flex flex-col gap-4 lg:flex-row">
        <Strip
          blind="ink"
          code="LATEST · 01 / 04"
          stamp="CLEARED"
          right={<Barcode seed="latest" bars={16} />}
          className="lg:flex-[2]"
          bodyClass="flex flex-col p-5"
        >
          <button type="button" onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <Scope
              seed={first.id + 'a'}
              h={198}
              label={'REPLAY · ' + first.duration}
              right={PLAT[first.platform]}
              read={first.added}
            />
            <div className="mt-4 flex items-baseline gap-2.5">
              <h2 className="text-[19px] font-bold leading-[1.45] tracking-[-0.02em] text-ink transition-colors duration-150 group-hover:text-sig">{first.title}</h2>
              <ArrowRight size={15} className="act-arrow mt-1 shrink-0 text-soft" />
            </div>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-soft">{first.summary}</p>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {first.tags.map((t) => <Chip key={t}>{t}</Chip>)}
              <span className="mono-xs ml-auto text-mute">{first.author} · {first.points.length} 要点</span>
            </div>
          </button>
        </Strip>

        <div className="flex flex-col gap-4 lg:w-[320px] lg:shrink-0">
          <Strip blind="slate" code="METRICS / 指标" bodyClass="px-4 py-3">
            {[['条目', '04'], ['已生成卡片', '04'], ['待处理', '00']].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex items-center gap-2.5 py-2.5', n < arr.length - 1 && 'border-b border-line')}>
                <span className="shrink-0 text-[12px] text-soft">{k}</span>
                <Leader />
                <span className={cn('mono-num shrink-0 text-[22px] font-bold', v === '00' ? 'text-mute' : 'text-ink')}>{v}</span>
              </div>
            ))}
            <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
              <span className="mono-label shrink-0">QUEUE</span>
              <Meter v={62} className="flex-1" />
              <span className="mono-xs shrink-0 text-ink">62%</span>
            </div>
          </Strip>

          <Strip
            as="button"
            type="button"
            onClick={() => go('overview')}
            className="stripwrap-act flex-1 text-left"
            blind="steel"
            code="GROUPS / 归纳"
            right={<ChevronRight size={14} className="act-arrow" />}
            bodyClass="flex h-full flex-col justify-between px-4 py-3.5"
          >
            <div>
              <div className="flex items-baseline gap-2">
                <span className="mono-num text-[34px] font-bold text-sig">3</span>
                <span className="text-[12.5px] leading-[1.6] text-soft">组自动归纳</span>
              </div>
              <p className="mt-2 text-[12.5px] leading-[1.8] text-soft">
                重复度最高的一组建议先看第 <span className="mono-xs text-ink">02</span> 条。
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              {[['高', 'sig'], ['中', 'steel'], ['低', 'ash']].map(([lab, b]) => (
                <span key={lab} className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="h-[4px] w-full" style={{ background: BAY[b] }} />
                  <span className="mono-xs text-[9.5px] text-mute">重复度 {lab}</span>
                </span>
              ))}
            </div>
          </Strip>
        </div>
      </div>

      <Strip blind="ash" code="LEGEND / 图例" className="mb-5" bodyClass="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-2.5">
        <span className="flex items-center gap-2 text-[12px] text-soft">
          <span className="h-[9px] w-[9px] border border-line2 bg-ink" />已入库条目
        </span>
        <span className="flex items-center gap-2 text-[12px] text-soft">
          <span className="h-[9px] w-[9px] border border-line2 bg-face" />占位 / 未处理
        </span>
        <span className="flex items-center gap-2 text-[12px] text-soft">
          <span className="h-[9px] w-[9px] border border-line2 bg-sigsoft" />当前选中
        </span>
        <span className="flex items-center gap-2 text-[12px] text-soft">
          <span className="h-[9px] w-[9px] border border-sig bg-sig" />运行中
        </span>
        <span className="mono-xs ml-auto text-mute">4 条 · 2 收藏夹 · 网关在线</span>
      </Strip>

      <div className="mb-3 flex items-center gap-3">
        <span className="mono-label shrink-0">A-02 / 其余条目</span>
        <span className="mb-2 h-px flex-1 bg-line2" />
        <span className="shrink-0 text-[11.5px] text-mute">点击进入详情</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </div>
  )
}

/* ---------------- 02 条目 ---------------- */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const Tab = ({ k, label }) => (
    <button type="button" onClick={() => setF(k)} className={cn('ftab', f === k && 'ftab-on')}>
      {label}
      <span className={cn('mono-xs text-[10px]', f === k ? 'text-sig' : 'text-mute')}>
        {k === 'all' ? ITEMS.length : ITEMS.filter((i) => i.platform === k).length}
      </span>
    </button>
  )
  return (
    <div className="page-in">
      <PageHead
        code="SHEET 02 / ITEMS"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序。每条都是一张带要点的进程单。'}
        acts={<Btn small onClick={() => setF('all')}>重置筛选</Btn>}
      />
      <Strip blind="slate" code="BAY FILTER / 来源" className="mb-5" bodyClass="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <span className="mono-label mr-1 shrink-0">来源</span>
        <Tab k="all" label="全部" />
        <Tab k="bili" label="B站" />
        <Tab k="dy" label="抖音" />
        <span className="mono-xs ml-auto text-mute">{pad(list.length)} / {pad(ITEMS.length)} 条</span>
      </Strip>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </div>
    </div>
  )
}

/* ---------------- 03 详情 ---------------- */

function Item({ item, back }) {
  return (
    <div className="page-in">
      <button
        type="button"
        onClick={back}
        className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] text-mute transition-colors duration-150 hover:text-ink"
      >
        <ChevronLeft size={13} />返回条目
      </button>

      <Strip
        blind="sig"
        code={'IT-' + pad(item.id) + ' · DETAIL / 详情'}
        right={<Barcode seed={item.id + 'd'} bars={18} />}
        stamp="ON FILE"
        className="mb-5"
        bodyClass="px-6 py-5"
      >
        <div className="flex flex-wrap gap-x-7 gap-y-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono-xs border border-line bg-face2 px-1.5 py-[2px] text-soft">{PLAT[item.platform]}</span>
              <span className="mono-xs text-mute">{item.added}</span>
              <span className="h-[3px] w-[3px] bg-line2" />
              <span className="mono-xs text-mute">{item.duration}</span>
            </div>
            <h1 className="mt-2.5 max-w-[640px] text-[27px] font-bold leading-[1.32] tracking-[-0.025em] text-ink">{item.title}</h1>
            <p className="mt-2 max-w-[600px] text-[13px] leading-[1.85] text-soft">{item.summary}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Chip key={t}>{t}</Chip>)}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-mute">
              <span className="mono-xs">{pad(item.points.length)} 条要点</span>
              <span className="h-[3px] w-[3px] bg-line2" />
              <span className="mono-xs">{pad(item.steps.length)} 个步骤</span>
              <span className="h-[3px] w-[3px] bg-line2" />
              <span className="mono-xs">{pad(item.pitfalls.length)} 个坑</span>
              <span className="mono-xs ml-auto">已索引 · 卡片已生成</span>
            </div>
          </div>
          <div className="w-full shrink-0 border-t border-line pt-3 sm:w-[228px] sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <div className="mono-label mb-1">STRIP DATA / 记录</div>
            {[['平台', PLAT[item.platform]], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
              <div key={k} className={cn('flex items-center gap-2 py-2', n < arr.length - 1 && 'border-b border-line')}>
                <span className="shrink-0 text-[12px] text-mute">{k}</span>
                <Leader />
                <span className="mono-xs shrink-0 text-right text-soft">{v}</span>
              </div>
            ))}
            <div className="mt-2 flex items-center justify-between">
              <span className="mono-xs text-[9.5px] tracking-[0.14em] text-mute">HASH</span>
              <Barcode seed={item.id} bars={22} />
            </div>
          </div>
        </div>
      </Strip>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0 space-y-5">
          <section>
            <div className="mb-2.5 flex items-center gap-3">
              <span className="mono-label shrink-0">SEC 01</span>
              <h2 className="shrink-0 text-[14.5px] font-bold leading-none tracking-[-0.01em] text-ink">核心要点</h2>
              <span className="mb-2 h-px flex-1 bg-line2" />
              <span className="mono-xs shrink-0 text-mute">{pad(item.points.length)} 条</span>
            </div>
            <Strip blind="steel" code="POINTS" bodyClass="px-4 py-1" perf={false}>
              {item.points.map((pt, n) => (
                <div key={n} className={cn('flex gap-3.5 py-3', n < item.points.length - 1 && 'border-b border-line')}>
                  <span className="mono-num mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-line2 bg-face2 text-[11px] font-bold text-soft">
                    {pad(n + 1)}
                  </span>
                  <span className="text-[13px] leading-[1.85] text-soft">{pt}</span>
                </div>
              ))}
            </Strip>
          </section>

          <section>
            <div className="mb-2.5 flex items-center gap-3">
              <span className="mono-label shrink-0">SEC 02</span>
              <h2 className="shrink-0 text-[14.5px] font-bold leading-none tracking-[-0.01em] text-ink">可执行步骤</h2>
              <span className="mb-2 h-px flex-1 bg-line2" />
              <span className="mono-xs shrink-0 text-mute">{pad(item.steps.length)} 步</span>
            </div>
            <Strip blind="ink" code="PROCEDURE" bodyClass="px-4 py-1.5" perf={false}>
              <ol>
                {item.steps.map((s, n) => (
                  <li key={n} className="relative flex gap-3.5 py-2.5">
                    {n < item.steps.length - 1 && (
                      <span aria-hidden="true" className="absolute left-[10px] top-[30px] h-[calc(100%-24px)] w-px bg-line2" />
                    )}
                    <span className="relative z-[1] mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-line2 bg-face text-[11px] font-bold text-ink">
                      {n + 1}
                    </span>
                    <span className="pt-[2px] text-[13px] leading-[1.75] text-soft">{s}</span>
                  </li>
                ))}
              </ol>
            </Strip>
          </section>

          <section>
            <div className="mb-2.5 flex items-center gap-3">
              <span className="mono-label shrink-0">SEC 03</span>
              <h2 className="shrink-0 text-[14.5px] font-bold leading-none tracking-[-0.01em] text-ink">容易踩的坑</h2>
              <span className="mb-2 h-px flex-1 bg-line2" />
              <span className="mono-xs shrink-0 text-mute">{pad(item.pitfalls.length)} 条</span>
            </div>
            <div className="space-y-2.5">
              {item.pitfalls.map((p, n) => (
                <div key={n} className="relative flex items-start gap-2.5 border border-line bg-face px-3.5 py-2.5 transition-colors duration-150 hover:border-line2 hover:bg-face2">
                  <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-[3px] bg-ink" />
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-sig" />
                  <span className="text-[12.5px] leading-[1.8] text-soft">{p}</span>
                  <span className="mono-xs ml-auto shrink-0 text-[10px] tracking-[0.12em] text-mute">PIT-{pad(n + 1)}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-2.5 flex items-center gap-3">
              <span className="mono-label shrink-0">SEC 04</span>
              <h2 className="shrink-0 text-[14.5px] font-bold leading-none tracking-[-0.01em] text-ink">原文金句</h2>
              <span className="mb-2 h-px flex-1 bg-line2" />
              <span className="mono-xs shrink-0 text-mute">{pad(item.quotes.length)} 条</span>
            </div>
            {item.quotes.length ? (
              <div className="space-y-3">
                {item.quotes.map((q) => (
                  <Strip key={q.text} blind="sig" code="EXCERPT" bodyClass="relative px-5 py-4" perf={false}>
                    <Quote size={24} className="absolute right-4 top-3 text-line" fill="currentColor" />
                    <blockquote className="relative pr-8 font-serif text-[14.5px] leading-[1.95] text-ink">{q.text}</blockquote>
                    <div className="relative mt-2 flex items-center gap-2">
                      <span className="h-px w-5 bg-line2" />
                      <span className="mono-xs text-mute">{q.t}</span>
                    </div>
                  </Strip>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 border border-dashed border-line2 bg-face2/50 px-5 py-6">
                <span className="mono-xs tracking-[0.14em] text-mute">NO QUOTE</span>
                <span className="h-px flex-1 bg-line" />
                <span className="text-[12px] text-mute">这条没有可引用的原句</span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Strip blind="slate" code="PREVIEW / 封面" bodyClass="p-2.5">
            <Scope seed={item.id} h={132} label={'IT-' + pad(item.id)} right={PLAT[item.platform]} read={item.duration} />
          </Strip>

          <Strip blind="steel" code="TAGS / 标签" bodyClass="px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((t) => <Chip key={t}>{t}</Chip>)}
            </div>
          </Strip>

          <a href="#" className="btn w-full justify-center">
            在原站打开 <ExternalLink size={12} />
          </a>

          <div className="flex items-center gap-2 border border-line bg-face2/70 px-3 py-2">
            <Clock size={12} className="shrink-0 text-mute" />
            <span className="text-[11.5px] leading-[1.6] text-soft">上次同步 2 小时前</span>
            <span className="mono-xs ml-auto text-[10px] text-mute">SYNC OK</span>
          </div>
        </aside>
      </div>
    </div>
  )
}

/* ---------------- 04 检索 ---------------- */

function pickExcerpt(item, key) {
  if (!key) return { text: item.summary, where: '摘要' }
  const fields = [['标题', item.title], ['摘要', item.summary]].concat(item.points.map((p) => ['要点', p]))
  const hit = fields.find((f) => f[1].includes(key))
  if (!hit) return { text: item.summary, where: '摘要' }
  const src = hit[1]
  const at = src.indexOf(key)
  const start = Math.max(0, at - 14)
  const end = Math.min(src.length, at + 40)
  return {
    text: (start > 0 ? '…' : '') + src.slice(start, end) + (end < src.length ? '…' : ''),
    where: hit[0],
  }
}

function Highlight({ text, q }) {
  if (!q) return <>{text}</>
  const parts = text.split(q)
  return (
    <>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p}
          {i < parts.length - 1 && <mark className="mx-[1px] bg-sigsoft px-1 text-ink">{q}</mark>}
        </React.Fragment>
      ))}
    </>
  )
}

function SearchPage({ go }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const key = q.trim()
  const hits = key
    ? ITEMS.filter((i) => i.title.includes(key) || i.summary.includes(key) || i.points.some((p) => p.includes(key)))
    : ITEMS
  const quick = ['显存', '塔防', 'Three.js', 'NPC']
  return (
    <div className="page-in">
      <PageHead code="SHEET 03 / SEARCH" title="检索" sub="中文子串匹配，结果为原文片段，不做语义改写。" />

      <Strip blind="sig" code="QUERY / 查找" className="mb-4" bodyClass="flex flex-wrap items-center gap-2.5 px-4 py-3">
        <Search size={14} className="shrink-0 text-ink" />
        <div className="min-w-[200px] flex-1">
          <Field
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="输入关键词，例如 显存 / 塔防 / 渲染"
            aria-label="检索关键词"
          />
        </div>
        <Btn primary className="shrink-0">检索</Btn>
        <span className="mono-label w-full sm:ml-auto sm:w-auto">范围：标题 + 摘要 + 要点</span>
      </Strip>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="mono-label mr-1">常用</span>
        {quick.map((k) => (
          <button key={k} type="button" onClick={() => setQ(k)} className={cn('ftab', q === k && 'ftab-on')}>
            {k}
          </button>
        ))}
        {q && (
          <button type="button" onClick={() => setQ('')} className="ftab ml-1 text-mute">
            清除
          </button>
        )}
        <span className="mono-xs ml-auto text-mute">
          命中 <span className="text-ink">{pad(hits.length)}</span> 条 / 共 {pad(ITEMS.length)} 条
        </span>
      </div>

      <Strip blind="slate" code="RESULTS / 检索结果" right={<Barcode seed="results" bars={14} />} bodyClass="p-2">
        {hits.length ? (
          <div className="space-y-1">
            {hits.map((i, n) => {
              const ex = pickExcerpt(i, key)
              return (
                <button
                  key={i.id}
                  type="button"
                  onClick={() => setSel(n)}
                  onDoubleClick={() => go('item', i.id)}
                  className={cn('resrow', sel === n && 'resrow-on')}
                >
                  <span className="resrow-bay" aria-hidden="true" />
                  <span className="mb-1.5 flex flex-wrap items-center gap-2 text-mute">
                    <span className="mono-xs">{PLAT[i.platform]}</span>
                    <span className="h-[3px] w-[3px] bg-line2" />
                    <span className="mono-xs">{i.duration}</span>
                    <span className="h-[3px] w-[3px] bg-line2" />
                    <span className="mono-xs">{key ? ex.where + '命中' : '摘要'}</span>
                    <span className="mono-xs ml-auto">IT-{pad(i.id)}</span>
                  </span>
                  <span className="block text-[13.5px] font-bold leading-[1.55] text-ink">{i.title}</span>
                  <span className="mt-1 block text-[12.5px] leading-[1.8] text-soft">
                    <Highlight text={ex.text} q={key} />
                  </span>
                  <span className="mt-1.5 flex items-center gap-2 text-mute">
                    <span className="mono-xs">{i.author}</span>
                    <span className="h-px w-3 bg-line2" />
                    <span className="mono-xs">双击进入详情</span>
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-5 py-14">
            <span className="stamp stamp-sig">NO MATCH</span>
            <p className="mt-2 text-[12.5px] text-soft">没有匹配的条目，换个关键词试试「渲染」或「塔防」。</p>
          </div>
        )}
      </Strip>
    </div>
  )
}

/* ---------------- 05 问答 ---------------- */

function CiteText({ text }) {
  const parts = text.split(/(\[\d\])/g)
  return (
    <>
      {parts.map((p, i) =>
        /^\[\d\]$/.test(p) ? (
          <sup key={i} className="mono-num ml-[1px] text-[10px] text-sig">{p}</sup>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

function AskPage() {
  return (
    <div className="page-in">
      <PageHead
        code="SHEET 04 / ASK"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处；资料里没有就直说没有。"
        acts={<Stamp tone="ink">GROUNDED</Stamp>}
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0 space-y-4">
        {ASK.map((m, n) => (
          <div key={n} className="flex gap-3.5">
            <span
              className={cn(
                'mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center border text-[11px] font-bold',
                m.role === 'user' ? 'border-line2 bg-face2 text-soft' : 'border-ink bg-ink text-face',
              )}
            >
              {m.role === 'user' ? '我' : 'AI'}
            </span>
            <div className="min-w-0 flex-1">
              {m.role === 'user' ? (
                <Strip tone="tint" blind="slate" code={'Q-' + pad(QNO[n]) + ' · 提问'} bodyClass="px-4 py-3">
                  <p className="text-[13.5px] leading-[1.8] text-ink">{m.text}</p>
                </Strip>
              ) : (
                <Strip blind="sig" code={'A-' + pad(n) + ' · 回答 · 引用 ' + pad(m.cites.length) + ' 条'} bodyClass="px-4 py-3.5">
                  {m.paras.map((p, k) => (
                    <p key={k} className="mb-3 text-[13px] leading-[1.95] text-soft last:mb-0">
                      <CiteText text={p} />
                    </p>
                  ))}
                  {m.cites.length > 0 ? (
                    <div className="mt-3.5 border-t border-line pt-3">
                      <div className="mono-label mb-2">· 出处 / REFERENCES</div>
                      <div className="space-y-1.5">
                        {m.cites.map((c) => (
                          <button
                            key={c.n}
                            type="button"
                            className="group flex w-full items-center gap-2.5 border border-line bg-face px-3 py-2 text-left transition-all duration-150 hover:-translate-y-px hover:border-line2 hover:bg-face2"
                          >
                            <span className="mono-num flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-sig bg-sigsoft text-[10px] font-bold text-sig">
                              {c.n}
                            </span>
                            <span className="truncate text-[12.5px] text-ink">{c.title}</span>
                            <span className="mono-xs ml-auto shrink-0 text-mute">{c.t}</span>
                            <ChevronRight size={12} className="shrink-0 text-mute transition-transform duration-150 group-hover:translate-x-0.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3.5 flex items-center gap-2 border border-dashed border-line2 bg-face2/60 px-3 py-2">
                      <Stamp tone="sig">NO SOURCE</Stamp>
                      <span className="text-[12px] leading-[1.7] text-soft">资料里没有依据，不做猜测</span>
                    </div>
                  )}
                </Strip>
              )}
            </div>
          </div>
        ))}

        <Strip blind="ash" code="COMPOSER / 继续追问" bodyClass="flex items-center gap-2.5 px-4 py-3">
          <Field placeholder="继续追问…" aria-label="继续追问" />
          <Btn primary className="shrink-0">发送<ArrowRight size={13} /></Btn>
        </Strip>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Strip blind="ink" code="EVIDENCE / 依据" bodyClass="px-4 py-3">
            <div className="mono-label mb-2">本次回答引用</div>
            <div className="space-y-1.5">
              {ASK[1].cites.map((c) => (
                <div key={c.n} className="flex items-center gap-2 border-b border-line/70 pb-1.5 last:border-0 last:pb-0">
                  <span className="mono-num flex h-[17px] w-[17px] shrink-0 items-center justify-center border border-line2 bg-face2 text-[10px] font-bold text-soft">{c.n}</span>
                  <span className="truncate text-[12px] text-soft">{c.title}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-line pt-2.5">
              <span className="mono-label">覆盖条目</span>
              <span className="h-px flex-1 bg-line" />
              <span className="mono-xs text-ink">02 / 04</span>
            </div>
          </Strip>

          <Strip blind="steel" code="ASK TIPS / 追问建议" bodyClass="px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {['波次数值怎么配', '碰撞写在哪一步', '显存不够怎么办'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className="border border-line bg-face px-2 py-1 text-[11.5px] leading-[1.6] text-soft transition-colors duration-150 hover:border-line2 hover:bg-face2 hover:text-ink"
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-[11.5px] leading-[1.75] text-mute">只在已收藏的 4 条里检索，不联网补充。</p>
          </Strip>

          <Strip blind="ash" code="SCOPE / 依据范围" bodyClass="px-4 py-3">
            <div className="mono-xs space-y-1.5 text-soft">
              <div className="flex justify-between gap-2"><span className="text-mute">语料</span><span>4 条卡片</span></div>
              <div className="flex justify-between gap-2"><span className="text-mute">字段</span><span>摘要 + 要点</span></div>
              <div className="flex justify-between gap-2"><span className="text-mute">引用策略</span><span>逐句标注</span></div>
            </div>
          </Strip>
        </aside>
      </div>
    </div>
  )
}

/* ---------------- 06 归纳 ---------------- */

const TIERS = [
  { key: 'sig', lv: '高' },
  { key: 'steel', lv: '中' },
  { key: 'ash', lv: '低' },
]

function OverviewPage({ go }) {
  return (
    <div className="page-in">
      <PageHead
        code="SHEET 05 / OVERVIEW"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        acts={<><Btn small>重新生成</Btn><Btn small primary>导出 Markdown</Btn></>}
      />

      <Strip blind="slate" code="TIERS / 重复度档位" className="mb-4" bodyClass="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-2.5">
        {TIERS.map((t) => (
          <span key={t.key} className="flex items-center gap-2">
            <span className="h-[9px] w-[9px]" style={{ background: BAY[t.key] }} />
            <span className="text-[12px] text-soft">重复度 {t.lv}</span>
          </span>
        ))}
        <span className="mono-xs ml-auto text-mute">{pad(GROUPS.length)} 组 / {pad(ITEMS.length)} 条</span>
      </Strip>

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const t = TIERS[n % 3]
          return (
            <Strip
              key={g.name}
              blind={t.key}
              code={'GROUP ' + pad(n + 1) + ' · 重复度 ' + t.lv}
              right={<Barcode seed={g.name} bars={14} />}
              bodyClass="px-5 py-4"
            >
              <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                <span
                  className="mono-num mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center border border-line2 text-[11px] font-bold text-face"
                  style={{ background: BAY[t.key] }}
                >
                  {n + 1}
                </span>
                <h2 className="min-w-0 flex-1 text-[16px] font-bold leading-[1.5] tracking-[-0.015em] text-ink">{g.name}</h2>
                <span className="mono-xs shrink-0 text-mute">{pad(g.ids.length)} 条</span>
              </div>
              <p className="mt-2 text-[12.5px] leading-[1.85] text-soft">{g.one_line}</p>

              <div className="mt-3 flex items-start gap-2.5 border border-line bg-face2/70 px-3 py-2.5">
                <span className="mono-xs mt-[2px] shrink-0 border border-line2 bg-face px-1.5 py-[1px] text-[10px] tracking-[0.12em] text-soft">建议</span>
                <span className="text-[12.5px] leading-[1.75] text-soft">{g.why}</span>
              </div>

              <div className="mt-3 border-t border-line pt-1">
                {g.ids.map((id, k) => {
                  const it = ITEMS.find((x) => x.id === id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => go('item', id)}
                      className="group flex w-full items-center gap-2.5 border-b border-line/70 py-2.5 text-left transition-colors duration-150 last:border-0 hover:bg-face2"
                    >
                      <span className="mono-xs w-5 shrink-0 text-mute">{pad(k + 1)}</span>
                      <span className="mono-xs shrink-0 border border-line bg-face2 px-1.5 py-[1px] text-[10px] text-soft">{PLAT[it.platform]}</span>
                      <span className="truncate text-[12.5px] text-soft transition-colors duration-150 group-hover:text-ink">{it.title}</span>
                      <span className="mono-xs ml-auto shrink-0 text-mute">{it.duration}</span>
                      <ChevronRight size={12} className="shrink-0 text-mute transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  )
                })}
              </div>
            </Strip>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- 07 任务 ---------------- */

const T_MARK = { ok: 'DONE', run: 'RUN', fail: 'FAIL' }

const LOG = [
  ['14:02', '同步完成', 'B站收藏夹「AI 相关」· 4 条'],
  ['13:58', '转写完成', '用 Three.js 纯代码渲染薄雾电车街角'],
  ['13:41', '抽帧 62%', 'AI 做塔防游戏 · worker-2'],
  ['13:20', 'asr_failed', '转写 某条无音轨内容 · 无音轨'],
  ['13:05', '索引完成', '4 条卡片已写入本地库'],
]

function TasksPage() {
  return (
    <div className="page-in">
      <PageHead
        code="SHEET 06 / TASKS"
        title="任务"
        sub="队列 1 个运行中，1 个失败；失败项可单独重试。"
        acts={<Btn primary><RefreshCw size={12} />重试失败</Btn>}
      />

      <Strip blind="slate" code="QUEUE / 队列概览" className="mb-4" bodyClass="flex flex-wrap items-center gap-x-7 gap-y-3 px-5 py-3">
        {[['完成', '02', 'ink'], ['运行中', '01', 'sig'], ['失败', '01', 'mute']].map(([k, v, tone]) => (
          <div key={k} className="flex items-baseline gap-2">
            <span className={cn('mono-num text-[24px] font-bold', tone === 'sig' ? 'text-sig' : tone === 'mute' ? 'text-mute' : 'text-ink')}>{v}</span>
            <span className="text-[12px] text-soft">{k}</span>
          </div>
        ))}
        <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
          <span className="mono-label shrink-0">总进度</span>
          <Meter v={62} tone="sig" className="flex-1" />
          <span className="mono-xs shrink-0 text-ink">62%</span>
        </div>
      </Strip>

      <Strip blind="sig" code="TASK QUEUE · 04" right={<Barcode seed="queue" bars={16} />} bodyClass="px-4 py-1">
        {TASKS.map((t, n) => (
          <div
            key={n}
            className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 py-3.5', n < TASKS.length - 1 && 'border-b border-line')}
          >
            <span
              className={cn(
                'mono-xs flex h-[20px] w-[46px] shrink-0 items-center justify-center border text-[10px] tracking-[0.1em]',
                t.s === 'ok' && 'border-line2 bg-face2 text-soft',
                t.s === 'run' && 'border-sig bg-sigsoft text-sig',
                t.s === 'fail' && 'border-dashed border-line2 bg-face text-mute',
              )}
            >
              {T_MARK[t.s]}
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{t.n}</span>
            <span className="mono-xs hidden shrink-0 text-[10px] text-mute sm:block">T-{pad(n + 1)}</span>
            <span className="hidden w-[126px] shrink-0 sm:block">
              <Meter v={t.p} tone={t.s === 'run' ? 'sig' : 'ink'} />
            </span>
            <span className={cn('mono-xs w-[74px] shrink-0 text-right', t.s === 'fail' ? 'text-mute' : 'text-soft')}>
              {t.m}
            </span>
          </div>
        ))}
      </Strip>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Strip blind="steel" code="LOG / 最近执行" bodyClass="px-4 py-1">
          {LOG.map(([time, kind, what], n) => (
            <div key={n} className={cn('flex items-center gap-3 py-2.5', n < LOG.length - 1 && 'border-b border-line/70')}>
              <span className="mono-xs shrink-0 text-mute">{time}</span>
              <span
                className={cn(
                  'mono-xs shrink-0 border px-1.5 py-[1px] text-[10px]',
                  kind === 'asr_failed' ? 'border-dashed border-line2 text-mute' : 'border-line bg-face2 text-soft',
                )}
              >
                {kind}
              </span>
              <span className="truncate text-[12.5px] text-soft">{what}</span>
            </div>
          ))}
        </Strip>
        <Strip blind="ash" code="NOTE / 备注" bodyClass="flex flex-col gap-2.5 px-5 py-4" stamp="IDLE">
          <div className="flex items-start gap-2.5">
            <Activity size={13} className="mt-[3px] shrink-0 text-ink" />
            <span className="text-[12.5px] leading-[1.75] text-soft">失败任务可单独重试，不影响已完成项。</span>
          </div>
          <div className="space-y-1.5 border-t border-line pt-2.5">
            {[['失败', '独立重试，不阻塞队列'], ['完成', '不重复执行'], ['运行', '不抢占 worker-2']].map(([k, v]) => (
              <div key={k} className="flex items-center gap-2">
                <span className="mono-xs w-[24px] shrink-0 border-r border-line text-[10px] text-mute">{k}</span>
                <span className="text-[11.5px] leading-[1.7] text-soft">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-line pt-2.5">
            <span className="mono-xs text-[10px] text-mute">上次重试 13:20</span>
            <span className="h-px flex-1 bg-line" />
            <span className="mono-xs text-[10px] text-mute">QUEUE 04 / 04</span>
            <span className="h-px flex-1 bg-line" />
            <span className="mono-xs text-[10px] text-mute">WORKER 2</span>
          </div>
        </Strip>
      </div>
    </div>
  )
}

/* ---------------- Shell ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    window.scrollTo({ top: 0 })
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]
  const active = (k) => page === k || (k === 'items' && page === 'item')

  return (
    <div className="flex min-h-screen items-stretch">
      <aside className="relative sticky top-0 h-screen w-[216px] shrink-0 overflow-hidden bg-rail">
        <span className="rail-perf" aria-hidden="true" />
        <div className="flex h-full flex-col px-3 py-4">
          <div className="mb-4 flex items-center gap-2.5 px-1">
            <TowerMark />
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-bold leading-tight text-[#EAF0ED]">收藏夹知识库</span>
              <span className="mono-xs block text-[9.5px] tracking-[0.18em] text-[#7C8A87]">TWR · STRIP 1.0</span>
            </span>
          </div>

          <div className="mono-xs mb-3 flex items-center gap-2 px-1 text-[9px] tracking-[0.14em] text-[#6C7A77]">
            <span className="h-[5px] w-[5px] animate-blink bg-[#6FBF9A]" />
            <span>UTC 06:02</span>
            <span className="h-px flex-1 bg-[#2B353A]" />
            <span>BAY 6</span>
          </div>

          <nav className="space-y-1">
            {NAV.map(({ key, label, no, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                className={cn('navrow', active(key) && 'navrow-on')}
              >
                <span className={cn('mono-xs text-[9.5px] tracking-[0.1em]', active(key) ? 'text-sig' : 'text-[#6E7C79]')}>{no}</span>
                <Icon size={13} className={cn(active(key) ? 'text-ink' : 'text-[#8A9895]')} />
                <span className="truncate">{label}</span>
                <span className={cn('ml-auto h-[3px] w-[3px]', active(key) ? 'bg-sig' : 'bg-[#3B474D]')} />
              </button>
            ))}
          </nav>

          <div className="mt-4 border border-[#2B353A] px-2.5 py-2">
            <div className="mono-xs text-[9px] tracking-[0.16em] text-[#6E7C79]">STATION / 席位</div>
            <div className="mt-2 space-y-1.5">
              {[['运行中', '01', '#D2492A'], ['待处理', '00', '#6E7C79'], ['失败', '01', '#6E7C79']].map(([k, v, c]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="text-[11.5px] text-[#8E9C99]">{k}</span>
                  <span className="h-px flex-1" style={{ backgroundImage: 'linear-gradient(90deg,#39454B 0 2px,transparent 2px 5px)', backgroundSize: '5px 1px' }} />
                  <span className="mono-xs text-[11px]" style={{ color: c }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-3 pt-4">
            <div className="border border-[#2B353A] bg-[#1B2227] px-2.5 py-2.5">
              <div className="mono-xs flex items-center justify-between text-[10px] text-[#8B9996]">
                <span>队列</span>
                <span>62%</span>
              </div>
              <Meter v={62} className="mt-2 border-[#333F45]" />
              <div className="mt-2.5 flex items-center gap-1.5">
                <span className="h-[6px] w-[6px] bg-[#6FBF9A]" />
                <span className="text-[11px] text-[#A6B2AF]">网关在线</span>
              </div>
            </div>
            <div className="mono-xs flex items-center gap-2 px-1 text-[9.5px] tracking-[0.12em] text-[#6C7A77]">
              <span className="rail-hatch h-[8px] flex-1 border border-[#2B353A]" />
              4 条 · 2 收藏夹
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-8 pb-16 pt-6">
        <div className="mx-auto max-w-[1120px]">
          {page === 'index' && <Index go={go} />}
          {page === 'items' && <ItemsPage go={go} />}
          {page === 'item' && <Item item={item} back={() => setPage('items')} />}
          {page === 'search' && <SearchPage go={go} />}
          {page === 'ask' && <AskPage />}
          {page === 'overview' && <OverviewPage go={go} />}
          {page === 'tasks' && <TasksPage />}
        </div>
      </main>
    </div>
  )
}
