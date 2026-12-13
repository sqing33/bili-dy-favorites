import React, { useId } from 'react'
import { cn } from '../lib/utils.js'

/* ============================================================
   P3 · 等高线地形图 —— 地形测绘元件
   signature 1：等高线场（同心不规则闭合曲线，疏密=坡度，每 3 圈加粗为计曲线）
   signature 2：坐标 / 经纬标注
   signature 3：海拔色阶图例
   signature 4：高程点 ▲
   signature 5：比例尺
   ============================================================ */

const TAU = Math.PI * 2
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const f = (n) => Math.round(n * 100) / 100

/* 坡度：相邻等高线的间距。间距小 = 线密 = 陡坡；间距大 = 线疏 = 缓坡 */
export const SLOPE = {
  cliff:   [4, 4.2, 4.6, 5, 5.6, 6.4],       // 陡崖：极密
  steep:   [5, 5.6, 6.4, 7.4, 8.6, 10],      // 陡坡
  mixed:   [4.2, 4.8, 5.6, 9, 13, 18],       // 陡 → 缓
  rolling: [8, 9.5, 11.5, 14, 17],           // 丘陵
  gentle:  [11, 14, 18, 23, 29],             // 缓坡：极疏
}

/* 海拔色阶：水域 → 低地 → 中坡 → 高地 → 峰顶 */
export const BANDS = [
  { k: 'water', c: '#7fb3c8', n: '水域', e: '0' },
  { k: 'low',   c: '#cfe3c9', n: '低地', e: '200' },
  { k: 'mid',   c: '#a8c9a0', n: '中坡', e: '600' },
  { k: 'high',  c: '#d9c48f', n: '高地', e: '1000' },
  { k: 'peak',  c: '#b08d5b', n: '峰顶', e: '1400' },
]

/* 三次谐波叠加 —— 让每一圈都是「不规则但连续」的闭合曲线 */
export function harmonics(seed) {
  return [
    { k: 2 + Math.floor(hash(seed) * 2),       a: 0.11 + hash(seed + 1.3) * 0.08, p: hash(seed + 2.7) * TAU, d: 0.85 },
    { k: 4 + Math.floor(hash(seed + 3.1) * 3), a: 0.055 + hash(seed + 4.9) * 0.05, p: hash(seed + 6.1) * TAU, d: -1.35 },
    { k: 7 + Math.floor(hash(seed + 7.7) * 4), a: 0.022 + hash(seed + 8.3) * 0.03, p: hash(seed + 9.9) * TAU, d: 2.2 },
  ]
}

/* 闭合平滑样条：中点二次贝塞尔 */
export function ringPath(cx, cy, R, hs, drift = 0) {
  const N = 56
  const pt = (i) => {
    const t = ((((i % N) + N) % N) / N) * TAU
    let r = R
    for (const H of hs) r += R * H.a * Math.sin(H.k * t + H.p + drift * H.d)
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)]
  }
  const a = pt(0), b = pt(1)
  let d = 'M' + f((a[0] + b[0]) / 2) + ' ' + f((a[1] + b[1]) / 2)
  for (let i = 1; i <= N; i++) {
    const c = pt(i), n = pt(i + 1)
    d += 'Q' + f(c[0]) + ' ' + f(c[1]) + ' ' + f((c[0] + n[0]) / 2) + ' ' + f((c[1] + n[1]) / 2)
  }
  return d + 'Z'
}

export function ringRadii(base, gaps) {
  const out = [base]
  for (const g of gaps) out.push(out[out.length - 1] + g)
  return out
}

/* 一组等高线：先铺色阶（外→内），再压线；每 indexEvery 圈为计曲线（加粗） */
export function Rings({
  cx, cy, radii, hs, tint, tintOp = 0.5, stroke = '#6b7f5e',
  sw = 0.7, op = 0.8, indexEvery = 3, indexSw = 1.15, indexOp = 1, drift = 0.42, rk = 'r',
}) {
  const fills = tint
    ? radii.map((R, i) => (tint[i]
        ? <path key={rk + 'f' + i} d={ringPath(cx, cy, R, hs, i * drift)} fill={tint[i]} fillOpacity={tintOp} />
        : null)).reverse()
    : null
  const lines = radii.map((R, i) => {
    const idx = indexEvery > 0 && i % indexEvery === 0
    return (
      <path key={rk + 's' + i} d={ringPath(cx, cy, R, hs, i * drift)} fill="none"
        stroke={stroke} strokeWidth={idx ? indexSw : sw} strokeOpacity={idx ? indexOp : op} />
    )
  })
  return <>{fills}{lines}</>
}

/* ---------------- 等高线场（100×100 视口，可裁切铺满） ---------------- */
export const Contour = ({
  seed = 1, cx = 50, cy = 50, base = 10, gaps = SLOPE.rolling,
  fit = 'meet', className = '', children, ...ring
}) => {
  const hs = harmonics(seed)
  const radii = ringRadii(base, gaps)
  return (
    <svg viewBox="0 0 100 100" aria-hidden focusable="false"
      preserveAspectRatio={fit === 'slice' ? 'xMidYMid slice' : 'xMidYMid meet'}
      className={className}>
      <Rings cx={cx} cy={cy} radii={radii} hs={hs} rk={'c' + seed} {...ring} />
      {children}
    </svg>
  )
}

/* ---------------- signature 2：经纬坐标 ---------------- */
export const coordOf = (seed) => {
  const n = 31.05 + hash(seed) * 0.62
  const e = 121.18 + hash(seed + 5.5) * 0.64
  return 'N ' + n.toFixed(2) + '\u00B0 E ' + e.toFixed(2) + '\u00B0'
}
export const Coord = ({ seed = 1, className = '' }) => (
  <span className={cn('coord', className)}>{coordOf(seed)}</span>
)

/* ---------------- signature 4：高程点 ---------------- */
export const Elev = ({ v, mark, className = '' }) => (
  <span className={cn('elev', mark && 'elev-mark', className)}>{'\u25B2 ' + v}</span>
)

/* ---------------- signature 3：海拔色阶图例 ---------------- */
export const Ramp = ({ className = '', names = true, ends = true, h = 11 }) => (
  <div className={cn('w-full', className)}>
    {ends && (
      <div className="mb-[3px] flex items-baseline justify-between font-mono text-[9.5px] leading-none text-ink-mute">
        <span>0</span>
        <span className="tracking-[0.14em]">ELEVATION</span>
        <span>1400 m</span>
      </div>
    )}
    <div className="flex w-full border border-contour/40" style={{ height: h }}>
      {BANDS.map(b => (
        <span key={b.k} className="flex-1 border-r border-paper/70 last:border-r-0" style={{ background: b.c }} />
      ))}
    </div>
    {names && (
      <div className="mt-[3px] flex">
        {BANDS.map(b => (
          <span key={b.k} className="flex-1 text-center font-mono text-[9.5px] leading-none text-ink-mute">{b.n}</span>
        ))}
      </div>
    )}
  </div>
)

/* ---------------- signature 5：比例尺 ---------------- */
export const ScaleBar = ({ className = '', ratio = '1:25 000' }) => (
  <div className={cn('flex items-center gap-2', className)}>
    <span className="font-mono text-[9.5px] tracking-[0.12em] text-ink-mute">{ratio}</span>
    <span className="flex h-[7px] border border-contour/60">
      {[0, 1, 2, 3, 4, 5].map(n => (
        <span key={n} className={cn('w-[13px]', n % 2 ? 'bg-contour/65' : 'bg-transparent')} />
      ))}
    </span>
    <span className="font-mono text-[9.5px] tracking-[0.1em] text-ink-mute">0 · 500 m</span>
  </div>
)

/* ---------------- 指北针 ---------------- */
export const North = ({ className = '' }) => (
  <span className={cn('inline-flex items-center gap-1', className)}>
    <svg viewBox="0 0 12 20" className="h-[18px] w-[11px]" aria-hidden focusable="false">
      <path d="M6 0.6 L11 19 L6 15 Z" fill="#2f3a2c" />
      <path d="M6 0.6 L1 19 L6 15 Z" fill="#fdfbf4" stroke="#2f3a2c" strokeWidth=".9" />
    </svg>
    <span className="font-mono text-[10px] tracking-[0.1em] text-ink-soft">N</span>
  </span>
)

/* ---------------- HERO 地形图：陡丘 + 缓丘 + 湖泊 + 路线 + 高程点 ---------------- */
export const HeroMap = ({ className = '' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const hA = harmonics(21), hB = harmonics(63), hL = harmonics(9)
  const big = ringRadii(11, [8, 9, 10.5, 12.5, 15.5, 19.5, 24])
  const small = ringRadii(7, [11, 14, 18, 23, 29])
  const lakeOuter = ringPath(120, 58, 22, hL, 0.5)
  const trail = 'M64 168 C 96 150, 108 128, 140 118 S 196 104, 214 76'
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden focusable="false">
      <defs>
        <pattern id={uid + 'f'} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="#6b7f5e" strokeOpacity=".13" strokeWidth=".5" />
        </pattern>
        <pattern id={uid + 'b'} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#6b7f5e" strokeOpacity=".22" strokeWidth=".6" />
        </pattern>
        <clipPath id={uid + 'lk'}><path d={lakeOuter} /></clipPath>
      </defs>

      <rect width="320" height="200" fill="#faf7ec" />
      <rect width="320" height="200" fill={'url(#' + uid + 'f)'} />
      <rect width="320" height="200" fill={'url(#' + uid + 'b)'} />

      {/* 湖泊：水域色 + 水平波纹 */}
      <g>
        <path d={lakeOuter} fill="#7fb3c8" fillOpacity=".26" />
        <g clipPath={'url(#' + uid + 'lk)'}>
          {[46, 52, 58, 64, 70].map(y => (
            <path key={y} d={'M92 ' + y + ' H150'} stroke="#7fb3c8" strokeOpacity=".7" strokeWidth=".8" />
          ))}
        </g>
        <path d={lakeOuter} fill="none" stroke="#6b7f5e" strokeWidth="1.1" strokeOpacity=".9" />
        <path d={ringPath(120, 58, 15, hL, 0)} fill="none" stroke="#7fb3c8" strokeWidth=".7" strokeOpacity=".85" />
        <text x="120" y="61" textAnchor="middle" fontSize="9" letterSpacing="1.4" fill="#4d7d92"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">WATER</text>
      </g>

      {/* 缓丘：线疏 */}
      <Rings cx={70} cy={142} radii={small} hs={hB} rk="sm" sw={0.6} op={0.55} indexEvery={2} indexSw={0.95} indexOp={0.8} />
      <circle cx="70" cy="142" r="1.6" fill="#2f3a2c" />
      <text x="76" y="139" fontSize="9" fill="#55684a"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">380</text>

      {/* 陡丘：线密 + 海拔色阶 */}
      <Rings cx={216} cy={72} radii={big} hs={hA} rk="bg"
        tint={['#b08d5b', '#d9c48f', '#a8c9a0', '#cfe3c9']} tintOp={0.5}
        sw={0.65} op={0.7} indexEvery={3} indexSw={1.2} indexOp={1} />

      {/* 路线：虚线 + 起点定位 */}
      <path d={trail} fill="none" stroke="#c1440e" strokeOpacity=".85" strokeWidth="1.2" strokeDasharray="4 3" />
      <g>
        <circle cx="64" cy="168" r="3.4" fill="none" stroke="#c1440e" strokeWidth="1.1" />
        <circle cx="64" cy="168" r="1.2" fill="#c1440e" />
      </g>

      {/* 峰顶高程点 */}
      <g>
        <path d="M216 66 l4.4 7.6 h-8.8 Z" fill="#c1440e" />
        <text x="223" y="63" fontSize="9.5" letterSpacing=".6" fill="#c1440e"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">{'\u25B2 1240'}</text>
      </g>

      {/* 图廓刻度 */}
      <g stroke="#6b7f5e" strokeOpacity=".55" strokeWidth=".8">
        {[32, 64, 96, 128, 160, 192, 224, 256, 288].map(x => (
          <path key={'tx' + x} d={'M' + x + ' 0 v4'} />
        ))}
        {[32, 64, 96, 128, 160, 192].map(y => (
          <path key={'ty' + y} d={'M0 ' + y + ' h4'} />
        ))}
      </g>
      <rect x="0.5" y="0.5" width="319" height="199" fill="none" stroke="#6b7f5e" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  )
}

/* ---------------- 归纳页分组背景：一条等高线带 ---------------- */
export const ContourBand = ({ seed = 1, color = '#a8c9a0', className = '' }) => (
  <Contour seed={seed} base={11} gaps={SLOPE.rolling} fit="slice"
    tint={[color, color, color]} tintOp={0.42}
    sw={0.6} op={0.4} indexEvery={2} indexSw={1} indexOp={0.6}
    className={className} />
)
