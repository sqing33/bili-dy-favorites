import React from 'react'
import { ITEMS } from '../data.js'
import { cn } from '../lib/utils.js'
import { CompassRose } from './chart.jsx'

/* ============================================================
   V4 · 古航海图 —— 海图场景
   群岛 / 海岸线 / 方位线 / 图幅缩略场景
   滤镜只作用于岛屿与海岸路径，绝不作用于文字
   ============================================================ */

const C = {
  ink: '#4a3826',
  inkSoft: '#5c4936',
  line: '#c3ae8c',
  rust: '#a4553f',
  verd: '#5f7f78',
  gold: '#a98a4f',
}

/* ---------------- 全屏方位线（放在 SVG 内） ---------------- */
export const RhumbLines = ({ cx = 430, cy = 80, count = 16, opacity = 0.12, className = '' }) => {
  const spokes = Array.from({ length: count }, (_, i) => {
    const a = ((i * 180) / count) * (Math.PI / 180)
    const dx = Math.cos(a) * 900
    const dy = Math.sin(a) * 900
    return { x1: cx - dx, y1: cy - dy, x2: cx + dx, y2: cy + dy }
  })
  return (
    <g className={className} stroke={C.ink} strokeOpacity={opacity} strokeWidth=".6">
      {spokes.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  )
}

/* ---------------- 岛屿数据 ---------------- */
const ISLES = [
  {
    id: '1', num: 'I', name: '薄雾电车', cx: 78, cy: 150, labelY: 195,
    d: 'M46 132 C 48 118, 66 111, 80 116 C 96 109, 113 121, 112 137 C 121 147, 112 163, 98 165 C 92 177, 71 176, 63 167 C 49 169, 39 156, 44 144 C 38 138, 40 133, 46 132 Z',
    marks: [[43, 123], [113, 158], [68, 178]],
  },
  {
    id: '2', num: 'II', name: '塔防两小时', cx: 218, cy: 218, labelY: 262,
    d: 'M177 202 C 181 189, 198 184, 210 190 C 223 182, 243 192, 244 207 C 252 217, 245 234, 231 236 C 224 247, 203 248, 195 238 C 181 240, 172 227, 178 216 C 173 210, 173 205, 177 202 Z',
    marks: [[171, 201], [244, 226], [198, 249]],
  },
  {
    id: '3', num: 'III', name: '显存五种降级', cx: 334, cy: 96, labelY: 143,
    d: 'M296 78 C 302 63, 321 58, 334 65 C 347 58, 363 68, 364 84 C 372 93, 367 107, 352 110 C 348 122, 328 124, 317 114 C 302 116, 293 103, 299 90 C 295 85, 295 81, 296 78 Z',
    marks: [[291, 88], [367, 94], [337, 123]],
  },
  {
    id: '4', num: 'IV', name: 'NPC 对话系统', cx: 432, cy: 204, labelY: 250,
    d: 'M396 186 C 402 172, 420 167, 432 175 C 447 168, 463 179, 461 194 C 469 204, 462 219, 448 221 C 441 232, 423 232, 413 223 C 399 224, 390 212, 395 200 C 393 196, 394 190, 396 186 Z',
    marks: [[389, 205], [463, 190], [415, 234]],
  },
]

/* ---------------- 收藏群岛图 ---------------- */
export const Archipelago = ({ onGo, className = '' }) => {
  const withItems = ISLES.map((isle) => {
    const item = ITEMS.find((x) => x.id === isle.id)
    return {
      ...isle,
      title: item?.title ?? isle.name,
      meta: item ? `${item.duration} · ${item.platform === 'bili' ? 'B站' : '抖音'}` : '',
    }
  })

  return (
    <div className={cn('relative h-full w-full', className)}>
      <svg viewBox="0 0 520 300" className="block h-full w-full" aria-label="收藏群岛图">
        <RhumbLines cx={455} cy={56} count={16} opacity={0.13} />

        {/* 航路 */}
        <path
          d="M98 162 C 130 184, 158 207, 202 222 S 289 167, 331 110 S 393 156, 430 200"
          fill="none"
          stroke={C.rust}
          strokeOpacity=".55"
          strokeWidth="1.1"
          strokeDasharray="1.5 4.5"
          strokeLinecap="round"
        />
        <path d="M430 200 L 421 197 M430 200 L 428 190" stroke={C.rust} strokeOpacity=".6" strokeWidth="1" strokeLinecap="round" />

        {/* 水深注记（装饰） */}
        <g fill={C.ink} fillOpacity=".38" fontFamily="ui-monospace, monospace" fontSize="7.5">
          <text x="143" y="204">7</text>
          <text x="280" y="164">12</text>
          <text x="377" y="170">9</text>
          <text x="155" y="118">21</text>
        </g>

        {withItems.map((isle) => (
          <g
            key={isle.id}
            className="isle"
            role="button"
            tabIndex={0}
            aria-label={`打开图幅 ${isle.num}：${isle.title}`}
            onClick={() => onGo?.(isle.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onGo?.(isle.id)
              }
            }}
          >
            <title>{isle.title}</title>
            {/* 海岸抖动只作用于这层路径 */}
            <g filter="url(#coast-soft)">
              <path className="isle-fill" d={isle.d} stroke="none" />
              <path className="isle-coast" d={isle.d} fill="none" stroke={C.ink} strokeOpacity=".82" strokeWidth="1" />
              <path
                className="isle-coast"
                d={isle.d}
                fill="none"
                stroke={C.gold}
                strokeOpacity=".5"
                strokeWidth=".55"
                transform={`translate(${isle.cx} ${isle.cy}) scale(.8) translate(${-isle.cx} ${-isle.cy})`}
              />
            </g>
            {/* 岸外小浪 / 浅滩记号，无滤镜 */}
            {isle.marks.map(([x, y], i) => (
              <path
                key={i}
                d={`M${x} ${y} q 3.5 -3 7 0 t 7 0`}
                fill="none"
                stroke={C.verd}
                strokeOpacity=".5"
                strokeWidth=".7"
                strokeLinecap="round"
              />
            ))}
            <text
              className="isle-label"
              x={isle.cx}
              y={isle.labelY}
              textAnchor="middle"
              fontFamily="'Noto Serif CJK SC','Songti SC',Georgia,serif"
              fontSize="12"
              fontWeight="600"
            >
              {isle.num} · {isle.name}
            </text>
            <text
              className="isle-sub"
              x={isle.cx}
              y={isle.labelY + 14}
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontSize="8.5"
              letterSpacing="1.2"
            >
              {isle.meta}
            </text>
          </g>
        ))}

        {/* 图廓刻度 */}
        <g stroke={C.ink} strokeOpacity=".28" strokeWidth=".6">
          <path d="M26 20 v-6 M126 20 v-6 M226 20 v-6 M326 20 v-6 M426 20 v-6 M506 20 v-6" />
          <path d="M26 280 v6 M126 280 v6 M226 280 v6 M326 280 v6 M426 280 v6 M506 280 v6" />
        </g>
        <text x="27" y="290" fontFamily="ui-monospace, monospace" fontSize="7.5" fill={C.ink} fillOpacity=".4">0</text>
        <text x="486" y="290" fontFamily="ui-monospace, monospace" fontSize="7.5" fill={C.ink} fillOpacity=".4">20 L.</text>
      </svg>

      <div className="absolute right-3 top-2 sm:right-4 sm:top-3">
        <CompassRose size={86} className="opacity-90" />
      </div>

      <div className="pointer-events-none absolute left-4 top-4">
        <p className="smallcaps text-[9px] leading-[1.8] text-ink-mute">The Four Isles</p>
        <p className="mt-0.5 text-[10px] leading-[1.6] text-ink-faint">据藏 / 四幅</p>
      </div>
    </div>
  )
}

/* ---------------- 图幅缩略场景（大卡 / 详情封面） ---------------- */
export const ChartScene = ({ className = '', compact = false, label = 'Approaches' }) => (
  <div className={cn('relative overflow-hidden', className)}>
    <svg
      aria-hidden="true"
      viewBox="0 0 600 300"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <rect width="600" height="300" fill="#e8dcc2" />
      <RhumbLines cx={414} cy={70} count={18} opacity={0.14} />

      {/* 陆地与海岸 */}
      <g filter="url(#coast-strong)">
        <path
          d="M0 0 H600 V78 C 566 74, 552 96, 520 92 C 494 88, 486 112, 456 104 C 430 98, 422 122, 390 116 C 358 110, 346 132, 314 126 C 282 120, 274 94, 244 100 C 214 106, 206 84, 178 88 C 150 92, 140 70, 112 76 C 84 82, 72 58, 44 64 C 16 70, 8 54, 0 58 Z"
          fill="#dcc9a6"
          stroke={C.ink}
          strokeOpacity=".72"
          strokeWidth="1.1"
        />
        <path
          d="M208 194 C 214 180, 232 178, 241 188 C 252 182, 268 192, 266 205 C 274 214, 264 228, 251 226 C 243 236, 226 235, 218 226 C 206 228, 198 216, 203 206 C 198 201, 201 197, 208 194 Z"
          fill="#ddcaa4"
          stroke={C.ink}
          strokeOpacity=".7"
          strokeWidth="1"
        />
      </g>

      {/* 陆地排线（不滤镜，避免细线被裁） */}
      <g stroke={C.ink} strokeOpacity=".15" strokeWidth=".6">
        <path d="M22 30 L 570 30 M34 44 L 540 44 M10 16 L 500 16" />
        <path d="M232 200 L 250 222 M218 204 L 236 226" strokeOpacity=".1" />
      </g>

      {/* 浅滩 / 等深线 */}
      <g fill="none" stroke={C.verd} strokeLinecap="round">
        <path d="M120 250 C 190 220, 320 218, 470 250" strokeOpacity=".26" strokeWidth=".9" />
        <path d="M100 266 C 190 234, 340 232, 500 268" strokeOpacity=".2" strokeWidth=".8" />
        <path d="M148 226 C 210 202, 300 202, 420 228" strokeOpacity=".16" strokeWidth=".7" strokeDasharray="2 5" />
        <path d="M236 182 C 252 168, 278 166, 296 180" strokeOpacity=".28" strokeWidth=".8" strokeDasharray="1.5 4" />
      </g>

      {/* 手绘浪花与水深 */}
      <g fill="none" stroke={C.verd} strokeOpacity=".55" strokeWidth=".8" strokeLinecap="round">
        <path d="M330 178 q 4 -4 8 0 t 8 0" />
        <path d="M372 210 q 4 -4 8 0 t 8 0" />
        <path d="M118 170 q 4 -4 8 0 t 8 0" />
      </g>
      <g fill={C.ink} fillOpacity=".4" fontFamily="ui-monospace, monospace" fontSize="8">
        <text x="316" y="196">18</text>
        <text x="154" y="210">7</text>
        <text x="500" y="196">34</text>
        <text x="88" y="136">11</text>
      </g>

      {/* 角注 */}
      <g fill={C.ink} fillOpacity=".45" fontFamily="ui-monospace, monospace" fontSize="7.5" letterSpacing=".6">
        <text x="24" y="278">22°18′ N</text>
        <text x="522" y="152">114°10′ E</text>
      </g>
      <path d="M24 262 h22 M24 258 v8 M46 258 v8" stroke={C.ink} strokeOpacity=".35" strokeWidth=".6" fill="none" />
    </svg>

    <div className="absolute inset-0 bg-gradient-to-r from-paper-light/25 via-transparent to-transparent" />
    {!compact && (
      <div className="absolute right-4 top-4">
        <CompassRose size={72} className="opacity-80" />
      </div>
    )}
    <div className="absolute bottom-3 left-4">
      <span className="smallcaps text-[9px] text-ink-mute/90">{label}</span>
    </div>
  </div>
)

/* ---------------- 海岸小线（卡片页脚） ---------------- */
export const CoastSpark = ({ className = '', color = C.line }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 200 12"
    preserveAspectRatio="none"
    className={cn('block h-[12px] w-full', className)}
  >
    <path
      d="M0 9 C 9 5, 17 11, 26 8 S 42 4, 51 7 S 68 11, 77 8 S 94 3, 103 7 S 120 10, 131 6 S 148 3, 158 7 S 177 10, 188 6 S 197 5, 200 7"
      fill="none"
      stroke={color}
      strokeWidth="1"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
    <circle cx="168" cy="5" r="1.4" fill="none" stroke={color} strokeWidth=".8" vectorEffect="non-scaling-stroke" />
  </svg>
)
