import React from 'react'
import { ArrowRight, Check, RefreshCw, X } from 'lucide-react'
import { cn } from '../lib/utils.js'
import { Card, Tag, Plat, Cover, Knot, Draw, pad } from './linen.jsx'

export const PLAT = { bili: 'B站', dy: '抖音' }

/* 任务状态：不靠颜色，靠针脚密度（缎面填充 / 虚线轮廓 / 镂空结位） */
export const TASK_STATUS = {
  ok: { Icon: Check, chip: 'ww-chip-fill', open: false, label: '完成', spin: false },
  run: { Icon: RefreshCw, chip: 'ww-chip-dash', open: false, label: '运行中', spin: true },
  fail: { Icon: X, chip: 'ww-chip-dash', open: true, label: '失败', spin: false },
}

export function StatusMark({ s, size = 22 }) {
  const S = TASK_STATUS[s]
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full text-ink-2',
        S.chip,
      )}
      style={{ width: size, height: size }}
    >
      <S.Icon size={Math.round(size * 0.5)} strokeWidth={2.4} className={cn(S.spin && 'ww-spin')} />
    </span>
  )
}

/* 检索命中：白色缎面绣下划线 */
export function Hit({ text, q }) {
  if (!q) return <>{text}</>
  const i = text.indexOf(q)
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="ww-hit">{q}</mark>
      {text.slice(i + q.length)}
    </>
  )
}

/* 条目卡：全站统一的白绣补钉 */
export function ItemCard({ i, onClick }) {
  return (
    <Card
      as="button"
      type="button"
      lift
      onClick={onClick}
      tab={'IT-' + pad(i.id)}
      sub={PLAT[i.platform]}
      right={<span className="tracking-[0.08em]">{i.duration}</span>}
      className="group text-left"
      bodyClass="p-0"
    >
      <div className="px-3.5 pt-3.5">
        <Cover seed={i.id} platform={i.platform} duration={i.duration} className="h-[124px]" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-3.5 pb-0 pt-3.5">
        <div className="ww-raise-sm text-[13.5px] font-semibold leading-[1.6] text-ink">{i.title}</div>
        <p className="mt-2 line-clamp-2 text-[12px] leading-[1.8] text-ink-2">{i.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {i.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>
      <div className="mt-3.5">
        <Draw className="mx-3.5" />
      </div>
      <div className="flex items-center gap-2.5 px-3.5 pb-3.5 pt-3">
        <span className="min-w-0 truncate text-[11px] leading-[1.6] text-ink-3">{i.author}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-ink-2">
          {pad(i.points.length)} 要点
          <ArrowRight
            size={12}
            className="transition-transform duration-150 group-hover:translate-x-1"
          />
        </span>
      </div>
    </Card>
  )
}

/* 抽纱分隔的列表行 */
export function DrawRow({ last, children, className }) {
  return (
    <div className={cn('ww-row', className)}>
      {children}
      {last ? null : <Draw className="mx-3.5" />}
    </div>
  )
}

/* 一条带法式结的要点行 */
export function KnotRow({ children, className }) {
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <Knot className="mt-[7px]" />
      <span className="min-w-0 flex-1">{children}</span>
    </div>
  )
}
