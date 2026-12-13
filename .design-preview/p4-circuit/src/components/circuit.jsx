import React from 'react'
import { Play } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ============================================================
   P4 · Bento × 电路板 PCB —— 材质组件
   signature
   1 走线：SVG path，只走直角和 45°，2px，转角圆滑，关键路径通电发光
   2 焊盘：金环 + 中心深色过孔，散布在卡片角与走线端点
   3 丝印位号：U1 / R4 / C12 / J3，全站每张卡片都有
   4 丝印边框：白 1px，四角断开一小段（像丝印没印满）
   5 通电指示：进度条 = 一条走线，走过的部分发光
   ============================================================ */

/* ---------------- 位号 ---------------- */
export const Ref = ({ id, className = '' }) => <span className={cn('ref', className)}>{id}</span>
export const RefS = ({ id, className = '' }) => <span className={cn('ref-s', className)}>{id}</span>

/* ---------------- 焊盘 ---------------- */
export const Pad = ({ sq, live, dim, hole, tier, size = 9, className = '', style }) => (
  <span
    aria-hidden
    className={cn(
      'pad',
      sq && 'pad-sq',
      live && 'pad-live',
      dim && 'pad-dim',
      hole && 'pad-hole',
      tier && 'pad-tier',
      className,
    )}
    style={{ '--pad': size + 'px', ...style }}
  />
)

/* ---------------- 丝印边框（四角断开）---------------- */
const Silk = () => (
  <>
    <span className="silk silk-t" aria-hidden />
    <span className="silk silk-r" aria-hidden />
    <span className="silk silk-b" aria-hidden />
    <span className="silk silk-l" aria-hidden />
  </>
)

/* ---------------- 卡片外壳：基板 + 丝印框 + 位号 + 角焊盘 ---------------- */
export const Card = ({
  as: Tag = 'div', des, hi, hit, row, pads = true,
  className = '', bodyClass = '', children, ...rest
}) => (
  <Tag {...rest} className={cn('pcb group/pcb', hi && 'pcb-hi', hit && 'pcb-hit', className)}>
    <Silk />
    {des ? <Ref id={des} /> : null}
    {pads ? (
      <>
        <Pad className="pad-tr" />
        <Pad sq className="pad-bl" />
      </>
    ) : null}
    <div className={cn('pcb-body', row && 'pcb-body-row', bodyClass)}>{children}</div>
  </Tag>
)

/* ---------------- 走线：只走直角和 45° ---------------- */
export const Trace = ({ d, w, h, live, tone, className = '', children }) => (
  <svg
    width={w}
    height={h}
    viewBox={`0 0 ${w} ${h}`}
    aria-hidden
    className={cn(
      'trace',
      live && 'trace-live',
      tone === 'hi' && 'trace-hi',
      tone === 'gold' && 'trace-gold',
      tone === 'silk' && 'trace-silk',
      className,
    )}
  >
    <path d={d} />
    {children}
  </svg>
)

/* 折线生成器：横 → 45° 斜 → 横 → 45° 斜 → 横（斜段 dx === dy，硬规则） */
export const zig = (w, y1, y2, a, b, x0 = 0) => {
  const dy = y1 - y2
  return `M${x0} ${y1}H${a}L${a + dy} ${y2}H${b}L${b + dy} ${y1}H${w - x0}`
}

/* ---------------- signature 5：进度条 = 一条走线，走过的部分发光 ---------------- */
export const TraceBar = ({ v, tone = 'ok', w = 132, h = 13, className = '' }) => {
  const y1 = h - 3
  const y2 = 3
  const d = zig(w, y1, y2, Math.round(w * 0.26), Math.round(w * 0.58), 4)
  const fill = tone === 'fail' ? 'bar-fail' : tone === 'run' ? 'bar-run' : 'bar-ok'
  return (
    <span
      aria-hidden
      className={cn('relative inline-block align-middle', className)}
      style={{ width: w, height: h }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="trace">
        <path d={d} />
        <path
          d={d}
          className={fill}
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - v}
        />
        {tone === 'run' ? (
          <circle r="2.4" fill="#eafff4">
            <animateMotion dur="1.7s" repeatCount="indefinite" path={d} />
          </circle>
        ) : null}
      </svg>
      <Pad size={8} className="absolute" style={{ left: 0, top: y1 - 4 }} live={v > 0} dim={v <= 0} />
      <Pad size={8} sq className="absolute" style={{ right: 0, top: y1 - 4 }} live={v >= 100} dim={v < 100} />
    </span>
  )
}

/* ---------------- 状态焊盘 ---------------- */
export const StatusPad = ({ s, size = 10 }) =>
  s === 'ok' ? <Pad live size={size} />
    : s === 'run' ? <Pad size={size} className="pad-blink" />
      : <Pad hole size={size} />

/* ---------------- 关键路径：通电走线 + 电流脉冲 ---------------- */
export const LivePath = ({ w = 520, label = 'NET-01', className = '' }) => {
  const d = `M0 30H150L162 18H330L342 30H${w}`
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ maxWidth: w }} aria-hidden>
      <svg width={w} height="40" viewBox={`0 0 ${w} 40`} className="trace trace-live">
        <path d={d} />
        <circle r="2.6" fill="#eafff4">
          <animateMotion dur="2.4s" repeatCount="indefinite" path={d} />
        </circle>
      </svg>
      <Pad size={9} live className="absolute" style={{ left: -4, top: 26 }} />
      <Pad size={9} sq live className="absolute" style={{ right: -4, top: 26 }} />
      <span
        className="absolute whitespace-nowrap font-mono text-[9px] tracking-[0.14em] text-ink-mute"
        style={{ left: 176, top: 1 }}
      >{label}</span>
    </div>
  )
}

/* ---------------- 读数走线：一条带 45° 折角的短走线，两端是焊盘 ---------------- */
export const MeterTrace = ({ w = 196, h = 13, className = '' }) => {
  const y1 = h - 3
  return (
    <span
      aria-hidden
      className="relative inline-block align-middle"
      style={{ width: w, height: h }}
    >
      <Trace
        w={w}
        h={h}
        className={className}
        d={zig(w, y1, 3, Math.round(w * 0.3), Math.round(w * 0.65), 4)}
      />
      <Pad size={8} className="absolute" style={{ left: 0, top: y1 - 4 }} />
      <Pad size={8} sq dim className="absolute" style={{ right: 0, top: y1 - 4 }} />
    </span>
  )
}

/* ---------------- 按钮 ---------------- */
export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn('btn', small ? 'btn-sm' : 'btn-md', primary ? 'btn-live' : 'btn-silk', className)}
  >
    {children}
  </button>
)

/* ---------------- 小节标题 ---------------- */
export const Sec = ({ t, des, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    {des ? <RefS id={des} /> : null}
    <span className="shrink-0 text-[12.5px] font-semibold tracking-[0.14em] text-ink">{t}</span>
    <span className="hair h-px flex-1" />
    {aside ? <span className="shrink-0 font-mono text-[10.5px] text-ink-mute">{aside}</span> : null}
  </div>
)

/* ---------------- 页头 ---------------- */
export const Head = ({ t, sub, acts, size = 27, code }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <div className="mb-3 flex items-center gap-2.5">
        <Pad live size={8} />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-mute">{code}</span>
        <Trace w={70} h={10} d="M0 6H26L30 2H70" className="trace-soft" />
      </div>
      <h1 className="font-semibold leading-[1.25] tracking-tight text-ink" style={{ fontSize: size }}>{t}</h1>
      <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 带标题的卡片（详情页各段）---------------- */
export const SectionCard = ({
  des, t, aside, className = '', bodyClass = 'px-5 pb-4 pt-7', children,
}) => (
  <Card des={des} className={className} bodyClass={bodyClass}>
    <div className="mb-3.5 flex items-center gap-3">
      <span className="shrink-0 text-[12.5px] font-semibold tracking-[0.14em] text-ink">{t}</span>
      <span className="hair h-px flex-1" />
      {aside ? <span className="shrink-0 font-mono text-[10.5px] text-ink-mute">{aside}</span> : null}
    </div>
    {children}
  </Card>
)

/* ---------------- 平台标记：B站 = 实心焊盘 / 抖音 = 空焊盘 ---------------- */
export const Plat = ({ p }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 border px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.6] tracking-[0.06em]',
      p === 'bili' ? 'border-pad/50 text-pad-hi' : 'border-trace-hi/60 text-trace-hi',
    )}
  >
    <Pad size={7} dim={p !== 'bili'} />
    {p === 'bili' ? 'B站' : '抖音'}
  </span>
)

/* ---------------- 标签 ---------------- */
export const Tag = ({ children }) => (
  <span className="edge-soft inline-flex items-center px-1.5 py-[1px] font-mono text-[10.5px] leading-[1.6] text-ink-mute">
    #{children}
  </span>
)

/* ---------------- 图例项 ---------------- */
export const LegendItem = ({ sym, children }) => (
  <span className="flex items-center gap-2">
    {sym}
    <span className="font-mono text-[10.5px] tracking-[0.06em] text-ink-soft">{children}</span>
  </span>
)

/* ---------------- 媒体占位：走线从上下边缘进到中心 IC ---------------- */
export const MediaFrame = ({ platform, duration, h = 208, label = '封面 / 代表帧', className = '' }) => {
  const mid = h / 2
  const y1 = Math.round(mid * 0.4)
  const top = `M8 0V${y1}L20 ${y1 + 12}V${mid - 25}`
  const bot = `M32 ${h}V${h - y1}L20 ${h - y1 - 12}V${mid + 25}`
  return (
    <div className={cn('pour edge relative overflow-hidden bg-board-hi', className)} style={{ height: h }}>
      <span className="absolute left-1/2 top-0 -translate-x-1/2"><Trace w={40} h={h} d={top} /></span>
      <span className="absolute bottom-0 left-1/2 -translate-x-1/2"><Trace w={40} h={h} d={bot} /></span>
      <Pad size={8} className="absolute" style={{ left: 'calc(50% - 16px)', top: -4 }} />
      <Pad size={8} sq className="absolute" style={{ left: 'calc(50% + 8px)', bottom: -4 }} />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="ic">
          <Play size={15} className="ml-[2px] text-pad-hi" fill="currentColor" />
        </span>
      </span>
      {platform ? <span className="absolute left-2.5 top-2.5"><Plat p={platform} /></span> : null}
      <span className="absolute right-2.5 top-2.5 font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">{label}</span>
      {duration ? (
        <span className="edge absolute bottom-2.5 left-2.5 flex items-center gap-1.5 bg-mask/85 px-1.5 py-0.5">
          <Pad size={7} />
          <span className="font-mono text-[10.5px] text-ink-soft">{duration}</span>
        </span>
      ) : null}
    </div>
  )
}

/* ---------------- 侧栏标记：一颗 IC 的封装 ---------------- */
export const ChipMark = ({ className = '' }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" className={className} aria-hidden>
    <rect x="0.5" y="0.5" width="25" height="25" rx="2" fill="#0d3b2e" stroke="rgba(232,240,234,.4)" />
    <rect x="7.5" y="7.5" width="11" height="11" fill="#d4a72c" />
    <rect x="10.5" y="10.5" width="5" height="5" fill="#0a2c22" />
    <g fill="rgba(232,240,234,.5)">
      <rect x="3" y="8.8" width="4" height="1.4" />
      <rect x="3" y="12.3" width="4" height="1.4" />
      <rect x="3" y="15.8" width="4" height="1.4" />
      <rect x="19" y="8.8" width="4" height="1.4" />
      <rect x="19" y="12.3" width="4" height="1.4" />
      <rect x="19" y="15.8" width="4" height="1.4" />
    </g>
  </svg>
)

/* ---------------- HERO 示意图：这块 bento 板子的走线图 ---------------- */
export const BoardMap = ({ className = '' }) => (
  <svg viewBox="0 0 268 176" width="268" height="176" className={className} aria-hidden>
    <rect x="0.5" y="0.5" width="267" height="175" rx="2" fill="#0a2c22" stroke="rgba(232,240,234,.22)" />
    <g fill="rgba(18,74,58,.9)" stroke="rgba(232,240,234,.34)">
      <rect x="14.5" y="30.5" width="128" height="74" />
      <rect x="152.5" y="30.5" width="101" height="33" />
      <rect x="152.5" y="71.5" width="101" height="33" />
      <rect x="14.5" y="114.5" width="76" height="24" />
      <rect x="98.5" y="114.5" width="76" height="24" />
      <rect x="182.5" y="114.5" width="71" height="24" />
    </g>
    <g fill="none" stroke="#1f7a5a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M22 14H58L70 26V30" />
      <path d="M142 48H152" />
      <path d="M142 88H152" />
      <path d="M52 104V114" />
      <path d="M120 104V108L126 114" />
      <path d="M203 104V108L209 114" />
      <path d="M90 126H98" />
      <path d="M174 126H182" />
      <path d="M240 14V22L232 30" />
    </g>
    <path
      d="M22 14H58L70 26V30"
      fill="none"
      stroke="#35e08a"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      style={{ filter: 'drop-shadow(0 0 3px rgba(53,224,138,.6))' }}
    />
    <circle r="2.6" fill="#eafff4">
      <animateMotion dur="1.9s" repeatCount="indefinite" path="M22 14H58L70 26V30" />
    </circle>
    <g>
      {[
        [22, 14], [142, 48], [142, 88], [52, 104], [120, 104],
        [203, 104], [90, 126], [174, 126], [240, 14], [232, 30],
      ].map(([x, y]) => (
        <g key={x + '-' + y}>
          <circle cx={x} cy={y} r="4" fill="#d4a72c" />
          <circle cx={x} cy={y} r="1.4" fill="#0a2c22" />
        </g>
      ))}
    </g>
    <g
      fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
      fontSize="7.5"
      fill="rgba(232,240,234,.55)"
      letterSpacing="1"
    >
      <text x="18" y="41">U2</text>
      <text x="156" y="41">DS1</text>
      <text x="156" y="82">U3</text>
      <text x="18" y="125">U11</text>
      <text x="102" y="125">U12</text>
      <text x="186" y="125">U13</text>
      <text x="246" y="12">J1</text>
    </g>
    <g stroke="rgba(232,240,234,.3)" strokeWidth="1">
      <path d="M14 150H253M14 146V154M253 146V154" />
    </g>
    <rect x="110" y="144" width="46" height="12" fill="#0a2c22" />
    <text
      x="133" y="153" textAnchor="middle" fontSize="8.5" fill="#d4a72c" letterSpacing="1.2"
      fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
    >1120</text>
    <text
      x="14" y="168" fontSize="7.5" fill="rgba(232,240,234,.45)" letterSpacing="1.4"
      fontFamily="ui-monospace,SFMono-Regular,Menlo,monospace"
    >FR-4 / 2L / 1.6mm</text>
  </svg>
)
