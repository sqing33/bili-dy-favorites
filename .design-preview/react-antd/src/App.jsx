import React, { useState } from 'react'
import {
  Layout, Menu, Card, Typography, Tag, Button, Input, Row, Col, Statistic,
  List, Avatar, Space, Progress, Descriptions, Alert, Badge, Divider, theme as antTheme,
} from 'antd'
import {
  DashboardOutlined, UnorderedListOutlined, SearchOutlined, MessageOutlined,
  AppstoreOutlined, SyncOutlined, BgColorsOutlined,
} from '@ant-design/icons'

const { Sider, Content } = Layout
const { Title, Text, Paragraph } = Typography

const ITEMS = [
  { id: '1', platform: 'bili', title: '用 Three.js 纯代码渲染薄雾电车街角',
    summary: '不制作三维模型，以网页代码实时搭建并渲染微缩街景。',
    tags: ['Three.js', '程序化场景', '实时渲染'], author: '某UP主', added: '2026-11-03', duration: '08:24',
    points: ['先定视觉主题与构图：黄昏街角，明确远/中/近景层次', '用基础几何体或程序化代码搭建道路、建筑、路灯、电车与轨道', '湿地面用高光泽度+暗反射，让暖光在路面形成光斑', '加薄雾并限制可见范围，远景自然隐入雾中'],
    pitfalls: ['雾效过浓会遮住主体，过薄则没有氛围，需按相机距离逐层调', '湿地面只靠高光材质而缺少合适灯光，倒影不明显'],
    quotes: [{ text: '不要先想模型，先想画面里要有哪几层光。', t: '03:12' }],
    steps: ['确定主题与构图', '建立场景与相机', '程序化搭建几何体', '调湿地面与雾', '布置灯光层次', '加动画循环'] },
  { id: '2', platform: 'dy', title: 'AI 做塔防游戏：从零到能玩只用了两小时',
    summary: '用 AI 生成关卡与敌人波次，重点在碰撞判定和数值平衡。',
    tags: ['AI编程', '游戏开发', '塔防'], author: '独立开发者', added: '2026-11-07', duration: '12:31',
    points: ['先定核心循环：放塔→出怪→扣血→结算，其它都后置', '碰撞判定用圆形距离而不是矩形，代码量少一半', '波次数值用指数曲线，手填表格容易过难', '让 AI 写测试用例，比让它写业务代码更有用'],
    pitfalls: ['一开始就想做多人联机，结果三个月没做出单机', '把美术资源当第一优先级'],
    quotes: [{ text: '能玩比好看重要一百倍。', t: '00:47' }],
    steps: ['定核心循环', '写碰撞', '配波次', '加失败重来', '找手感'] },
  { id: '3', platform: 'bili', title: '显存不够怎么办：五种降级方案实测',
    summary: '从降分辨率到换模型再到量化，逐个对比显存占用与画质损失。',
    tags: ['显存', '量化', '本地部署'], author: '技术博主', added: '2026-11-11', duration: '15:08',
    points: ['降分辨率是最不伤画质的：先降到 720p 再谈别的', '量化到 int8 通常省一半显存，肉眼几乎无差', '换更小的模型比硬塞大模型效果好'],
    pitfalls: ['只看显存数字不看吞吐，量化后可能更慢'],
    quotes: [{ text: '先降分辨率，再考虑换模型。', t: '05:20' }],
    steps: ['测基线', '降分辨率', '量化', '换模型', '对比'] },
  { id: '4', platform: 'dy', title: 'Claude 帮我写了个 NPC 对话系统',
    summary: '把角色设定塞进系统提示，用状态机控制话题边界。',
    tags: ['AI编程', '游戏开发', 'NPC'], author: '某游戏UP', added: '2026-11-14', duration: '06:15',
    points: ['角色设定要写清禁止事项，否则 AI 会自由发挥', '用状态机兜住话题边界'],
    pitfalls: ['上下文一长，NPC 就忘了人设'],
    quotes: [], steps: ['写人设', '接状态机', '测边界'] },
]

const GROUPS = [
  { name: 'AI 做游戏：核心循环与手感', one_line: '都在讲先把玩法跑通、再谈美术和联机。', ids: ['2', '4'], why: '重复度最高的一组，建议先看第 2 条' },
  { name: '程序化场景与实时渲染', one_line: '用代码而非模型搭场景，重点是光照层次。', ids: ['1'], why: '唯一一条，含可复用的构图方法' },
  { name: '本地部署与显存取舍', one_line: '降分辨率 → 量化 → 换模型的优先级。', ids: ['3'], why: '实操性强，可直接照做' },
]

const Nav = ({ page, setPage }) => (
  <Menu
    mode="inline" theme="light" selectedKeys={[page]} onClick={e => setPage(e.key)}
    style={{ borderInlineEnd: 0, background: 'transparent' }}
    items={[
      { key: 'index', icon: <DashboardOutlined />, label: '总览' },
      { key: 'items', icon: <UnorderedListOutlined />, label: '条目' },
      { key: 'search', icon: <SearchOutlined />, label: '检索' },
      { key: 'ask', icon: <MessageOutlined />, label: '问答' },
      { key: 'overview', icon: <AppstoreOutlined />, label: '归纳' },
      { key: 'tasks', icon: <SyncOutlined />, label: '任务' },
    ]}
  />
)

const PlatformTag = ({ p }) => (
  <Tag color={p === 'bili' ? 'blue' : 'magenta'} style={{ marginInlineEnd: 8 }}>
    {p === 'bili' ? 'B站' : '抖音'}
  </Tag>
)

const ItemCard = ({ i, onClick }) => (
  <Card hoverable onClick={onClick} size="small"
    style={{ height: '100%', cursor: 'pointer', marginBottom: 0 }}
    styles={{ body: { display: 'flex', flexDirection: 'column', height: '100%', gap: 8 } }}>
    <Space size={4}><PlatformTag p={i.platform} /><Text type="secondary" style={{ fontSize: 12 }}>{i.duration}</Text></Space>
    <Text strong style={{ fontSize: 14.5, lineHeight: 1.45 }}>{i.title}</Text>
    <Text type="secondary" style={{ fontSize: 13 }}>{i.summary}</Text>
    <Space size={4} wrap>{i.tags.map(t => <Tag key={t} style={{ margin: 0 }}>{t}</Tag>)}</Space>
    <Space size={12} style={{ marginTop: 'auto', paddingTop: 4 }}>
      <Text type="secondary" style={{ fontSize: 12 }}>{i.author}</Text>
      <Text type="secondary" style={{ fontSize: 12 }}>收藏 {i.added}</Text>
    </Space>
  </Card>
)

function PageIndex({ go }) {
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }} align="start">
        <div><Title level={4} style={{ margin: 0 }}>总览</Title><Text type="secondary">4 条内容已入库 · 最近同步 2 小时前</Text></div>
        <Space><Button>同步收藏夹</Button><Button type="primary">生成归纳</Button></Space>
      </Space>
      <Row gutter={[14, 14]} style={{ marginBottom: 22 }}>
        <Col xs={24} sm={8}><Card size="small"><Statistic title="条目" value={4} /></Card></Col>
        <Col xs={24} sm={8}><Card size="small"><Statistic title="已生成卡片" value={4} valueStyle={{ color: '#52c41a' }} /></Card></Col>
        <Col xs={24} sm={8}><Card size="small"><Statistic title="待处理" value={0} /></Card></Col>
      </Row>
      <Divider orientation="left" style={{ marginBlock: 16 }}><Text type="secondary" style={{ fontSize: 12 }}>最近入库</Text></Divider>
      <Row gutter={[14, 14]}>
        {ITEMS.map(i => (
          <Col xs={24} sm={12} xl={8} key={i.id}><ItemCard i={i} onClick={() => go('item', i.id)} /></Col>
        ))}
      </Row>
    </>
  )
}

function PageItem({ item, back }) {
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }} align="start">
        <div><Title level={4} style={{ margin: 0 }}>{item.title}</Title><Text type="secondary">{item.summary}</Text></div>
        <Button onClick={back}>返回</Button>
      </Space>
      <Row gutter={[22, 22]}>
        <Col xs={24} lg={16}>
          <Card size="small" title="核心要点" style={{ marginBottom: 16 }}>
            <List dataSource={item.points} renderItem={(p, i) => (
              <List.Item style={{ padding: '8px 0' }}>
                <Space align="start">
                  <Tag color="blue" style={{ marginTop: 2 }}>{i + 1}</Tag>
                  <span>{p}</span>
                </Space>
              </List.Item>
            )} />
          </Card>
          <Card size="small" title="可执行步骤" style={{ marginBottom: 16 }}>
            <List dataSource={item.steps} renderItem={(p, i) => (
              <List.Item style={{ padding: '8px 0' }}>
                <Space align="start"><Tag color="blue" style={{ marginTop: 2 }}>{i + 1}</Tag><span>{p}</span></Space>
              </List.Item>
            )} />
          </Card>
          <Card size="small" title="容易踩的坑" style={{ marginBottom: 16 }}>
            <List dataSource={item.pitfalls} renderItem={p => (
              <List.Item style={{ padding: '8px 0' }}><Space align="start"><Tag color="orange">!</Tag><span>{p}</span></Space></List.Item>
            )} />
          </Card>
          <Card size="small" title="原文金句">
            {item.quotes.length ? item.quotes.map(q => (
              <Alert key={q.text} type="info" showIcon={false}
                message={<Space><Text italic>「{q.text}」</Text><Tag color="blue">{q.t}</Tag></Space>}
                style={{ marginBottom: 8 }} />
            )) : <Text type="secondary">这条没有提取到金句</Text>}
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card size="small" style={{ marginBottom: 16, padding: 0 }}
            styles={{ body: { padding: 0 } }}>
            <div style={{ aspectRatio: '16/9', background: 'linear-gradient(135deg,#1e2a3a,#0f1419)', display: 'grid', placeItems: 'center', borderRadius: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>封面 / 代表帧</Text>
            </div>
          </Card>
          <Card size="small" style={{ marginBottom: 16 }}>
            <Descriptions column={1} size="small"
              items={[
                { key: 'p', label: '平台', children: item.platform === 'bili' ? 'B站' : '抖音' },
                { key: 'a', label: '作者', children: item.author },
                { key: 'd', label: '时长', children: item.duration },
                { key: 'c', label: '收藏于', children: item.added },
              ]} />
          </Card>
          <Card size="small" title="标签" style={{ marginBottom: 16 }}>
            <Space size={4} wrap>{item.tags.map(t => <Tag key={t}>{t}</Tag>)}</Space>
          </Card>
          <Button block>在原站打开</Button>
        </Col>
      </Row>
    </>
  )
}

function PageSearch() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }}>
        <div><Title level={4} style={{ margin: 0 }}>检索</Title><Text type="secondary">中文子串匹配，结果为原文片段</Text></div>
      </Space>
      <Space.Compact style={{ width: '100%', marginBottom: 18 }}>
        <Input size="large" value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词" />
        <Button size="large" type="primary" icon={<SearchOutlined />}>搜索</Button>
      </Space.Compact>
      <Card>
        <List dataSource={hits.length ? hits : []} locale={{ emptyText: '没有匹配的内容' }}
          renderItem={i => (
            <List.Item>
              <div style={{ width: '100%' }}>
                <Space size={8} style={{ marginBottom: 4 }}>
                  <PlatformTag p={i.platform} /><Text type="secondary" style={{ fontSize: 12 }}>03:12 · 字幕</Text>
                </Space>
                <div><Text strong>{i.title}</Text></div>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  …这一段讲<Text mark>{q || '显存'}</Text>占用过高时的处理办法，先降分辨率再换模型…
                </Text>
              </div>
            </List.Item>
          )} />
      </Card>
    </>
  )
}

function PageAsk() {
  return (
    <>
      <div style={{ marginBottom: 20 }}><Title level={4} style={{ margin: 0 }}>问答</Title><Text type="secondary">答案只依据你的收藏，每条都带出处</Text></div>
      <div style={{ maxWidth: 780 }}>
        <Space align="start" style={{ marginBottom: 18 }}>
          <Avatar style={{ background: '#333', flexShrink: 0 }}>我</Avatar>
          <Text>AI 做游戏时，碰撞检测一般怎么写比较省事？</Text>
        </Space>
        <Space align="start" style={{ marginBottom: 18 }}>
          <Avatar style={{ background: '#1668dc', flexShrink: 0 }}>AI</Avatar>
          <div>
            <Paragraph style={{ marginBottom: 10 }}>
              用圆形距离判定，而不是矩形精确碰撞。对塔防、弹幕这类玩法，圆与圆的距离比较就够用，
              代码量比 AABB 少一半，也不容易出现「看起来碰到了却没判定」[1]。
            </Paragraph>
            <Paragraph style={{ marginBottom: 10 }}>
              数值上建议先定核心循环（放塔→出怪→扣血→结算），把碰撞放在第二步，等手感稳定后再加特效[1]。
            </Paragraph>
            <Space direction="vertical" size={6} style={{ width: '100%' }}>
              <Card size="small" styles={{ body: { padding: '6px 10px' } }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 12 }}><Text type="success">[1]</Text> AI 做塔防游戏：从零到能玩只用了两小时</Text>
                  <Tag color="blue" style={{ margin: 0 }}>00:47</Tag>
                </Space>
              </Card>
              <Card size="small" styles={{ body: { padding: '6px 10px' } }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 12 }}><Text type="success">[2]</Text> Claude 帮我写了个 NPC 对话系统</Text>
                  <Tag color="blue" style={{ margin: 0 }}>02:10</Tag>
                </Space>
              </Card>
            </Space>
          </div>
        </Space>
        <Space align="start" style={{ marginBottom: 18 }}>
          <Avatar style={{ background: '#333', flexShrink: 0 }}>我</Avatar>
          <Text>那如果要做多人联机呢？</Text>
        </Space>
        <Space align="start" style={{ marginBottom: 22 }}>
          <Avatar style={{ background: '#1668dc', flexShrink: 0 }}>AI</Avatar>
          <div>
            <Text type="secondary">资料中未找到相关依据。</Text>
            <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
              你收藏的内容里没有讲到联机同步的部分。可以先补一条相关视频，或者问「塔防的波次数值怎么配」。
            </Paragraph>
          </div>
        </Space>
        <Space.Compact style={{ width: '100%' }}>
          <Input size="large" placeholder="追问…" />
          <Button size="large" type="primary">发送</Button>
        </Space.Compact>
      </div>
    </>
  )
}

function PageOverview() {
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }} align="start">
        <div><Title level={4} style={{ margin: 0 }}>归纳</Title><Text type="secondary">读完 4 条卡片后自动分组 · 2026-11-20 14:02</Text></div>
        <Space><Button>重新生成</Button><Button>导出 Markdown</Button></Space>
      </Space>
      <Space direction="vertical" size={14} style={{ width: '100%' }}>
        {GROUPS.map((g, n) => (
          <Card key={g.name} size="small"
            title={<Space><Tag color="blue">{n + 1}</Tag><Text strong>{g.name}</Text><Badge count={`${g.ids.length} 条`} style={{ background: '#333' }} /></Space>}>
            <Paragraph type="secondary" style={{ marginBottom: 10 }}>{g.one_line}</Paragraph>
            <Alert type="warning" showIcon={false} message={`建议：${g.why}`} style={{ marginBottom: 10 }} />
            <List size="small" dataSource={g.ids} renderItem={(id, idx) => {
              const i = ITEMS.find(x => x.id === id)
              return (
                <List.Item style={{ padding: '6px 0' }}>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 13 }}><Text type="secondary">{idx + 1}</Text> {i.title}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>{i.duration}</Text>
                  </Space>
                </List.Item>
              )
            }} />
          </Card>
        ))}
      </Space>
    </>
  )
}

function PageTasks() {
  const rows = [
    { s: 'ok', n: '同步 B站收藏夹「AI 相关」', p: 100, m: '完成' },
    { s: 'ok', n: '转写 用 Three.js 纯代码渲染薄雾电车街角', p: 100, m: '完成' },
    { s: 'run', n: '抽帧 OCR AI 做塔防游戏', p: 62, m: '62%' },
    { s: 'fail', n: '转写 某条无音轨内容', p: 0, m: 'asr_failed' },
  ]
  return (
    <>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }}>
        <div><Title level={4} style={{ margin: 0 }}>任务</Title><Text type="secondary">队列 1 个运行中，1 个失败</Text></div>
        <Button>重试失败</Button>
      </Space>
      <Card>
        <List dataSource={rows} renderItem={r => (
          <List.Item>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Space><Badge status={r.s === 'ok' ? 'success' : r.s === 'run' ? 'processing' : 'error'} /><Text>{r.n}</Text></Space>
              <Space>
                <Progress percent={r.p} size="small" style={{ width: 120 }} showInfo={false} status={r.s === 'fail' ? 'exception' : undefined} />
                <Text type={r.s === 'fail' ? 'danger' : 'secondary'} style={{ fontSize: 12, width: 72, textAlign: 'right' }}>{r.m}</Text>
              </Space>
            </Space>
          </List.Item>
        )} />
      </Card>
    </>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  const { token } = antTheme.useToken()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={216} theme="light" style={{ background: token.colorBgContainer, borderRight: `1px solid ${token.colorBorderSecondary}` }}>
        <div style={{ padding: '18px 20px 14px', fontWeight: 650, fontSize: 14, display: 'flex', alignItems: 'center', gap: 9 }}>
          <span style={{ width: 9, height: 9, borderRadius: '50%', background: token.colorPrimary, boxShadow: `0 0 0 4px ${token.colorPrimaryBg}` }} />
          收藏夹知识库
        </div>
        <Nav page={page} setPage={setPage} />
        <div style={{ padding: '20px 20px 0', color: token.colorTextTertiary, fontSize: 11.5, lineHeight: 1.7 }}>
          <div>4 条 · 2 收藏夹</div>
          <div style={{ marginTop: 6 }}>网关 <Text style={{ color: '#52c41a', fontSize: 11.5 }}>在线</Text></div>
        </div>
      </Sider>
      <Content style={{ padding: '26px 32px 60px', maxWidth: 1180 }}>
        {page === 'index' && <PageIndex go={go} />}
        {page === 'items' && (
          <>
            <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }}>
              <div><Title level={4} style={{ margin: 0 }}>条目</Title><Text type="secondary">共 4 条</Text></div>
              <Space><Button>全部</Button><Button>B站</Button><Button>抖音</Button></Space>
            </Space>
            <Row gutter={[14, 14]}>
              {ITEMS.map(i => <Col xs={24} sm={12} xl={8} key={i.id}><ItemCard i={i} onClick={() => go('item', i.id)} /></Col>)}
            </Row>
          </>
        )}
        {page === 'item' && <PageItem item={item} back={() => setPage('items')} />}
        {page === 'search' && <PageSearch />}
        {page === 'ask' && <PageAsk />}
        {page === 'overview' && <PageOverview />}
        {page === 'tasks' && <PageTasks />}
      </Content>
    </Layout>
  )
}
