<template>
  <div class="shell">
    <aside class="side">
      <div class="brand"><span class="dot" />收藏夹知识库</div>
      <nav class="nav">
        <button v-for="n in NAV" :key="n.k" class="navitem" :class="{ on: page === n.k }" @click="page = n.k">
          <i :class="n.i" /><span>{{ n.l }}</span>
        </button>
      </nav>
      <div class="footer">
        <div>4 条 · 2 收藏夹</div>
        <div>网关 <span class="ok">在线</span></div>
      </div>
    </aside>

    <main class="wrap">
      <!-- 总览 -->
      <template v-if="page === 'index'">
        <PageHead t="总览" sub="4 条内容已入库 · 最近同步 2 小时前">
          <Button label="同步收藏夹" outlined severity="secondary" size="small" />
          <Button label="生成归纳" size="small" />
        </PageHead>

        <div class="stats">
          <Card v-for="s in STATS" :key="s.k" class="statcard">
            <template #content>
              <div class="slabel">{{ s.k }}</div>
              <div class="snum" :class="s.c">{{ s.v }}</div>
            </template>
          </Card>
        </div>

        <Sec t="最近入库" />
        <div class="grid3">
          <ItemCard v-for="i in ITEMS" :key="i.id" :i="i" @click="open(i.id)" />
        </div>
      </template>

      <!-- 条目 -->
      <template v-else-if="page === 'items'">
        <PageHead t="条目" sub="共 4 条">
          <Button label="全部" outlined severity="secondary" size="small" />
          <Button label="B站" outlined severity="secondary" size="small" />
          <Button label="抖音" outlined severity="secondary" size="small" />
        </PageHead>
        <div class="grid3">
          <ItemCard v-for="i in ITEMS" :key="i.id" :i="i" @click="open(i.id)" />
        </div>
      </template>

      <!-- 详情 -->
      <template v-else-if="page === 'item'">
        <PageHead :t="item.title" :sub="item.summary">
          <Button label="← 返回" outlined severity="secondary" size="small" @click="page = 'items'" />
        </PageHead>
        <div class="detail">
          <div>
            <Sec t="核心要点" />
            <div v-for="(p, n) in item.points" :key="n" class="row">
              <div class="num">{{ n + 1 }}</div><div class="txt">{{ p }}</div>
            </div>
            <div class="mt"><Sec t="可执行步骤" /></div>
            <div v-for="(p, n) in item.steps" :key="n" class="row">
              <div class="num">{{ n + 1 }}</div><div class="txt">{{ p }}</div>
            </div>
            <div class="mt"><Sec t="容易踩的坑" /></div>
            <div v-for="(p, n) in item.pitfalls" :key="n" class="row pit">
              <i class="pi pi-exclamation-triangle warn" /><div class="txt dim">{{ p }}</div>
            </div>
            <div class="mt"><Sec t="原文金句" /></div>
            <template v-if="item.quotes.length">
              <div v-for="q in item.quotes" :key="q.text" class="quote">
                <span class="qt">“{{ q.text }}”</span>
                <Tag :value="q.t" severity="success" class="ml" />
              </div>
            </template>
            <div v-else class="empty">这条没有提取到金句</div>
          </div>
          <div class="sidecol">
            <div class="cover"><span>封面 / 代表帧</span><Tag :value="item.duration" class="dur" /></div>
            <Card class="bcard">
              <template #content>
                <div v-for="(r, n) in metaRows" :key="r.k" class="metarow" :class="{ last: n === metaRows.length - 1 }">
                  <span class="k">{{ r.k }}</span><span>{{ r.v }}</span>
                </div>
              </template>
            </Card>
            <Card class="bcard">
              <template #content>
                <div class="slabel mb">标签</div>
                <div class="tags"><Tag v-for="t in item.tags" :key="t" :value="t" severity="secondary" /></div>
              </template>
            </Card>
            <Button label="在原站打开 ↗" outlined size="small" class="full" />
          </div>
        </div>
      </template>

      <!-- 检索 -->
      <template v-else-if="page === 'search'">
        <PageHead t="检索" sub="中文子串匹配，结果为原文片段" />
        <div class="searchbar">
          <IconField class="flex1"><InputIcon class="pi pi-search" /><InputText v-model="q" placeholder="输入关键词" /></IconField>
          <Button label="搜索" />
        </div>
        <Card class="bcard">
          <template #content>
            <template v-if="hits.length">
              <div v-for="(i, n) in hits" :key="i.id" class="hit" :class="{ last: n === hits.length - 1 }">
                <div class="hitmeta"><PlatTag :p="i.platform" /><span class="tiny dim">03:12 · 字幕</span></div>
                <div class="hittitle">{{ i.title }}</div>
                <div class="hitsnip">…这一段讲<span class="mark">{{ q || '显存' }}</span>占用过高时的处理办法，先降分辨率再换模型…</div>
              </div>
            </template>
            <div v-else class="empty center">没有匹配的内容</div>
          </template>
        </Card>
      </template>

      <!-- 问答 -->
      <template v-else-if="page === 'ask'">
        <PageHead t="问答" sub="答案只依据你的收藏，每条都带出处" />
        <div class="askwrap">
          <div v-for="(m, n) in ASK" :key="n" class="msg">
            <div class="av" :class="{ s: m.role === 'user' }">{{ m.role === 'user' ? '我' : 'AI' }}</div>
            <div class="mbody">
              <template v-if="m.role === 'user'"><div class="utext">{{ m.text }}</div></template>
              <template v-else>
                <p v-for="(p, k) in m.paras" :key="k" class="para">{{ p }}</p>
                <div v-if="m.cites.length" class="cites">
                  <div v-for="c in m.cites" :key="c.n" class="cite">
                    <span class="cnum">[{{ c.n }}]</span>
                    <span class="ctitle">{{ c.title }}</span>
                    <span class="ctime">{{ c.t }}</span>
                  </div>
                </div>
              </template>
            </div>
          </div>
          <div class="askbar">
            <InputText placeholder="追问…" class="flex1" />
            <Button label="发送" />
          </div>
        </div>
      </template>

      <!-- 归纳 -->
      <template v-else-if="page === 'overview'">
        <PageHead t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02">
          <Button label="重新生成" outlined severity="secondary" size="small" />
          <Button label="导出 Markdown" outlined severity="secondary" size="small" />
        </PageHead>
        <Card v-for="(g, n) in GROUPS" :key="g.name" class="bcard group">
          <template #content>
            <div class="ghead">
              <Tag :value="String(n + 1)" severity="success" />
              <span class="gname">{{ g.name }}</span>
              <span class="gcount">{{ g.ids.length }} 条</span>
            </div>
            <div class="gbody">
              <div class="gline">{{ g.one_line }}</div>
              <div class="gwhy">建议：{{ g.why }}</div>
              <div v-for="(id, k) in g.ids" :key="id" class="gitem" :class="{ last: k === g.ids.length - 1 }">
                <span class="gk">{{ k + 1 }}</span>
                <span class="gtitle">{{ byId(id).title }}</span>
                <span class="gdur">{{ byId(id).duration }}</span>
              </div>
            </div>
          </template>
        </Card>
      </template>

      <!-- 任务 -->
      <template v-else-if="page === 'tasks'">
        <PageHead t="任务" sub="队列 1 个运行中，1 个失败">
          <Button label="重试失败" outlined severity="secondary" size="small" />
        </PageHead>
        <Card class="bcard">
          <template #content>
            <div v-for="(t, n) in TASKS" :key="n" class="task" :class="{ last: n === TASKS.length - 1 }">
              <span class="dotst" :class="t.s" />
              <span class="tname">{{ t.n }}</span>
              <ProgressBar :value="t.p" :show-value="false" class="tbar" :class="{ bad: t.s === 'fail' }" />
              <span class="tmsg" :class="{ bad: t.s === 'fail' }">{{ t.m }}</span>
            </div>
          </template>
        </Card>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, h, defineComponent } from 'vue'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { k: 'index', l: '总览', i: 'pi pi-th-large' }, { k: 'items', l: '条目', i: 'pi pi-list' },
  { k: 'search', l: '检索', i: 'pi pi-search' }, { k: 'ask', l: '问答', i: 'pi pi-comments' },
  { k: 'overview', l: '归纳', i: 'pi pi-clone' }, { k: 'tasks', l: '任务', i: 'pi pi-refresh' },
]
const STATS = [{ k: '条目', v: 4 }, { k: '已生成卡片', v: 4, c: 'ok' }, { k: '待处理', v: 0 }]

const page = ref('index')
const itemId = ref('1')
const q = ref('显存')
const item = computed(() => ITEMS.find(i => i.id === itemId.value) || ITEMS[0])
const open = id => { itemId.value = id; page.value = 'item' }
const byId = id => ITEMS.find(i => i.id === id)
const hits = computed(() => ITEMS.filter(i =>
  !q.value || i.title.includes(q.value) || i.summary.includes(q.value) || i.points.some(p => p.includes(q.value))))
const metaRows = computed(() => [
  { k: '平台', v: item.value.platform === 'bili' ? 'B站' : '抖音' },
  { k: '作者', v: item.value.author },
  { k: '时长', v: item.value.duration },
  { k: '收藏于', v: item.value.added },
])

const Sec = defineComponent({
  props: { t: String },
  setup: p => () => h('div', { class: 'sec' }, [
    h('span', { class: 'sectl' }, p.t),
    h('span', { class: 'secrule' }),
  ]),
})

const PageHead = defineComponent({
  props: { t: String, sub: String },
  setup: (p, { slots }) => () => h('div', { class: 'pagehead' }, [
    h('div', { class: 'phl' }, [h('h1', { class: 'pht' }, p.t), h('div', { class: 'phsub' }, p.sub)]),
    h('div', { class: 'phact' }, slots.default ? slots.default() : []),
  ]),
})

const PlatTag = defineComponent({
  props: { p: String },
  setup: p => () => h('span', { class: 'plat ' + p.p }, p.p === 'bili' ? 'B站' : '抖音'),
})

const ItemCard = defineComponent({
  props: { i: Object },
  emits: ['click'],
  setup: (p, { emit }) => () => h('div', { class: 'card', onClick: () => emit('click') }, [
    h('div', { class: 'cardtop' }, [h(PlatTag, { p: p.i.platform }), h('span', { class: 'tiny dim' }, p.i.duration)]),
    h('div', { class: 'ctitle' }, p.i.title),
    h('div', { class: 'csum' }, p.i.summary),
    h('div', { class: 'tags' }, p.i.tags.map(t => h('span', { class: 'tag' }, t))),
    h('div', { class: 'cbot' }, [
      h('span', { class: 'tiny dim' }, p.i.author),
      h('span', { class: 'tiny dim' }, '收藏 ' + p.i.added),
    ]),
  ]),
})
</script>

<style>
* { box-sizing: border-box; }
body { margin: 0; background: #fff; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; color: #1a2420; }

.shell { display: flex; min-height: 100vh; }
.side { position: sticky; top: 0; height: 100vh; width: 212px; flex: 0 0 212px; border-right: 1px solid #e8eeea; background: #fff; display: flex; flex-direction: column; padding: 16px 12px; }
.brand { display: flex; align-items: center; gap: 8px; padding: 6px 8px 18px; font-size: 13px; font-weight: 600; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
.nav { display: flex; flex-direction: column; gap: 2px; }
.navitem { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border: 0; border-radius: 8px; background: transparent; font: inherit; font-size: 13px; color: #4a5751; cursor: pointer; text-align: left; transition: .12s; }
.navitem i { font-size: 13px; color: #8b968f; }
.navitem:hover { background: #f4f8f6; color: #16211c; }
.navitem.on { background: #ecfdf5; color: #047857; font-weight: 600; }
.navitem.on i { color: #059669; }
.footer { margin-top: auto; padding: 0 8px 8px; font-size: 11px; color: #8b968f; line-height: 1.9; }
.ok { color: #059669; }

.wrap { flex: 1; min-width: 0; max-width: 1140px; padding: 28px 40px 80px; }
.pagehead { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 24px; }
.pht { font-size: 20px; font-weight: 600; margin: 0 0 2px; letter-spacing: -0.2px; line-height: 1.35; }
.phsub { font-size: 13px; color: #5d6b64; }
.phact { display: flex; gap: 8px; flex-shrink: 0; align-items: center; }

.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 26px; }
.statcard, .bcard { border: 1px solid #e8eeea !important; border-radius: 12px !important; background: #fff !important; box-shadow: none !important; }
.statcard .p-card-body, .statcard .p-card-content { padding: 14px 16px !important; }
.bcard .p-card-body, .bcard .p-card-content { padding: 16px !important; }
.bcard.group { margin-bottom: 12px; }
.bcard.group .p-card-body, .bcard.group .p-card-content { padding: 0 !important; }
.slabel { font-size: 11.5px; color: #8b968f; margin-bottom: 2px; }
.snum { font-size: 22px; font-weight: 600; line-height: 1.2; }
.snum.ok { color: #059669; }
.mb { margin-bottom: 6px; }

.sec { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; }
.sectl { font-size: 11px; letter-spacing: .06em; color: #8b968f; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
.secrule { flex: 1; height: 1px; background: #eef3f0; }

.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
@media (max-width: 1000px) { .grid3 { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 700px) { .grid3, .stats { grid-template-columns: 1fr; } }

.card { border: 1px solid #e8eeea; border-radius: 12px; padding: 16px; height: 100%; cursor: pointer; transition: .15s; background: #fff; display: flex; flex-direction: column; gap: 8px; }
.card:hover { border-color: #6ee7b7; box-shadow: 0 2px 12px rgba(16,185,129,.12); transform: translateY(-1px); }
.cardtop { display: flex; align-items: center; gap: 8px; }
.plat { font-size: 10px; padding: 1px 6px; border-radius: 4px; font-weight: 600; }
.plat.bili { background: #e0f7fa; color: #00838f; }
.plat.dy { background: #fce4ec; color: #c2185b; }
.ctitle { font-size: 14.5px; font-weight: 600; line-height: 1.45; }
.csum { font-size: 12.5px; color: #5d6b64; line-height: 1.65; }
.tags { display: flex; flex-wrap: wrap; gap: 5px; }
.tag { font-size: 10px; background: #f3f7f5; color: #5d6b64; padding: 1px 6px; border-radius: 4px; }
.cbot { display: flex; gap: 12px; margin-top: auto; padding-top: 4px; }
.tiny { font-size: 11px; }
.dim { color: #8b968f; }

.detail { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px; }
@media (max-width: 900px) { .detail { grid-template-columns: 1fr; } }
.row { display: flex; gap: 10px; padding: 9px 0; border-bottom: 1px solid #f2f7f4; align-items: flex-start; }
.num { width: 19px; height: 19px; flex: 0 0 19px; border-radius: 5px; background: #10b981; color: #fff; font-size: 10.5px; font-weight: 700; display: grid; place-items: center; margin-top: 2px; }
.txt { font-size: 13px; line-height: 1.7; }
.mt { margin-top: 24px; }
.pit { border-bottom: none; padding: 6px 0; }
.warn { color: #f59e0b; font-size: 12px; margin-top: 3px; }
.quote { border-left: 2px solid #10b981; padding: 4px 0 4px 14px; margin: 8px 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qt { font-size: 13px; font-style: italic; }
.ml { font-size: 10px !important; }
.empty { font-size: 13px; color: #a9b3ad; }
.empty.center { text-align: center; padding: 40px 0; }

.sidecol { display: flex; flex-direction: column; gap: 12px; position: sticky; top: 20px; align-self: start; }
.cover { aspect-ratio: 16/9; border: 1px solid #e8eeea; border-radius: 12px; background: linear-gradient(135deg,#ecfdf5,#f0fdf4); display: grid; place-items: center; position: relative; font-size: 11.5px; color: #a9b3ad; }
.dur { position: absolute; right: 8px; bottom: 8px; font-size: 10px !important; }
.metarow { display: flex; justify-content: space-between; font-size: 12px; padding: 8px 0; border-bottom: 1px solid #f2f7f4; }
.metarow.last { border-bottom: none; }
.metarow .k { color: #8b968f; }
.full { width: 100%; }

.searchbar, .askbar { display: flex; gap: 8px; align-items: center; }
.searchbar { margin-bottom: 16px; }
.flex1 { flex: 1; }
.hit { padding: 10px 0; border-bottom: 1px solid #f2f7f4; }
.hit.last { border-bottom: none; }
.hitmeta { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.hittitle { font-size: 13.5px; font-weight: 600; }
.hitsnip { font-size: 12.5px; color: #5d6b64; }
.mark { background: #fef08a; padding: 0 2px; border-radius: 2px; }

.askwrap { max-width: 760px; display: flex; flex-direction: column; gap: 20px; }
.msg { display: flex; gap: 12px; align-items: flex-start; }
.av { width: 26px; height: 26px; flex: 0 0 26px; border-radius: 7px; background: #10b981; color: #fff; font-size: 11px; font-weight: 600; display: grid; place-items: center; margin-top: 2px; }
.av.s { background: #eef2f0; color: #4a5751; }
.mbody { flex: 1; min-width: 0; }
.utext { font-size: 13px; }
.para { font-size: 13px; line-height: 1.8; margin: 0 0 10px; }
.cites { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
.cite { display: flex; align-items: center; gap: 10px; background: #f4faf7; border-radius: 8px; padding: 6px 10px; font-size: 12px; }
.cnum { font-size: 11px; font-weight: 700; color: #059669; }
.ctitle { color: #5d6b64; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ctime { font-size: 11px; color: #8b968f; }

.ghead { display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-bottom: 1px solid #f2f7f4; }
.gname { font-size: 14px; font-weight: 600; }
.gcount { margin-left: auto; font-size: 11.5px; color: #8b968f; }
.gbody { padding: 12px 16px; }
.gline { font-size: 12.5px; color: #5d6b64; margin-bottom: 10px; }
.gwhy { background: #fffbeb; color: #92400e; border-radius: 8px; padding: 8px 10px; font-size: 12px; margin-bottom: 10px; border-left: 2px solid #f59e0b; }
.gitem { display: flex; align-items: center; gap: 10px; font-size: 12.5px; padding: 6px 0; border-bottom: 1px solid #f2f7f4; }
.gitem.last { border-bottom: none; }
.gk { width: 14px; font-size: 11px; color: #a9b3ad; }
.gtitle { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gdur { font-size: 11px; color: #a9b3ad; }

.task { display: flex; align-items: center; gap: 12px; font-size: 13px; padding: 10px 0; border-bottom: 1px solid #f2f7f4; }
.task.last { border-bottom: none; }
.dotst { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dotst.ok { background: #34d399; }
.dotst.run { background: #10b981; }
.dotst.fail { background: #ef5350; }
.tname { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tbar { max-width: 110px; height: 4px !important; }
.tbar.bad :deep(.p-progressbar-value) { background: #ef5350 !important; }
.tmsg { width: 66px; text-align: right; font-size: 11px; color: #8b968f; }
.tmsg.bad { color: #dc2626; }
</style>
