import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  Sparkles, ArrowRight, ArrowLeft, ChevronRight, ExternalLink,
  Clock, FileText,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { cn } from './lib/utils.js'
import {
  Card, Sec, Row, Bullet, Plat, Tag, Meter, Tempo, Dynamics, Btn,
  Rehearsal, Clef, Flat, Sharp, Fermata, DoubleBar, RestMark, NoteGlyph,
  Cover, ScoreFragment, SideScore, PLAT,
} from './components/score.jsx'

const pad = (n) => String(n).padStart(2, '0')

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard, no: '01' },
  { key: 'items', label: '条目', Icon: List, no: '02' },
  { key: 'search', label: '检索', Icon: Search, no: '03' },
  { key: 'ask', label: '问答', Icon: MessageSquare, no: '04' },
  { key: 'overview', label: '归纳', Icon: Layers, no: '05' },
  { key: 'tasks', label: '任务', Icon: RefreshCw, no: '06' },
]

/* ═══════════════════ 外壳零件 ═══════════════════ */

function Sidebar({ page, go }) {
  return (
    <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-ink/15 bg-paper px-4 pb-5 pt-6">
      <div className="flex items-center gap-2.5">
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-ink/25 bg-paper-card">
          <Clef size={22} sw={1.4} className="text-ink/75" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-serif text-[13px] font-semibold leading-tight text-ink">
            收藏夹知识库
          </span>
          <span className="mt-1 block font-serif text-[10px] italic tracking-[0.12em] text-ink-mute">
            SCORE LIBRARY
          </span>
        </span>
      </div>

      <div className="staff staff-fade mb-4 mt-4 h-[11px]" aria-hidden />

      <nav className="space-y-[3px]">
        {NAV.map(({ key, label, Icon, no }) => {
          const on = page === key || (key === 'items' && page === 'item')
          return (
            <button
              key={key}
              type="button"
              onClick={() => go(key)}
              className={cn(
                'navrow flex w-full items-center gap-2.5 py-[7px] pl-2.5 pr-2 text-[12.5px] transition-colors duration-150',
                on ? 'navrow-on text-ink' : 'text-ink/65'
              )}
            >
              <span
                className={cn(
                  'flex h-[15px] w-[15px] shrink-0 items-center justify-center border font-serif text-[9.5px] font-bold leading-none',
                  on ? 'border-accent/55 text-accent' : 'border-ink/20 text-ink-mute'
                )}
              >
                {no}
              </span>
              <Icon size={13} className={on ? 'text-accent' : 'text-ink-mute'} />
              <span className="tracking-[0.02em]">{label}</span>
              {on ? <NoteGlyph className="ml-auto text-accent" /> : null}
            </button>
          )
        })}
      </nav>

      <div className="mt-4 border-t border-ink/10 pt-3">
        <div className="flex items-baseline justify-between font-serif text-[10.5px] italic text-ink-mute">
          <span>OP. 4</span>
          <span>2026-11-20</span>
        </div>
      </div>

      {/* 侧栏中段的谱面装饰，填补留白 */}
      <div className="mt-7 hidden lg:block">
        <SideScore className="w-full opacity-90" />
        <p className="mt-2 border-t border-ink/10 pt-2 font-serif text-[10px] italic leading-[1.85] tracking-[0.04em] text-ink-mute">
          每一条收藏，都是一个声部。
        </p>
      </div>

      <div className="mt-auto space-y-3 pt-6">
        <div className="staff staff-fade h-[11px]" aria-hidden />
        <div className="space-y-2 border-t border-ink/10 pt-3">
          <div className="flex items-center justify-between text-[11.5px] text-ink-soft">
            <span className="flex items-center gap-1.5">
              <NoteGlyph w={6} h={4} className="text-ink/55" />
              {ITEMS.length} 条
            </span>
            <span className="flex items-center gap-1.5 font-serif italic text-ink-mute">
              {GROUPS.length} 组
            </span>
          </div>
          <Tempo v={120} label="同步" />
          <div className="flex items-center gap-2 text-[10.5px] text-ink-mute">
            <span className="shrink-0 font-serif italic">队列</span>
            <Meter v={62} className="min-w-0 flex-1" />
            <span className="shrink-0 font-serif italic tabular-nums">62%</span>
          </div>
          <div className="flex items-center gap-1.5 pt-0.5 text-[10.5px] text-ink-mute">
            <span className="h-[5px] w-[5px] rounded-full bg-accent/70 animate-breathe" />
            网关在线 · 2 小时前同步
          </div>
        </div>
      </div>
    </aside>
  )
}

function PageHead({ no, title, sub, acts }) {
  return (
    <header className="mb-7">
      <div className="staff staff-fade mb-4 h-[11px]" aria-hidden />
      <div className="flex flex-wrap items-end gap-x-3.5 gap-y-2 border-b border-ink/15 pb-4">
        <span className="mb-[4px] inline-flex items-center border border-ink/30 px-1.5 py-[2px] font-serif text-[10.5px] font-bold leading-none tracking-[0.1em] text-accent">
          {no}
        </span>
        <div className="min-w-0">
          <h1 className="font-serif text-[26px] font-semibold leading-[1.18] tracking-[-0.01em] text-ink">
            {title}
          </h1>
          {sub ? <p className="mt-1.5 text-[12px] leading-[1.7] text-ink-mute">{sub}</p> : null}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2 pb-[3px]">{acts}</div>
        <span className="mb-[4px] flex items-end gap-[2px]" aria-hidden>
          <span className="h-[15px] w-[1.5px] bg-ink/40" />
          <span className="h-[15px] w-[1px] bg-ink/20" />
        </span>
      </div>
    </header>
  )
}

/* ═══════════════════ 条目卡 ═══════════════════ */

function ItemCard({ i, onClick }) {
  return (
    <Card
      onClick={onClick}
      label={'IT-' + pad(i.id)}
      right={
        <span className="font-serif text-[10.5px] italic leading-none text-ink-mute">
          {PLAT[i.platform]} · {i.duration}
        </span>
      }
      bodyClass="p-4 pt-3"
      className="h-full self-stretch"
    >
      <div className="font-serif text-[14.5px] font-semibold leading-[1.5] tracking-[0.005em] text-ink">
        {i.title}
      </div>
      <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{i.summary}</div>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2">
        {i.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2 border-t border-ink/10 pt-2.5 text-[11px] text-ink-mute">
        <span>{i.author}</span>
        <span className="h-[3px] w-[3px] rounded-full bg-ink/30" aria-hidden />
        <span className="font-serif italic">{i.added}</span>
        <span className="ml-auto flex items-center gap-1">
          {i.points.length} 要点
          <ArrowRight
            size={12}
            className="-translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
          />
        </span>
      </div>
    </Card>
  )
}

/* ═══════════════════ 01 总览 ═══════════════════ */

function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  return (
    <>
      {/* HERO */}
      <Card
        plate
        className="mb-4"
        label="00"
        title="关于本收藏夹"
        meta="ANDANTE"
        right={<Tempo v={84} />}
        bodyClass="px-6 pb-5 pt-4"
      >
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-[10px] italic tracking-[0.2em] text-ink-mute">
                SCORE LIBRARY · OP. 4
              </span>
              <span className="h-px w-8 bg-ink/25" aria-hidden />
              <span className="font-serif text-[10px] italic tracking-[0.14em] text-ink-mute">
                BILI / DY 收藏
              </span>
            </div>
            <h1 className="mt-3 font-serif text-[34px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink">
              四段收藏，一页读完
            </h1>
            <p className="mt-3 max-w-[540px] text-[13px] leading-[1.85] text-ink-soft">
              每条收藏都按谱面拆成四层：要点、步骤、容易踩的坑、原话。需要时直接发问，
              答案会标出小节与时间码。
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Btn primary onClick={() => go('ask')}>
                <Sparkles size={13} />
                直接提问
              </Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="ml-1 flex items-center gap-2 text-[11px] text-ink-mute">
                <span className="h-[5px] w-[5px] rounded-full bg-ink/35" aria-hidden />
                最近同步 2 小时前
              </span>
            </div>
          </div>
          <div className="hidden w-[236px] shrink-0 lg:block">
            <ScoreFragment className="w-full" />
            <div className="mt-2 flex items-center justify-between border-t border-ink/10 pt-2 font-serif text-[10px] italic tracking-[0.12em] text-ink-mute">
              <span>FIG. 1 — 谱面片段</span>
              <span>4/4</span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-px border-t border-ink/15 pt-4">
          {[
            { k: '条目', v: '04', tone: 'accent' },
            { k: '乐句分组', v: '03' },
            { k: '已索引', v: '04' },
          ].map((s, n, arr) => (
            <div key={s.k} className={cn('px-1', n < arr.length - 1 && 'border-r border-ink/10')}>
              <div className="flex items-baseline gap-2">
                <span
                  className={cn(
                    'font-serif text-[26px] font-semibold leading-none tabular-nums',
                    s.tone === 'accent' ? 'text-accent' : 'text-ink'
                  )}
                >
                  {s.v}
                </span>
                <span className="font-serif text-[11px] italic text-ink-mute">{s.k}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* BENTO */}
      <div className="mb-4 flex flex-col gap-4 lg:flex-row">
        <Card
          className="lg:flex-[1.85]"
          label="01"
          title="最近入库"
          meta="LATEST"
          right={<span className="font-serif text-[10.5px] italic leading-none text-ink-mute">01 / 04</span>}
          bodyClass="p-5 pt-3.5"
        >
          <button type="button" onClick={() => go('item', first.id)} className="group flex flex-1 flex-col text-left">
            <Cover h={null} className="min-h-[172px] flex-1" platform={first.platform} duration={first.duration} />
            <div className="mt-4 flex items-start gap-2">
              <Bullet tone="accent" className="mt-[9px]" />
              <div className="min-w-0">
                <div className="font-serif text-[17px] font-semibold leading-[1.45] text-ink">
                  {first.title}
                </div>
                <div className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{first.summary}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-ink/10 pt-3">
              {first.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
              <span className="ml-auto flex items-center gap-1.5 font-serif text-[11px] italic text-ink-mute">
                {first.author} · {first.added}
                <ChevronRight size={12} className="transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>
        </Card>

        <div className="flex flex-col gap-4 lg:w-[330px] lg:shrink-0">
          <Card label="02" title="统计" meta="METRICS" bodyClass="px-3.5 pb-3 pt-2">
            {[
              { k: '条目', v: '04' },
              { k: '已生成卡片', v: '04' },
              { k: '待处理', v: '00' },
            ].map((m, n, arr) => (
              <Row key={m.k} last={n === arr.length - 1}>
                <span className="flex items-center gap-1.5 text-[12px] text-ink-soft">
                  <NoteGlyph w={6} h={4} className="text-ink/45" />
                  {m.k}
                </span>
                <span
                  className={cn(
                    'ml-auto font-serif text-[22px] font-semibold leading-none tabular-nums',
                    n === 0 ? 'text-accent' : 'text-ink'
                  )}
                >
                  {m.v}
                </span>
              </Row>
            ))}
            <div className="mt-3 flex items-center gap-2.5 border-t border-ink/10 pt-3">
              <span className="font-serif text-[10.5px] italic text-ink-mute">队列</span>
              <Meter v={62} className="flex-1" />
              <span className="font-serif text-[11px] italic tabular-nums text-ink-soft">62%</span>
            </div>
          </Card>

          <Card
            onClick={() => go('overview')}
            className="flex-1"
            label="03"
            title="乐句分组"
            meta={
              <span className="flex items-center gap-1">
                GROUPS <ChevronRight size={12} />
              </span>
            }
            bodyClass="px-3.5 pb-3 pt-1"
          >
            <p className="px-0.5 pb-1 text-[12px] leading-[1.8] text-ink-soft">
              已分成 <span className="font-serif text-[16px] font-semibold text-ink">3</span> 组，
              重复度最高的一组建议先看第 2 条。
            </p>
            {GROUPS.map((g, n) => (
              <Row key={g.name} last={n === GROUPS.length - 1} className="py-2">
                <Rehearsal className="mr-0.5">{String.fromCharCode(65 + n)}</Rehearsal>
                <span className="min-w-0 truncate text-[12px] text-ink-soft">{g.name}</span>
                <span className="ml-auto shrink-0 font-serif text-[11px] italic text-ink-mute">
                  {pad(g.ids.length)} 条
                </span>
              </Row>
            ))}
          </Card>
        </div>
      </div>

      {/* 记号表 */}
      <Card
        label="04"
        title="记号表"
        meta="NOTATION"
        className="mb-6"
        bodyFlex="flex flex-wrap items-center gap-x-6 gap-y-3"
        bodyClass="px-4 pb-3.5 pt-2.5"
        right={<span className="font-serif text-[10.5px] italic leading-none text-ink-mute">全站通用</span>}
      >
        {[
          { sym: <Bullet />, t: '要点 / 条目' },
          { sym: <Flat size={12} className="text-ink/70" />, t: '容易踩的坑' },
          { sym: <Fermata size={14} className="text-ink/70" />, t: '原话金句' },
          { sym: <DoubleBar className="text-ink/55" />, t: '已入库 / 完成' },
          { sym: <Dynamics v="mf" />, t: '重复度 / 力度' },
          { sym: <Sharp size={12} className="text-ink/70" />, t: '标签 / 升号' },
        ].map((l) => (
          <span key={l.t} className="flex items-center gap-2 text-[11.5px] leading-none text-ink-soft">
            <span className="flex h-3.5 w-3.5 items-center justify-center">{l.sym}</span>
            {l.t}
          </span>
        ))}
      </Card>

      <Sec no="A-02" title="其余条目" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ═══════════════════ 02 条目 ═══════════════════ */

function ItemsPage({ go }) {
  const [f, setF] = useState('all')
  const list = f === 'all' ? ITEMS : ITEMS.filter((i) => i.platform === f)
  const opts = [
    { k: 'all', label: '全部', n: ITEMS.length },
    { k: 'bili', label: 'B站', n: ITEMS.filter((i) => i.platform === 'bili').length },
    { k: 'dy', label: '抖音', n: ITEMS.filter((i) => i.platform === 'dy').length },
  ]
  return (
    <>
      <PageHead
        no="02"
        title="条目"
        sub={'共 ' + ITEMS.length + ' 条，按收藏时间倒序排列'}
        acts={
          <Btn onClick={() => setF('all')}>
            <RefreshCw size={12} />
            重置筛选
          </Btn>
        }
      />

      <Card
        label="筛选"
        title="来源"
        meta="FILTER"
        className="mb-5"
        bodyFlex="flex flex-wrap items-center gap-2.5"
        bodyClass="px-4 pb-3.5 pt-2.5"
      >
        {opts.map((o) => (
          <button
            key={o.k}
            type="button"
            onClick={() => setF(o.k)}
            className={cn(
              'chip inline-flex items-center gap-2 rounded-[1px] px-2.5 py-[5px] text-[12px] leading-none transition duration-150 active:translate-y-[1px]',
              f === o.k ? 'chip-on' : 'text-ink-soft'
            )}
          >
            {o.label}
            <span
              className={cn(
                'font-serif text-[10.5px] tabular-nums',
                f === o.k ? 'text-paper-card/70' : 'text-ink-mute'
              )}
            >
              {pad(o.n)}
            </span>
          </button>
        ))}
        <span className="ml-auto font-serif text-[11px] italic tabular-nums text-ink-mute">
          {pad(list.length)} / {pad(ITEMS.length)} 条
        </span>
        <span className="flex items-end gap-[2px]" aria-hidden>
          <span className="h-[11px] w-[1.5px] bg-ink/40" />
          <span className="h-[11px] w-[1px] bg-ink/20" />
        </span>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </>
  )
}

/* ═══════════════════ 03 详情 ═══════════════════ */

function ItemPage({ item, back, go }) {
  const group = GROUPS.find((g) => g.ids.includes(item.id))
  return (
    <>
      <PageHead
        no="02·A"
        title={item.title}
        sub={item.summary}
        acts={
          <Btn onClick={back}>
            <ArrowLeft size={12} />
            返回条目
          </Btn>
        }
      />

      <Card className="mb-5" label="元数据" title="条目信息" meta="META" bodyClass="px-1 pb-1 pt-1">
        <div className="grid grid-cols-2 divide-ink/10 sm:grid-cols-4 sm:divide-x">
          {[
            { k: '平台', v: PLAT[item.platform] },
            { k: '作者', v: item.author },
            { k: '时长', v: item.duration, serif: true },
            { k: '收藏于', v: item.added, serif: true },
          ].map((m, n) => (
            <div key={m.k} className={cn('px-3.5 py-2.5', n < 2 && 'border-b border-ink/10 sm:border-b-0')}>
              <div className="font-serif text-[10px] italic tracking-[0.1em] text-ink-mute">{m.k}</div>
              <div
                className={cn(
                  'mt-1 text-[12.5px] text-ink',
                  m.serif && 'font-serif italic tabular-nums'
                )}
              >
                {m.v}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_266px]">
        <div className="min-w-0 space-y-6">
          <section>
            <Sec no="A" title="核心要点" aside={pad(item.points.length) + ' 条'} />
            <Card bodyClass="px-4 pb-1.5 pt-1" className="mb-6">
              <ol>
                {item.points.map((pt, n) => (
                  <li
                    key={n}
                    className={cn(
                      'group flex gap-3 py-3 transition-colors duration-150 hover:bg-ink/5',
                      n < item.points.length - 1 && 'border-b border-ink/10'
                    )}
                  >
                    <span className="flex w-[22px] shrink-0 items-start justify-center pt-[6px]">
                      <Bullet stem />
                    </span>
                    <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                    <span className="ml-auto shrink-0 pt-[4px] font-serif text-[10px] italic text-ink-mute">
                      {pad(n + 1)}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section>
            <Sec no="B" title="可执行步骤" aside={pad(item.steps.length) + ' 步'} />
            <Card bodyClass="px-4 pb-1.5 pt-1" className="mb-6">
              <ol>
                {item.steps.map((pt, n) => (
                  <li key={n} className="relative flex gap-3 py-2.5">
                    {n < item.steps.length - 1 ? (
                      <span aria-hidden className="absolute bottom-0 left-[10px] top-[24px] w-px bg-ink/20" />
                    ) : null}
                    <span className="relative mt-[3px] flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-[50%] border border-ink/30 bg-paper-card font-serif text-[10.5px] font-bold tabular-nums text-ink-soft">
                      {n + 1}
                    </span>
                    <span className="pt-[3px] text-[12.5px] leading-[1.75] text-ink-soft">{pt}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          <section>
            <Sec no="C" title="容易踩的坑" aside={pad(item.pitfalls.length) + ' 条'} />
            <Card bodyClass="space-y-2 p-3" className="mb-6">
              {item.pitfalls.map((pt, n) => (
                <div
                  key={n}
                  className="paper-sunk group flex items-start gap-2.5 px-3 py-2.5 transition duration-150 hover:border-ink/25 hover:bg-ink/5"
                >
                  <Flat size={13} className="mt-[4px] shrink-0 text-ink/70" />
                  <span className="text-[12.5px] leading-[1.75] text-ink-soft">{pt}</span>
                  <span className="ml-auto shrink-0 pt-[2px] font-serif text-[10px] italic tracking-[0.1em] text-ink-mute">
                    PIT-{pad(n + 1)}
                  </span>
                </div>
              ))}
            </Card>
          </section>

          <section>
            <Sec no="D" title="原文金句" aside={pad(item.quotes.length) + ' 条'} />
            {item.quotes.length ? (
              item.quotes.map((q) => (
                <Card key={q.text} className="mb-3 last:mb-0" bodyClass="px-5 pb-4 pt-4">
                  <div className="relative">
                    <Fermata size={18} className="absolute -top-0.5 right-0 text-ink/40" />
                    <blockquote className="pr-6 font-serif text-[15px] leading-[1.85] text-ink">
                      「{q.text}」
                    </blockquote>
                    <div className="mt-3 flex items-center gap-2 border-t border-ink/10 pt-2.5 font-serif text-[11px] italic text-ink-mute">
                      <span className="h-px w-5 bg-ink/30" aria-hidden />
                      {q.t} · 原片时间码
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="paper-sunk flex flex-col items-center gap-2 px-5 py-9">
                <RestMark className="text-ink/30" />
                <span className="font-serif text-[11.5px] italic tracking-[0.1em] text-ink-mute">
                  无金句 · 该条目未提取到原话
                </span>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card label="封面" title="谱页" meta="FIG." bodyClass="p-2.5 pt-2">
            <Cover h={132} platform={item.platform} duration={item.duration} dense />
          </Card>

          <Card label="TAG" title="标签" meta={pad(item.tags.length)} bodyClass="px-4 pb-3.5 pt-2.5">
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {item.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </Card>

          {group ? (
            <Card
              onClick={() => go('overview')}
              label="组" title="所属乐句" meta={group.ids.length + ' 条'}
              bodyClass="px-4 pb-3.5 pt-2"
            >
              <div className="text-[12.5px] leading-[1.8] text-ink-soft">{group.name}</div>
              <div className="mt-2 flex items-center gap-1 font-serif text-[11px] italic text-ink-mute">
                查看分组 <ChevronRight size={12} />
              </div>
            </Card>
          ) : null}

          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="btn-line flex w-full items-center justify-center gap-2 rounded-[1px] px-3 py-2.5 text-[12px] transition duration-150 hover:bg-ink/5 active:translate-y-[1px]"
          >
            在原站打开
            <ExternalLink size={12} />
          </a>
        </aside>
      </div>
    </>
  )
}

/* ═══════════════════ 04 检索 ═══════════════════ */

function SearchPage({ go }) {
  const [q, setQ] = useState('AI')
  const hits = ITEMS.filter(
    (i) =>
      !q ||
      i.title.includes(q) ||
      i.summary.includes(q) ||
      i.points.some((p) => p.includes(q)) ||
      i.tags.some((t) => t.includes(q))
  )
  const snip = (i) => {
    if (!q) return i.summary
    const p = i.points.find((x) => x.includes(q))
    return p || i.summary
  }
  const Hi = ({ text }) => {
    if (!q || !text.includes(q)) return <>{text}</>
    const [a, ...rest] = text.split(q)
    return (
      <>
        {a}
        <mark>{q}</mark>
        {rest.join(q)}
      </>
    )
  }
  return (
    <>
      <PageHead no="03" title="检索" sub="中文子串匹配 · 结果为原文片段，命中的词已划线" />
      <Card
        label="检索"
        title="关键词"
        meta="SEARCH"
        className="mb-4"
        bodyClass="px-4 pb-3.5 pt-3"
        right={<span className="font-serif text-[10.5px] italic leading-none text-ink-mute">标题 + 摘要 + 要点</span>}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Clef size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="输入关键词，例如「显存」"
              className="field w-full rounded-[1px] py-[7px] pl-9 pr-3 text-[12.5px] leading-none text-ink placeholder:text-ink-mute/80"
            />
          </div>
          <Btn primary className="px-3.5 py-[7px]">
            <Search size={12} />
            检索
          </Btn>
          <span className="font-serif text-[11px] italic tabular-nums text-ink-mute">
            命中 {pad(hits.length)} 条
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-ink/10 pt-3">
          <span className="font-serif text-[10px] italic tracking-[0.1em] text-ink-mute">常用</span>
          {['AI', '显存', '碰撞', '雾', 'NPC'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setQ(k)}
              className="chip rounded-[1px] px-2 py-[3px] text-[11px] leading-none text-ink-soft transition duration-150 active:translate-y-[1px]"
            >
              {k}
            </button>
          ))}
        </div>
      </Card>

      <Card
        label={'结果'}
        title={'命中 ' + pad(hits.length) + ' 条'}
        meta="HITS"
        bodyClass="px-1.5 pb-1.5 pt-1"
      >
        {hits.length ? (
          hits.map((i, n) => (
            <button
              key={i.id}
              type="button"
              onClick={() => go('item', i.id)}
              className={cn(
                'lrow group block w-full px-3 py-3 text-left transition-colors duration-150',
                n < hits.length - 1 && 'border-b border-ink/10'
              )}
            >
              <div className="flex items-center gap-2">
                <span className="font-serif text-[10px] italic tabular-nums text-ink-mute">
                  {pad(n + 1)}
                </span>
                <span aria-hidden className="h-[2px] w-[2px] rounded-full bg-ink/30" />
                <Plat p={i.platform} />
                <span className="font-serif text-[10.5px] italic text-ink-mute">{i.duration}</span>
                <span className="ml-auto font-serif text-[10px] italic tracking-[0.08em] text-ink-mute">
                  IT-{pad(i.id)}
                </span>
              </div>
              <div className="mt-1.5 flex items-start gap-2">
                <Bullet tone="soft" className="mt-[8px]" />
                <div className="min-w-0">
                  <div className="font-serif text-[13.5px] font-semibold leading-[1.55] text-ink">
                    <Hi text={i.title} />
                  </div>
                  <div className="mt-1 text-[12.5px] leading-[1.8] text-ink-soft">
                    …<Hi text={snip(i)} />…
                  </div>
                </div>
                <ChevronRight
                  size={13}
                  className="mt-1 shrink-0 -translate-x-1 text-ink-mute opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                />
              </div>
            </button>
          ))
        ) : (
          <div className="flex flex-col items-center gap-2 px-5 py-12">
            <RestMark className="text-ink/30" />
            <span className="font-serif text-[12px] italic tracking-[0.08em] text-ink-mute">
              无匹配 · 换一个关键词试试
            </span>
          </div>
        )}
      </Card>
    </>
  )
}

/* ═══════════════════ 05 问答 ═══════════════════ */

const QNO = (() => {
  let c = 0
  return ASK.map((m) => (m.role === 'user' ? ++c : c))
})()

function AskPage() {
  return (
    <>
      <PageHead no="04" title="问答" sub="答案只依据你的收藏，每句都标注了出处" />
      <div className="max-w-[760px] space-y-5">
        {ASK.map((m, n) => {
          const user = m.role === 'user'
          return (
            <div key={n} className="flex gap-3.5">
              <span
                className={cn(
                  'mt-1 flex h-[26px] w-[26px] shrink-0 items-center justify-center border font-serif text-[10.5px] font-bold',
                  user ? 'border-ink/30 bg-paper-card text-ink-soft' : 'border-accent/45 bg-accent/5 text-accent'
                )}
              >
                {user ? '我' : 'AI'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center gap-2 font-serif text-[10px] italic tracking-[0.1em] text-ink-mute">
                  <span>{user ? '声部一 · 提问' : '声部二 · 回答'}</span>
                  <span className="h-px flex-1 bg-ink/10" aria-hidden />
                  {user ? <span>Q-{pad(QNO[n])}</span> : <span>引用 {pad(m.cites.length)} 条</span>}
                </div>
                {user ? (
                  <Card bodyClass="px-4 py-3" className="paper-quiet">
                    <p className="text-[13px] leading-[1.8] text-ink">{m.text}</p>
                  </Card>
                ) : (
                  <Card
                    label={m.cites.length ? 'A' : 'REST'}
                    title={m.cites.length ? '回答' : '资料缺失'}
                    meta={m.cites.length ? 'MF' : 'P'}
                    bodyClass="px-4 pb-3 pt-1"
                  >
                    {m.paras.map((p, k) => (
                      <p key={k} className="mt-2 text-[13px] leading-[1.9] text-ink-soft">
                        {p}
                      </p>
                    ))}
                    {m.cites.length > 0 ? (
                      <div className="mt-3.5 border-t border-ink/10 pt-2.5">
                        <div className="mb-2 flex items-center gap-2 font-serif text-[10px] italic tracking-[0.12em] text-ink-mute">
                          出处
                          <span className="h-px flex-1 bg-ink/10" aria-hidden />
                        </div>
                        <div className="space-y-1.5">
                          {m.cites.map((c) => (
                            <div
                              key={c.n}
                              className="paper-sunk lrow flex items-center gap-2.5 px-2.5 py-2 text-[12px] transition duration-150 hover:border-ink/25"
                            >
                              <span className="flex h-[17px] w-[17px] shrink-0 items-center justify-center border border-accent/45 font-serif text-[10px] font-bold tabular-nums text-accent">
                                {c.n}
                              </span>
                              <span className="truncate text-ink-soft">{c.title}</span>
                              <span className="ml-auto shrink-0 font-serif text-[10.5px] italic tabular-nums text-ink-mute">
                                {c.t}
                              </span>
                              <ChevronRight size={12} className="shrink-0 text-ink-mute" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center gap-2 border-t border-ink/10 pt-2.5">
                        <RestMark className="text-ink/35" />
                        <span className="font-serif text-[11px] italic tracking-[0.06em] text-ink-mute">
                          无出处 · 资料里没有这一段
                        </span>
                      </div>
                    )}
                  </Card>
                )}
              </div>
            </div>
          )
        })}

        <div className="flex gap-2.5 border-t border-ink/10 pt-4">
          <div className="relative flex-1">
            <Clef size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
            <input
              placeholder="继续追问…"
              className="field w-full rounded-[1px] py-[8px] pl-9 pr-3 text-[12.5px] text-ink placeholder:text-ink-mute/80"
            />
          </div>
          <Btn primary className="px-3.5">
            发送
          </Btn>
        </div>
      </div>
    </>
  )
}

/* ═══════════════════ 06 归纳 ═══════════════════ */

const LEVEL = [
  { v: 'ff', label: '强重复' },
  { v: 'mf', label: '中重复' },
  { v: 'p', label: '弱重复' },
]

function OverviewPage({ go }) {
  return (
    <>
      <PageHead
        no="05"
        title="归纳"
        sub="读完 4 张卡片后自动分组 · 2026-11-20 14:02"
        acts={
          <>
            <Btn>
              <RefreshCw size={12} />
              重新生成
            </Btn>
            <Btn primary>
              <FileText size={12} />
              导出 Markdown
            </Btn>
          </>
        }
      />

      <Card
        label="力度"
        title="重复度记号"
        meta={GROUPS.length + ' 组 / ' + ITEMS.length + ' 条'}
        className="mb-5"
        bodyFlex="flex flex-wrap items-center gap-x-7 gap-y-2.5"
        bodyClass="px-4 pb-3 pt-2.5"
      >
        {LEVEL.map((l) => (
          <span key={l.v} className="flex items-center gap-2">
            <Dynamics v={l.v} />
            <span className="text-[11.5px] leading-none text-ink-soft">{l.label}</span>
          </span>
        ))}
        <span className="ml-auto flex items-end gap-[2px]" aria-hidden>
          <span className="h-[11px] w-[1.5px] bg-ink/40" />
          <span className="h-[11px] w-[1px] bg-ink/20" />
        </span>
      </Card>

      <div className="space-y-4">
        {GROUPS.map((g, n) => {
          const lv = LEVEL[n % 3]
          return (
            <Card
              key={g.name}
              label={String.fromCharCode(65 + n)}
              title={g.name}
              meta={lv.label}
              right={<Dynamics v={lv.v} />}
              bodyClass="px-5 pb-4 pt-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <p className="min-w-0 flex-1 text-[13px] leading-[1.85] text-ink-soft">{g.one_line}</p>
                <div className="paper-sunk flex shrink-0 items-start gap-2 px-3 py-2 sm:max-w-[290px]">
                  <span className="mt-[1px] font-serif text-[10px] italic tracking-[0.1em] text-accent">
                    建议
                  </span>
                  <span className="text-[11.5px] leading-[1.75] text-ink-soft">{g.why}</span>
                </div>
              </div>

              <div className="mt-3.5 border-t border-ink/10">
                {g.ids.map((id, k) => {
                  const i = ITEMS.find((x) => x.id === id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => go('item', id)}
                      className={cn(
                        'lrow group flex w-full items-center gap-2.5 py-2.5 text-left transition-colors duration-150',
                        k < g.ids.length - 1 && 'border-b border-ink/10'
                      )}
                    >
                      <span className="w-5 shrink-0 font-serif text-[10.5px] italic tabular-nums text-ink-mute">
                        {pad(k + 1)}
                      </span>
                      <Plat p={i.platform} />
                      <span className="min-w-0 truncate text-[12.5px] text-ink-soft">{i.title}</span>
                      <span className="ml-auto shrink-0 font-serif text-[10.5px] italic tabular-nums text-ink-mute">
                        {i.duration}
                      </span>
                      <ChevronRight
                        size={12}
                        className="shrink-0 -translate-x-1 text-ink-mute opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </button>
                  )
                })}
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}

/* ═══════════════════ 07 任务 ═══════════════════ */

const TONE = {
  ok: { label: '完成', glyph: <DoubleBar className="text-ink/55" /> },
  run: { label: '运行中', glyph: <NoteGlyph w={7} h={5} className="text-ink/80" /> },
  fail: { label: '失败', glyph: <Flat size={12} className="text-ink/70" /> },
}

function TasksPage() {
  const ok = TASKS.filter((t) => t.s === 'ok').length
  const run = TASKS.filter((t) => t.s === 'run').length
  const fail = TASKS.filter((t) => t.s === 'fail').length
  return (
    <>
      <PageHead
        no="06"
        title="任务"
        sub={'队列 ' + TASKS.length + ' 项，' + run + ' 个运行中，' + fail + ' 个失败'}
        acts={
          <Btn primary>
            <RefreshCw size={12} />
            重试失败
          </Btn>
        }
      />

      <Card
        label="队列"
        title="进度"
        meta="TEMPO"
        className="mb-4"
        bodyFlex="flex flex-wrap items-center gap-x-8 gap-y-4"
        bodyClass="px-5 pb-4 pt-3"
        right={<Tempo v={96} />}
      >
        {[
          { k: '完成', v: pad(ok) },
          { k: '运行中', v: pad(run) },
          { k: '失败', v: pad(fail) },
        ].map((s) => (
          <div key={s.k} className="flex items-baseline gap-2">
            <span className="font-serif text-[24px] font-semibold leading-none tabular-nums text-ink">
              {s.v}
            </span>
            <span className="font-serif text-[11px] italic text-ink-mute">{s.k}</span>
          </div>
        ))}
        <div className="flex min-w-[180px] flex-1 items-center gap-2.5">
          <span className="font-serif text-[10.5px] italic text-ink-mute">总进度</span>
          <Meter v={62} className="flex-1" />
          <span className="font-serif text-[11px] italic tabular-nums text-ink-soft">62%</span>
        </div>
      </Card>

      <Card label="04" title="任务队列" meta={'QUEUE · ' + pad(TASKS.length)} bodyClass="px-4 pb-1.5 pt-1">
        {TASKS.map((t, n) => (
          <div
            key={n}
            className={cn(
              'lrow flex items-center gap-3 px-1 py-3 transition-colors duration-150',
              n < TASKS.length - 1 && 'border-b border-ink/10'
            )}
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center">
              {TONE[t.s].glyph}
            </span>
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{t.n}</span>
            <span className="hidden shrink-0 font-serif text-[10px] italic tabular-nums text-ink-mute sm:block">
              T-{pad(n + 1)}
            </span>
            <div className="hidden w-[120px] shrink-0 sm:block">
              <Meter v={t.p} tone={t.s === 'fail' ? 'fail' : t.s === 'run' ? 'run' : 'ink'} />
            </div>
            <span className="w-[66px] shrink-0 text-right font-serif text-[10.5px] italic tabular-nums text-ink-soft">
              {t.m}
            </span>
          </div>
        ))}
      </Card>

      <Card
        label="备注"
        className="mt-4"
        bodyFlex="flex flex-wrap items-center gap-3"
        bodyClass="px-4 py-3"
        right={<Clock size={12} className="text-ink/40" />}
      >
        <span className="text-[12px] leading-[1.7] text-ink-soft">
          失败任务可单独重试，不影响已完成项；重试不会重复消耗已转写的内容。
        </span>
        <span className="ml-auto flex items-center gap-2 font-serif text-[10px] italic tracking-[0.1em] text-ink-mute">
          QUEUE {pad(TASKS.length)} / {pad(TASKS.length)}
          <DoubleBar className="text-ink/40" />
        </span>
      </Card>
    </>
  )
}

/* ═══════════════════ App ═══════════════════ */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const item = ITEMS.find((x) => x.id === itemId) || ITEMS[0]

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="flex">
        <Sidebar page={page} go={go} />
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1120px] px-8 pb-20 pt-7">
            <div key={page + itemId} className="animate-pagein">
              {page === 'index' && <Index go={go} />}
              {page === 'items' && <ItemsPage go={go} />}
              {page === 'item' && <ItemPage item={item} back={() => setPage('items')} go={go} />}
              {page === 'search' && <SearchPage go={go} />}
              {page === 'ask' && <AskPage />}
              {page === 'overview' && <OverviewPage go={go} />}
              {page === 'tasks' && <TasksPage />}
            </div>

            {/* 页脚终止线：每一页都以一条终止双线收束，像一份印完的谱 */}
            <footer className="mt-10 flex items-end gap-3 border-t border-ink/10 pt-3">
              <span className="font-serif text-[10px] italic tracking-[0.18em] text-ink-mute">
                收藏夹知识库 · OP. 4
              </span>
              <span className="h-px flex-1 bg-ink/10" aria-hidden />
              <span className="font-serif text-[10px] italic tracking-[0.16em] text-ink-mute">FINE</span>
              <span className="flex items-end gap-[2px] pb-[1px]" aria-hidden>
                <span className="h-[13px] w-[1.5px] bg-ink/35" />
                <span className="h-[13px] w-[2.5px] bg-ink/35" />
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}
