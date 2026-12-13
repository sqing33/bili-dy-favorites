import React from 'react'
import { Play, Scissors } from 'lucide-react'
import { cn } from '../lib/utils.js'

/* ============================================================
   P2 · Bento × 织物缝纫 —— 材质组件
   卡片 = 布底 + 1px 实线边 + 内缩 4px 虚线针脚圈 + 柔和布感投影
   ============================================================ */

/* 编织纹理：字面量映射表，避免拼接类名被 purge */
const WEAVE = { fine: 'wv-fine', coarse: 'wv-coarse', twill: 'wv-twill' }
/* 毛边 */
const FRAY = { b: 'fray-b', r: 'fray-r' }
/* 拼布色 */
export const PATCH = { r: 'patch-r', g: 'patch-g', y: 'patch-y', t: 'patch-t' }

export const ST = { r: 'var(--st-r)', g: 'var(--st-g)', y: 'var(--st-y)', ink: 'var(--ink)' }

/* ---------------- 卡片外壳 ---------------- */

export const Cloth = ({
  as: Tag = 'div', weave = 'fine', st, o, fray, hov, patch,
  className = '', children, style, ...rest
}) => (
  <Tag
    {...rest}
    className={cn(
      'cloth',
      WEAVE[weave] || WEAVE.fine,
      patch ? PATCH[patch] : null,
      hov && 'cloth-hov',
      fray ? FRAY[fray] : null,
      className,
    )}
    style={{
      ...(st ? { '--st': st } : null),
      ...(o ? { '--st-o': o } : null),
      ...style,
    }}
  >
    {children}
  </Tag>
)

/* ---------------- 不等长针脚线 ---------------- */

export const StitchLine = ({ className = '', st, o, vertical }) => (
  <span
    aria-hidden
    className={cn(vertical ? 'stitch-line-v' : 'stitch-line', className)}
    style={{ ...(st ? { '--st': st } : null), ...(o ? { opacity: o } : null) }}
  />
)

/* ---------------- 布标签（缝上去的洗标）---------------- */

export const ClothTag = ({ children, st, tilt = -1.5, className = '', style, ...rest }) => (
  <span
    {...rest}
    className={cn('tag-cloth', className)}
    style={{ '--st': st || 'var(--ink)', transform: 'rotate(' + tilt + 'deg)', ...style }}
  >
    {children}
  </span>
)

/* ---------------- 小布片（标签列表）---------------- */

export const Chip = ({ children, className = '' }) => (
  <span className={cn('chip', className)}>{children}</span>
)

/* ---------------- 缝线小方块（图例 / 状态）---------------- */

export const Swatch = ({ cls = '', st, className = '', style }) => (
  <span
    aria-hidden
    className={cn('sw', cls, className)}
    style={{ '--st': st || 'var(--ink)', ...style }}
  />
)

/* ---------------- 编号布片 ---------------- */

export const Badge = ({ children, st, className = '', style }) => (
  <span className={cn('badge-sew', className)} style={{ '--st': st || 'var(--ink)', ...style }}>
    {children}
  </span>
)

/* ---------------- 按钮 ---------------- */

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'btn',
      primary ? 'btn-primary' : null,
      small ? 'px-2.5 py-[5px] text-[11.5px]' : 'px-3.5 py-[7px] text-[12.5px]',
      className,
    )}
  >
    {children}
  </button>
)

/* ---------------- 小节标题：布标 + 针脚线 ---------------- */

export const Sec = ({ t, no, aside, st }) => (
  <div className="mb-4 flex items-center gap-3">
    {no ? (
      <ClothTag st={st || 'var(--st-r)'} tilt={-1.6} className="font-mono text-[10px] tracking-[0.1em] text-ink-soft">
        {no}
      </ClothTag>
    ) : null}
    <span className="shrink-0 text-[12.5px] font-semibold tracking-[0.1em] text-ink">{t}</span>
    <StitchLine className="flex-1" st={st || 'var(--ink)'} />
    {aside ? <span className="shrink-0 text-[11px] text-ink-soft">{aside}</span> : null}
  </div>
)

/* ---------------- 页头 ---------------- */

export const Head = ({ t, sub, acts, size = 28, code, st = 'var(--st-r)' }) => (
  <div className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      {code ? (
        <div className="mb-3 flex items-center gap-3">
          <ClothTag st={st} tilt={-1.6} className="font-mono text-[10px] tracking-[0.12em] text-ink-soft">
            {code}
          </ClothTag>
          <StitchLine className="w-20" st={st} />
        </div>
      ) : null}
      <h1 className="font-semibold leading-[1.28] tracking-tight text-ink" style={{ fontSize: size }}>{t}</h1>
      <p className="mt-2.5 max-w-[640px] text-[13px] leading-[1.8] text-ink-soft">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </div>
)

/* ---------------- 媒体占位：布面 + 十字绣网格 + 绣孔播放键 ---------------- */

export const MediaFrame = ({ platform, duration, label, h = 208, className = '' }) => (
  <div
    className={cn('wv-fine relative overflow-hidden rounded-[4px] border border-ink/20', className)}
    style={{ height: h, backgroundColor: '#e4dbc8' }}
  >
    <span aria-hidden className="xstitch absolute inset-0" />
    <span aria-hidden className="absolute inset-0" style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.35)' }} />
    <span className="absolute inset-0 flex items-center justify-center">
      <span className="eyelet h-[46px] w-[46px]">
        <Play size={15} className="ml-[2px]" style={{ color: 'var(--st-r)' }} fill="currentColor" />
      </span>
    </span>
    {platform ? (
      <span className="absolute left-3 top-3">
        <ClothTag st={platform === 'bili' ? 'var(--st-r)' : 'var(--st-g)'} tilt={platform === 'bili' ? -1.8 : 1.5}
          className="text-[10.5px] font-medium text-ink">
          {platform === 'bili' ? 'B站' : '抖音'}
        </ClothTag>
      </span>
    ) : null}
    {label ? (
      <span className="absolute right-3 top-3 font-mono text-[9.5px] tracking-[0.12em] text-ink-soft">{label}</span>
    ) : null}
    {duration ? (
      <span className="absolute bottom-3 right-3">
        <ClothTag st="var(--ink)" tilt={1.2} className="font-mono text-[10.5px] text-ink-soft">{duration}</ClothTag>
      </span>
    ) : null}
  </div>
)

/* ---------------- 缝线进度条 ---------------- */

export const Bar = ({ v, tone = 'ok' }) => (
  <div className="sew-track">
    {tone === 'fail' ? (
      <span className="sew-fill sew-fill-fail" style={{ width: '100%' }} />
    ) : (
      <span
        className={cn('sew-fill', tone === 'run' && 'sew-fill-run')}
        style={{
          width: v + '%',
          '--st': tone === 'run' ? 'var(--st-y)' : 'var(--st-g)',
        }}
      />
    )}
  </div>
)

/* ---------------- 布料图例项 ---------------- */

export const LegendItem = ({ cls, st, children }) => (
  <span className="flex items-center gap-2">
    <Swatch cls={cn('h-[22px] w-[22px]', cls)} st={st} />
    <span className="text-[11.5px] text-ink-soft">{children}</span>
  </span>
)

/* ---------------- HERO：拼布被示意（bento 布局缝成一块拼布）---------------- */

export const Quilt = ({ className = '' }) => (
  <svg viewBox="0 0 248 182" className={className} aria-hidden>
    <defs>
      <pattern id="p2-weave" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0 H4 M0 0 V4" stroke="rgba(58,53,44,.11)" strokeWidth="1" />
      </pattern>
      <pattern id="p2-twill" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0 V5" stroke="rgba(58,53,44,.12)" strokeWidth="1.4" />
      </pattern>
    </defs>

    {/* 底布 */}
    <rect x="0.5" y="0.5" width="247" height="181" fill="#f2ece0" stroke="rgba(58,53,44,.34)" />
    <rect x="0.5" y="0.5" width="247" height="181" fill="url(#p2-weave)" />
    <rect x="4.5" y="4.5" width="239" height="173" fill="none" stroke="#b8543f" strokeOpacity=".5" strokeDasharray="8 4 3 5" />

    {/* 顶部洗标 */}
    <g transform="rotate(-1.6 20 18)">
      <rect x="14" y="11" width="104" height="15" fill="#d9c9a8" stroke="rgba(58,53,44,.3)" />
      <rect x="16.5" y="13.5" width="99" height="10" fill="none" stroke="#b8543f" strokeOpacity=".6" strokeDasharray="4 3" />
      <text x="22" y="22" fontSize="8" fill="#6d6555" letterSpacing="1.5"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">PATCHWORK / 6</text>
    </g>

    {/* 大格 */}
    <rect x="14.5" y="36.5" width="130" height="80" fill="#f6f1e6" stroke="rgba(58,53,44,.4)" strokeDasharray="9 4 4 5" />
    <rect x="14.5" y="36.5" width="130" height="80" fill="url(#p2-weave)" />
    <text x="22" y="50" fontSize="8" fill="#6d6555" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">01</text>

    {/* 砖红拼布 */}
    <rect x="152.5" y="36.5" width="81" height="37" fill="#e8d1c3" stroke="#b8543f" strokeDasharray="7 4" />
    <rect x="152.5" y="36.5" width="81" height="37" fill="url(#p2-weave)" />
    <text x="159" y="49" fontSize="8" fill="#b8543f" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">02</text>

    {/* 靛绿拼布（斜纹）*/}
    <rect x="152.5" y="79.5" width="81" height="37" fill="#d4d8cc" stroke="#4a7c6f" strokeDasharray="5 4 10 4" />
    <rect x="152.5" y="79.5" width="81" height="37" fill="url(#p2-twill)" />
    <text x="159" y="92" fontSize="8" fill="#4a7c6f" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">03</text>

    {/* 底部三格 */}
    <rect x="14.5" y="124.5" width="62" height="40" fill="#eaddc2" stroke="#c69a3a" strokeDasharray="6 4" />
    <rect x="14.5" y="124.5" width="62" height="40" fill="url(#p2-weave)" />
    <text x="21" y="137" fontSize="8" fill="#a37f2a" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">04</text>

    <rect x="82.5" y="124.5" width="62" height="40" fill="#f6f1e6" stroke="rgba(58,53,44,.4)" strokeDasharray="4 4 9 4" />
    <rect x="82.5" y="124.5" width="62" height="40" fill="url(#p2-weave)" />
    <text x="89" y="137" fontSize="8" fill="#6d6555" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">05</text>

    <rect x="150.5" y="124.5" width="83" height="40" fill="#e8d1c3" stroke="#b8543f" strokeDasharray="8 5 3 4" />
    <rect x="150.5" y="124.5" width="83" height="40" fill="url(#p2-twill)" />
    <text x="157" y="137" fontSize="8" fill="#b8543f" letterSpacing="1.2"
      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">06</text>

    {/* 针脚十字（落针点）*/}
    <g stroke="rgba(58,53,44,.55)" strokeWidth="1">
      <path d="M144 72 h6 M147 69 v6" />
      <path d="M144 140 h6 M147 137 v6" />
      <path d="M78 140 h6 M81 137 v6" />
    </g>

    {/* 针与线 */}
    <g stroke="#b8543f" strokeWidth="1.2" fill="none" strokeOpacity=".8">
      <path d="M18 172 C 60 166, 96 176, 140 170" strokeDasharray="7 5" />
    </g>
    <g stroke="rgba(58,53,44,.7)" strokeWidth="1.4" fill="none">
      <path d="M140 170 l16 -6" />
      <path d="M156 164 l4 -1.5" strokeWidth="1" />
    </g>
    <circle cx="156.5" cy="163.5" r="1.6" fill="none" stroke="rgba(58,53,44,.7)" strokeWidth="1" />
  </svg>
)

/* ---------------- 剪刀小标（毛边提示）---------------- */

export const Cut = ({ className = '' }) => (
  <span className={cn('inline-flex items-center gap-1.5 text-[10.5px] text-ink-soft', className)}>
    <Scissors size={11} />毛边
  </span>
)
