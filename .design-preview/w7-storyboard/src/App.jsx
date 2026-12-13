import React, { useState } from 'react'
import {
  LayoutDashboard, List, Search, MessageSquare, Layers, RefreshCw,
  Clapperboard, Sparkles, ArrowRight, ArrowUpRight, ChevronRight,
  ExternalLink, AlertTriangle, Check, Clock, Hash, Quote,
} from 'lucide-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'
import { ShotFrame, Scene } from './components/ShotFrame.jsx'
import {
  Sheet, Btn, Plat, Tag, PageHead, SecHead, Stamp, Cited, Continuity,
} from './components/ui.jsx'
import { cn } from './lib/utils.js'

const NAV = [
  { key: 'index', label: '总览', Icon: LayoutDashboard },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: MessageSquare },
  { key: 'overview', label: '归纳', Icon: Layers },
  { key: 'tasks', label: '任务', Icon: RefreshCw },
]

const SCENE = { 1: 'tram', 2: 'tower', 3: 'gpu', 4: 'npc' }
const MOVE = { 1: 'pan', 2: 'zoom', 3: 'tilt', 4: 'static' }
const SLUG = {
  1: 'EXT. 街角 — 黄昏',
  2: 'INT. 屏幕 — 深夜',
  3: 'INT. 机房 — 夜',
  4: 'INT. 对话 — 日',
}
const LENS = { 1: '35MM', 2: '50MM', 3: '28MM', 4: '85MM' }
const TAKE = { 1: '02', 2: '04', 3: '01', 4: '03' }
const PLAT_LABEL = { bili: 'B站', dy: '抖音' }

const pad = n => String(n).padStart(2, '0')
const sceneNo = id => ITEMS.findIndex(x => x.id === id) + 1

/* ---------------- 总览 ---------------- */

function Index({ go }) {
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-mute">
        <span className="flex items-center gap-2">
          <span className="h-[5px] w-[5px] bg-marker-red" />
          INT. COLLECTION — DAY
        </span>
        <span className="shrink-0 text-ink-faint">BOARD 01 / 07 · REV 03</span>
      </div>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b-2 border-ink pb-4">
        <div className="min-w-0">
          <h1 className="text-[31px] font-bold leading-[1.22] tracking-[-0.02em] text-ink sm:text-[37px]">
            四段收藏，<span className="marker-underline">一页</span>读完
          </h1>
          <p className="mt-2 max-w-[590px] text-[13px] leading-[1.85] text-ink-soft">
            每条收藏都已转成结构化卡片：要点、可执行步骤、容易踩的坑。需要时再问它，答案会标出来源。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 pb-0.5">
          <Btn primary onClick={() => go('ask')}><Sparkles size={12} /> 直接提问</Btn>
          <Btn onClick={() => go('overview')}>看归纳</Btn>
          <span className="ml-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">SYNC 2H AGO</span>
        </div>
      </div>

      {/* bento 第一行：2×2 分镜板 + 窄列台账 */}
      <div className="mb-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Sheet className="lg:col-span-8">
          <div className="p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-3 font-mono text-[8.5px] uppercase tracking-[0.16em]">
              <span className="flex items-center gap-1.5 text-ink">
                <span className="h-[4px] w-[4px] bg-marker-red" /> SEQUENCE BOARD · 01–04
              </span>
              <span className="shrink-0 text-ink-faint">4 SHOTS / 2 REELS</span>
            </div>
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
              {ITEMS.map((i, n) => (
                <button key={i.id} onClick={() => go('item', i.id)} className="group block w-full text-left">
                  <ShotFrame
                    scene={SCENE[i.id]}
                    shot={pad(n + 1)}
                    move={MOVE[i.id]}
                    take={TAKE[i.id]}
                    caption={SLUG[i.id]}
                    lens={LENS[i.id]}
                  />
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="truncate text-[12.5px] font-medium leading-[1.7] text-ink transition-colors group-hover:text-marker-red">
                      {i.title}
                    </span>
                    <ArrowUpRight size={11} className="ml-auto shrink-0 text-ink-faint transition-colors group-hover:text-marker-red" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Sheet>

        <div className="flex flex-col gap-3 lg:col-span-4">
          <Sheet>
            <div className="p-3.5">
              <div className="mb-1 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.16em]">
                <span className="text-ink">PRODUCTION LOG</span>
                <span className="text-ink-faint">ROLL 01</span>
              </div>
              {[
                { k: '条目', en: 'SCENES', v: pad(ITEMS.length), Icon: Hash },
                { k: '已生成卡片', en: 'CARDS', v: pad(ITEMS.length), Icon: Check },
                { k: '待处理', en: 'PENDING', v: '00', Icon: Clock },
              ].map(({ k, en, v, Icon }, n, arr) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-center gap-2 py-2',
                    n < arr.length - 1 && 'border-b border-dashed border-rule'
                  )}
                >
                  <Icon size={11} className="shrink-0 text-ink-faint" />
                  <span className="text-[11.5px] leading-[1.6] text-ink-mute">{k}</span>
                  <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">{en}</span>
                  <span className="w-8 shrink-0 text-right font-mono text-[20px] font-semibold leading-none text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Sheet>

          <Sheet className="flex-1">
            <button onClick={() => go('item', '1')} className="group flex h-full w-full flex-col p-3.5 text-left">
              <div className="mb-2 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.16em]">
                <span className="text-ink-mute">DIRECTOR&apos;S NOTE</span>
                <span className="text-marker-red">SC 01</span>
              </div>
              <div className="border-l-2 border-marker-red pl-3">
                <div className="serif-quote text-[13.5px] leading-[1.9] text-ink">
                  「不要先想模型，先想画面里要有哪几层光。」
                </div>
                <div className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">
                  03:12 / 薄雾电车街角
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-dashed border-rule pt-2 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-mute">
                <span>打开 SC 01 分镜</span>
                <ArrowRight size={11} className="text-ink-faint transition-all group-hover:translate-x-[2px] group-hover:text-marker-red" />
              </div>
            </button>
          </Sheet>
        </div>
      </div>

      {/* bento 第二行：不等宽三列 */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Sheet className="flex flex-col lg:col-span-5">
          <div className="flex items-center justify-between border-b border-rule px-3.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em]">
            <span className="text-ink">SEQUENCE / 归纳</span>
            <span className="text-ink-faint">03 GROUPS</span>
          </div>
          <div className="flex-1 px-3.5">
            {GROUPS.map((g, n) => (
              <div
                key={g.name}
                className={cn(
                  'flex items-center gap-2 py-2',
                  n < GROUPS.length - 1 && 'border-b border-dashed border-rule'
                )}
              >
                <span className="font-mono text-[8px] font-semibold text-marker-red">SEQ {pad(n + 1)}</span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] leading-[1.7] text-ink">{g.name}</span>
                <span className="flex shrink-0 gap-1">
                  {g.ids.slice(0, 3).map(id => (
                    <span key={id} className="block h-[17px] w-[30px] overflow-hidden border border-ink/50 bg-paper-deep">
                      <Scene kind={SCENE[id]} />
                    </span>
                  ))}
                </span>
                <span className="w-8 shrink-0 text-right font-mono text-[8px] text-ink-faint">{pad(g.ids.length)} SH</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => go('overview')}
            className="group flex items-center justify-between border-t border-rule px-3.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-mute transition-colors hover:bg-paper-deep/60 hover:text-ink"
          >
            <span>打开归纳板</span>
            <ChevronRight size={11} className="text-ink-faint transition-transform group-hover:translate-x-[2px]" />
          </button>
        </Sheet>

        <Sheet className="flex flex-col lg:col-span-3">
          <div className="flex items-center justify-between border-b border-rule px-3.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em]">
            <span className="text-ink">SHOT LIST / 条目</span>
            <span className="text-ink-faint">04</span>
          </div>
          <div className="flex-1 px-3.5">
            {ITEMS.map((i, n) => (
              <button
                key={i.id}
                onClick={() => go('item', i.id)}
                className={cn(
                  'group flex w-full items-center gap-2 py-1.5 text-left',
                  n < ITEMS.length - 1 && 'border-b border-dashed border-rule'
                )}
              >
                <span className="font-mono text-[8px] text-ink-faint transition-colors group-hover:text-marker-red">SC{pad(n + 1)}</span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] leading-[1.7] text-ink-soft transition-colors group-hover:text-ink">
                  {i.title}
                </span>
                <span className="shrink-0 font-mono text-[8px] text-ink-faint">{i.duration}</span>
              </button>
            ))}
          </div>
          <button
            onClick={() => go('items')}
            className="group flex items-center justify-between border-t border-rule px-3.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-mute transition-colors hover:bg-paper-deep/60 hover:text-ink"
          >
            <span>全部画格</span>
            <ArrowUpRight size={11} className="text-ink-faint transition-colors group-hover:text-marker-red" />
          </button>
        </Sheet>

        <Sheet className="flex flex-col lg:col-span-4">
          <div className="flex items-center justify-between border-b border-rule px-3.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em]">
            <span className="text-ink">CALL SHEET / 今日通告</span>
            <span className="text-ink-faint">DAY 01</span>
          </div>
          <div className="flex-1 px-3.5">
            {TASKS.slice(0, 3).map((t, n) => (
              <div
                key={t.n}
                className={cn(
                  'flex items-center gap-2 py-[7px]',
                  n < 2 && 'border-b border-dashed border-rule'
                )}
              >
                <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', t.s === 'ok' ? 'bg-ink' : t.s === 'run' ? 'bg-marker-blue rec-dot' : 'bg-marker-red')} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] leading-[1.7] text-ink-soft">{t.n}</span>
                <span className={cn('shrink-0 font-mono text-[8px] uppercase', t.s === 'fail' ? 'text-marker-red' : 'text-ink-faint')}>{t.m}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => go('tasks')}
            className="group flex items-center justify-between border-t border-rule px-3.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-mute transition-colors hover:bg-paper-deep/60 hover:text-ink"
          >
            <span>打开拍摄日程</span>
            <ArrowRight size={11} className="text-ink-faint transition-colors group-hover:text-marker-red" />
          </button>
        </Sheet>
      </div>

      <Continuity page="SHEET 01" />
    </>
  )
}

/* ---------------- 条目卡 ---------------- */

function ItemCard({ i, n, onOpen }) {
  return (
    <Sheet className="group card-hover">
      <button onClick={onOpen} className="block w-full p-2.5 text-left">
        <ShotFrame
          scene={SCENE[i.id]}
          shot={pad(n)}
          move={MOVE[i.id]}
          take={TAKE[i.id]}
          caption={SLUG[i.id]}
          lens={LENS[i.id]}
        />
        <div className="mt-2 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Plat platform={i.platform} />
              <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">{i.duration} / 24 FPS</span>
            </div>
            <div className="mt-1 text-[14px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-marker-red">
              {i.title}
            </div>
          </div>
          <ArrowUpRight size={13} className="mt-1 shrink-0 text-ink-faint transition-colors group-hover:text-marker-red" />
        </div>
        <p className="mt-1 text-[12.5px] leading-[1.75] text-ink-soft">{i.summary}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {i.tags.map(t => <Tag key={t}>{t}</Tag>)}
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-dashed border-rule pt-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink-mute">
          <span>{i.author}</span>
          <span>{i.added}</span>
        </div>
      </button>
    </Sheet>
  )
}

/* ---------------- 条目页 ---------------- */

function ItemsPage({ go }) {
  const [filter, setFilter] = useState('all')
  const list = ITEMS.filter(i => filter === 'all' || i.platform === filter)
  return (
    <>
      <PageHead
        kicker="SHOT LIST / 分镜表"
        title="条目"
        sub={`共 ${ITEMS.length} 条 · 当前 ${list.length} 格在列 · 点击画格进入镜头`}
        code="BOARD 02 / 07"
        acts={
          <>
            <Btn small primary={filter === 'all'} onClick={() => setFilter('all')}>全部</Btn>
            <Btn small primary={filter === 'bili'} onClick={() => setFilter('bili')}>B站</Btn>
            <Btn small primary={filter === 'dy'} onClick={() => setFilter('dy')}>抖音</Btn>
          </>
        }
      />

      <div className="mb-2.5 flex items-center justify-between gap-3 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
        <span className="flex items-center gap-2">
          <span className="h-[4px] w-[4px] bg-marker-red" /> CONTACT SHEET — 2 × 2
        </span>
        <span className="shrink-0 text-ink-faint">{pad(list.length)} FRAMES · 16:9</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {list.map(i => (
          <ItemCard key={i.id} i={i} n={sceneNo(i.id)} onOpen={() => go('item', i.id)} />
        ))}
      </div>

      <Continuity page="SHEET 02" />
    </>
  )
}

/* ---------------- 详情 ---------------- */

function ItemDetail({ item, n, back, go }) {
  const [take, setTake] = useState(TAKE[item.id] || '01')
  const meta = [
    ['焦距', LENS[item.id] || '35MM'],
    ['时长', item.duration],
    ['光圈', 'f / 2.0'],
    ['帧率', '24 fps'],
    ['画幅', '16 : 9'],
    ['平台', PLAT_LABEL[item.platform]],
    ['作者', item.author],
    ['收藏于', item.added],
  ]

  return (
    <>
      <PageHead
        kicker={`SCENE ${pad(n)} / 分镜详情`}
        title={item.title}
        sub={item.summary}
        code={`SC ${pad(n)} / 04`}
        size="sm"
        acts={<Btn onClick={back}>← 返回条目</Btn>}
      />

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_258px]">
        <div className="min-w-0">
          <div className="group mb-2">
            <ShotFrame
              scene={SCENE[item.id]}
              shot={pad(n)}
              move={MOVE[item.id]}
              take={take}
              tagLg
              frameClassName="border-2"
            >
              <svg
                className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                viewBox="0 0 320 180"
                fill="none"
                aria-hidden="true"
              >
                <ellipse
                  cx="160"
                  cy="94"
                  rx="61"
                  ry="43"
                  stroke="#c94034"
                  strokeWidth="1.2"
                  strokeDasharray="4 5"
                  opacity="0.9"
                  transform="rotate(-4 160 94)"
                />
                <path d="M218 72 L244 58" stroke="#c94034" strokeWidth="0.9" opacity="0.8" />
              </svg>
              <span className="pointer-events-none absolute right-4 top-[17%] z-20 -rotate-2 font-mono text-[8px] uppercase tracking-[0.16em] text-marker-red">
                FOCUS / HOLD
              </span>
            </ShotFrame>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-mute">
              <span className="truncate">FIG. {pad(n)} — {SLUG[item.id]} / 湿地面反光与雾层</span>
              <span className="shrink-0 text-ink-faint">LENS {LENS[item.id]} · 24 FPS · 16:9</span>
            </div>
          </div>

          <section className="mb-7 mt-5">
            <SecHead n="01" t="SHOT NOTES / 核心要点" aside={`${item.points.length} NOTES`} />
            <ol>
              {item.points.map((pt, k) => (
                <li
                  key={k}
                  className="flex gap-3 border-b border-dashed border-rule/80 py-2.5 last:border-0"
                >
                  <span className="mt-[2px] flex h-[20px] w-[26px] shrink-0 items-center justify-center border border-ink bg-paper font-mono text-[9px] font-semibold text-ink">
                    {pad(k + 1)}
                  </span>
                  <span className="text-[13px] leading-[1.8] text-ink-soft">{pt}</span>
                  <span className="ml-auto hidden shrink-0 pt-[3px] font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint sm:block">
                    SHOT {pad(k + 1)}A
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-7">
            <SecHead n="02" t="SHOT LIST / 可执行步骤" aside={`${item.steps.length} SETUPS`} />
            <ol className="relative ml-1">
              {item.steps.map((pt, k) => (
                <li key={k} className="relative flex gap-3 pb-3 last:pb-0">
                  {k < item.steps.length - 1 && (
                    <span className="absolute left-[10px] top-[24px] h-[calc(100%-16px)] border-l border-dashed border-rule" />
                  )}
                  <span className="relative z-10 mt-[1px] flex h-[21px] w-[21px] shrink-0 items-center justify-center border border-ink bg-paper-card font-mono text-[8.5px] text-ink-mute">
                    {k + 1}
                  </span>
                  <span className="pt-[1px] text-[13px] leading-[1.75] text-ink-soft">{pt}</span>
                  <span className="ml-auto hidden shrink-0 pt-[3px] font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint sm:block">
                    S-{pad(k + 1)}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="mb-7">
            <SecHead n="03" t="AVOID / 容易踩的坑" aside={`${item.pitfalls.length} FLAGS`} />
            <ul className="space-y-2">
              {item.pitfalls.map((pt, k) => (
                <li key={k} className="hatch-red flex gap-2.5 border-l-2 border-marker-red bg-marker-redsoft/40 px-3 py-2">
                  <AlertTriangle size={13} className="mt-[3px] shrink-0 text-marker-red" />
                  <div>
                    <div className="mb-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-marker-red">
                      AVOID / {pad(k + 1)}
                    </div>
                    <span className="text-[12.5px] leading-[1.75] text-ink-soft">{pt}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SecHead n="04" t="DIALOGUE / 原文金句" aside={item.quotes.length ? 'ON SET' : 'EMPTY'} />
            {item.quotes.length ? (
              item.quotes.map(q => (
                <figure key={q.text} className="relative border border-rule bg-paper-card px-4 py-3.5">
                  <Quote size={22} className="absolute right-3 top-2 text-rule" fill="currentColor" />
                  <span className="absolute left-2.5 top-1 font-serif text-[34px] leading-[1] text-rule">“</span>
                  <blockquote className="serif-quote relative pl-5 text-[14px] leading-[1.9] text-ink-soft">
                    {q.text}
                  </blockquote>
                  <figcaption className="mt-2 flex items-center gap-2 pl-5 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-mute">
                    <span className="h-px w-5 bg-ink-faint" />
                    {q.t} / SC {pad(n)}
                  </figcaption>
                </figure>
              ))
            ) : (
              <p className="border border-dashed border-rule px-3 py-6 text-center font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-faint">
                NO DIALOGUE / 这条没有提取到金句
              </p>
            )}
          </section>
        </div>

        <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <Sheet>
            <div className="flex items-center justify-between border-b border-ink bg-ink px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-paper">
              <span>CAMERA REPORT</span>
              <span className="text-[#e3ded0]">ROLL 01</span>
            </div>
            <div className="px-3 py-1">
              {meta.map(([k, v], idx) => (
                <div
                  key={k}
                  className={cn(
                    'flex items-baseline justify-between gap-3 py-[6px] text-[11px] leading-[1.7]',
                    idx < meta.length - 1 && 'border-b border-dashed border-rule'
                  )}
                >
                  <span className="shrink-0 text-ink-mute">{k}</span>
                  <span className="truncate text-right font-mono text-[10px] text-ink">{v}</span>
                </div>
              ))}
            </div>
          </Sheet>

          <Sheet>
            <div className="px-3 py-2.5">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em]">
                <span className="text-ink-mute">TAKES / 镜次</span>
                <span className="text-ink-faint">3 ALT</span>
              </div>
              <div className="flex gap-1">
                {['01', '02', '03'].map(t => (
                  <button
                    key={t}
                    onClick={() => setTake(t)}
                    className={cn(
                      'flex-1 border py-1 font-mono text-[9px] tracking-[0.1em] transition-colors',
                      take === t
                        ? 'border-ink bg-ink text-paper'
                        : 'border-rule bg-paper text-ink-mute hover:border-ink hover:text-ink'
                    )}
                  >
                    T-{t}
                  </button>
                ))}
              </div>
              <div className="mt-2 border border-dashed border-rule px-2 py-1.5 text-center font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">
                48 格 / 24 FPS / 16:9
              </div>
            </div>
          </Sheet>

          <Sheet>
            <div className="px-3 py-2.5">
              <div className="mb-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-mute">TAGS / 检索关键词</div>
              <div className="flex flex-wrap gap-1">
                {item.tags.map(t => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          </Sheet>

          <div className="flex flex-col gap-2">
            <a
              href="#"
              onClick={e => e.preventDefault()}
              className="flex items-center justify-between border border-ink bg-ink px-3 py-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-paper transition-colors hover:border-marker-red hover:bg-marker-red"
            >
              <span>OPEN IN SOURCE / 原站</span>
              <ExternalLink size={12} />
            </a>
            <Stamp className="self-start">APPROVED · 已建卡</Stamp>
          </div>
        </div>
      </div>

      <Continuity page="SHEET 03" />
    </>
  )
}

/* ---------------- 检索 ---------------- */

function Highlight({ text, q }) {
  if (!q) return <>{text}</>
  const idx = text.indexOf(q)
  if (idx < 0) return <>{text}</>
  return <>{text.slice(0, idx)}<mark>{q}</mark>{text.slice(idx + q.length)}</>
}

function SearchPage({ go }) {
  const [q, setQ] = useState('显存')
  const needle = q.trim()
  const hits = ITEMS.filter(i =>
    !needle ||
    i.title.includes(needle) ||
    i.summary.includes(needle) ||
    i.points.some(p => p.includes(needle)) ||
    i.pitfalls.some(p => p.includes(needle))
  )

  return (
    <>
      <PageHead
        kicker="SEARCH / 检索台"
        title="检索"
        sub="中文子串匹配，结果为原文片段"
        code="BOARD 04 / 07"
        acts={<Stamp>INDEX READY</Stamp>}
      />

      <div className="mb-2.5 flex items-center justify-between gap-3 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
        <span className="flex items-center gap-2">
          <span className="h-[4px] w-[4px] bg-marker-red" /> SEARCH SUBTITLE / 字幕检索
        </span>
        <span className="shrink-0 text-ink-faint">ROLL 01–04</span>
      </div>

      <div className="mb-4 flex items-stretch gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute/70" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="输入关键词"
            className="w-full border border-ink bg-paper-card py-2.5 pl-9 pr-12 text-[13px] leading-[1.7] text-ink outline-none placeholder:text-ink-faint focus:border-marker-blue focus:ring-1 focus:ring-marker-blue/30"
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 border border-rule bg-paper px-1 py-[0.5px] font-mono text-[7.5px] uppercase tracking-[0.1em] text-ink-faint">
            A–Z
          </span>
        </div>
        <Btn primary className="h-[40px] shrink-0 px-4">搜索</Btn>
      </div>

      <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-mute">
        <span>CONTACT SHEET — MATCHES {pad(hits.length)} / {pad(ITEMS.length)}</span>
        <span className="truncate text-ink-faint">QUERY：「{needle || '—'}」</span>
      </div>

      <div className="space-y-2">
        {hits.length ? hits.map(i => {
          const hitText = [i.summary, ...i.points, ...i.pitfalls].find(t => needle && t.includes(needle)) || i.summary
          return (
            <Sheet key={i.id} className="group card-hover">
              <button onClick={() => go('item', i.id)} className="flex w-full items-start gap-3 p-2.5 text-left">
                <div className="w-[128px] shrink-0 sm:w-[150px]">
                  <ShotFrame
                    scene={SCENE[i.id]}
                    shot={pad(sceneNo(i.id))}
                    move={MOVE[i.id]}
                    take={TAKE[i.id]}
                    hideTake
                    crop={false}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Plat platform={i.platform} />
                    <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">
                      SC {pad(sceneNo(i.id))} · 字幕命中
                    </span>
                    <span className="ml-auto font-mono text-[8px] text-ink-faint">{i.duration}</span>
                  </div>
                  <div className="mt-1 text-[13.5px] font-semibold leading-[1.55] text-ink transition-colors group-hover:text-marker-red">
                    <Highlight text={i.title} q={needle} />
                  </div>
                  <div className="mt-0.5 text-[12.5px] leading-[1.75] text-ink-soft">
                    …<Highlight text={hitText} q={needle} />…
                  </div>
                </div>
                <div className="hidden shrink-0 items-center gap-1.5 self-center pl-1 sm:flex">
                  <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint transition-colors group-hover:text-marker-red">
                    OPEN
                  </span>
                  <ArrowUpRight size={13} className="text-ink-faint transition-colors group-hover:text-marker-red" />
                </div>
              </button>
            </Sheet>
          )
        }) : (
          <Sheet>
            <div className="flex flex-col items-center justify-center px-4 py-14">
              <div className="mb-3 h-10 w-[72px] border-2 border-dashed border-rule" />
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">NO FRAME / 没有匹配的内容</div>
            </div>
          </Sheet>
        )}
      </div>

      <div className="mt-7">
        <div className="mb-2 flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
          <span className="flex items-center gap-2">
            <span className="h-[4px] w-[4px] bg-marker-red" /> CONTACT SHEET / 全部 04 格
          </span>
          <span className="text-ink-faint">16:9 · 2 REELS</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ITEMS.map((i, n) => (
            <button key={i.id} onClick={() => go('item', i.id)} className="group text-left">
              <ShotFrame
                scene={SCENE[i.id]}
                shot={pad(n + 1)}
                move={MOVE[i.id]}
                take={TAKE[i.id]}
                hideTake
                crop={false}
              />
              <div className="mt-1 flex items-center gap-1.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-ink-faint">
                <span className="transition-colors group-hover:text-marker-red">SC {pad(n + 1)}</span>
                <span className="h-px flex-1 bg-rule/80" />
                <span>{LENS[i.id]}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Continuity page="SHEET 04" />
    </>
  )
}

/* ---------------- 问答 ---------------- */

function AskPage({ go }) {
  return (
    <>
      <PageHead
        kicker="DIALOGUE / 场记问答"
        title="问答"
        sub="答案只依据你的收藏，每条都带出处"
        code="BOARD 05 / 07"
      />

      <div className="max-w-[770px]">
        <div className="mb-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="w-full sm:w-[196px] sm:shrink-0">
            <ShotFrame
              scene="npc"
              shot="04"
              move="static"
              take="03"
              caption="INT. 对话 — 日"
              lens="85MM"
              crop={false}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between border border-rule bg-paper-card px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.14em]">
              <span className="flex items-center gap-1.5 text-ink-mute">
                <span className="rec-dot h-1.5 w-1.5 rounded-full bg-marker-red" /> INTERVIEW IN PROGRESS
              </span>
              <span className="text-ink-faint">ROLL 01 / 4 SCENES</span>
            </div>
            <div className="mt-2">
              <div className="font-mono text-[8px] uppercase tracking-[0.14em] text-marker-red">SUBJECT / 本场问题</div>
              <div className="mt-0.5 text-[12.5px] leading-[1.7] text-ink">{ASK[0].text}</div>
            </div>
            <div className="mt-2 flex items-center gap-2 border-t border-dashed border-rule pt-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">
              <span>CAM B · 85MM · f/2.0</span>
              <span className="ml-auto">TAKE 03</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {ASK.map((m, n) => {
            const qNo = ASK.slice(0, n + 1).filter(x => x.role === 'user').length
            const aNo = ASK.slice(0, n + 1).filter(x => x.role === 'ai').length
            return (
              <div key={n} className="flex gap-3">
                <div
                  className={cn(
                    'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-[9.5px] font-semibold',
                    m.role === 'user'
                      ? 'border-ink bg-paper-card text-ink'
                      : 'border-ink bg-ink text-paper'
                  )}
                >
                  {m.role === 'user' ? '我' : 'AI'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.16em] text-ink-faint">
                    <span>{m.role === 'user' ? `Q. ${pad(qNo)}` : `A. ${pad(aNo)}`}</span>
                    <span className="h-px flex-1 bg-rule/80" />
                    <span>{m.role === 'user' ? 'DIRECTOR' : 'SCRIPT SUPERVISOR'}</span>
                  </div>

                  {m.role === 'user' ? (
                    <p className="text-[13px] leading-[1.8] text-ink">{m.text}</p>
                  ) : (
                    <>
                      <div className="border-l border-rule pl-3">
                        {m.paras.map((p, k) => (
                          <p key={k} className="mb-2.5 text-[13px] leading-[1.9] text-ink-soft last:mb-0">
                            <Cited text={p} />
                          </p>
                        ))}
                      </div>
                      {m.cites.length ? (
                        <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                          {m.cites.map(c => (
                            <button
                              key={c.n}
                              onClick={() => {
                                const target = ITEMS.find(i => i.title === c.title)
                                if (target) go('item', target.id)
                              }}
                              className="group flex items-center gap-2 border border-rule bg-paper-card px-2.5 py-1.5 text-left transition-colors hover:border-ink"
                            >
                              <span className="flex h-[16px] w-[16px] shrink-0 items-center justify-center bg-marker-red font-mono text-[8px] font-semibold text-paper">
                                {c.n}
                              </span>
                              <span className="truncate text-[12.5px] leading-[1.7] text-ink-soft transition-colors group-hover:text-ink">
                                {c.title}
                              </span>
                              <span className="ml-auto shrink-0 font-mono text-[8px] tracking-[0.1em] text-ink-faint">{c.t}</span>
                              <ChevronRight size={11} className="shrink-0 text-ink-faint transition-all group-hover:translate-x-[2px] group-hover:text-marker-red" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="mt-3 inline-flex -rotate-1 items-center gap-2 border border-dashed border-marker-red/60 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-marker-red">
                          <AlertTriangle size={11} /> NO SOURCE / 无出处 · 资料里没有
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-7 flex items-stretch gap-2">
          <input
            placeholder="继续追问…"
            className="flex-1 border border-ink bg-paper-card px-3 py-2.5 text-[13px] leading-[1.7] text-ink outline-none placeholder:text-ink-faint focus:border-marker-blue focus:ring-1 focus:ring-marker-blue/30"
          />
          <Btn primary className="h-[40px] shrink-0 px-4">发送</Btn>
        </div>
      </div>

      <Continuity page="SHEET 05" />
    </>
  )
}

/* ---------------- 归纳 ---------------- */

function OverviewPage({ go }) {
  return (
    <>
      <PageHead
        kicker="SEQUENCE BOARD / 归纳"
        title="归纳"
        sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
        code="BOARD 06 / 07"
        acts={
          <>
            <Btn>重新生成</Btn>
            <Btn>导出 Markdown</Btn>
          </>
        }
      />

      <div className="mb-2.5 flex items-center justify-between gap-3 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
        <span className="flex items-center gap-2">
          <span className="h-[4px] w-[4px] bg-marker-red" /> SEQUENCE SHEET — 03 GROUPS
        </span>
        <span className="shrink-0 text-ink-faint">AUTO / 4 CARDS</span>
      </div>

      <div className="space-y-3">
        {GROUPS.map((g, n) => {
          const its = g.ids.map(id => ITEMS.find(x => x.id === id)).filter(Boolean)
          return (
            <Sheet key={g.name}>
              <div className="flex items-center gap-2.5 border-b border-ink bg-paper-deep/50 px-3.5 py-2">
                <span className="flex h-[22px] w-[38px] shrink-0 -rotate-1 items-center justify-center border border-marker-red/70 font-mono text-[8px] font-semibold tracking-[0.08em] text-marker-red">
                  SEQ {pad(n + 1)}
                </span>
                <h2 className="min-w-0 truncate text-[13.5px] font-semibold leading-[1.5] text-ink">{g.name}</h2>
                <span className="ml-auto shrink-0 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-mute">
                  {pad(g.ids.length)} SHOTS
                </span>
              </div>
              <div className="p-3.5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-[1.8] text-ink-soft">{g.one_line}</p>
                    <p className="mt-2.5 border-l-2 border-marker-blue bg-marker-bluesoft/60 py-1.5 pl-2.5 text-[12.5px] leading-[1.75] text-ink-soft">
                      <span className="font-semibold text-ink">建议 </span>
                      {g.why}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {its.map(i => (
                      <button key={i.id} onClick={() => go('item', i.id)} className="group w-[104px] text-left">
                        <ShotFrame
                          scene={SCENE[i.id]}
                          shot={pad(sceneNo(i.id))}
                          move={MOVE[i.id]}
                          take={TAKE[i.id]}
                          hideTake
                          crop={false}
                        />
                        <div className="mt-1 truncate font-mono text-[7.5px] uppercase tracking-[0.1em] text-ink-faint transition-colors group-hover:text-marker-red">
                          SC {pad(sceneNo(i.id))} · {i.duration}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 border-t border-dashed border-rule">
                  {its.map((i, k) => (
                    <button
                      key={i.id}
                      onClick={() => go('item', i.id)}
                      className="group flex w-full items-center gap-2.5 border-b border-rule/60 py-1.5 text-left last:border-0"
                    >
                      <span className="w-4 shrink-0 font-mono text-[8px] text-ink-faint">{pad(k + 1)}</span>
                      <Plat platform={i.platform} />
                      <span className="truncate text-[12.5px] leading-[1.7] text-ink transition-colors group-hover:text-marker-red">
                        {i.title}
                      </span>
                      <span className="ml-auto shrink-0 font-mono text-[8px] text-ink-faint">{i.duration}</span>
                      <ChevronRight size={11} className="shrink-0 text-ink-faint transition-all group-hover:translate-x-[2px] group-hover:text-marker-red" />
                    </button>
                  ))}
                </div>
              </div>
            </Sheet>
          )
        })}
      </div>

      <Continuity page="SHEET 06" />
    </>
  )
}

/* ---------------- 任务 ---------------- */

const TASK_META = {
  ok: { label: '已过', color: 'text-ink', dot: 'bg-ink' },
  run: { label: '拍摄中', color: 'text-marker-blue', dot: 'bg-marker-blue' },
  fail: { label: 'NG', color: 'text-marker-red', dot: 'bg-marker-red' },
}

function TasksPage() {
  const [retried, setRetried] = useState(false)

  return (
    <>
      <PageHead
        kicker="CALL SHEET / 拍摄日程"
        title="任务"
        sub="队列 1 个运行中，1 个失败"
        code="BOARD 07 / 07"
        acts={
          <Btn
            primary
            onClick={() => setRetried(true)}
            disabled={retried}
            className={retried ? 'cursor-default opacity-60' : ''}
          >
            {retried ? '已加入重试队列' : '重试失败'}
          </Btn>
        }
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border border-ink bg-paper-deep/60 px-3 py-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-soft">
        <span className="flex items-center gap-2">
          <Clapperboard size={11} /> CALL SHEET — DAY 01 / 2026-11-20
        </span>
        <span className="flex items-center gap-4">
          <span>CREW 03</span>
          <span>SCENE 04</span>
          <span className="flex items-center gap-1.5">
            <span className="rec-dot h-1.5 w-1.5 rounded-full bg-marker-red" /> REC
          </span>
        </span>
      </div>

      <Sheet>
        <div className="hidden grid-cols-[42px_minmax(0,1fr)_180px_92px_100px] gap-3 border-b border-rule bg-paper-card px-3.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-faint sm:grid">
          <span>#</span>
          <span>场次 / 任务</span>
          <span>进度 / PROGRESS</span>
          <span>状态</span>
          <span className="text-right">场记</span>
        </div>
        {TASKS.map((t, n) => {
          const meta = TASK_META[t.s]
          const isRetried = retried && t.s === 'fail'
          const statusLabel = isRetried ? '重试中' : meta.label
          return (
            <div
              key={t.n}
              className="grid grid-cols-[30px_minmax(0,1fr)] items-center gap-3 border-b border-dashed border-rule px-3.5 py-3 last:border-0 sm:grid-cols-[42px_minmax(0,1fr)_180px_92px_100px]"
            >
              <span className="font-mono text-[9.5px] text-ink-faint">{pad(n + 1)}</span>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] leading-[1.7] text-ink sm:text-[13px]">{t.n}</div>
                <div className="mt-0.5 flex items-center gap-2 sm:hidden">
                  <span className={cn('font-mono text-[8px] uppercase tracking-[0.1em]', isRetried ? 'text-marker-blue' : meta.color)}>
                    {statusLabel}
                  </span>
                  <span className="font-mono text-[8px] text-ink-faint">{isRetried ? 'QUEUED' : t.m}</span>
                </div>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <div className="film-track relative h-[9px] flex-1">
                  <div
                    className="relative z-10 h-full"
                    style={{
                      width: `${t.p}%`,
                      backgroundColor: isRetried ? '#3f5f8f' : t.s === 'fail' ? '#c94034' : t.s === 'run' ? '#3f5f8f' : '#26231e',
                    }}
                  />
                  <span className="film-tick absolute inset-0 z-20" />
                </div>
                <span className="w-8 shrink-0 text-right font-mono text-[8.5px] text-ink-mute">{t.p}%</span>
              </div>
              <div className="hidden items-center gap-1.5 sm:flex">
                <span className={cn('h-1.5 w-1.5 rounded-full', isRetried ? 'bg-marker-blue rec-dot' : meta.dot, t.s === 'run' && 'rec-dot')} />
                <span className={cn('font-mono text-[8px] uppercase tracking-[0.12em]', isRetried ? 'text-marker-blue' : meta.color)}>
                  {statusLabel}
                </span>
              </div>
              <span
                className={cn(
                  'hidden text-right font-mono text-[8px] uppercase tracking-[0.1em] sm:block',
                  t.s === 'fail' && !retried ? 'text-marker-red' : isRetried ? 'text-marker-blue' : 'text-ink-mute'
                )}
              >
                {isRetried ? 'QUEUED' : t.m}
              </span>
            </div>
          )
        })}
      </Sheet>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[8.5px] uppercase tracking-[0.16em] text-ink-mute">
          <span className="flex items-center gap-2">
            <span className="h-[4px] w-[4px] bg-marker-red" /> ATTACHED BOARDS / 今日附页
          </span>
          <span className="shrink-0 text-ink-faint">4 FRAMES · 16:9</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ITEMS.map((i, n) => (
            <div key={i.id}>
              <ShotFrame
                scene={SCENE[i.id]}
                shot={pad(n + 1)}
                move={MOVE[i.id]}
                take={TAKE[i.id]}
                hideTake
                crop={false}
              />
              <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[7.5px] uppercase tracking-[0.1em] text-ink-faint">
                <span>SC {pad(n + 1)} · {LENS[i.id]}</span>
                <span>{i.duration}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 border border-dashed border-rule px-3 py-2 text-[12.5px] leading-[1.7] text-ink-mute">
        <span className="flex items-center gap-1.5">
          <AlertTriangle size={11} className="text-marker-red" /> 场记备注：失败转写不阻塞其它任务，可单独重试。
        </span>
        <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-ink-faint">
          ROLL 01 · 4 SCENES · 24 FPS
        </span>
      </div>

      <Continuity page="SHEET 07" />
    </>
  )
}

/* ---------------- 外壳 ---------------- */

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => {
    setPage(p)
    if (id) setItemId(id)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const itemIndex = sceneNo(item.id)

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-[216px] shrink-0 flex-col border-r border-rule bg-[#f1ede2] px-3 py-5">
        <div className="mb-4 flex items-center gap-2 px-1.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-ink text-paper">
            <Clapperboard size={15} />
          </span>
          <div className="min-w-0">
            <div className="text-[12.5px] font-bold leading-[1.3] tracking-tight text-ink">收藏夹知识库</div>
            <div className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-marker-red">STORYBOARD / W7</div>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between border-y border-rule px-1.5 py-1 font-mono text-[7.5px] uppercase tracking-[0.14em] text-ink-mute">
          <span>SC 01–04</span>
          <span>REV 03</span>
        </div>

        <nav className="space-y-0.5">
          {NAV.map(({ key, label, Icon }, n) => (
            <button
              key={key}
              aria-label={label}
              onClick={() => {
                setPage(key)
                if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
              }}
              className={cn(
                'group flex w-full items-center gap-2.5 border-l-2 px-2.5 py-[6.5px] text-[13px] transition-all',
                page === key
                  ? 'border-marker-red bg-paper-card font-semibold text-ink shadow-[inset_0_0_0_1px_rgba(211,204,189,.7)]'
                  : 'border-transparent text-ink-soft hover:border-ink/30 hover:bg-white/50 hover:text-ink'
              )}
            >
              <Icon size={13} className={page === key ? 'text-ink' : 'text-ink-mute group-hover:text-ink'} />
              <span>{label}</span>
              <span className={cn('ml-auto font-mono text-[7.5px] tracking-[0.08em]', page === key ? 'text-marker-red' : 'text-ink-faint')}>
                {pad(n + 1)}
              </span>
            </button>
          ))}
        </nav>

        <div className="mt-5 border-t border-rule pt-2.5">
          <div className="mb-1 flex items-center justify-between px-1 font-mono text-[7.5px] uppercase tracking-[0.14em] text-ink-faint">
            <span>SCENE INDEX</span>
            <span>04</span>
          </div>
          {ITEMS.map((i, n) => (
            <button
              key={i.id}
              onClick={() => go('item', i.id)}
              className="group flex w-full items-center gap-2 px-1 py-1 text-left"
            >
              <span className="relative block h-[17px] w-[30px] shrink-0 overflow-hidden border border-ink/60 bg-paper-deep">
                <Scene kind={SCENE[i.id]} />
              </span>
              <span className="shrink-0 font-mono text-[7.5px] text-ink-faint transition-colors group-hover:text-marker-red">
                SC{pad(n + 1)}
              </span>
              <span className="truncate text-[9.5px] leading-[1.5] text-ink-mute transition-colors group-hover:text-ink">
                {i.title}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-auto">
          <div className="mb-3 border border-dashed border-rule px-2 py-1.5 font-mono text-[7.5px] uppercase leading-[1.9] tracking-[0.12em] text-ink-mute">
            <div className="flex justify-between"><span>LENS</span><span className="text-ink">35 mm</span></div>
            <div className="flex justify-between"><span>APERTURE</span><span className="text-ink">f / 2.0</span></div>
            <div className="flex justify-between"><span>RATE</span><span className="text-ink">24 fps</span></div>
          </div>
          <div className="mb-2 flex items-center justify-between px-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-ink-mute">
            <span>4 条 · 2 收藏夹</span>
            <span>REV 03</span>
          </div>
          <div className="mb-3 flex items-center gap-1.5 px-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-marker-blue">
            <span className="h-1.5 w-1.5 rounded-full bg-marker-blue" /> 网关在线
          </div>
          <div className="relative border border-ink/70">
            <div className="relative h-[60px] overflow-hidden">
              <Scene kind="street" />
              <span className="absolute left-0 top-0 bg-ink px-1 py-[0.5px] font-mono text-[7px] tracking-[0.1em] text-paper">
                SC 01
              </span>
              <span className="absolute bottom-1 right-1 flex items-center gap-1 font-mono text-[6.5px] uppercase tracking-[0.1em] text-marker-red">
                PAN <span className="h-px w-4 bg-marker-red" />
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-ink/40 bg-paper-card px-1 py-[2px] font-mono text-[6.5px] uppercase tracking-[0.1em] text-ink-mute">
              <span>END OF REEL 01</span>
              <span>01 / 01</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[1120px] flex-1 px-8 pb-16 pt-8">
        {page === 'index' && <Index go={go} />}
        {page === 'items' && <ItemsPage go={go} />}
        {page === 'item' && (
          <ItemDetail item={item} n={itemIndex} back={() => go('items')} go={go} />
        )}
        {page === 'search' && <SearchPage go={go} />}
        {page === 'ask' && <AskPage go={go} />}
        {page === 'overview' && <OverviewPage go={go} />}
        {page === 'tasks' && <TasksPage />}
      </main>
    </div>
  )
}
