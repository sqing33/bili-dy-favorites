import React from 'react'
import {
  ArrowRight, ArrowUpRight, ChevronRight, Sparkles, Layers,
  FolderTree, Link2, Leaf, MessageSquare,
} from 'lucide-react'
import { ITEMS, GROUPS } from '../data.js'
import { cn } from '../lib/utils.js'
import {
  Pebble, Panel, Btn, Chip, Eyebrow, Blob, Divider, Plat, Thumb, Toes,
} from '../components/pebble.jsx'

const pad = (n) => String(n).padStart(2, '0')
const pts = (ids) => ids.reduce((s, id) => {
  const it = ITEMS.find((x) => x.id === id)
  return s + (it ? it.points.length : 0)
}, 0)

/* 左栏：收藏视频行 */
function MiniRow({ i, n, onClick }) {
  return (
    <button type="button" onClick={onClick} className="rowp group">
      <Thumb i={i} h={50} className="w-[76px] shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-semibold text-ink">{i.title}</span>
        <span className="mt-1 flex items-center gap-1.5">
          {i.tags.slice(0, 2).map((t) => (
            <span key={t} className="whitespace-nowrap rounded-full bg-forest/8 px-1.5 py-[1px] text-[10px] text-ink-mute">{t}</span>
          ))}
        </span>
      </span>
      <span className="shrink-0 text-[10.5px] tabular-nums text-ink-mute">{i.duration}</span>
      <ChevronRight size={12} className="shrink-0 text-ink-mute/60 transition-transform duration-200 group-hover:translate-x-0.5" />
    </button>
  )
}

export default function IndexPage({ go }) {
  const first = ITEMS[0]
  const groups = GROUPS

  const quick = [
    { k: 'tasks', Icon: Link2, t: '添加新视频', d: '粘贴链接，自动转写并生成卡片' },
    { k: 'overview', Icon: FolderTree, t: '管理分组', d: '把同类收藏归到一组' },
    { k: 'ask', Icon: Sparkles, t: '智能总结', d: '一键提炼要点与知识卡片' },
  ]

  return (
    <div className="grid grid-cols-12 gap-5">
      {/* ---------- HERO ---------- */}
      <Pebble tone="moss" shape={0} className="col-span-12 lg:col-span-8" bodyClass="relative px-8 py-9 sm:px-10 sm:py-11">
        <Blob tone="moss" className="floaty -bottom-20 -right-14 h-[360px] w-[330px] opacity-80" />
        <Blob tone="clay" className="floaty right-8 bottom-2 h-[168px] w-[178px] opacity-70" style={{ animationDelay: '-7s' }} />
        <Blob tone="sand" className="-left-16 -top-14 h-[190px] w-[200px] opacity-60" />
        <div className="relative max-w-[500px]">
          <Eyebrow>收藏夹知识库 · BIOME 01</Eyebrow>
          <h1 className="mt-3.5 text-[31px] font-bold leading-[1.3] tracking-[-0.02em] text-forest-deep sm:text-[35px]">
            把收藏的视频<br className="hidden sm:block" /> 养成一页知识
          </h1>
          <p className="mt-4 max-w-[420px] text-[13px] leading-[1.95] text-forest-mid">
            每条收藏都已长成一颗卵石：要点、可执行步骤、容易踩的坑。像养苔藓一样，攒着攒着就有了自己的知识层。
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Btn variant="primary" onClick={() => go('items')}>
              去浏览我的视频 <ArrowRight size={13} />
            </Btn>
            <Btn variant="ghost" onClick={() => go('ask')}>直接提问</Btn>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2.5 text-[11px] text-forest-mid/85">
            <span className="dot pulse-dot h-[7px] w-[7px] bg-forest/55" />
            最近同步 2 小时前
            <span className="h-px w-7 bg-forest/25" />
            4 条 · 2 收藏夹
          </div>
        </div>
      </Pebble>

      {/* ---------- 右窄列 ---------- */}
      <div className="col-span-12 flex flex-col gap-5 lg:col-span-4">
        <Panel title="收藏概览" eyebrow="COLLECTION" tone="clay" shape={2} bodyClass="pb-4 pt-1">
          <div className="grid grid-cols-3 px-3">
            {[['04', '已收藏视频'], ['04', '已生成知识'], ['00', '待处理任务']].map(([v, k], n) => (
              <div key={k} className={cn('px-1 py-3 text-center', n < 2 && 'border-r border-clay-deep/20')}>
                <div className="text-[30px] font-black leading-none tabular-nums tracking-[-0.03em] text-forest-deep">{v}</div>
                <div className="mt-2 text-[11px] leading-[1.5] text-ink-soft">{k}</div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="分组概览（3 组）"
          eyebrow="GROUPS"
          tone="sand"
          shape={4}
          right={<button type="button" onClick={() => go('overview')} className="linkp">全部 <ChevronRight size={11} /></button>}
          bodyClass="px-2.5 pb-3 pt-1"
        >
          {groups.map((g) => (
            <button key={g.name} type="button" onClick={() => go('overview')} className="rowp">
              <span className="dotp h-7 w-7 shrink-0 bg-white/60 text-forest-mid">
                <Leaf size={13} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-semibold text-ink">{g.name}</span>
                <span className="mt-0.5 block text-[11px] text-ink-mute">{g.ids.length} 个收藏 · {pts(g.ids)} 条知识要点</span>
              </span>
              <ChevronRight size={12} className="shrink-0 text-ink-mute/70" />
            </button>
          ))}
        </Panel>
      </div>

      {/* ---------- 深林问答带 ---------- */}
      <Pebble
        tone="forest"
        shape={3}
        className="col-span-12"
        bodyClass="relative flex flex-col gap-6 px-8 py-7 lg:flex-row lg:items-center lg:gap-8"
      >
        <Blob tone="moss" className="floaty -left-10 -top-16 h-[220px] w-[220px] opacity-35" />
        <div className="relative min-w-0 lg:w-[40%]">
          <Eyebrow dark>知识问答 / ASK</Eyebrow>
          <h2 className="mt-2 text-[19px] font-bold leading-[1.5] text-cream">基于你的收藏，直接问</h2>
          <p className="mt-1.5 text-[12.5px] leading-[1.9] text-moss-light/85">答案只来自这 4 条视频，每条都标出处；没有依据就直说没有。</p>
        </div>
        <form
          className="relative flex flex-1 flex-wrap items-center gap-2.5"
          onSubmit={(e) => { e.preventDefault(); go('ask') }}
        >
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cream/45">
            <MessageSquare size={14} />
          </span>
          <input className="fieldp fieldp-dark fieldp-lead min-w-[180px] flex-1" placeholder="试试提问：例如「这 4 个视频的核心观点是什么？」" />
          <Btn variant="cream" type="submit">提问 <ArrowUpRight size={13} /></Btn>
        </form>
      </Pebble>

      {/* ---------- 底部三列 ---------- */}
      <Panel
        title="我的收藏视频（4）"
        eyebrow="ITEMS"
        tone="cream"
        shape={1}
        className="col-span-12 lg:col-span-5"
        right={<button type="button" onClick={() => go('items')} className="linkp">查看全部 <ArrowRight size={11} /></button>}
        bodyClass="px-2.5 pb-4 pt-1"
      >
        <div className="space-y-0.5">
          {ITEMS.map((i) => <MiniRow key={i.id} i={i} onClick={() => go('item', i.id)} />)}
        </div>
      </Panel>

      <Panel
        title="最近沉淀的知识"
        eyebrow="INSIGHTS"
        tone="clay"
        shape={5}
        className="col-span-12 lg:col-span-4"
        bodyClass="px-5 pb-5 pt-1"
      >
        <ul className="space-y-3.5">
          {[ITEMS[1].points[0], ITEMS[0].points[0], ITEMS[2].points[1]].map((p, n) => (
            <li key={n} className="flex gap-3">
              <span className="dot mt-[7px] h-[7px] w-[7px] shrink-0 bg-clay-deep/70" />
              <span className="text-[12.5px] leading-[1.9] text-ink-soft">{p}</span>
            </li>
          ))}
        </ul>
        <Divider tone="clay" className="mt-4" />
        <p className="mt-3 text-[11px] text-ink-mute">来自第 1 / 2 / 3 条的要点摘录</p>
      </Panel>

      <Panel
        title="快速操作"
        eyebrow="ACTIONS"
        tone="moss"
        shape={3}
        className="col-span-12 lg:col-span-3"
        bodyClass="px-2.5 pb-3 pt-1"
      >
        {quick.map(({ k, Icon, t, d }) => (
          <button key={t} type="button" onClick={() => go(k)} className="rowp">
            <span className="dotp h-8 w-8 shrink-0 bg-white/70 text-forest-mid"><Icon size={14} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-semibold text-ink">{t}</span>
              <span className="mt-0.5 block text-[11px] leading-[1.5] text-ink-mute">{d}</span>
            </span>
          </button>
        ))}
      </Panel>

      {/* ---------- 最新一条 ---------- */}
      <Pebble tone="cream" shape={2} className="col-span-12" bodyClass="relative p-6 sm:p-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <button type="button" onClick={() => go('item', first.id)} className="group w-full sm:w-[268px] sm:shrink-0">
            <Thumb i={first} h={150} className="transition-transform duration-300 group-hover:scale-[1.02]" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <Plat p={first.platform} />
              <Toes />
              <span className="text-[10px] font-semibold tracking-[0.18em] text-ink-mute">LATEST / {pad(1)} OF 04</span>
            </div>
            <button type="button" onClick={() => go('item', first.id)} className="mt-2.5 block text-left">
              <span className="text-[16px] font-bold leading-[1.55] text-ink transition-colors duration-200 group-hover:text-forest-deep hover:text-forest-deep">{first.title}</span>
            </button>
            <p className="mt-2 max-w-[560px] text-[12.5px] leading-[1.9] text-ink-soft">{first.summary}</p>
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {first.tags.map((t) => <Chip key={t}>{t}</Chip>)}
              <span className="ml-auto text-[11px] text-ink-mute">{first.author} · {first.added}</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <Btn variant="primary" small onClick={() => go('item', first.id)}>打开卡片 <ArrowRight size={12} /></Btn>
              <span className="text-[11px] text-ink-mute">4 要点 · 6 步 · 2 条坑</span>
            </div>
          </div>
        </div>
      </Pebble>
    </div>
  )
}