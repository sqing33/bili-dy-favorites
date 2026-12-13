import React from 'react'

/* ---- 等轴测线稿引擎：只用直线、垂直线与 30° 斜线（x/y 轴） ---- */
const K = Math.cos(Math.PI / 6)
const INK = '#1d1d1d'
const BLUE = '#0058a3'
const SUN = '#ffdb00'
const WHITE = '#ffffff'

const p = (ox, oy, x, y, z = 0) => [ox + (x - y) * K, oy + (x + y) / 2 - z]
const fmt = q => `${q[0].toFixed(2)},${q[1].toFixed(2)}`
const poly = arr => arr.map(fmt).join(' ')

function Box({ ox, oy, x, y, z = 0, w, d, h, sw = 2, fill = WHITE, stroke = INK, dash }) {
  const P = (X, Y, Z) => p(ox, oy, X, Y, Z)
  const b = P(x, y, z)
  const br = P(x + w, y, z)
  const fr = P(x + w, y + d, z)
  const fl = P(x, y + d, z)
  const bt = P(x, y, z + h)
  const brt = P(x + w, y, z + h)
  const frt = P(x + w, y + d, z + h)
  const flt = P(x, y + d, z + h)
  const common = { stroke, strokeWidth: sw, fill, strokeLinejoin: 'miter', strokeLinecap: 'square' }
  if (dash) common.strokeDasharray = dash
  return (
    <g>
      {h > 0 && <polygon points={poly([fl, flt, frt, fr])} {...common} />}
      {h > 0 && <polygon points={poly([brt, br, fr, frt])} {...common} />}
      <polygon points={poly([bt, brt, frt, flt])} {...common} />
    </g>
  )
}

function Seg({ ox, oy, a, b, color = INK, sw = 2, dash, opacity }) {
  const A = p(ox, oy, ...a)
  const B = p(ox, oy, ...b)
  return (
    <line
      x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]}
      stroke={color} strokeWidth={sw} strokeLinecap="square"
      strokeDasharray={dash} opacity={opacity}
    />
  )
}

function Flat({ ox, oy, x, y, z = 0, w, d, fill = 'none', stroke = INK, sw = 2 }) {
  const pts = [
    p(ox, oy, x, y, z),
    p(ox, oy, x + w, y, z),
    p(ox, oy, x + w, y + d, z),
    p(ox, oy, x, y + d, z),
  ]
  return <polygon points={poly(pts)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="miter" />
}

const SvgNum = ({ x, y, n, r = 10, tone = INK }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={tone} />
    <text x={x} y={y + 3.4} textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="10" fontWeight="700" fill="#ffffff">{n}</text>
  </g>
)

const artProps = (className) => ({
  className,
  width: 300,
  height: 180,
  viewBox: '0 0 300 180',
  role: 'img',
  'aria-hidden': 'true',
  shapeRendering: 'geometricPrecision',
})

/* ---------------- 图 01 · 电车街角 ---------------- */
export function IsoTram({ className = '' }) {
  const ox = 148, oy = 86
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />
  return (
    <svg {...artProps(className)}>
      <g>
        {/* 地面与街线 */}
        <B x={0} y={0} w={124} d={62} h={3} />
        <S a={[8, 53, 3.6]} b={[116, 53, 3.6]} dash="7 6" sw={1.5} />
        <Flat ox={ox} oy={oy} x={114} y={0} w={8} d={8} z={3.6} fill={SUN} sw={1.5} />

        {/* 左侧楼 */}
        <B x={8} y={4} w={28} d={22} h={50} z={3} />
        <S a={[12, 26, 18]} b={[32, 26, 18]} sw={1.5} />
        <S a={[12, 26, 28]} b={[32, 26, 28]} sw={1.5} />
        <S a={[12, 26, 38]} b={[32, 26, 38]} sw={1.5} />
        <S a={[22, 26, 18]} b={[22, 26, 38]} sw={1.5} />
        <S a={[36, 10, 20]} b={[36, 22, 20]} sw={1.5} />
        <S a={[36, 10, 32]} b={[36, 22, 32]} sw={1.5} />

        {/* 右侧楼 */}
        <B x={80} y={2} w={32} d={20} h={40} z={3} />
        <S a={[86, 22, 13]} b={[106, 22, 13]} sw={1.5} />
        <S a={[86, 22, 23]} b={[106, 22, 23]} sw={1.5} />
        <S a={[86, 22, 33]} b={[106, 22, 33]} sw={1.5} />

        {/* 路灯 */}
        <S a={[36, 57, 3]} b={[36, 57, 36]} sw={1.5} />
        <S a={[36, 57, 36]} b={[46, 57, 36]} sw={1.5} />
        <B x={46} y={57} w={4} d={3} h={3} z={33} sw={1.5} />
        <S a={[104, 58, 3]} b={[104, 58, 32]} sw={1.5} />
        <S a={[104, 58, 32]} b={[94, 58, 32]} sw={1.5} />
        <B x={90} y={58} w={4} d={3} h={3} z={29} sw={1.5} />

        {/* 电车 */}
        <B x={14} y={36} w={88} d={16} h={16} z={4} />
        <S a={[20, 52, 14.5]} b={[96, 52, 14.5]} sw={1.5} />
        <S a={[20, 52, 18]} b={[96, 52, 18]} sw={1.5} />
        {[28, 40, 52, 64, 76, 88].map(x => (
          <S key={x} a={[x, 52, 14.5]} b={[x, 52, 18]} sw={1.5} />
        ))}
        <S a={[48, 52, 4]} b={[48, 52, 14.5]} sw={1.5} />
        <S a={[60, 52, 4]} b={[60, 52, 14.5]} sw={1.5} />
        <S a={[18, 44, 20]} b={[98, 44, 20]} sw={1.5} />
        <S a={[102, 38, 15]} b={[102, 50, 15]} sw={1.5} />
        <S a={[102, 38, 18]} b={[102, 50, 18]} sw={1.5} />
        {[24, 42, 84].map(x => <S key={x} a={[x, 52, 4]} b={[x, 52, 0]} sw={1.5} />)}
        <S a={[102, 44, 4]} b={[102, 44, 0]} sw={1.5} />
        {/* 受电弓 */}
        <S a={[64, 44, 20]} b={[64, 44, 27]} sw={1.5} />
        <S a={[56, 44, 27]} b={[72, 44, 27]} sw={1.5} />
        <S a={[64, 44, 27]} b={[56, 44, 20]} sw={1.5} />
        <S a={[64, 44, 27]} b={[72, 44, 20]} sw={1.5} />

        {/* 薄雾标记 */}
        <S a={[38, 16, 60]} b={[72, 16, 60]} dash="5 6" sw={1.5} opacity={0.45} />
        <S a={[78, 8, 48]} b={[100, 8, 48]} dash="5 6" sw={1.5} opacity={0.45} />
      </g>
    </svg>
  )
}

/* ---------------- 图 02 · 塔防地块 ---------------- */
export function IsoTower({ className = '' }) {
  const ox = 148, oy = 84
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />
  const path = [[10, 64], [48, 64], [48, 40], [78, 40], [78, 16], [102, 16]]
  return (
    <svg {...artProps(className)}>
      <g>
        <B x={0} y={0} w={112} d={76} h={3} />
        <Flat ox={ox} oy={oy} x={8} y={60} w={8} d={8} z={3.6} fill={SUN} sw={1.5} />
        <Flat ox={ox} oy={oy} x={96} y={12} w={8} d={8} z={3.6} fill={INK} sw={1.5} />
        {path.slice(0, -1).map((pt, n) => (
          <S key={n} a={[pt[0], pt[1], 3.6]} b={[path[n + 1][0], path[n + 1][1], 3.6]} dash="6 5" sw={2} />
        ))}

        {/* 塔 */}
        <B x={26} y={12} w={20} d={20} h={4} z={3} />
        <B x={31} y={17} w={10} d={10} h={26} z={7} />
        <B x={28} y={14} w={16} d={16} h={6} z={33} />
        <S a={[44, 22, 36]} b={[58, 22, 36]} sw={2} />
        <S a={[58, 22, 34]} b={[58, 22, 38]} sw={1.5} />
        <S a={[33, 27, 12]} b={[39, 27, 12]} sw={1.5} />
        <S a={[33, 27, 20]} b={[39, 27, 20]} sw={1.5} />
        <S a={[36, 27, 12]} b={[36, 27, 20]} sw={1.5} />

        {/* 怪物 */}
        <B x={76} y={52} w={7} d={7} h={7} z={3} />
        <B x={56} y={44} w={6} d={6} h={6} z={3} />
        <B x={90} y={22} w={8} d={8} h={8} z={3} />
        <S a={[58, 22, 36]} b={[92, 26, 12]} dash="4 4" sw={1.5} opacity={0.6} />
      </g>
    </svg>
  )
}

/* ---------------- 图 03 · 显存模组 ---------------- */
export function IsoChip({ className = '' }) {
  const ox = 150, oy = 72
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />
  return (
    <svg {...artProps(className)}>
      <g>
        <B x={0} y={0} w={100} d={100} h={4} />
        <Flat ox={ox} oy={oy} x={8} y={8} w={84} d={84} z={4.1} fill="none" sw={1.5} />
        <S a={[8, 30, 4.2]} b={[30, 30, 4.2]} sw={1.5} />
        <S a={[8, 42, 4.2]} b={[22, 42, 4.2]} sw={1.5} />
        <S a={[70, 92, 4.2]} b={[92, 92, 4.2]} sw={1.5} />
        <S a={[40, 8, 4.2]} b={[40, 26, 4.2]} sw={1.5} />
        {[30, 38, 46, 54, 62, 70].map(v => (
          <g key={v}>
            <S a={[84, v, 4.2]} b={[92, v, 4.2]} sw={1.5} />
            <S a={[v, 84, 4.2]} b={[v, 92, 4.2]} sw={1.5} />
          </g>
        ))}
        <B x={18} y={18} w={64} d={64} h={12} z={4} />
        <Flat ox={ox} oy={oy} x={26} y={26} w={48} d={48} z={16.1} fill="none" sw={1.5} />
        <S a={[34, 26, 16.2]} b={[34, 74, 16.2]} sw={1.5} opacity={0.55} />
        <S a={[46, 26, 16.2]} b={[46, 74, 16.2]} sw={1.5} opacity={0.55} />
        <S a={[58, 26, 16.2]} b={[58, 74, 16.2]} sw={1.5} opacity={0.55} />
        <S a={[26, 34, 16.2]} b={[74, 34, 16.2]} sw={1.5} opacity={0.55} />
        <S a={[26, 46, 16.2]} b={[74, 46, 16.2]} sw={1.5} opacity={0.55} />
        <S a={[26, 58, 16.2]} b={[74, 58, 16.2]} sw={1.5} opacity={0.55} />
        <Flat ox={ox} oy={oy} x={24} y={24} w={5} d={5} z={16.3} fill={SUN} sw={1.2} />

        {/* 散热盖 */}
        <B x={10} y={10} w={80} d={80} h={3} z={54} />
        <S a={[18, 18, 16]} b={[18, 18, 54]} dash="3 5" sw={1.5} opacity={0.45} />
        <S a={[82, 82, 16]} b={[82, 82, 54]} dash="3 5" sw={1.5} opacity={0.45} />
        <S a={[28, 30, 57.1]} b={[66, 30, 57.1]} sw={1.5} />
        <S a={[28, 42, 57.1]} b={[66, 42, 57.1]} sw={1.5} />
        <S a={[28, 54, 57.1]} b={[66, 54, 57.1]} sw={1.5} />
        <S a={[28, 66, 57.1]} b={[66, 66, 57.1]} sw={1.5} />
      </g>
    </svg>
  )
}

/* ---------------- 图 04 · 对话终端 ---------------- */
export function IsoBot({ className = '' }) {
  const ox = 150, oy = 96
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />
  return (
    <svg {...artProps(className)}>
      <g>
        {/* 桌腿与桌面 */}
        <B x={10} y={34} w={5} d={5} h={8} z={0} sw={1.5} />
        <B x={105} y={34} w={5} d={5} h={8} z={0} sw={1.5} />
        <B x={10} y={63} w={5} d={5} h={8} z={0} sw={1.5} />
        <B x={105} y={63} w={5} d={5} h={8} z={0} sw={1.5} />
        <B x={6} y={30} w={108} d={42} h={5} z={8} />

        {/* 显示器 */}
        <B x={34} y={38} w={52} d={8} h={30} z={13} />
        <S a={[38, 46, 20]} b={[82, 46, 20]} sw={1.5} />
        <S a={[38, 46, 38]} b={[82, 46, 38]} sw={1.5} />
        <S a={[38, 46, 20]} b={[38, 46, 38]} sw={1.5} />
        <S a={[82, 46, 20]} b={[82, 46, 38]} sw={1.5} />
        <S a={[43, 46, 34]} b={[77, 46, 34]} color={BLUE} sw={2} />
        <S a={[43, 46, 30]} b={[70, 46, 30]} sw={1.5} />
        <S a={[43, 46, 26]} b={[74, 46, 26]} sw={1.5} />
        <S a={[43, 46, 22]} b={[61, 46, 22]} sw={1.5} />
        <B x={56} y={42} w={8} d={12} h={2} z={13} sw={1.5} />

        {/* 键盘与杯 */}
        <B x={40} y={52} w={40} d={9} h={2} z={13} sw={1.5} />
        <B x={96} y={44} w={8} d={8} h={7} z={13} sw={1.5} />
        <S a={[96, 48, 16]} b={[104, 48, 16]} sw={1.5} />

        {/* 对话面板 */}
        <S a={[68, 15, 72]} b={[68, 15, 44]} dash="3 4" sw={1.5} opacity={0.6} />
        <B x={44} y={2} w={48} d={26} h={2} z={72} />
        <S a={[50, 9, 74.1]} b={[86, 9, 74.1]} color={BLUE} sw={2} />
        <S a={[50, 15, 74.1]} b={[80, 15, 74.1]} sw={1.5} />
        <S a={[50, 21, 74.1]} b={[70, 21, 74.1]} sw={1.5} />
      </g>
    </svg>
  )
}

/* ---------------- 开箱图 · 四格书架（总览 hero） ---------------- */
export function IsoShelf({ className = '' }) {
  const ox = 168, oy = 180
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />
  const marks = [
    { n: 1, y: 272, z: 8 },
    { n: 2, y: 236, z: 42 },
    { n: 3, y: 200, z: 76 },
    { n: 4, y: 164, z: 110 },
  ]
  return (
    <svg width="360" height="300" viewBox="0 0 360 300" className={className} role="img" aria-hidden="true" shapeRendering="geometricPrecision">
      <g>
        {/* 书架骨架 */}
        <B x={0} y={0} w={150} d={4} h={128} z={0} fill={WHITE} sw={2} />
        <B x={5} y={4} w={140} d={84} h={4} z={2} />
        <B x={5} y={4} w={140} d={84} h={4} z={34} />
        <B x={5} y={4} w={140} d={84} h={4} z={68} />
        <B x={5} y={4} w={140} d={84} h={4} z={102} />

        {/* 1 · 电车 */}
        <B x={32} y={30} w={50} d={14} h={11} z={6} sw={1.7} />
        <S a={[36, 44, 12]} b={[78, 44, 12]} sw={1.2} />
        <S a={[36, 44, 15]} b={[78, 44, 15]} sw={1.2} />
        {[44, 56, 68].map(x => <S key={x} a={[x, 44, 12]} b={[x, 44, 15]} sw={1.2} />)}
        <S a={[57, 37, 17]} b={[57, 37, 20]} sw={1.2} />

        {/* 2 · 塔 */}
        <B x={58} y={32} w={20} d={20} h={3} z={42} sw={1.7} />
        <B x={63} y={37} w={10} d={10} h={16} z={45} sw={1.7} />
        <B x={60} y={34} w={16} d={16} h={4} z={61} sw={1.7} />

        {/* 3 · 芯片 */}
        <B x={46} y={34} w={38} d={38} h={4} z={76} sw={1.7} />
        <Flat ox={ox} oy={oy} x={52} y={40} w={26} d={26} z={80.2} fill="none" sw={1.2} />
        <S a={[59, 40, 80.3]} b={[59, 66, 80.3]} sw={1} opacity={0.5} />
        <S a={[65, 40, 80.3]} b={[65, 66, 80.3]} sw={1} opacity={0.5} />
        <S a={[40, 53, 80.3]} b={[66, 53, 80.3]} sw={1} opacity={0.5} />
        <S a={[40, 59, 80.3]} b={[66, 59, 80.3]} sw={1} opacity={0.5} />

        {/* 4 · 对话终端 */}
        <B x={50} y={38} w={30} d={10} h={16} z={106} sw={1.7} />
        <S a={[54, 48, 110]} b={[76, 48, 110]} color={BLUE} sw={1.5} />
        <S a={[54, 48, 114]} b={[72, 48, 114]} sw={1.2} />
        <B x={28} y={20} w={24} d={14} h={1.5} z={108} sw={1.2} />

        {/* 两侧立板 */}
        <B x={0} y={0} w={6} d={88} h={128} z={0} />
        <B x={144} y={0} w={6} d={88} h={128} z={0} />

        {/* 编号引出 */}
        {marks.map(m => (
          <g key={m.n}>
            <line x1={300} y1={m.y} x2={316} y2={m.y} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <SvgNum x={326} y={m.y} n={m.n} r={9.5} />
          </g>
        ))}
        <Flat ox={ox} oy={oy} x={-6} y={-6} w={162} d={96} z={-0.4} fill="none" sw={1.2} />
      </g>
    </svg>
  )
}

/* ---------------- 零件盘（工具 / 概览） ---------------- */
export function IsoKit({ className = '' }) {
  const ox = 130, oy = 96
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />
  return (
    <svg width="260" height="170" viewBox="0 0 260 170" className={className} role="img" aria-hidden="true" shapeRendering="geometricPrecision">
      <g>
        <B x={0} y={0} w={96} d={50} h={12} z={0} />
        <S a={[48, 2, 12.2]} b={[48, 48, 12.2]} sw={1.5} />
        <S a={[2, 25, 12.2]} b={[94, 25, 12.2]} sw={1.5} />
        <B x={10} y={6} w={12} d={12} h={5} z={12} sw={1.5} />
        <B x={62} y={8} w={14} d={10} h={6} z={12} sw={1.5} />
        <B x={12} y={32} w={10} d={10} h={4} z={12} sw={1.5} />
        <B x={62} y={30} w={12} d={12} h={7} z={12} sw={1.5} />
        <B x={0} y={0} w={96} d={50} h={2} z={46} />
        <B x={42} y={21} w={12} d={8} h={2} z={48} sw={1.5} />
        <S a={[0, 0, 60]} b={[0, 0, 47]} dash="3 4" sw={1.2} opacity={0.5} />
        <S a={[96, 50, 60]} b={[96, 50, 47]} dash="3 4" sw={1.2} opacity={0.5} />
      </g>
    </svg>
  )
}

/* ---------------- 详情页 · 爆炸图 ---------------- */
export function IsoExploded({ kind = 'tram' }) {
  const ox = 190, oy = 178
  const B = props => <Box ox={ox} oy={oy} {...props} />
  const S = ({ a, b, ...rest }) => <Seg ox={ox} oy={oy} a={a} b={b} {...rest} />

  return (
    <svg width="380" height="300" viewBox="0 0 380 300" className="h-auto w-full max-w-[380px]" role="img" aria-label="等轴测爆炸图" shapeRendering="geometricPrecision">
      <g>
        {kind === 'tram' && (
          <>
            {/* 1 地面板 */}
            <B x={0} y={0} w={140} d={86} h={3} />
            <S a={[10, 56, 3.6]} b={[130, 56, 3.6]} dash="7 6" sw={1.5} />
            <Flat ox={ox} oy={oy} x={124} y={70} w={7} d={7} z={3.7} fill={SUN} sw={1.2} />
            <B x={8} y={6} w={26} d={20} h={46} z={3} />
            <S a={[12, 26, 16]} b={[30, 26, 16]} sw={1.5} />
            <S a={[12, 26, 26]} b={[30, 26, 26]} sw={1.5} />
            <S a={[12, 26, 36]} b={[30, 26, 36]} sw={1.5} />
            <B x={96} y={4} w={30} d={18} h={34} z={3} />
            <S a={[101, 22, 12]} b={[121, 22, 12]} sw={1.5} />
            <S a={[101, 22, 22]} b={[121, 22, 22]} sw={1.5} />
            <S a={[101, 22, 32]} b={[121, 22, 32]} sw={1.5} />

            {/* 2 电车总成 */}
            <B x={20} y={28} w={96} d={18} h={18} z={60} />
            <S a={[26, 46, 70.5]} b={[110, 46, 70.5]} sw={1.5} />
            <S a={[26, 46, 74]} b={[110, 46, 74]} sw={1.5} />
            {[34, 46, 58, 70, 82, 94].map(x => <S key={x} a={[x, 46, 70.5]} b={[x, 46, 74]} sw={1.5} />)}
            {[28, 46, 92].map(x => <S key={x} a={[x, 46, 60]} b={[x, 46, 56]} sw={1.5} />)}
            <S a={[24, 38, 78]} b={[112, 38, 78]} sw={1.5} />
            <S a={[68, 38, 78]} b={[68, 38, 85]} sw={1.5} />
            <S a={[60, 38, 85]} b={[76, 38, 85]} sw={1.5} />
            <S a={[68, 38, 85]} b={[60, 38, 78]} sw={1.5} />
            <S a={[68, 38, 85]} b={[76, 38, 78]} sw={1.5} />

            {/* 3 雾/灯光层 */}
            <B x={16} y={22} w={104} d={32} h={2} z={115} />
            <S a={[24, 30, 117.3]} b={[112, 30, 117.3]} dash="5 5" sw={1.5} opacity={0.55} />
            <S a={[24, 38, 117.3]} b={[112, 38, 117.3]} dash="5 5" sw={1.5} opacity={0.55} />
            <S a={[24, 46, 117.3]} b={[112, 46, 117.3]} dash="5 5" sw={1.5} opacity={0.55} />
            <S a={[92, 26, 125]} b={[100, 26, 118]} dash="3 4" sw={1.5} opacity={0.6} />

            {/* 装配虚线 */}
            <S a={[20, 28, 3]} b={[20, 28, 60]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[116, 46, 3]} b={[116, 46, 60]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[20, 28, 78]} b={[20, 28, 115]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[120, 46, 78]} b={[120, 46, 115]} dash="3 5" sw={1.2} opacity={0.4} />

            <line x1={311} y1={245} x2={326} y2={245} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={291} y1={176} x2={326} y2={176} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={294} y1={123} x2={326} y2={123} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <SvgNum x={338} y={245} n={1} />
            <SvgNum x={338} y={176} n={2} />
            <SvgNum x={338} y={123} n={3} />
          </>
        )}

        {kind === 'tower' && (
          <>
            {/* 1 地块 */}
            <B x={0} y={0} w={140} d={86} h={3} />
            <Flat ox={ox} oy={oy} x={12} y={64} w={8} d={8} z={3.7} fill={SUN} sw={1.2} />
            <Flat ox={ox} oy={oy} x={118} y={14} w={8} d={8} z={3.7} fill={INK} sw={1.2} />
            {[[12, 64], [48, 64], [48, 40], [78, 40], [78, 22], [118, 22]].slice(0, -1).map((pt, n, arr) => (
              <S key={n} a={[pt[0], pt[1], 3.7]} b={[arr[n + 1][0], arr[n + 1][1], 3.7]} dash="6 5" sw={1.5} />
            ))}

            {/* 2 塔身 */}
            <B x={44} y={18} w={64} d={52} h={3} z={60} />
            <B x={62} y={30} w={22} d={22} h={5} z={63} />
            <B x={68} y={36} w={10} d={10} h={26} z={68} />
            <B x={64} y={32} w={18} d={18} h={6} z={94} />
            <S a={[82, 41, 98]} b={[96, 41, 98]} sw={2} />
            <S a={[96, 41, 96]} b={[96, 41, 100]} sw={1.5} />
            <B x={78} y={54} w={6} d={6} h={6} z={63} />

            {/* 3 波次面板 */}
            <B x={24} y={16} w={92} d={52} h={2} z={142} />
            <S a={[32, 42, 144.3]} b={[48, 42, 144.3]} sw={1.5} />
            <S a={[48, 42, 144.3]} b={[48, 32, 144.3]} sw={1.5} />
            <S a={[48, 32, 144.3]} b={[64, 32, 144.3]} sw={1.5} />
            <S a={[64, 32, 144.3]} b={[64, 22, 144.3]} sw={1.5} />
            <S a={[64, 22, 144.3]} b={[82, 22, 144.3]} sw={1.5} />
            <S a={[30, 54, 144.3]} b={[94, 54, 144.3]} dash="4 4" sw={1.5} opacity={0.5} />

            <S a={[44, 18, 3]} b={[44, 18, 60]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[108, 70, 3]} b={[108, 70, 60]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[82, 50, 100]} b={[82, 50, 142]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[44, 18, 63]} b={[44, 18, 142]} dash="3 5" sw={1.2} opacity={0.4} />

            <line x1={311} y1={245} x2={326} y2={245} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={284} y1={172} x2={326} y2={172} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={291} y1={94} x2={326} y2={94} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <SvgNum x={338} y={245} n={1} />
            <SvgNum x={338} y={172} n={2} />
            <SvgNum x={338} y={94} n={3} />
          </>
        )}

        {kind === 'chip' && (
          <>
            {/* 1 板卡 */}
            <B x={0} y={0} w={130} d={86} h={3} />
            <Flat ox={ox} oy={oy} x={6} y={6} w={118} d={74} z={3.2} fill="none" sw={1.2} />
            <S a={[6, 25, 3.3]} b={[30, 25, 3.3]} sw={1.5} />
            <S a={[6, 38, 3.3]} b={[22, 38, 3.3]} sw={1.5} />
            <S a={[92, 80, 3.3]} b={[124, 80, 3.3]} sw={1.5} />
            <Flat ox={ox} oy={oy} x={118} y={70} w={7} d={7} z={3.5} fill={SUN} sw={1.2} />

            {/* 2 显存芯片 */}
            <B x={30} y={20} w={70} d={46} h={12} z={60} />
            <Flat ox={ox} oy={oy} x={38} y={28} w={54} d={30} z={72.2} fill="none" sw={1.2} />
            <S a={[47, 28, 72.3]} b={[47, 58, 72.3]} sw={1} opacity={0.55} />
            <S a={[56, 28, 72.3]} b={[56, 58, 72.3]} sw={1} opacity={0.55} />
            <S a={[65, 28, 72.3]} b={[65, 58, 72.3]} sw={1} opacity={0.55} />
            <S a={[38, 37, 72.3]} b={[92, 37, 72.3]} sw={1} opacity={0.55} />
            <S a={[38, 46, 72.3]} b={[92, 46, 72.3]} sw={1} opacity={0.55} />
            {[26, 34, 42, 50, 58, 66].map(v => (
              <g key={v}>
                <S a={[100, v, 66]} b={[106, v, 66]} sw={1.2} />
                <S a={[v, 66, 66]} b={[v, 72, 66]} sw={1.2} />
              </g>
            ))}

            {/* 3 上盖 */}
            <B x={16} y={10} w={90} d={66} h={3} z={116} />
            <S a={[30, 26, 119.3]} b={[86, 26, 119.3]} sw={1.5} />
            <S a={[30, 38, 119.3]} b={[86, 38, 119.3]} sw={1.5} />
            <S a={[30, 50, 119.3]} b={[86, 50, 119.3]} sw={1.5} />
            <S a={[30, 62, 119.3]} b={[86, 62, 119.3]} sw={1.5} />
            <S a={[88, 16, 127]} b={[96, 16, 119]} dash="3 4" sw={1.5} opacity={0.55} />

            <S a={[30, 20, 3]} b={[30, 20, 60]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[100, 66, 3]} b={[100, 66, 60]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[30, 20, 72]} b={[30, 20, 116]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[100, 66, 72]} b={[100, 66, 116]} dash="3 5" sw={1.2} opacity={0.4} />

            <line x1={303} y1={240} x2={326} y2={240} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={273} y1={166} x2={326} y2={166} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={282} y1={115} x2={326} y2={115} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <SvgNum x={338} y={240} n={1} />
            <SvgNum x={338} y={166} n={2} />
            <SvgNum x={338} y={115} n={3} />
          </>
        )}

        {kind === 'bot' && (
          <>
            {/* 1 控制台基座 */}
            <B x={10} y={14} w={120} d={60} h={4} z={0} />
            <B x={62} y={36} w={20} d={14} h={10} z={4} />
            <B x={40} y={52} w={40} d={8} h={2} z={4} sw={1.5} />
            <S a={[40, 56, 6]} b={[80, 56, 6]} sw={1.5} />
            <Flat ox={ox} oy={oy} x={118} y={64} w={7} d={7} z={4.2} fill={SUN} sw={1.2} />

            {/* 2 屏幕 */}
            <B x={35} y={28} w={70} d={10} h={38} z={64} />
            <S a={[40, 38, 72]} b={[100, 38, 72]} sw={1.5} />
            <S a={[40, 38, 98]} b={[100, 38, 98]} sw={1.5} />
            <S a={[40, 38, 72]} b={[40, 38, 98]} sw={1.5} />
            <S a={[100, 38, 72]} b={[100, 38, 98]} sw={1.5} />
            <S a={[45, 38, 92]} b={[95, 38, 92]} color={BLUE} sw={2} />
            <S a={[45, 38, 87]} b={[86, 38, 87]} sw={1.5} />
            <S a={[45, 38, 82]} b={[92, 38, 82]} sw={1.5} />
            <S a={[45, 38, 77]} b={[74, 38, 77]} sw={1.5} />

            {/* 3 对话面板 */}
            <B x={30} y={8} w={80} d={40} h={2} z={132} />
            <S a={[38, 18, 134.3]} b={[102, 18, 134.3]} color={BLUE} sw={2} />
            <S a={[38, 26, 134.3]} b={[94, 26, 134.3]} sw={1.5} />
            <S a={[38, 34, 134.3]} b={[86, 34, 134.3]} sw={1.5} />
            <S a={[38, 42, 134.3]} b={[70, 42, 134.3]} sw={1.5} />
            <S a={[96, 12, 140]} b={[104, 12, 133]} dash="3 4" sw={1.5} opacity={0.6} />

            <S a={[35, 28, 4]} b={[35, 28, 64]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[105, 38, 4]} b={[105, 38, 64]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[35, 28, 102]} b={[35, 28, 132]} dash="3 5" sw={1.2} opacity={0.4} />
            <S a={[110, 48, 102]} b={[110, 48, 132]} dash="3 5" sw={1.2} opacity={0.4} />

            <line x1={303} y1={240} x2={326} y2={240} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={282} y1={166} x2={326} y2={166} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <line x1={286} y1={101} x2={326} y2={101} stroke={INK} strokeWidth="1.5" strokeDasharray="4 4" opacity={0.55} />
            <SvgNum x={338} y={240} n={1} />
            <SvgNum x={338} y={166} n={2} />
            <SvgNum x={338} y={101} n={3} />
          </>
        )}
      </g>
    </svg>
  )
}

/* 侧栏字号标记：等轴测立方体轮廓 */
export function IsoGlyph({ className = '' }) {
  return (
    <svg width="20" height="18" viewBox="0 0 20 18" className={className} aria-hidden="true" shapeRendering="geometricPrecision">
      <g stroke="#ffffff" strokeWidth="1.6" fill="none" strokeLinejoin="miter">
        <polygon points="10,1 19,6 19,13 10,18 1,13 1,6" />
        <polyline points="1,6 10,11 19,6" />
        <line x1="10" y1="11" x2="10" y2="18" />
      </g>
    </svg>
  )
}

export const ITEM_ART = { 1: IsoTram, 2: IsoTower, 3: IsoChip, 4: IsoBot }
export const ITEM_KIND = { 1: 'tram', 2: 'tower', 3: 'chip', 4: 'bot' }
export const ITEM_LEGEND = {
  1: ['街角底板 ×1', '电车总成 ×1', '薄雾 / 灯光层 ×1'],
  2: ['地块底板 ×1', '塔身总成 ×1', '波次面板 ×1'],
  3: ['板卡基座 ×1', '显存芯片 ×1', '散热上盖 ×1'],
  4: ['控制台基座 ×1', '屏幕总成 ×1', '对话面板 ×1'],
}
