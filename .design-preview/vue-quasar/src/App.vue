<template>
  <q-layout view="hHh LpR fFf">
    <q-drawer show-if-above :width="212" :breakpoint="720" class="side">
      <div class="brand"><span class="dot" />收藏夹知识库</div>
      <q-list padding class="nav">
        <q-item
          v-for="n in NAV" :key="n.k" clickable :active="page === n.k" active-class="nav-on"
          class="navitem" @click="page = n.k">
          <q-item-section avatar class="navav"><q-icon :name="n.i" size="17px" /></q-item-section>
          <q-item-section class="navtx">{{ n.l }}</q-item-section>
        </q-item>
      </q-list>
      <div class="footer">
        <div>4 条 · 2 收藏夹</div>
        <div>网关 <span class="ok">在线</span></div>
      </div>
    </q-drawer>

    <q-page-container>
      <div class="wrap">
        <!-- 总览 -->
        <template v-if="page === 'index'">
          <PageHead t="总览" sub="4 条内容已入库 · 最近同步 2 小时前">
            <q-btn outline color="grey-8" label="同步收藏夹" no-caps size="sm" class="brd" />
            <q-btn color="primary" label="生成归纳" no-caps size="sm" unelevated />
          </PageHead>

          <div class="stats">
            <q-card v-for="s in STATS" :key="s.k" flat class="statcard">
              <q-card-section>
                <div class="slabel">{{ s.k }}</div>
                <div class="snum" :class="s.c">{{ s.v }}</div>
              </q-card-section>
            </q-card>
          </div>

          <Sec t="最近入库" />
          <div class="grid3">
            <ItemCard v-for="i in ITEMS" :key="i.id" :i="i" @click="open(i.id)" />
          </div>
        </template>

        <!-- 条目 -->
        <template v-else-if="page === 'items'">
          <PageHead t="条目" sub="共 4 条">
            <q-btn outline label="全部" no-caps size="sm" class="brd" dense />
            <q-btn outline label="B站" no-caps size="sm" class="brd" dense />
            <q-btn outline label="抖音" no-caps size="sm" class="brd" dense />
          </PageHead>
          <div class="grid3">
            <ItemCard v-for="i in ITEMS" :key="i.id" :i="i" @click="open(i.id)" />
          </div>
        </template>

        <!-- 详情 -->
        <template v-else-if="page === 'item'">
          <PageHead :t="item.title" :sub="item.summary">
            <q-btn outline label="← 返回" no-caps size="sm" class="brd" @click="page = 'items'" />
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
                <q-icon name="warning_amber" size="14px" class="warn" /><div class="txt dim">{{ p }}</div>
              </div>
              <div class="mt"><Sec t="原文金句" /></div>
              <template v-if="item.quotes.length">
                <div v-for="q in item.quotes" :key="q.text" class="quote">
                  <span class="qt">“{{ q.text }}”</span>
                  <q-badge color="primary" class="ml">{{ q.t }}</q-badge>
                </div>
              </template>
              <div v-else class="empty">这条没有提取到金句</div>
            </div>
            <div class="sidecol">
              <div class="cover">
                <span>封面 / 代表帧</span>
                <q-badge class="dur">{{ item.duration }}</q-badge>
              </div>
              <q-card flat class="bcard">
                <div v-for="(r, n) in metaRows" :key="r.k" class="metarow" :class="{ last: n === metaRows.length - 1 }">
                  <span class="k">{{ r.k }}</span><span>{{ r.v }}</span>
                </div>
              </q-card>
              <q-card flat class="bcard pad">
                <div class="slabel mb">标签</div>
                <div class="tags"><q-badge v-for="t in item.tags" :key="t" class="tag">{{ t }}</q-badge></div>
              </q-card>
              <q-btn outline color="primary" label="在原站打开 ↗" no-caps class="full" />
            </div>
          </div>
        </template>

        <!-- 检索 -->
        <template v-else-if="page === 'search'">
          <PageHead t="检索" sub="中文子串匹配，结果为原文片段" />
          <div class="searchbar">
            <q-input v-model="q" placeholder="输入关键词" outlined dense class="flex1">
              <template #prepend><q-icon name="search" size="18px" /></template>
            </q-input>
            <q-btn color="primary" label="搜索" no-caps unelevated />
          </div>
          <q-card flat class="bcard pad">
            <template v-if="hits.length">
              <div v-for="(i, n) in hits" :key="i.id" class="hit" :class="{ last: n === hits.length - 1 }">
                <div class="hitmeta"><PlatBadge :p="i.platform" /><span class="tiny dim">03:12 · 字幕</span></div>
                <div class="hittitle">{{ i.title }}</div>
                <div class="hitsnip">…这一段讲<span class="mark">{{ q || '显存' }}</span>占用过高时的处理办法，先降分辨率再换模型…</div>
              </div>
            </template>
            <div v-else class="empty center">没有匹配的内容</div>
          </q-card>
        </template>

        <!-- 问答 -->
        <template v-else-if="page === 'ask'">
          <PageHead t="问答" sub="答案只依据你的收藏，每条都带出处" />
          <div class="askwrap">
            <div v-for="(m, n) in ASK" :key="n" class="msg">
              <q-avatar size="26px" square :color="m.role === 'user' ? 'grey-3' : 'primary'"
                :text-color="m.role === 'user' ? 'grey-8' : 'white'" class="av">{{ m.role === 'user' ? '我' : 'AI' }}</q-avatar>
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
              <q-input placeholder="追问…" outlined dense class="flex1" />
              <q-btn color="primary" label="发送" no-caps unelevated />
            </div>
          </div>
        </template>

        <!-- 归纳 -->
        <template v-else-if="page === 'overview'">
          <PageHead t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02">
            <q-btn outline label="重新生成" no-caps size="sm" class="brd" />
            <q-btn outline label="导出 Markdown" no-caps size="sm" class="brd" />
          </PageHead>
          <q-card v-for="(g, n) in GROUPS" :key="g.name" flat class="bcard group">
            <div class="ghead">
              <q-badge color="primary" class="gidx">{{ n + 1 }}</q-badge>
              <span class="gname">{{ g.name }}</span>
              <span class="gcount">{{ g.ids.length }} 条</span>
            </div>
            <div class="gbody">
              <div class="gline">{{ g.one_line }}</div>
              <q-banner dense class="gwhy">建议：{{ g.why }}</q-banner>
              <div v-for="(id, k) in g.ids" :key="id" class="gitem" :class="{ last: k === g.ids.length - 1 }">
                <span class="gk">{{ k + 1 }}</span>
                <span class="gtitle">{{ byId(id).title }}</span>
                <span class="gdur">{{ byId(id).duration }}</span>
              </div>
            </div>
          </q-card>
        </template>

        <!-- 任务 -->
        <template v-else-if="page === 'tasks'">
          <PageHead t="任务" sub="队列 1 个运行中，1 个失败">
            <q-btn outline label="重试失败" no-caps size="sm" class="brd" />
          </PageHead>
          <q-card flat class="bcard pad">
            <div v-for="(t, n) in TASKS" :key="n" class="task" :class="{ last: n === TASKS.length - 1 }">
              <span class="dotst" :class="t.s" />
              <span class="tname">{{ t.n }}</span>
              <q-linear-progress :value="t.p / 100" :color="t.s === 'fail' ? 'negative' : 'primary'" size="4px" rounded class="tbar" />
              <span class="tmsg" :class="{ bad: t.s === 'fail' }">{{ t.m }}</span>
            </div>
          </q-card>
        </template>
      </div>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, computed, h, defineComponent } from 'vue'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { k: 'index', l: '总览', i: 'dashboard' }, { k: 'items', l: '条目', i: 'list' },
  { k: 'search', l: '检索', i: 'search' }, { k: 'ask', l: '问答', i: 'chat_bubble_outline' },
  { k: 'overview', l: '归纳', i: 'layers' }, { k: 'tasks', l: '任务', i: 'sync' },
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

const PlatBadge = defineComponent({
  props: { p: String },
  setup: p => () => h('span', { class: 'plat ' + p.p }, p.p === 'bili' ? 'B站' : '抖音'),
})

const ItemCard = defineComponent({
  props: { i: Object },
  emits: ['click'],
  setup: (p, { emit }) => () => h('div', { class: 'card', onClick: () => emit('click') }, [
    h('div', { class: 'cardtop' }, [h(PlatBadge, { p: p.i.platform }), h('span', { class: 'tiny dim' }, p.i.duration)]),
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
body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; color: #1f1a17; }
.q-layout, .q-page-container { background: #fff; }

.side { border-right: 1px solid #ece6e2 !important; background: #fff !important; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 8px; padding: 22px 18px 12px; font-size: 13px; font-weight: 600; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #f0571e; }
.nav { padding: 0 8px !important; }
.navitem { min-height: 34px !important; border-radius: 8px; margin-bottom: 2px; }
.navav { min-width: 26px !important; padding-right: 6px !important; color: #8a7f78; }
.navtx { font-size: 13px; color: #4a423d; }
.nav-on { background: #fdeee7 !important; }
.nav-on .navtx { color: #d1440d !important; font-weight: 600; }
.nav-on .navav { color: #d1440d !important; }
.footer { margin-top: auto; padding: 0 18px 22px; font-size: 11px; color: #8a7f78; line-height: 1.9; }
.ok { color: #2e9e5b; }

.wrap { max-width: 1180px; padding: 28px 40px 80px; }
.pagehead { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 24px; }
.pht { font-size: 20px; font-weight: 600; margin: 0 0 2px; letter-spacing: -0.2px; line-height: 1.35; }
.phsub { font-size: 13px; color: #6b615a; }
.phact { display: flex; gap: 8px; flex-shrink: 0; align-items: center; }
.brd { border-color: #ded6d1 !important; color: #4a423d !important; }

.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 26px; }
.statcard, .bcard { border: 1px solid #ece6e2 !important; border-radius: 12px !important; background: #fff !important; }
.statcard .q-card__section { padding: 14px 16px; }
.slabel { font-size: 11.5px; color: #8a7f78; margin-bottom: 2px; }
.snum { font-size: 22px; font-weight: 600; line-height: 1.2; }
.snum.ok { color: #2e9e5b; }
.bcard.pad { padding: 16px; }
.bcard.group { margin-bottom: 12px; overflow: hidden; }

.sec { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; }
.sectl { font-size: 11px; letter-spacing: .06em; color: #8a7f78; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
.secrule { flex: 1; height: 1px; background: #f1ebe7; }

.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
@media (max-width: 1000px) { .grid3 { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 700px) { .grid3, .stats { grid-template-columns: 1fr; } }

.card { border: 1px solid #ece6e2; border-radius: 12px; padding: 16px; height: 100%; cursor: pointer; transition: .15s; background: #fff; display: flex; flex-direction: column; gap: 8px; }
.card:hover { border-color: #f0571e; box-shadow: 0 2px 12px rgba(240,87,30,.12); transform: translateY(-1px); }
.cardtop { display: flex; align-items: center; gap: 8px; }
.plat { font-size: 10px; padding: 1px 6px; border-radius: 4px; font-weight: 600; }
.plat.bili { background: #e0f7fa; color: #00838f; }
.plat.dy { background: #fce4ec; color: #c2185b; }
.ctitle { font-size: 14.5px; font-weight: 600; line-height: 1.45; }
.csum { font-size: 12.5px; color: #6b615a; line-height: 1.65; }
.tags { display: flex; flex-wrap: wrap; gap: 5px; }
.tag { font-size: 10px !important; background: #f7f1ed !important; color: #6b615a !important; padding: 2px 6px !important; border-radius: 4px !important; font-weight: 400 !important; }
.cbot { display: flex; gap: 12px; margin-top: auto; padding-top: 4px; }
.tiny { font-size: 11px; }
.dim { color: #8a7f78; }

.detail { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px; }
@media (max-width: 900px) { .detail { grid-template-columns: 1fr; } }
.row { display: flex; gap: 10px; padding: 9px 0; border-bottom: 1px solid #f5f0ec; align-items: flex-start; }
.num { width: 19px; height: 19px; flex: 0 0 19px; border-radius: 5px; background: #f0571e; color: #fff; font-size: 10.5px; font-weight: 700; display: grid; place-items: center; margin-top: 2px; }
.txt { font-size: 13px; line-height: 1.7; }
.mt { margin-top: 24px; }
.pit { border-bottom: none; padding: 6px 0; }
.warn { color: #f79009; margin-top: 3px; }
.quote { border-left: 2px solid #f0571e; padding: 4px 0 4px 14px; margin: 8px 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qt { font-size: 13px; font-style: italic; }
.ml { font-size: 10px !important; }
.empty { font-size: 13px; color: #b0a69f; }
.empty.center { text-align: center; padding: 40px 0; }

.sidecol { display: flex; flex-direction: column; gap: 12px; position: sticky; top: 20px; align-self: start; }
.cover { aspect-ratio: 16/9; border: 1px solid #ece6e2; border-radius: 12px; background: linear-gradient(135deg,#fff1e9,#fff8f3); display: grid; place-items: center; position: relative; font-size: 11.5px; color: #b0a69f; }
.dur { position: absolute; right: 8px; bottom: 8px; background: rgba(28,20,16,.65) !important; color: #fff !important; font-size: 10px !important; }
.metarow { display: flex; justify-content: space-between; font-size: 12px; padding: 10px 16px; border-bottom: 1px solid #f5f0ec; }
.metarow.last { border-bottom: none; }
.metarow .k { color: #8a7f78; }
.mb { margin-bottom: 6px; }
.full { width: 100%; }

.searchbar, .askbar { display: flex; gap: 8px; align-items: center; }
.searchbar { margin-bottom: 16px; }
.flex1 { flex: 1; }
.hit { padding: 10px 0; border-bottom: 1px solid #f5f0ec; }
.hit.last { border-bottom: none; }
.hitmeta { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.hittitle { font-size: 13.5px; font-weight: 600; }
.hitsnip { font-size: 12.5px; color: #6b615a; }
.mark { background: #ffe08a; padding: 0 2px; border-radius: 2px; }

.askwrap { max-width: 760px; display: flex; flex-direction: column; gap: 20px; }
.msg { display: flex; gap: 12px; align-items: flex-start; }
.av { font-size: 11px; font-weight: 600; }
.mbody { flex: 1; min-width: 0; }
.utext { font-size: 13px; }
.para { font-size: 13px; line-height: 1.8; margin: 0 0 10px; }
.cites { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
.cite { display: flex; align-items: center; gap: 10px; background: #fdf7f4; border-radius: 8px; padding: 6px 10px; font-size: 12px; }
.cnum { font-size: 11px; font-weight: 700; color: #d1440d; }
.ctitle { color: #6b615a; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ctime { font-size: 11px; color: #8a7f78; }

.ghead { display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-bottom: 1px solid #f5f0ec; }
.gidx { font-size: 10px !important; }
.gname { font-size: 14px; font-weight: 600; }
.gcount { margin-left: auto; font-size: 11.5px; color: #8a7f78; }
.gbody { padding: 12px 16px; }
.gline { font-size: 12.5px; color: #6b615a; margin-bottom: 10px; }
.gwhy { background: #fff8e8 !important; color: #8a5b00 !important; font-size: 12px !important; border-radius: 8px; margin-bottom: 10px; min-height: 0 !important; padding: 8px 10px !important; }
.gitem { display: flex; align-items: center; gap: 10px; font-size: 12.5px; padding: 6px 0; border-bottom: 1px solid #f5f0ec; }
.gitem.last { border-bottom: none; }
.gk { width: 14px; font-size: 11px; color: #b0a69f; }
.gtitle { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gdur { font-size: 11px; color: #b0a69f; }

.task { display: flex; align-items: center; gap: 12px; font-size: 13px; padding: 10px 0; border-bottom: 1px solid #f5f0ec; }
.task.last { border-bottom: none; }
.dotst { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dotst.ok { background: #66bb6a; }
.dotst.run { background: #f0571e; }
.dotst.fail { background: #ef5350; }
.tname { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tbar { max-width: 110px; }
.tmsg { width: 66px; text-align: right; font-size: 11px; color: #8a7f78; }
.tmsg.bad { color: #d92d20; }
</style>
