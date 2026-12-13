import React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ---------------- 岩性表 ----------------
   类名一律字面量，不做拼接（Tailwind v3 会 purge 掉拼接出来的类名）。 */
export const LITHO = [
  {
    key: 'sandstone', name: '砂岩', code: 'SS',
    bandCls: 'band-sandstone', lithCls: 'lith-sandstone',
    hex: '#c2823f', edge: '#a86c26', soft: '#f4e6d2',
  },
  {
    key: 'shale', name: '页岩', code: 'SH',
    bandCls: 'band-shale', lithCls: 'lith-shale',
    hex: '#75866b', edge: '#5b6b52', soft: '#e6eae0',
  },
  {
    key: 'limestone', name: '灰岩', code: 'LS',
    bandCls: 'band-limestone', lithCls: 'lith-limestone',
    hex: '#7a9fb5', edge: '#5b8399', soft: '#e2ecf1',
  },
]

export const lithFor = (seq) => LITHO[((seq % 3) + 3) % 3]

/* 假想孔深：完全由数据序号决定，同一条目在任何页面都得到同一个深度 */
export const depthFor = (seq) => Number((3.6 + seq * 2.4).toFixed(1))
export const fmtDepth = (v) => `${v.toFixed(1)}m`

/* ---------------- 平台 ---------------- */
export const PLAT = {
  bili: { label: 'B站', color: '#4f7a92', soft: '#e4edf2', line: '#c2d6e0' },
  dy: { label: '抖音', color: '#7a5c78', soft: '#f0e8ef', line: '#dccada' },
}

export const PlatChip = ({ p }) => {
  const c = PLAT[p] || PLAT.bili
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-[3px] px-1.5 py-[1px] text-[10.5px] font-medium leading-[1.5]"
      style={{ background: c.soft, color: c.color, boxShadow: `inset 0 0 0 1px ${c.line}` }}
    >
      <span className="h-[5px] w-[5px] rounded-[1px]" style={{ background: c.color }} />
      {c.label}
    </span>
  )
}

export const Tag = ({ children }) => (
  <span className="rounded-[3px] bg-[#f1eee7] px-1.5 py-[1px] text-[10.5px] text-ink-mute shadow-[inset_0_0_0_1px_rgba(35,33,29,.08)]">
    {children}
  </span>
)

/* ---------------- 岩芯盒：格槽 ----------------
   卡片之间露出的就是盒壁（.box-wall 的 inset 双侧暗边）。 */
export const CoreBox = ({ cols = '', gap = 'gap-2.5', pad = 'p-2', soft = false, className = '', children }) => (
  <div className={cn(soft ? 'box-wall-soft' : 'box-wall', pad, className)}>
    <div className={cn('grid grid-cols-1', cols, gap)}>{children}</div>
  </div>
)

/* ---------------- 条目卡：左侧 5px 岩性色带 ---------------- */
export const ItemCard = ({ i, seq, onClick, large = false }) => {
  const L = lithFor(seq)
  const d = depthFor(seq)
  return (
    <div
      className="core-card group flex overflow-hidden transition-all duration-200 hover:-translate-y-[1px] hover:shadow-[inset_0_0_0_1px_rgba(176,92,30,.45),inset_0_1px_0_rgba(255,255,255,.9),0_3px_9px_rgba(35,33,29,.10)]"
    >
      <span className={cn('w-[5px] shrink-0', L.bandCls)} aria-hidden="true" />
      <button onClick={onClick} className="flex min-w-0 flex-1 flex-col gap-2 p-3.5 text-left">
        <div className="flex items-center gap-2">
          <PlatChip p={i.platform} />
          <span className="font-mono text-[10.5px] tabular-nums text-ochre">{fmtDepth(d)}</span>
          <span className="font-mono text-[10.5px] text-ink-mute/70">{i.duration}</span>
          <ArrowRight
            size={13}
            className="ml-auto -translate-x-1 text-ink-mute/40 opacity-0 transition-all group-hover:translate-x-0 group-hover:text-ochre group-hover:opacity-100"
          />
        </div>
        <div className={cn('font-medium leading-[1.55] text-ink', large ? 'text-[15.5px]' : 'text-[14px]')}>
          {i.title}
        </div>
        <div className={cn('leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>
          {i.summary}
        </div>
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {i.tags.map((t) => <Tag key={t}>{t}</Tag>)}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-1.5 font-mono text-[10.5px] text-ink-mute/80">
          <span className="rounded-[2px] px-1 py-[1px] text-[10px] tracking-[0.06em]" style={{ background: L.soft, color: L.edge }}>
            {L.code}·{String(seq + 1).padStart(2, '0')}
          </span>
          <span className="font-sans">{i.author}</span>
          <span className="text-rule">·</span>
          <span>{i.added}</span>
        </div>
      </button>
    </div>
  )
}

/* ---------------- 深度标尺（横向） ----------------
   等宽刻度 + 每 major 格一个加长刻度 + 数字标注 */
export const DepthRuler = ({ n = 41, major = 5, unit = '格', className = '' }) => (
  <div className={cn('select-none', className)} aria-hidden="true">
    <div className="flex h-[10px] items-end border-b border-rule/70">
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className="flex flex-1 justify-start">
          <span className={cn('block w-px', k % major === 0 ? 'h-[9px] tick-major' : 'h-[5px] tick')} />
        </span>
      ))}
    </div>
    <div className="flex">
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className="flex-1 pt-[3px]">
          {k % major === 0 && (
            <span className="font-mono text-[10px] leading-none tabular-nums text-ink-mute/80">
              {k === n - 1 ? `${k}${unit}` : k}
            </span>
          )}
        </span>
      ))}
    </div>
  </div>
)

/* ---------------- 纵向分层柱（signature） ----------------
   layers: [{ label, sub, thickness, lith }]
   层厚与颜色由数据序号决定；层界线用赭石；左侧是等宽深度标尺。 */
export const CoreColumn = ({
  layers, top = 0, height = 340, width = 56, showLabels = true, className = '',
}) => {
  let acc = top
  const rows = layers.map((l) => {
    const from = acc
    acc = Number((acc + l.thickness).toFixed(2))
    return { ...l, from, to: acc }
  })
  const span = rows[rows.length - 1].to - top || 1
  const pct = (v) => ((v - top) / span) * 100
  const TICKS = 10
  const ticks = Array.from({ length: TICKS + 1 }, (_, k) => ({
    k,
    pct: (k / TICKS) * 100,
    label: (top + (span * k) / TICKS).toFixed(1),
  }))

  return (
    <div className={cn('flex gap-2.5', className)}>
      {/* 标尺 */}
      <div className="relative w-[46px] shrink-0" style={{ height }}>
        <span className="absolute bottom-0 right-0 top-0 w-px bg-rule/80" aria-hidden="true" />
        {ticks.map((t) => (
          <div
            key={t.k}
            className="absolute right-0 flex items-center justify-end gap-1"
            style={{ top: `${t.pct}%`, transform: 'translateY(-50%)' }}
          >
            <span className="font-mono text-[10px] leading-none tabular-nums text-ink-mute">{t.label}m</span>
            <span className={cn('block h-px', t.k % 5 === 0 ? 'w-[9px] tick-major' : 'w-[5px] tick')} />
          </div>
        ))}
      </div>

      {/* 柱体 */}
      <div
        className="relative shrink-0 overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgba(35,33,29,.38)]"
        style={{ width, height }}
      >
        {rows.map((r, k) => (
          <div
            key={`f${k}`}
            className={cn('absolute left-0 right-0', r.lith.lithCls)}
            style={{ top: `${pct(r.from)}%`, height: `${pct(r.to) - pct(r.from)}%` }}
          />
        ))}
        {/* 层界线：赭石 */}
        {rows.map((r, k) => (
          <span
            key={`l${k}`}
            className={cn('absolute left-0 right-0 h-[2px]', k === 0 ? 'bed-line-soft' : 'bed-line')}
            style={{ top: `${pct(r.from)}%`, transform: 'translateY(-1px)' }}
          />
        ))}
        <span className="absolute bottom-0 left-0 right-0 h-[2px] bed-line-soft" aria-hidden="true" />
        <span className="core-round pointer-events-none absolute inset-0" aria-hidden="true" />
      </div>

      {/* 层标注 */}
      {showLabels && (
        <div className="relative min-w-0 flex-1" style={{ height }}>
          {rows.map((r, k) => (
            <div
              key={`t${k}`}
              className="absolute left-0 right-0 flex flex-col justify-center gap-0.5 pl-3 pr-1"
              style={{ top: `${pct(r.from)}%`, height: `${pct(r.to) - pct(r.from)}%` }}
            >
              <span className="absolute left-0 top-0 h-px w-2.5 bg-rule" aria-hidden="true" />
              <div className="flex min-w-0 items-baseline gap-1.5">
                <span className="min-w-0 truncate text-[12.5px] font-medium leading-tight text-ink">{r.label}</span>
                <span
                  className="shrink-0 rounded-[2px] px-1 py-[1px] font-mono text-[10px] leading-none"
                  style={{ background: r.lith.soft, color: r.lith.edge }}
                >
                  {r.lith.code}
                </span>
              </div>
              <div className="flex min-w-0 items-baseline gap-2">
                {r.sub && <span className="min-w-0 truncate text-[11.5px] leading-snug text-ink-mute">{r.sub}</span>}
                <span className="ml-auto shrink-0 font-mono text-[10px] leading-snug tabular-nums text-ink-mute">
                  {r.from.toFixed(1)}–{r.to.toFixed(1)}m
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------- 横向岩芯样（总览页 hero 视觉） ---------------- */
export const CoreSample = ({ segs, height = 58, className = '' }) => {
  const total = segs.reduce((s, x) => s + x.thickness, 0) || 1
  let acc = 0
  const rows = segs.map((s) => {
    const from = acc
    acc += s.thickness
    return { ...s, from, to: acc }
  })
  return (
    <div className={className}>
      <div
        className="relative overflow-hidden rounded-[3px] shadow-[inset_0_0_0_1px_rgba(35,33,29,.38)]"
        style={{ height }}
      >
        <div className="flex h-full">
          {rows.map((r, k) => (
            <div key={k} className={cn('relative h-full', r.lith.lithCls)} style={{ width: `${(r.thickness / total) * 100}%` }}>
              {k > 0 && <span className="bed-line absolute bottom-0 left-0 top-0 w-[2px]" aria-hidden="true" />}
              <span className="absolute bottom-[3px] left-1.5 font-mono text-[10px] leading-none text-[#2a2620]/70">
                {r.lith.code}
              </span>
            </div>
          ))}
        </div>
        <span className="core-round-x pointer-events-none absolute inset-0" aria-hidden="true" />
      </div>
      {/* 深度标尺：等宽刻度 + 每 5 格加长 + 数字 */}
      <DepthRuler n={41} major={5} unit="m" className="mt-1" />
    </div>
  )
}
