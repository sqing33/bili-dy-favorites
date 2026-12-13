import React from 'react'
import { Sparkles, ArrowRight, ArrowUpRight, ChevronRight, Search } from 'lucide-react'
import { ITEMS, GROUPS, TASKS } from '../data.js'
import { Card, Cap, Sec, Btn, Tag, Plat, Bar, Postmark, Vignette, Guilloche, pad } from '../components/album.jsx'

const KEYWORDS = ['显存', '塔防', '碰撞', 'Three.js']

export function ItemCard({ i, onClick }) {
  return (
    <Card on as="button" onClick={onClick} className="group h-full" bodyClass="flex h-full flex-col p-5 text-left">
      <div className="mb-3 flex items-center gap-2">
        <Plat p={i.platform} />
        <span className="font-mono text-[10px] text-mute">{i.duration}</span>
        <ArrowUpRight size={13} className="ml-auto text-mute transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
      <div className="font-serif text-[15.5px] font-semibold leading-[1.55] text-ink">{i.title}</div>
      <p className="mt-2 text-[12px] leading-[1.8] text-soft">{i.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
      </div>
      <div className="mt-3 flex items-center gap-2.5 border-t border-ink/15 pt-2.5 font-mono text-[9.5px] text-mute">
        <span>要点 {pad(i.points.length)}</span>
        <span className="h-2.5 w-px bg-ink/20" />
        <span>步骤 {pad(i.steps.length)}</span>
        <span className="h-2.5 w-px bg-ink/20" />
        <span>坑 {pad(i.pitfalls.length)}</span>
      </div>
      <div className="mt-auto flex items-center gap-2 pt-4 font-mono text-[9.5px] text-mute">
        <span>{i.added}</span>
        <span className="h-px w-3 bg-ink/30" />
        <span>{i.points.length} 要点</span>
        <span className="ml-auto">{i.steps.length} 步</span>
      </div>
    </Card>
  )
}

export default function Index({ go }) {
  const first = ITEMS[0]
  const rest = ITEMS.slice(1)
  return (
    <div className="animate-fadeup">
      {/* HERO */}
      <Card className="mb-5" pm={false} bodyClass="p-7">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_256px]">
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-px w-7 bg-ink/40" />
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-mute">本册 NO.04 / PHILATELIC ARCHIVE</span>
            </div>
            <h1 className="font-serif text-[33px] font-semibold leading-[1.24] tracking-[0.02em] text-ink">四段收藏，一页读完</h1>
            <p className="mt-3.5 max-w-[560px] text-[13px] leading-[1.9] text-soft">每条收藏都已转成一张“邮票”：要点、可执行步骤、容易踩的坑，都压在齿孔与邮戳之间。需要时再问它，答案会标出来源。</p>
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Btn primary onClick={() => go('ask')}><Sparkles size={13} />直接提问</Btn>
              <Btn onClick={() => go('overview')}>看归纳</Btn>
              <span className="font-mono text-[10px] tracking-[0.08em] text-mute">最近同步 2 小时前</span>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mute">入册进度</span>
              <Bar v={100} seg={30} className="min-w-[160px] max-w-[280px] flex-1" />
              <span className="shrink-0 font-mono text-[10px] text-mute">4 / 4 已制卡</span>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="relative border border-ink/20 bg-paper2 p-2.5">
              <Vignette className="h-[148px] w-full text-ink/75" />
              <Guilloche className="pointer-events-none absolute inset-0 h-full w-full text-ink/10" />
              <Postmark className="pointer-events-none absolute -bottom-3 right-0 h-[76px] w-[124px] rotate-[-9deg] text-post/45" />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[9px] tracking-[0.12em] text-mute">
              <span>票面 · 薄雾电车街角</span>
              <span>08:24</span>
            </div>
          </div>
        </div>
      </Card>

      {/* BENTO：大卡 + 窄列 */}
      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          on
          as="button"
          onClick={() => go('item', first.id)}
          className="group text-left lg:col-span-8"
          bodyClass="flex h-full flex-col p-5"
        >
          <Cap right={'NO.' + pad(1)}>最新入册 / LATEST</Cap>
          <div className="flex flex-1 flex-col gap-5 sm:flex-row">
            <div className="min-w-0 flex-1">
              <div className="mb-2.5 flex items-center gap-2">
                <Plat p={first.platform} />
                <span className="font-mono text-[10px] text-mute">{first.duration}</span>
              </div>
              <h2 className="font-serif text-[19px] font-semibold leading-[1.5] text-ink">{first.title}</h2>
              <p className="mt-2 text-[12.5px] leading-[1.85] text-soft">{first.summary}</p>
              <ul className="mt-3.5 space-y-1.5">
                {first.points.slice(0, 3).map((p) => (
                  <li key={p} className="flex gap-2 text-[12px] leading-[1.75] text-soft">
                    <span className="mt-[8px] h-px w-3 shrink-0 bg-ink/40" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {first.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-ink">
                  进入条目
                  <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </div>
              {first.quotes.length ? (
                <div className="mt-4 flex items-start gap-3 border-l-2 border-ink/20 pl-3">
                  <span className="font-serif text-[12.5px] leading-[1.8] text-ink">“{first.quotes[0].text}”</span>
                  <span className="ml-auto shrink-0 font-mono text-[9px] text-mute">{first.quotes[0].t}</span>
                </div>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[9px] tracking-[0.12em] text-mute">步骤</span>
                {first.steps.map((s, k) => (
                  <span key={s} className="border border-ink/20 px-1.5 py-1 font-mono text-[9.5px] text-soft">{pad(k + 1)} {s}</span>
                ))}
              </div>
            </div>
            <div className="hidden w-[186px] shrink-0 sm:block">
              <div className="border border-ink/20 bg-paper2 p-2">
                <Vignette className="h-[112px] w-full text-ink/70" />
              </div>
              <div className="mt-2 border border-ink/20 p-2.5">
                <div className="font-mono text-[9px] tracking-[0.14em] text-mute">收藏于</div>
                <div className="mt-1 font-mono text-[11px] text-ink">{first.added}</div>
                <div className="mt-2 border-t border-ink/15 pt-2 font-mono text-[9px] tracking-[0.1em] text-mute">{first.author}</div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-ink/15 pt-3.5">
            {[
              ['要点', first.points.length],
              ['步骤', first.steps.length],
              ['坑', first.pitfalls.length],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-2">
                <span className="font-mono text-[18px] leading-none text-ink">{pad(v)}</span>
                <span className="font-mono text-[9px] tracking-[0.1em] text-mute">{k}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-4">
          <Card bodyClass="p-4">
            <Cap right="04">本册统计 / METRICS</Cap>
            {[
              ['条目', '04', true],
              ['已生成卡片', '04', false],
              ['待处理', '01', false],
            ].map(([k, v, hot], n, arr) => (
              <div key={k} className={'flex items-baseline justify-between gap-3 py-2 ' + (n < arr.length - 1 ? 'border-b border-ink/15' : '')}>
                <span className="text-[12px] text-soft">{k}</span>
                <span className={'font-mono text-[22px] leading-none tabular-nums ' + (hot ? 'text-verm' : 'text-ink')}>{v}</span>
              </div>
            ))}
            <div className="mt-3 flex items-center gap-2">
              <Bar v={62} seg={20} className="flex-1" />
              <span className="font-mono text-[9.5px] text-mute">队列 62%</span>
            </div>
          </Card>

          <Card on as="button" onClick={() => go('overview')} className="flex-1 text-left" bodyClass="flex h-full flex-col p-4">
            <Cap>分册 / GROUPS</Cap>
            <div className="flex items-start gap-3">
              <span className="font-mono text-[30px] leading-none text-ink">03</span>
              <p className="text-[12px] leading-[1.8] text-soft">已分成三册，重复度最高的一组建议先看第 2 条。</p>
            </div>
            <div className="mt-3 space-y-1.5">
              {GROUPS.map((g, n) => (
                <div key={g.name} className="flex items-center gap-2 border-t border-ink/15 pt-1.5 text-[11.5px] text-soft">
                  <span className="font-mono text-[9px] text-mute">0{n + 1}</span>
                  <span className="truncate">{g.name}</span>
                  <span className="ml-auto font-mono text-[9.5px] text-mute">{g.ids.length}</span>
                </div>
              ))}
            </div>
            <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] text-mute">查看归纳<ChevronRight size={12} /></span>
          </Card>
        </div>
      </div>

      {/* BOTTOM：三列不等宽 */}
      <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card on as="button" onClick={() => go('search')} className="text-left lg:col-span-5" bodyClass="flex h-full flex-col p-5">
          <Cap right="03">检索 / SEARCH</Cap>
          <div className="flex items-center gap-2.5 border-b border-ink/25 pb-2.5">
            <Search size={14} className="text-ink" />
            <span className="text-[12.5px] text-mute">搜关键词，比如“显存”</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {KEYWORDS.map((k) => <Tag key={k}>{k}</Tag>)}
          </div>
          <p className="mt-auto pt-5 text-[12px] leading-[1.8] text-soft">范围覆盖标题、摘要、要点与标签，结果保留原文片段。</p>
        </Card>

        <Card className="lg:col-span-4" bodyClass="flex h-full flex-col p-5">
          <Cap right="04">任务 / QUEUE</Cap>
          <div className="space-y-2.5">
            {TASKS.slice(0, 3).map((t, n) => (
              <div key={n} className="flex items-center gap-2.5">
                <span className={'h-[6px] w-[6px] shrink-0 ' + (t.s === 'fail' ? 'bg-verm' : t.s === 'run' ? 'bg-post' : 'bg-ink/60')} />
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-soft">{t.n}</span>
                <span className="shrink-0 font-mono text-[9.5px] text-mute">{t.m}</span>
              </div>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-3 pt-5">
            <Bar v={62} seg={18} className="flex-1" />
            <span className="font-mono text-[9.5px] text-mute">01 运行中</span>
          </div>
        </Card>

        <Card className="lg:col-span-3" bodyClass="flex h-full flex-col justify-between p-5">
          <Cap>题记 / MOTTO</Cap>
          <blockquote className="font-serif text-[15px] leading-[1.85] text-ink">“能玩比好看重要一百倍。”</blockquote>
          <div className="mt-4 flex items-center gap-2 font-mono text-[10px] text-mute">
            <span className="h-px w-5 bg-ink/40" />
            00:47 · AI 做塔防游戏
          </div>
        </Card>
      </div>

      <Sec t="其余条目" no="A-02" aside="点击进入详情" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((i) => (
          <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />
        ))}
      </div>
    </div>
  )
}
