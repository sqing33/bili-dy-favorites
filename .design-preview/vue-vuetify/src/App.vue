<template>
  <v-app>
    <v-navigation-drawer permanent width="220" elevation="0" class="side">
      <div class="brand">
        <div class="dot" />
        <span>收藏夹知识库</span>
      </div>
      <v-list density="compact" nav class="nav">
        <v-list-item
          v-for="n in NAV" :key="n.k" :active="page === n.k"
          color="primary" rounded="lg" class="navitem" @click="page = n.k">
          <v-list-item-title class="navtext">{{ n.l }}</v-list-item-title>
        </v-list-item>
      </v-list>
      <div class="footer">
        <div>4 条 · 2 收藏夹</div>
        <div>网关 <span class="online">在线</span></div>
      </div>
    </v-navigation-drawer>

    <v-main>
      <div class="wrap">
        <!-- 总览 -->
        <template v-if="page === 'index'">
          <PageHead t="总览" sub="4 条内容已入库 · 最近同步 2 小时前">
            <v-btn variant="outlined" size="small">同步收藏夹</v-btn>
            <v-btn color="primary" size="small">生成归纳</v-btn>
          </PageHead>

          <v-row dense class="stats">
            <v-col v-for="s in STATS" :key="s.k" cols="12" sm="4">
              <v-card variant="outlined"><v-card-text>
                <div class="statlabel">{{ s.k }}</div>
                <div class="statnum" :class="s.c">{{ s.v }}</div>
              </v-card-text></v-card>
            </v-col>
          </v-row>

          <Sec t="最近入库" />
          <v-row dense>
            <v-col v-for="i in ITEMS" :key="i.id" cols="12" sm="6" lg="4">
              <ItemCard :i="i" @click="open(i.id)" />
            </v-col>
          </v-row>
        </template>

        <!-- 条目 -->
        <template v-else-if="page === 'items'">
          <PageHead t="条目" sub="共 4 条">
            <v-btn variant="outlined" size="x-small">全部</v-btn>
            <v-btn variant="outlined" size="x-small">B站</v-btn>
            <v-btn variant="outlined" size="x-small">抖音</v-btn>
          </PageHead>
          <v-row dense>
            <v-col v-for="i in ITEMS" :key="i.id" cols="12" sm="6" lg="4">
              <ItemCard :i="i" @click="open(i.id)" />
            </v-col>
          </v-row>
        </template>

        <!-- 详情 -->
        <template v-else-if="page === 'item'">
          <PageHead :t="item.title" :sub="item.summary">
            <v-btn variant="outlined" size="small" @click="page = 'items'">← 返回</v-btn>
          </PageHead>
          <v-row>
            <v-col cols="12" lg="8">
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
                <div class="warn">▲</div><div class="txt dim">{{ p }}</div>
              </div>
              <div class="mt"><Sec t="原文金句" /></div>
              <template v-if="item.quotes.length">
                <div v-for="q in item.quotes" :key="q.text" class="quote">
                  <span class="qt">“{{ q.text }}”</span>
                  <v-chip size="x-small" color="primary" variant="tonal" class="ml">{{ q.t }}</v-chip>
                </div>
              </template>
              <div v-else class="empty">这条没有提取到金句</div>
            </v-col>
            <v-col cols="12" lg="4">
              <div class="side-stack">
                <div class="cover">
                  <span>封面 / 代表帧</span>
                  <v-chip size="x-small" class="dur">{{ item.duration }}</v-chip>
                </div>
                <v-card variant="outlined">
                  <div v-for="(r, n) in metaRows" :key="r.k" class="metarow" :class="{ last: n === metaRows.length - 1 }">
                    <span class="k">{{ r.k }}</span><span>{{ r.v }}</span>
                  </div>
                </v-card>
                <v-card variant="outlined"><v-card-text>
                  <div class="statlabel mb">标签</div>
                  <div class="tags">
                    <v-chip v-for="t in item.tags" :key="t" size="x-small" variant="tonal">{{ t }}</v-chip>
                  </div>
                </v-card-text></v-card>
                <v-btn variant="outlined" color="primary" size="small" block>在原站打开 ↗</v-btn>
              </div>
            </v-col>
          </v-row>
        </template>

        <!-- 检索 -->
        <template v-else-if="page === 'search'">
          <PageHead t="检索" sub="中文子串匹配，结果为原文片段" />
          <div class="searchbar">
            <v-text-field v-model="q" placeholder="输入关键词" prepend-inner-icon="mdi-magnify" />
            <v-btn color="primary" size="small" height="40">搜索</v-btn>
          </div>
          <v-card variant="outlined"><v-card-text>
            <template v-if="hits.length">
              <div v-for="(i, n) in hits" :key="i.id" class="hit" :class="{ last: n === hits.length - 1 }">
                <div class="hitmeta"><PlatChip :p="i.platform" /><span class="dim tiny">03:12 · 字幕</span></div>
                <div class="hittitle">{{ i.title }}</div>
                <div class="hitsnip">…这一段讲<span class="mark">{{ q || '显存' }}</span>占用过高时的处理办法，先降分辨率再换模型…</div>
              </div>
            </template>
            <div v-else class="empty pad">没有匹配的内容</div>
          </v-card-text></v-card>
        </template>

        <!-- 问答 -->
        <template v-else-if="page === 'ask'">
          <PageHead t="问答" sub="答案只依据你的收藏，每条都带出处" />
          <div class="askwrap">
            <div v-for="(m, n) in ASK" :key="n" class="msg">
              <v-avatar size="28" rounded="lg" :color="m.role === 'user' ? 'grey-lighten-2' : 'primary'">
                <span class="av" :class="{ s: m.role === 'user' }">{{ m.role === 'user' ? '我' : 'AI' }}</span>
              </v-avatar>
              <div class="mbody">
                <template v-if="m.role === 'user'"><div class="utext">{{ m.text }}</div></template>
                <template v-else>
                  <p v-for="(p, k) in m.paras" :key="k" class="para">{{ p }}</p>
                  <div v-if="m.cites.length" class="cites">
                    <div v-for="c in m.cites" :key="c.n" class="cite">
                      <span class="cnum">[{{ c.n }}]</span>
                      <span class="cititle">{{ c.title }}</span>
                      <v-chip size="x-small" color="primary" variant="tonal">{{ c.t }}</v-chip>
                    </div>
                  </div>
                </template>
              </div>
            </div>
            <div class="askbar">
              <v-text-field placeholder="追问…" />
              <v-btn color="primary" size="small" height="40">发送</v-btn>
            </div>
          </div>
        </template>

        <!-- 归纳 -->
        <template v-else-if="page === 'overview'">
          <PageHead t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02">
            <v-btn variant="outlined" size="small">重新生成</v-btn>
            <v-btn variant="outlined" size="small">导出 Markdown</v-btn>
          </PageHead>
          <v-card v-for="(g, n) in GROUPS" :key="g.name" variant="outlined" class="group">
            <div class="ghead">
              <v-chip size="x-small" color="primary" variant="flat">{{ n + 1 }}</v-chip>
              <span class="gname">{{ g.name }}</span>
              <span class="gcount">{{ g.ids.length }} 条</span>
            </div>
            <div class="gbody">
              <div class="gline">{{ g.one_line }}</div>
              <v-alert type="warning" variant="tonal" density="compact" class="gwhy">建议：{{ g.why }}</v-alert>
              <div v-for="(id, k) in g.ids" :key="id" class="gitem" :class="{ last: k === g.ids.length - 1 }">
                <span class="gidx">{{ k + 1 }}</span>
                <span class="gtitle">{{ byId(id).title }}</span>
                <span class="gdur">{{ byId(id).duration }}</span>
              </div>
            </div>
          </v-card>
        </template>

        <!-- 任务 -->
        <template v-else-if="page === 'tasks'">
          <PageHead t="任务" sub="队列 1 个运行中，1 个失败">
            <v-btn variant="outlined" size="small">重试失败</v-btn>
          </PageHead>
          <v-card variant="outlined"><v-card-text class="pad0">
            <div v-for="(t, n) in TASKS" :key="n" class="task" :class="{ last: n === TASKS.length - 1 }">
              <span class="dotst" :class="t.s" />
              <span class="tname">{{ t.n }}</span>
              <v-progress-linear
                :model-value="t.p" :color="t.s === 'fail' ? 'error' : 'primary'" height="5" rounded class="tbar" />
              <span class="tmsg" :class="{ bad: t.s === 'fail' }">{{ t.m }}</span>
            </div>
          </v-card-text></v-card>
        </template>
      </div>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed, h, defineComponent } from 'vue'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { k: 'index', l: '总览' }, { k: 'items', l: '条目' }, { k: 'search', l: '检索' },
  { k: 'ask', l: '问答' }, { k: 'overview', l: '归纳' }, { k: 'tasks', l: '任务' },
]
const STATS = [
  { k: '条目', v: 4 }, { k: '已生成卡片', v: 4, c: 'ok' }, { k: '待处理', v: 0 },
]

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
    h('div', { class: 'phl' }, [
      h('h1', { class: 'pht' }, p.t),
      h('div', { class: 'phsub' }, p.sub),
    ]),
    h('div', { class: 'phact' }, slots.default ? slots.default() : []),
  ]),
})

const PlatChip = defineComponent({
  props: { p: String },
  setup: p => () => h('span', { class: 'plat ' + p.p }, p.p === 'bili' ? 'B站' : '抖音'),
})

const ItemCard = defineComponent({
  props: { i: Object },
  emits: ['click'],
  setup: (p, { emit }) => () => h('div', { class: 'card', onClick: () => emit('click') }, [
    h('div', { class: 'cardtop' }, [
      h(PlatChip, { p: p.i.platform }),
      h('span', { class: 'tiny dim' }, p.i.duration),
    ]),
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
body { margin: 0; background: #fff; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; color: #1c1b1f; }
.v-application { font-family: inherit !important; background: #fff !important; }

.side { border-right: 1px solid #e7e0ec !important; background: #fff !important; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 8px; padding: 22px 20px 16px; font-size: 13px; font-weight: 600; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #673ab7; }
.nav { padding: 0 8px !important; flex: 0 0 auto; }
.navitem { min-height: 34px !important; margin-bottom: 2px; }
.navtext { font-size: 13px !important; }
.navitem.v-list-item--active .navtext { font-weight: 600; }
.footer { margin-top: auto; padding: 0 20px 22px; font-size: 11px; color: #79747e; line-height: 1.9; }
.online { color: #2e7d32; }

.wrap { max-width: 1180px; padding: 28px 40px 80px; }
.pagehead { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 24px; }
.pht { font-size: 20px; font-weight: 600; margin: 0 0 2px; letter-spacing: -0.2px; }
.phsub { font-size: 13px; color: #49454f; }
.phact { display: flex; gap: 8px; flex-shrink: 0; }

.stats { margin-bottom: 26px !important; }
.statlabel { font-size: 11.5px; color: #79747e; margin-bottom: 2px; }
.statnum { font-size: 22px; font-weight: 600; }
.statnum.ok { color: #2e7d32; }

.sec { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; }
.sectl { font-size: 11px; letter-spacing: .06em; color: #79747e; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
.secrule { flex: 1; height: 1px; background: #ece6f0; }

.card { border: 1px solid #e7e0ec; border-radius: 12px; padding: 16px; height: 100%; cursor: pointer; transition: .15s; background: #fff; display: flex; flex-direction: column; gap: 8px; }
.card:hover { border-color: #673ab7; box-shadow: 0 2px 10px rgba(103,58,183,.12); transform: translateY(-1px); }
.cardtop { display: flex; align-items: center; gap: 8px; }
.plat { font-size: 10px; padding: 1px 6px; border-radius: 4px; font-weight: 600; }
.plat.bili { background: #e0f7fa; color: #00838f; }
.plat.dy { background: #fce4ec; color: #c2185b; }
.ctitle { font-size: 14.5px; font-weight: 600; line-height: 1.45; }
.csum { font-size: 12.5px; color: #49454f; line-height: 1.65; }
.tags { display: flex; flex-wrap: wrap; gap: 5px; }
.tag { font-size: 10px; background: #f4f0f8; color: #49454f; padding: 1px 6px; border-radius: 4px; }
.cbot { display: flex; gap: 12px; margin-top: auto; padding-top: 4px; }
.tiny { font-size: 11px; }
.dim { color: #79747e; }

.row { display: flex; gap: 10px; padding: 9px 0; border-bottom: 1px solid #f2ecf5; align-items: flex-start; }
.num { width: 19px; height: 19px; flex: 0 0 19px; border-radius: 5px; background: #673ab7; color: #fff; font-size: 10.5px; font-weight: 700; display: grid; place-items: center; margin-top: 2px; }
.txt { font-size: 13px; line-height: 1.7; }
.mt { margin-top: 24px; }
.pit { border-bottom: none; padding: 6px 0; }
.warn { color: #ed6c02; font-size: 11px; margin-top: 2px; }

.quote { border-left: 2px solid #673ab7; padding: 4px 0 4px 14px; margin: 8px 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.qt { font-size: 13px; font-style: italic; }
.ml { margin-left: 2px; }
.empty { font-size: 13px; color: #a49fab; }
.empty.pad { text-align: center; padding: 40px 0; }

.side-stack { display: flex; flex-direction: column; gap: 12px; position: sticky; top: 20px; }
.cover { aspect-ratio: 16/9; border: 1px solid #e7e0ec; border-radius: 12px; background: linear-gradient(135deg,#f3e5f5,#ede7f6); display: grid; place-items: center; position: relative; font-size: 11.5px; color: #a49fab; }
.dur { position: absolute; right: 8px; bottom: 8px; background: rgba(0,0,0,.6) !important; color: #fff !important; }
.metarow { display: flex; justify-content: space-between; font-size: 12px; padding: 10px 16px; border-bottom: 1px solid #f2ecf5; }
.metarow.last { border-bottom: none; }
.metarow .k { color: #79747e; }
.mb { margin-bottom: 6px; }

.searchbar { display: flex; gap: 8px; margin-bottom: 16px; align-items: center; }
.searchbar .v-text-field { flex: 1; }
.hit { padding: 10px 0; border-bottom: 1px solid #f2ecf5; }
.hit.last { border-bottom: none; }
.hitmeta { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.hittitle { font-size: 13.5px; font-weight: 600; }
.hitsnip { font-size: 12.5px; color: #49454f; }
.mark { background: #fff59d; padding: 0 2px; border-radius: 2px; }

.askwrap { max-width: 760px; display: flex; flex-direction: column; gap: 20px; }
.msg { display: flex; gap: 12px; align-items: flex-start; }
.av { font-size: 11px; font-weight: 600; color: #fff; }
.av.s { color: #49454f; }
.mbody { flex: 1; min-width: 0; }
.utext { font-size: 13px; }
.para { font-size: 13px; line-height: 1.8; margin: 0 0 10px; }
.cites { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
.cite { display: flex; align-items: center; gap: 10px; background: #faf7fd; border-radius: 8px; padding: 6px 10px; font-size: 12px; }
.cnum { font-size: 11px; font-weight: 700; color: #673ab7; }
.cititle { color: #49454f; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.askbar { display: flex; gap: 8px; align-items: center; }
.askbar .v-text-field { flex: 1; }

.group { margin-bottom: 12px; overflow: hidden; }
.ghead { display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-bottom: 1px solid #f2ecf5; }
.gname { font-size: 14px; font-weight: 600; }
.gcount { margin-left: auto; font-size: 11.5px; color: #79747e; }
.gbody { padding: 12px 16px; }
.gline { font-size: 12.5px; color: #49454f; margin-bottom: 10px; }
.gwhy { margin-bottom: 10px !important; font-size: 12px !important; }
.gitem { display: flex; align-items: center; gap: 10px; font-size: 12.5px; padding: 6px 0; border-bottom: 1px solid #f2ecf5; }
.gitem.last { border-bottom: none; }
.gidx { width: 14px; font-size: 11px; color: #a49fab; }
.gtitle { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gdur { font-size: 11px; color: #a49fab; }

.pad0 { padding: 16px !important; }
.task { display: flex; align-items: center; gap: 12px; font-size: 13px; padding: 10px 0; border-bottom: 1px solid #f2ecf5; }
.task.last { border-bottom: none; }
.dotst { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.dotst.ok { background: #66bb6a; }
.dotst.run { background: #673ab7; }
.dotst.fail { background: #ef5350; }
.tname { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tbar { max-width: 110px; }
.tmsg { width: 66px; text-align: right; font-size: 11px; color: #79747e; }
.tmsg.bad { color: #d32f2f; }
</style>
