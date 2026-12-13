import React from 'react'
import { cn } from '../lib/utils.js'

/* =========================================================
   Y1 · 图书馆卡片目录抽屉 —— 材质组件
   卡纸 / 穿孔缺口 / 打字机字段带 / 木抽屉框 / 黄铜拉手
   ========================================================= */

/* ---- 排架号：分类码由条目序号轮换，月份取入库时间 ---- */
const CLS = ['QA76', 'GV1469', 'TK5105', 'PZ7']
export const callNo = (it) => {
  const n = Math.max(0, (Number(it.id) || 1) - 1) % CLS.length
  return `${CLS[n]} / ${String(it.added || '').slice(0, 7)}`
}

/* ---- 打字机字段：字段名小号大写 + 冒号 ---- */
export const Field = ({ k, v, accent, className = '' }) => (
  <span className={cn('inline-flex items-baseline gap-[3px]', className)}>
    <span className="label-cap">{k}:</span>
    <span className={cn(
      'font-mono text-[11px] leading-none tracking-tight',
      accent ? 'font-semibold text-wood' : 'text-ink-soft',
    )}>{v}</span>
  </span>
)

export const FieldDiv = () => <span className="h-[10px] w-px shrink-0 bg-rule/70" />

/* ---- 卡片顶部字段带 ---- */
export const FieldBand = ({ children, col, className = '' }) => (
  <div className={cn(
    'typeband flex gap-x-2.5 px-3 py-[6px]',
    col ? 'flex-col items-start gap-y-[3px]' : 'flex-wrap items-center gap-y-1',
    className,
  )}>
    {children}
  </div>
)

/* ---- 平台著录代码（打字机墨色，不用彩色） ---- */
export const PLATNAME = { bili: 'B站', dy: '抖音' }
export const PlatCode = ({ tone, className = '' }) => (
  <span className={cn(
    'inline-flex items-center rounded-[2px] border border-edge bg-[#f0ebdd] px-1.5 py-[1px] font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-soft',
    className,
  )}>{tone === 'bili' ? 'BIL' : 'DOU'}</span>
)

/* ---- 穿孔缺口 ---- */
export const Notch = ({ small, className = '' }) => (
  <span
    aria-hidden="true"
    className={cn('notch absolute bottom-0 left-1/2 -translate-x-1/2', small && 'notch-sm', className)}
  />
)

/* =========================================================
   卡片
   ========================================================= */

/* 通用索引卡：可选字段带，底部中央带穿孔 */
export const PaperCard = ({ band, bandRight, bandCol, children, className = '', bodyClass = 'px-4 pb-6 pt-3.5', notch = true }) => (
  <section className={cn('cardstock relative rounded-[2px] border border-edge/70 shadow-card', className)}>
    {band && (
      <FieldBand col={bandCol}>
        {band}
        {bandRight && <span className="flex shrink-0 items-center gap-2">{bandRight}</span>}
      </FieldBand>
    )}
    <div className={bodyClass}>{children}</div>
    {notch && <Notch small />}
  </section>
)

/* 条目卡：抽屉里插着的一张 3×5 索引卡，下缘露出下层卡的暗边 */
export const CallCard = ({ item, onClick, large }) => (
  <div className="relative pb-[7px]">
    {/* 下层卡纸：只露出 7px 的暗边 */}
    <span aria-hidden="true" className="stack-under absolute inset-x-[4px] top-[5px] bottom-0 rounded-[2px]" />
    <article className="cardstock group relative flex h-full min-h-[218px] flex-col rounded-[2px] border border-edge/70 shadow-card transition-all duration-200 hover:-translate-y-[2px] hover:border-wood-line hover:shadow-[0_2px_3px_rgba(36,31,25,.07),0_10px_20px_-14px_rgba(36,31,25,.4)]">
      <FieldBand col>
        <span className="flex items-center gap-2.5">
          <Field k="分类" v={PLATNAME[item.platform]} />
          <FieldDiv />
          <Field k="著录" v={item.author} />
        </span>
        <Field k="排架号" v={callNo(item)} accent />
      </FieldBand>

      <button onClick={onClick} className="flex flex-1 flex-col items-stretch px-4 pb-6 pt-3 text-left">
        <h3 className={cn(
          'font-serif font-semibold leading-[1.5] text-ink transition-colors group-hover:text-wood-deep',
          large ? 'text-[15.5px]' : 'text-[14px]',
        )} style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>
          {item.title}
        </h3>
        <p className={cn('mt-1.5 leading-[1.75] text-ink-soft', large ? 'text-[13px]' : 'text-[12.5px]')}>
          {item.summary}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {item.tags.map(t => (
            <span key={t} className="rounded-[2px] border border-rule/70 bg-[#f3eee1] px-1.5 py-[1px] font-mono text-[10.5px] text-ink-mute">{t}</span>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-ink-mute">
          <span className="font-mono">{item.added}</span>
          <span className="text-rule">·</span>
          <span className="font-mono">{item.duration}</span>
          <span className="ml-auto font-mono text-[10.5px] text-ink-mute/80 transition-colors group-hover:text-wood">c.{item.id}</span>
        </div>
      </button>

      <Notch />
    </article>
  </div>
)

/* 抽屉里竖插的相邻卡片：上缘转角缺口 + 下缘切边 + 中央穿孔孔壁 */
export const StackRim = ({ className = '' }) => (
  <div aria-hidden="true" className={cn('relative select-none', className)}>
    <div className="relative h-[6px]">
      <span className="stack-corner stack-corner-l absolute bottom-0 left-0" />
      <span className="stack-corner stack-corner-r absolute bottom-0 right-0" />
    </div>
    <div className="cut-lip h-[4px] shadow-[0_1px_1px_rgba(36,31,25,.2)]" />
    <span className="notch absolute bottom-0 left-1/2 -translate-x-1/2" />
  </div>
)

/* =========================================================
   黄铜件
   ========================================================= */

/* 黄铜拉手：底座 + 弧形提手 + 弧形高光 + 两颗螺丝 */
export const Pull = ({ small, className = '' }) => (
  <span aria-hidden="true" className={cn('relative block shrink-0', small ? 'h-[14px] w-[34px]' : 'h-[16px] w-[44px]', className)}>
    <span className={cn('brass absolute bottom-0 left-1/2 -translate-x-1/2 rounded-[2px]', small ? 'h-[6px] w-[34px]' : 'h-[7px] w-[44px]')} />
    <span className={cn(
      'absolute bottom-[3px] left-1/2 -translate-x-1/2 rounded-t-full border-[3px] border-b-0 border-[#b8904a] shadow-[inset_0_1px_0_rgba(255,246,220,.9),0_1px_2px_rgba(36,31,25,.55)]',
      small ? 'h-[12px] w-[24px]' : 'h-[14px] w-[32px]',
    )} />
    <span className={cn(
      'absolute left-1/2 -translate-x-1/2 rounded-t-full border-[1.5px] border-b-0 border-brass-hi/85',
      small ? 'bottom-[9px] h-[5px] w-[16px]' : 'bottom-[10px] h-[6px] w-[21px]',
    )} />
    <span className="brass-screw absolute bottom-[1px] left-[1px] h-[4px] w-[4px] rounded-full" />
    <span className="brass-screw absolute bottom-[1px] right-[1px] h-[4px] w-[4px] rounded-full" />
  </span>
)

/* 抽屉里的穿杆 */
export const Rod = ({ className = '' }) => (
  <div aria-hidden="true" className={cn('flex items-center gap-2', className)}>
    <span className="brass-rod h-[5px] flex-1 rounded-full shadow-[0_1px_2px_rgba(36,31,25,.35)]" />
    <span className="brass-screw h-[9px] w-[9px] rounded-full" />
  </div>
)

/* =========================================================
   木作：抽屉框 / 抽屉面板 / 标签槽
   ========================================================= */

/* 手写标签槽 */
export const LabelSlot = ({ children, className = '' }) => (
  <span className={cn('label-slot inline-flex items-center gap-1.5 rounded-[2px] px-2 py-[3px]', className)}>
    {children}
  </span>
)

/* 抽屉框：木框 + 顶轨标签槽 + 黄铜拉手 + 内凹抽屉井 */
export const Drawer = ({ plate, code, children, className = '', wellClass = 'px-4 py-4' }) => (
  <section className={cn('wood relative rounded-[3px] shadow-pull', className)}>
    <header className="flex items-center gap-2.5 px-3 py-2">
      <LabelSlot>
        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{plate}</span>
      </LabelSlot>
      {code && <span className="font-mono text-[10.5px] tracking-[0.08em] text-[#e8d6b4]/80">{code}</span>}
      <span className="h-px flex-1 bg-[#f6e6c6]/20" />
      <Pull />
    </header>
    <div className={cn('drawer-well mx-[7px] mb-[7px] rounded-[2px] shadow-[inset_0_0_0_1px_rgba(36,31,25,.35)]', wellClass)}>
      {children}
    </div>
  </section>
)

/* 侧栏的一块抽屉面板：木纹 + 标签槽 + 黄铜拉手，当前项被拉出来一截 */
export const DrawerPanel = ({ active, label, Icon, code, onClick }) => (
  <button
    onClick={onClick}
    className={cn(
      'wood-drawer group relative flex w-full items-center gap-2 rounded-[2px] py-[6px] pl-2 pr-1.5 text-left transition-all duration-200',
      active
        ? 'translate-x-[4px] shadow-[0_3px_9px_-3px_rgba(20,12,4,.75),inset_0_0_0_1px_rgba(244,224,174,.5)]'
        : 'shadow-[inset_0_0_0_1px_rgba(30,18,6,.45)] hover:translate-x-[2px] hover:brightness-[1.08]',
    )}
  >
    <span className={cn(
      'label-slot flex min-w-0 flex-1 items-center gap-1.5 rounded-[2px] px-2 py-[3px] transition-colors',
      active && 'bg-wood-soft',
    )}>
      <Icon size={12} className={active ? 'text-wood-deep' : 'text-ink-mute'} />
      <span className={cn('truncate text-[12.5px]', active ? 'font-semibold text-wood-deep' : 'text-ink-soft')}>{label}</span>
      {code && <span className={cn('ml-auto font-mono text-[10px]', active ? 'text-wood' : 'text-ink-mute')}>{code}</span>}
    </span>
    <Pull small />
  </button>
)

/* =========================================================
   排版零件
   ========================================================= */

export const Serif = ({ children, className = '', as: As = 'span' }) => (
  <As className={className} style={{ fontFamily: '"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif' }}>{children}</As>
)

/* 小节标签：贴在卡片上方的纸标签 */
export const SectionRule = ({ t, aside }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="label-cap rounded-[2px] border border-rule/70 bg-[#efe9db] px-2 py-[3px] text-ink-soft">{t}</span>
    <span className="h-px flex-1 bg-rule/60" />
    {aside && <span className="shrink-0 font-mono text-[11px] text-ink-mute">{aside}</span>}
  </div>
)

export const PageHead = ({ t, sub, acts }) => (
  <header className="mb-8 flex items-start justify-between gap-8">
    <div className="min-w-0">
      <Serif as="h1" className="text-[26px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink">{t}</Serif>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-mute">{sub}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2 pt-1">{acts}</div>
  </header>
)

export const Btn = ({ children, primary, small, className = '', ...p }) => (
  <button
    {...p}
    className={cn(
      'inline-flex items-center justify-center gap-1.5 rounded-[2px] text-[13px] font-medium transition-all active:translate-y-[1px]',
      small ? 'px-2.5 py-1' : 'px-3.5 py-1.5',
      primary
        ? 'border border-wood-deep bg-wood text-[#fdf8ee] shadow-[0_1px_2px_rgba(79,51,25,.35)] hover:bg-wood-deep'
        : 'border border-edge bg-[#f6f1e5] text-ink-soft shadow-[0_1px_0_rgba(255,255,255,.6)] hover:border-wood-line hover:bg-[#fbf7ec] hover:text-ink',
      className,
    )}
  >
    {children}
  </button>
)
