<script setup>
import { ref, computed, h } from 'vue'
import {
  NConfigProvider, NMessageProvider, NLayout, NLayoutSider, NLayoutContent,
  NMenu, NCard, NTag, NButton, NInput, NInputGroup, NGrid, NGridItem, NStatistic,
  NDivider, NProgress, NAlert, NAvatar, NDescriptions, NDescriptionsItem, NEmpty,
  NSpace, NText, NIcon, NThing,
} from 'naive-ui'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览' }, { key: 'items', label: '条目' },
  { key: 'search', label: '检索' }, { key: 'ask', label: '问答' },
  { key: 'overview', label: '归纳' }, { key: 'tasks', label: '任务' },
].map(x => ({ ...x, label: () => x.label }))

const page = ref('index')
const itemId = ref('1')
const q = ref('显存')
const item = computed(() => ITEMS.find(x => x.id === itemId.value) || ITEMS[0])
const hits = computed(() => ITEMS.filter(i =>
  !q.value || i.title.includes(q.value) || i.summary.includes(q.value) || i.points.some(p => p.includes(q.value))))
const go = (p, id) => { page.value = p; if (id) itemId.value = id }
const plat = p => (p === 'bili' ? 'B站' : '抖音')
</script>

<template>
  <NConfigProvider :theme-overrides="{ common: { fontFamily: '-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif' } }">
    <NMessageProvider>
      <NLayout has-sider style="min-height:100vh">
        <NLayoutSider width="216" bordered>
          <div class="brand"><span class="dot" />收藏夹知识库</div>
          <NMenu :value="page" :options="NAV" @update:value="page = $event" :indent="16" />
          <div class="foot">
            <div>4 条 · 2 收藏夹</div>
            <div>网关 <span class="ok">在线</span></div>
          </div>
        </NLayoutSider>

        <NLayoutContent>
          <div class="main">
            <!-- 总览 -->
            <template v-if="page === 'index'">
              <div class="head">
                <div><h1>总览</h1><p>4 条内容已入库 · 最近同步 2 小时前</p></div>
                <NSpace><NButton>同步收藏夹</NButton><NButton type="primary">生成归纳</NButton></NSpace>
              </div>
              <NGrid :cols="3" :x-gap="14" :y-gap="14" responsive="screen" item-responsive class="mb">
                <NGridItem span="3 s:1"><NCard size="small" :bordered="true"><NStatistic label="条目" :value="4" /></NCard></NGridItem>
                <NGridItem span="3 s:1"><NCard size="small"><NStatistic label="已生成卡片" :value="4" /></NCard></NGridItem>
                <NGridItem span="3 s:1"><NCard size="small"><NStatistic label="待处理" :value="0" /></NCard></NGridItem>
              </NGrid>
              <NDivider title-placement="left"><span class="sec">最近入库</span></NDivider>
              <NGrid :cols="3" :x-gap="14" :y-gap="14" responsive="screen" item-responsive>
                <NGridItem v-for="i in ITEMS" :key="i.id" span="3 s:2 l:1">
                  <NCard size="small" hoverable class="item" @click="go('item', i.id)">
                    <div class="irow">
                      <NTag size="small" :type="i.platform === 'bili' ? 'info' : 'error'" :bordered="false">{{ plat(i.platform) }}</NTag>
                      <NText depth="3" style="font-size:12px">{{ i.duration }}</NText>
                    </div>
                    <div class="ititle">{{ i.title }}</div>
                    <NText depth="3" style="font-size:13px;line-height:1.6">{{ i.summary }}</NText>
                    <div class="itags"><NTag v-for="t in i.tags" :key="t" size="small" :bordered="false">{{ t }}</NTag></div>
                    <div class="imeta"><span>{{ i.author }}</span><span>收藏 {{ i.added }}</span></div>
                  </NCard>
                </NGridItem>
              </NGrid>
            </template>

            <!-- 列表 -->
            <template v-if="page === 'items'">
              <div class="head">
                <div><h1>条目</h1><p>共 4 条</p></div>
                <NSpace><NButton size="small">全部</NButton><NButton size="small">B站</NButton><NButton size="small">抖音</NButton></NSpace>
              </div>
              <NGrid :cols="3" :x-gap="14" :y-gap="14" responsive="screen" item-responsive>
                <NGridItem v-for="i in ITEMS" :key="i.id" span="3 s:2 l:1">
                  <NCard size="small" hoverable class="item" @click="go('item', i.id)">
                    <div class="irow">
                      <NTag size="small" :type="i.platform === 'bili' ? 'info' : 'error'" :bordered="false">{{ plat(i.platform) }}</NTag>
                      <NText depth="3" style="font-size:12px">{{ i.duration }}</NText>
                    </div>
                    <div class="ititle">{{ i.title }}</div>
                    <NText depth="3" style="font-size:13px">{{ i.summary }}</NText>
                    <div class="imeta"><span>{{ i.author }}</span><span>收藏 {{ i.added }}</span></div>
                  </NCard>
                </NGridItem>
              </NGrid>
            </template>

            <!-- 详情 -->
            <template v-if="page === 'item'">
              <div class="head">
                <div><h1>{{ item.title }}</h1><p>{{ item.summary }}</p></div>
                <NButton @click="page = 'items'">返回</NButton>
              </div>
              <div class="detail">
                <div class="col-main">
                  <section class="secb">
                    <h2 class="sect">核心要点</h2>
                    <div v-for="(p, n) in item.points" :key="n" class="rowi">
                      <span class="num">{{ n + 1 }}</span><span class="rt">{{ p }}</span>
                    </div>
                  </section>
                  <section class="secb">
                    <h2 class="sect">可执行步骤</h2>
                    <div v-for="(p, n) in item.steps" :key="n" class="rowi">
                      <span class="num">{{ n + 1 }}</span><span class="rt">{{ p }}</span>
                    </div>
                  </section>
                  <section class="secb">
                    <h2 class="sect">容易踩的坑</h2>
                    <div v-for="(p, n) in item.pitfalls" :key="n" class="rowi pit">
                      <span class="bdot" /><span class="rt muted">{{ p }}</span>
                    </div>
                  </section>
                  <section class="secb">
                    <h2 class="sect">原文金句</h2>
                    <template v-if="item.quotes.length">
                      <NAlert v-for="qq in item.quotes" :key="qq.text" type="default" :bordered="true" class="quote">
                        <span class="qi">「{{ qq.text }}」</span>
                        <NTag size="small" :bordered="false" type="info">{{ qq.t }}</NTag>
                      </NAlert>
                    </template>
                    <NText v-else depth="3" style="font-size:13px">这条没有提取到金句</NText>
                  </section>
                </div>
                <div class="col-side">
                  <div class="cover"><span class="dim">封面 / 代表帧</span><span class="cts">{{ item.duration }}</span></div>
                  <NCard size="small" class="mb">
                    <NDescriptions :column="1" size="small" label-placement="left" bordered>
                      <NDescriptionsItem label="平台">{{ plat(item.platform) }}</NDescriptionsItem>
                      <NDescriptionsItem label="作者">{{ item.author }}</NDescriptionsItem>
                      <NDescriptionsItem label="时长">{{ item.duration }}</NDescriptionsItem>
                      <NDescriptionsItem label="收藏于">{{ item.added }}</NDescriptionsItem>
                    </NDescriptions>
                  </NCard>
                  <NCard size="small" class="mb">
                    <NText depth="3" style="font-size:12px;display:block;margin-bottom:8px">标签</NText>
                    <NTag v-for="t in item.tags" :key="t" size="small" :bordered="false" style="margin-right:4px">{{ t }}</NTag>
                  </NCard>
                  <NButton block>在原站打开</NButton>
                </div>
              </div>
            </template>

            <!-- 检索 -->
            <template v-if="page === 'search'">
              <div class="head"><div><h1>检索</h1><p>中文子串匹配，结果为原文片段</p></div></div>
              <NInputGroup class="mb"><NInput v-model:value="q" placeholder="输入关键词" size="large" /><NButton type="primary" size="large">搜索</NButton></NInputGroup>
              <NCard size="small">
                <template v-if="hits.length">
                  <div v-for="(i, n) in hits" :key="i.id" class="hit" :class="{ last: n === hits.length - 1 }">
                    <div class="hrow">
                      <NTag size="small" :type="i.platform === 'bili' ? 'info' : 'error'" :bordered="false">{{ plat(i.platform) }}</NTag>
                      <NText depth="3" style="font-size:12px">03:12 · 字幕</NText>
                    </div>
                    <div class="htitle">{{ i.title }}</div>
                    <div class="snippet">…这一段讲<mark>{{ q || '显存' }}</mark>占用过高时的处理办法，先降分辨率再换模型…</div>
                  </div>
                </template>
                <NEmpty v-else description="没有匹配的内容" />
              </NCard>
            </template>

            <!-- 问答 -->
            <template v-if="page === 'ask'">
              <div class="head"><div><h1>问答</h1><p>答案只依据你的收藏，每条都带出处</p></div></div>
              <div class="chat">
                <div v-for="(m, n) in ASK" :key="n" class="msg">
                  <NAvatar round :size="28" :class="m.role" class="av">{{ m.role === 'user' ? '我' : 'AI' }}</NAvatar>
                  <div class="body">
                    <template v-if="m.role === 'user'"><p>{{ m.text }}</p></template>
                    <template v-else>
                      <p v-for="(p, k) in m.paras" :key="k">{{ p }}</p>
                      <div v-if="m.cites.length" class="cites">
                        <div v-for="c in m.cites" :key="c.n" class="cite">
                          <span class="cn">[{{ c.n }}]</span><span class="ct">{{ c.title }}</span>
                          <NTag size="small" :bordered="false" type="info">{{ c.t }}</NTag>
                        </div>
                      </div>
                    </template>
                  </div>
                </div>
                <NInputGroup class="mt">
                  <NInput placeholder="追问…" size="large" /><NButton type="primary" size="large">发送</NButton>
                </NInputGroup>
              </div>
            </template>

            <!-- 归纳 -->
            <template v-if="page === 'overview'">
              <div class="head">
                <div><h1>归纳</h1><p>读完 4 条卡片后自动分组 · 2026-11-20 14:02</p></div>
                <NSpace><NButton>重新生成</NButton><NButton>导出 Markdown</NButton></NSpace>
              </div>
              <NCard v-for="(g, n) in GROUPS" :key="g.name" size="small" class="mb group" content-style="padding:0">
                <div class="gh">
                  <span class="gn">{{ n + 1 }}</span><span class="gt">{{ g.name }}</span>
                  <span class="gc">{{ g.ids.length }} 条</span>
                </div>
                <div class="gb">
                  <p class="one">{{ g.one_line }}</p>
                  <NAlert type="warning" :bordered="false" class="why">建议：{{ g.why }}</NAlert>
                  <div v-for="(id, k) in g.ids" :key="id" class="rep">
                    <span class="rn">{{ k + 1 }}</span>
                    <span class="rt">{{ ITEMS.find(x => x.id === id).title }}</span>
                    <NText depth="3" style="font-size:11.5px">{{ ITEMS.find(x => x.id === id).duration }}</NText>
                  </div>
                </div>
              </NCard>
            </template>

            <!-- 任务 -->
            <template v-if="page === 'tasks'">
              <div class="head">
                <div><h1>任务</h1><p>队列 1 个运行中，1 个失败</p></div>
                <NButton>重试失败</NButton>
              </div>
              <NCard size="small">
                <div v-for="(t, n) in TASKS" :key="n" class="task" :class="{ last: n === TASKS.length - 1 }">
                  <span class="dot" :class="t.s" />
                  <span class="tn">{{ t.n }}</span>
                  <NProgress type="line" :percentage="t.p" :show-indicator="false" :height="4" class="bar"
                    :status="t.s === 'fail' ? 'error' : t.s === 'ok' ? 'success' : 'default'" />
                  <span class="tm" :class="{ bad: t.s === 'fail' }">{{ t.m }}</span>
                </div>
              </NCard>
            </template>
          </div>
        </NLayoutContent>
      </NLayout>
    </NMessageProvider>
  </NConfigProvider>
</template>

<style>
body { margin: 0; background: #fff; color: #1a1f28; }
.brand { display: flex; align-items: center; gap: 9px; padding: 20px 20px 12px; font-weight: 600; font-size: 14px; color: #1a1f28; }
.brand .dot { width: 9px; height: 9px; border-radius: 50%; background: #63e2b7; }
.foot { position: absolute; bottom: 0; padding: 16px 20px 20px; font-size: 11.5px; line-height: 1.8; color: #8b95a3; }
.foot .ok { color: #63e2b7; }
.main { padding: 26px 32px 60px; max-width: 1140px; }
.head { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 20px; }
.head h1 { margin: 0; font-size: 20px; font-weight: 600; color: #1a1f28; }
.head p { margin: 4px 0 0; font-size: 13px; color: #8b95a3; }
.mb { margin-bottom: 14px; }
.sec { font-size: 11.5px; color: #8b95a3; }
.item { cursor: pointer; height: 100%; }
.item :deep(.n-card__content) { display: flex; flex-direction: column; gap: 8px; height: 100%; }
.irow { display: flex; align-items: center; gap: 8px; }
.ititle { font-size: 14.5px; font-weight: 600; color: #1a1f28; line-height: 1.45; }
.itags { display: flex; flex-wrap: wrap; gap: 4px; }
.imeta { margin-top: auto; padding-top: 4px; display: flex; gap: 12px; font-size: 11.5px; color: #8b95a3; }
.detail { display: grid; grid-template-columns: 1fr 286px; gap: 24px; align-items: start; }
@media (max-width: 900px) { .detail { grid-template-columns: 1fr; } }
.secb { margin-bottom: 22px; }
.sect { font-size: 12px; letter-spacing: .8px; color: #8b95a3; font-weight: 600; margin: 0 0 10px; display: flex; align-items: center; gap: 8px; }
.sect::after { content: ''; flex: 1; height: 1px; background: #eef1f6; }
.rowi { display: flex; gap: 10px; padding: 7px 0; border-bottom: 1px solid #e8ecf2; font-size: 13.5px; color: #333a45; }
.rowi:last-child { border-bottom: 0; }
.num { width: 19px; height: 19px; flex: 0 0 19px; border-radius: 5px; background: rgba(99,226,183,.14); color: #63e2b7; font-size: 11px; font-weight: 700; display: grid; place-items: center; margin-top: 2px; }
.muted { color: #5b6675; }
.bdot { width: 5px; height: 5px; border-radius: 50%; background: #e8b04b; margin-top: 9px; flex: 0 0 5px; }
.quote { margin-bottom: 8px; }
.qi { font-style: italic; margin-right: 8px; }
.cover { aspect-ratio: 16/9; border-radius: 8px; border: 1px solid #e3e8f0; background: linear-gradient(135deg,#e8eef7,#f6f8fb); display: grid; place-items: center; position: relative; margin-bottom: 14px; }
.dim { color: #8b95a3; font-size: 12px; }
.cts { position: absolute; right: 8px; bottom: 8px; background: rgba(0,0,0,.65); color: #fff; padding: 1px 6px; border-radius: 4px; font-size: 11px; }
.hit { padding: 12px 0; border-bottom: 1px solid #e8ecf2; }
.hit.last { border-bottom: 0; }
.hrow { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.htitle { font-size: 14px; font-weight: 600; color: #1a1f28; }
.snippet { font-size: 13px; color: #8b95a3; margin-top: 2px; }
mark { background: rgba(230,180,50,.32); color: inherit; padding: 0 2px; border-radius: 3px; }
.chat { max-width: 760px; }
.msg { display: flex; gap: 11px; margin-bottom: 18px; }
.av { flex: 0 0 28px; font-size: 11px; }
.av.user { background: #eef1f6; color: #5b6675; }
.av.ai { background: #18a058; color: #fff; }
.body { flex: 1; min-width: 0; }
.body p { margin: 0 0 10px; font-size: 13.5px; line-height: 1.8; color: #333a45; }
.cites { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; }
.cite { display: flex; align-items: center; gap: 10px; background: #f4f6fa; border-radius: 6px; padding: 6px 10px; }
.cn { font-size: 11px; font-weight: 700; color: #63e2b7; }
.ct { flex: 1; font-size: 12px; color: #5b6675; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mt { margin-top: 20px; }
.group :deep(.n-card__content) { padding: 0; }
.gh { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid #e8ecf2; }
.gn { font-size: 11px; font-weight: 700; color: #63e2b7; background: rgba(99,226,183,.12); padding: 2px 7px; border-radius: 5px; }
.gt { font-size: 14px; font-weight: 600; color: #1a1f28; }
.gc { margin-left: auto; font-size: 11.5px; color: #8b95a3; }
.gb { padding: 12px 16px 16px; }
.one { margin: 0 0 10px; font-size: 13px; color: #5b6675; }
.why { margin-bottom: 10px; }
.rep { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid #e8ecf2; font-size: 13px; color: #333a45; }
.rep:last-child { border-bottom: 0; }
.rn { width: 16px; font-size: 11.5px; color: #8b95a3; }
.rt { flex: 1; }
.task { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #e8ecf2; }
.task.last { border-bottom: 0; }
.dot { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 7px; }
.dot.ok { background: #63e2b7; }
.dot.run { background: #70c0e8; }
.dot.fail { background: #e88080; }
.tn { flex: 1; font-size: 13px; color: #333a45; }
.bar { width: 120px; flex: 0 0 120px; }
.tm { width: 72px; text-align: right; font-size: 11.5px; color: #8b95a3; }
.tm.bad { color: #e88080; }
@media (max-width: 900px) { .bar { display: none; } }
</style>
