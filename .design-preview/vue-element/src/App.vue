<script setup>
import { ref, computed } from 'vue'
import {
  ElAside, ElContainer, ElMain, ElMenu, ElMenuItem, ElCard, ElTag, ElButton,
  ElInput, ElRow, ElCol, ElStatistic, ElDivider, ElProgress, ElAlert,
  ElAvatar, ElDescriptions, ElDescriptionsItem, ElEmpty, ElLink,
} from 'element-plus'
import {
  Odometer, List, Search, ChatDotRound, Collection, Refresh, Warning,
  TopRight, Promotion, Back,
} from '@element-plus/icons-vue'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览', Icon: Odometer },
  { key: 'items', label: '条目', Icon: List },
  { key: 'search', label: '检索', Icon: Search },
  { key: 'ask', label: '问答', Icon: ChatDotRound },
  { key: 'overview', label: '归纳', Icon: Collection },
  { key: 'tasks', label: '任务', Icon: Refresh },
]

const page = ref('index')
const itemId = ref('1')
const q = ref('显存')

const item = computed(() => ITEMS.find(x => x.id === itemId.value) || ITEMS[0])
const hits = computed(() => ITEMS.filter(i =>
  !q.value || i.title.includes(q.value) || i.summary.includes(q.value) || i.points.some(p => p.includes(q.value))))

function go(p, id) { page.value = p; if (id) itemId.value = id }
const platLabel = p => (p === 'bili' ? 'B站' : '抖音')
</script>

<template>
  <ElContainer class="app">
    <ElAside width="216px" class="side">
      <div class="brand"><span class="dot" />收藏夹知识库</div>
      <ElMenu :default-active="page" class="menu" @select="page = $event">
        <ElMenuItem v-for="n in NAV" :key="n.key" :index="n.key">
          <el-icon><component :is="n.Icon" /></el-icon>
          <span>{{ n.label }}</span>
        </ElMenuItem>
      </ElMenu>
      <div class="foot">
        <div>4 条 · 2 收藏夹</div>
        <div>网关 <span class="ok">在线</span></div>
      </div>
    </ElAside>

    <ElMain class="main">
      <!-- 总览 -->
      <template v-if="page === 'index'">
        <div class="head">
          <div>
            <h1>总览</h1>
            <p>4 条内容已入库 · 最近同步 2 小时前</p>
          </div>
          <div class="acts">
            <ElButton>同步收藏夹</ElButton>
            <ElButton type="primary">生成归纳</ElButton>
          </div>
        </div>
        <ElRow :gutter="14" class="mb">
          <ElCol :xs="24" :sm="8">
            <ElCard shadow="never" class="stat"><ElStatistic title="条目" :value="4" /></ElCard>
          </ElCol>
          <ElCol :xs="24" :sm="8">
            <ElCard shadow="never" class="stat">
              <ElStatistic title="已生成卡片" :value="4" value-style="color:var(--el-color-success)" />
            </ElCard>
          </ElCol>
          <ElCol :xs="24" :sm="8">
            <ElCard shadow="never" class="stat"><ElStatistic title="待处理" :value="0" /></ElCard>
          </ElCol>
        </ElRow>
        <ElDivider content-position="left"><span class="sec">最近入库</span></ElDivider>
        <ElRow :gutter="14">
          <ElCol v-for="i in ITEMS" :key="i.id" :xs="24" :sm="12" :xl="8" class="mb">
            <ElCard shadow="hover" class="item" @click="go('item', i.id)">
              <div class="irow">
                <ElTag :type="i.platform === 'bili' ? 'primary' : 'danger'" size="small" effect="light">{{ platLabel(i.platform) }}</ElTag>
                <span class="dim">{{ i.duration }}</span>
              </div>
              <div class="ititle">{{ i.title }}</div>
              <div class="isum">{{ i.summary }}</div>
              <div class="itags">
                <ElTag v-for="t in i.tags" :key="t" size="small" effect="plain">{{ t }}</ElTag>
              </div>
              <div class="imeta"><span>{{ i.author }}</span><span>收藏 {{ i.added }}</span></div>
            </ElCard>
          </ElCol>
        </ElRow>
      </template>

      <!-- 条目列表 -->
      <template v-if="page === 'items'">
        <div class="head">
          <div><h1>条目</h1><p>共 4 条</p></div>
          <div class="acts">
            <ElButton size="small">全部</ElButton>
            <ElButton size="small">B站</ElButton>
            <ElButton size="small">抖音</ElButton>
          </div>
        </div>
        <ElRow :gutter="14">
          <ElCol v-for="i in ITEMS" :key="i.id" :xs="24" :sm="12" :xl="8" class="mb">
            <ElCard shadow="hover" class="item" @click="go('item', i.id)">
              <div class="irow">
                <ElTag :type="i.platform === 'bili' ? 'primary' : 'danger'" size="small" effect="light">{{ platLabel(i.platform) }}</ElTag>
                <span class="dim">{{ i.duration }}</span>
              </div>
              <div class="ititle">{{ i.title }}</div>
              <div class="isum">{{ i.summary }}</div>
              <div class="imeta"><span>{{ i.author }}</span><span>收藏 {{ i.added }}</span></div>
            </ElCard>
          </ElCol>
        </ElRow>
      </template>

      <!-- 详情 -->
      <template v-if="page === 'item'">
        <div class="head">
          <div><h1>{{ item.title }}</h1><p>{{ item.summary }}</p></div>
          <div class="acts"><ElButton :icon="Back" @click="page = 'items'">返回</ElButton></div>
        </div>
        <ElRow :gutter="24">
          <ElCol :xs="24" :lg="16">
            <section class="secb">
              <h2 class="sect">核心要点</h2>
              <ol class="ol">
                <li v-for="(p, n) in item.points" :key="n"><span class="num">{{ n + 1 }}</span>{{ p }}</li>
              </ol>
            </section>
            <section class="secb">
              <h2 class="sect">可执行步骤</h2>
              <ol class="ol">
                <li v-for="(p, n) in item.steps" :key="n"><span class="num">{{ n + 1 }}</span>{{ p }}</li>
              </ol>
            </section>
            <section class="secb">
              <h2 class="sect">容易踩的坑</h2>
              <ul class="ul">
                <li v-for="(p, n) in item.pitfalls" :key="n"><el-icon class="warn"><Warning /></el-icon>{{ p }}</li>
              </ul>
            </section>
            <section class="secb">
              <h2 class="sect">原文金句</h2>
              <template v-if="item.quotes.length">
                <ElAlert v-for="qtr in item.quotes" :key="qtr.text" type="info" :closable="false" class="quote">
                  <span class="qi">「{{ qtr.text }}」</span>
                  <ElTag size="small" type="primary" effect="light">{{ qtr.t }}</ElTag>
                </ElAlert>
              </template>
              <div v-else class="dim">这条没有提取到金句</div>
            </section>
          </ElCol>
          <ElCol :xs="24" :lg="8">
            <div class="cover">
              <span class="dim">封面 / 代表帧</span>
              <span class="cts">{{ item.duration }}</span>
            </div>
            <ElCard shadow="never" class="mb">
              <ElDescriptions :column="1" size="small" border>
                <ElDescriptionsItem label="平台">{{ platLabel(item.platform) }}</ElDescriptionsItem>
                <ElDescriptionsItem label="作者">{{ item.author }}</ElDescriptionsItem>
                <ElDescriptionsItem label="时长">{{ item.duration }}</ElDescriptionsItem>
                <ElDescriptionsItem label="收藏于">{{ item.added }}</ElDescriptionsItem>
              </ElDescriptions>
            </ElCard>
            <ElCard shadow="never" class="mb">
              <div class="dim mb8">标签</div>
              <ElTag v-for="t in item.tags" :key="t" size="small" class="mr4">{{ t }}</ElTag>
            </ElCard>
            <ElButton class="full" :icon="TopRight">在原站打开</ElButton>
          </ElCol>
        </ElRow>
      </template>

      <!-- 检索 -->
      <template v-if="page === 'search'">
        <div class="head"><div><h1>检索</h1><p>中文子串匹配，结果为原文片段</p></div></div>
        <div class="sbar">
          <ElInput v-model="q" placeholder="输入关键词" size="large" />
          <ElButton type="primary" size="large" :icon="Search">搜索</ElButton>
        </div>
        <ElCard shadow="never">
          <template v-if="hits.length">
            <div v-for="(i, n) in hits" :key="i.id" class="hit" :class="{ last: n === hits.length - 1 }">
              <div class="hrow">
                <ElTag :type="i.platform === 'bili' ? 'primary' : 'danger'" size="small" effect="light">{{ platLabel(i.platform) }}</ElTag>
                <span class="dim">03:12 · 字幕</span>
              </div>
              <div class="htitle">{{ i.title }}</div>
              <div class="snippet">…这一段讲<mark>{{ q || '显存' }}</mark>占用过高时的处理办法，先降分辨率再换模型…</div>
            </div>
          </template>
          <ElEmpty v-else description="没有匹配的内容" />
        </ElCard>
      </template>

      <!-- 问答 -->
      <template v-if="page === 'ask'">
        <div class="head"><div><h1>问答</h1><p>答案只依据你的收藏，每条都带出处</p></div></div>
        <div class="chat">
          <div v-for="(m, n) in ASK" :key="n" class="msg">
            <ElAvatar :size="28" :class="m.role" class="av">{{ m.role === 'user' ? '我' : 'AI' }}</ElAvatar>
            <div class="body">
              <template v-if="m.role === 'user'"><p>{{ m.text }}</p></template>
              <template v-else>
                <p v-for="(p, k) in m.paras" :key="k">{{ p }}</p>
                <div v-if="m.cites.length" class="cites">
                  <div v-for="c in m.cites" :key="c.n" class="cite">
                    <span class="cn">[{{ c.n }}]</span>
                    <span class="ct">{{ c.title }}</span>
                    <ElTag size="small" type="primary" effect="light">{{ c.t }}</ElTag>
                  </div>
                </div>
              </template>
            </div>
          </div>
          <div class="sbar mt">
            <ElInput placeholder="追问…" size="large" />
            <ElButton type="primary" size="large" :icon="Promotion">发送</ElButton>
          </div>
        </div>
      </template>

      <!-- 归纳 -->
      <template v-if="page === 'overview'">
        <div class="head">
          <div><h1>归纳</h1><p>读完 4 条卡片后自动分组 · 2026-11-20 14:02</p></div>
          <div class="acts"><ElButton>重新生成</ElButton><ElButton>导出 Markdown</ElButton></div>
        </div>
        <ElCard v-for="(g, n) in GROUPS" :key="g.name" shadow="never" class="group mb">
          <div class="gh">
            <span class="gn">{{ n + 1 }}</span>
            <span class="gt">{{ g.name }}</span>
            <span class="gc">{{ g.ids.length }} 条</span>
          </div>
          <div class="gb">
            <p class="one">{{ g.one_line }}</p>
            <ElAlert type="warning" :closable="false" class="why">建议：{{ g.why }}</ElAlert>
            <div v-for="(id, k) in g.ids" :key="id" class="rep">
              <span class="rn">{{ k + 1 }}</span>
              <span class="rt">{{ ITEMS.find(x => x.id === id).title }}</span>
              <span class="dim">{{ ITEMS.find(x => x.id === id).duration }}</span>
            </div>
          </div>
        </ElCard>
      </template>

      <!-- 任务 -->
      <template v-if="page === 'tasks'">
        <div class="head">
          <div><h1>任务</h1><p>队列 1 个运行中，1 个失败</p></div>
          <div class="acts"><ElButton>重试失败</ElButton></div>
        </div>
        <ElCard shadow="never">
          <div v-for="(t, n) in TASKS" :key="n" class="task" :class="{ last: n === TASKS.length - 1 }">
            <span class="dot" :class="t.s" />
            <span class="tn">{{ t.n }}</span>
            <ElProgress :percentage="t.p" :stroke-width="5" :show-text="false" class="bar"
              :status="t.s === 'fail' ? 'exception' : undefined" />
            <span class="tm" :class="{ bad: t.s === 'fail' }">{{ t.m }}</span>
          </div>
        </ElCard>
      </template>
    </ElMain>
  </ElContainer>
</template>

<style>
body { margin: 0; }
.app { min-height: 100vh; }
.side { background: var(--el-bg-color); border-right: 1px solid var(--el-border-color); display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 9px; padding: 20px 20px 14px; font-weight: 650; font-size: 14px; }
.brand .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--el-color-primary); box-shadow: 0 0 0 4px var(--el-color-primary-light-9); }
.menu { border-right: 0; flex: 1; }
.foot { padding: 16px 20px 20px; font-size: 11.5px; line-height: 1.8; color: var(--el-text-color-secondary); }
.foot .ok { color: var(--el-color-success); }
.main { padding: 26px 32px 60px; max-width: 1140px; }
.head { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 20px; }
.head h1 { margin: 0; font-size: 20px; font-weight: 650; }
.head p { margin: 4px 0 0; font-size: 13px; color: var(--el-text-color-secondary); }
.acts { display: flex; gap: 8px; flex-shrink: 0; }
.mb { margin-bottom: 14px; }
.mb8 { margin-bottom: 8px; }
.mr4 { margin-right: 4px; }
.stat :deep(.el-statistic__head) { font-size: 12px; }
.sec { font-size: 11.5px; color: var(--el-text-color-secondary); }
.item { cursor: pointer; height: 100%; }
.item .el-card__body { display: flex; flex-direction: column; gap: 8px; height: 100%; }
.irow { display: flex; align-items: center; gap: 8px; }
.dim { color: var(--el-text-color-secondary); font-size: 12px; }
.ititle { font-size: 14.5px; font-weight: 620; line-height: 1.45; }
.isum { font-size: 13px; color: var(--el-text-color-secondary); line-height: 1.6; }
.itags { display: flex; flex-wrap: wrap; gap: 4px; }
.imeta { margin-top: auto; padding-top: 4px; display: flex; gap: 12px; font-size: 11.5px; color: var(--el-text-color-secondary); }
.secb { margin-bottom: 22px; }
.sect { font-size: 12px; letter-spacing: .8px; color: var(--el-text-color-secondary); font-weight: 650; margin: 0 0 10px; display: flex; align-items: center; gap: 8px; }
.sect::after { content: ''; flex: 1; height: 1px; background: var(--el-border-color); }
.ol { list-style: none; margin: 0; padding: 0; }
.ol li { display: flex; gap: 10px; padding: 7px 0; font-size: 13.5px; border-bottom: 1px solid var(--el-border-color-lighter); }
.ol li:last-child { border-bottom: 0; }
.num { width: 19px; height: 19px; flex: 0 0 19px; border-radius: 5px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 11px; font-weight: 700; display: grid; place-items: center; margin-top: 2px; }
.ul { list-style: none; margin: 0; padding: 0; }
.ul li { display: flex; gap: 8px; padding: 5px 0; font-size: 13.5px; color: var(--el-text-color-regular); }
.warn { color: var(--el-color-warning); margin-top: 4px; }
.quote { margin-bottom: 8px; }
.qi { font-style: italic; margin-right: 8px; }
.cover { aspect-ratio: 16/9; border-radius: 10px; border: 1px solid var(--el-border-color); background: linear-gradient(135deg,#e8eef7,#f6f8fb); display: grid; place-items: center; position: relative; margin-bottom: 14px; }
.cts { position: absolute; right: 8px; bottom: 8px; background: #000a; color: #fff; padding: 1px 6px; border-radius: 4px; font-size: 11px; }
.full { width: 100%; }
.sbar { display: flex; gap: 8px; margin-bottom: 18px; }
.mt { margin-top: 20px; }
.hit { padding: 12px 0; border-bottom: 1px solid var(--el-border-color-lighter); }
.hit.last { border-bottom: 0; }
.hrow { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.htitle { font-size: 14px; font-weight: 600; }
.snippet { font-size: 13px; color: var(--el-text-color-secondary); margin-top: 2px; }
mark { background: rgba(230,180,50,.3); color: inherit; padding: 0 2px; border-radius: 3px; }
.chat { max-width: 760px; }
.msg { display: flex; gap: 11px; margin-bottom: 18px; }
.av { flex: 0 0 28px; font-size: 11px; }
.av.user { background: var(--el-fill-color); color: var(--el-text-color-secondary); }
.av.ai { background: var(--el-color-primary); color: #fff; }
.body { flex: 1; min-width: 0; }
.body p { margin: 0 0 10px; font-size: 13.5px; line-height: 1.8; }
.cites { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; }
.cite { display: flex; align-items: center; gap: 10px; background: var(--el-fill-color-light); border-radius: 7px; padding: 6px 10px; }
.cn { font-size: 11px; font-weight: 700; color: var(--el-color-primary); }
.ct { flex: 1; font-size: 12px; color: var(--el-text-color-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.group .el-card__body { padding: 0; }
.gh { display: flex; align-items: center; gap: 10px; padding: 13px 18px; border-bottom: 1px solid var(--el-border-color-lighter); }
.gn { font-size: 11px; font-weight: 700; color: var(--el-color-primary); background: var(--el-color-primary-light-9); padding: 2px 7px; border-radius: 5px; }
.gt { font-size: 14px; font-weight: 640; }
.gc { margin-left: auto; font-size: 11.5px; color: var(--el-text-color-secondary); }
.gb { padding: 12px 18px 16px; }
.one { margin: 0 0 10px; font-size: 13px; color: var(--el-text-color-secondary); }
.why { margin-bottom: 10px; }
.rep { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--el-border-color-lighter); font-size: 13px; }
.rep:last-child { border-bottom: 0; }
.rn { width: 16px; font-size: 11.5px; color: var(--el-text-color-secondary); }
.rt { flex: 1; }
.task { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--el-border-color-lighter); }
.task.last { border-bottom: 0; }
.dot { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 7px; }
.dot.ok { background: var(--el-color-success); }
.dot.run { background: var(--el-color-primary); }
.dot.fail { background: var(--el-color-danger); }
.tn { flex: 1; font-size: 13px; }
.bar { width: 120px; flex: 0 0 120px; }
.tm { width: 72px; text-align: right; font-size: 11.5px; color: var(--el-text-color-secondary); }
.tm.bad { color: var(--el-color-danger); }
@media (max-width: 900px) { .bar { display: none; } }
</style>
