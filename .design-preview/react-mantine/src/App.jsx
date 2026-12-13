import React, { useState } from 'react'
import {
  AppShell, NavLink, Card, Text, Title, Badge, Button, TextInput, Group, Stack,
  SimpleGrid, Paper, Divider, ThemeIcon, Progress, Alert, Anchor, Avatar, Box,
  ScrollArea, Indicator, rem,
} from '@mantine/core'
import {
  IconLayoutDashboard, IconList, IconSearch, IconMessageChatbot, IconStack2,
  IconRefresh, IconArrowUpRight, IconBulb, IconNumber1, IconNumber2,
  IconNumber3, IconNumber4, IconNumber5, IconNumber6, IconQuote,
} from '@tabler/icons-react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览', Icon: IconLayoutDashboard },
  { key: 'items', label: '条目', Icon: IconList },
  { key: 'search', label: '检索', Icon: IconSearch },
  { key: 'ask', label: '问答', Icon: IconMessageChatbot },
  { key: 'overview', label: '归纳', Icon: IconStack2 },
  { key: 'tasks', label: '任务', Icon: IconRefresh },
]

const NUMS = [IconNumber1, IconNumber2, IconNumber3, IconNumber4, IconNumber5, IconNumber6]

const PlatBadge = ({ p }) => (
  <Badge size="sm" variant="light" color={p === 'bili' ? 'blue' : 'pink'} radius="sm">
    {p === 'bili' ? 'B站' : '抖音'}
  </Badge>
)

const NumIcon = ({ n }) => {
  const I = NUMS[n] || IconNumber1
  return <ThemeIcon size={20} radius="sm" variant="light" color="indigo"><I size={13} /></ThemeIcon>
}

const ItemCard = ({ i, onClick }) => (
  <Card withBorder radius="md" padding="md" onClick={onClick}
    style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}>
    <Group gap={6} mb={8}><PlatBadge p={i.platform} /><Text size="xs" c="dimmed">{i.duration}</Text></Group>
    <Text fw={600} size="sm" lh={1.45} mb={6}>{i.title}</Text>
    <Text size="xs" c="dimmed" lh={1.6} mb={10}>{i.summary}</Text>
    <Group gap={4} mb={10}>{i.tags.map(t => <Badge key={t} size="xs" variant="default" radius="sm">{t}</Badge>)}</Group>
    <Group gap={12} mt="auto"><Text size="xs" c="dimmed">{i.author}</Text><Text size="xs" c="dimmed">收藏 {i.added}</Text></Group>
  </Card>
)

function PageIndex({ go }) {
  return (
    <>
      <Group justify="space-between" align="flex-start" mb="lg">
        <div>
          <Title order={3} fw={650}>总览</Title>
          <Text size="sm" c="dimmed" mt={2}>4 条内容已入库 · 最近同步 2 小时前</Text>
        </div>
        <Group gap="xs"><Button variant="default">同步收藏夹</Button><Button>生成归纳</Button></Group>
      </Group>
      <SimpleGrid cols={{ base: 1, sm: 3 }} mb="lg" spacing="md">
        {[['条目', '4', undefined], ['已生成卡片', '4', 'teal'], ['待处理', '0', undefined]].map(([k, v, c]) => (
          <Paper key={k} withBorder radius="md" p="md">
            <Text size="xs" c="dimmed">{k}</Text>
            <Text size="xl" fw={700} c={c} mt={2}>{v}</Text>
          </Paper>
        ))}
      </SimpleGrid>
      <Group gap="xs" mb="sm">
        <Text size="xs" tt="uppercase" c="dimmed" fw={600} style={{ letterSpacing: 1 }}>最近入库</Text>
        <Divider style={{ flex: 1 }} />
      </Group>
      <SimpleGrid cols={{ base: 1, sm: 2, xl: 3 }} spacing="md">
        {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
      </SimpleGrid>
    </>
  )
}

function PageItem({ item, back }) {
  const Sec = ({ t, children }) => (
    <Box mb="lg">
      <Group gap="xs" mb="sm"><Text size="xs" tt="uppercase" c="dimmed" fw={600} style={{ letterSpacing: 1 }}>{t}</Text><Divider style={{ flex: 1 }} /></Group>
      {children}
    </Box>
  )
  return (
    <>
      <Group justify="space-between" align="flex-start" mb="lg">
        <div>
          <Title order={3} fw={650} lh={1.35}>{item.title}</Title>
          <Text size="sm" c="dimmed" mt={2}>{item.summary}</Text>
        </div>
        <Button variant="default" onClick={back}>返回</Button>
      </Group>
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl" style={{ gridTemplateColumns: undefined }}>
        <Box style={{ minWidth: 0 }}>
          <Sec t="核心要点">
            <Stack gap="xs">
              {item.points.map((p, n) => (
                <Group key={n} gap="sm" wrap="nowrap" align="flex-start">
                  <NumIcon n={n} /><Text size="sm" lh={1.7}>{p}</Text>
                </Group>
              ))}
            </Stack>
          </Sec>
          <Sec t="可执行步骤">
            <Stack gap="xs">
              {item.steps.map((p, n) => (
                <Group key={n} gap="sm" wrap="nowrap" align="flex-start"><NumIcon n={n} /><Text size="sm" lh={1.7}>{p}</Text></Group>
              ))}
            </Stack>
          </Sec>
          <Sec t="容易踩的坑">
            <Stack gap="xs">
              {item.pitfalls.map((p, n) => (
                <Group key={n} gap="sm" wrap="nowrap" align="flex-start">
                  <ThemeIcon size={20} radius="sm" variant="light" color="orange"><IconBulb size={12} /></ThemeIcon>
                  <Text size="sm" c="dimmed" lh={1.7}>{p}</Text>
                </Group>
              ))}
            </Stack>
          </Sec>
          <Sec t="原文金句">
            {item.quotes.length ? item.quotes.map(q => (
              <Paper key={q.text} withBorder radius="md" p="sm" mb="xs" bg="var(--mantine-color-gray-0)">
                <Group gap="sm" align="flex-start" wrap="nowrap">
                  <IconQuote size={16} style={{ opacity: .4, marginTop: 2 }} />
                  <div><Text size="sm" fs="italic">{q.text}</Text><Badge size="xs" mt={6} variant="light" color="indigo">{q.t}</Badge></div>
                </Group>
              </Paper>
            )) : <Text size="sm" c="dimmed">这条没有提取到金句</Text>}
          </Sec>
        </Box>
        <Stack gap="md" style={{ position: 'sticky', top: 24, alignSelf: 'start' }}>
          <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
            <Box style={{ aspectRatio: '16/9', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#e8eef7,#f6f8fb)', position: 'relative' }}>
              <Text size="xs" c="dimmed">封面 / 代表帧</Text>
              <Badge size="xs" style={{ position: 'absolute', bottom: 8, right: 8 }} color="dark">{item.duration}</Badge>
            </Box>
          </Paper>
          <Paper withBorder radius="md" p="sm">
            {[['平台', item.platform === 'bili' ? 'B站' : '抖音'], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v]) => (
              <Group key={k} justify="space-between" py={6} style={{ borderBottom: '1px solid var(--mantine-color-gray-2)' }} className="last-no-border">
                <Text size="xs" c="dimmed">{k}</Text><Text size="xs">{v}</Text>
              </Group>
            ))}
          </Paper>
          <Paper withBorder radius="md" p="sm">
            <Text size="xs" c="dimmed" mb={8}>标签</Text>
            <Group gap={4}>{item.tags.map(t => <Badge key={t} size="xs" variant="default">{t}</Badge>)}</Group>
          </Paper>
          <Button variant="light" rightSection={<IconArrowUpRight size={14} />} fullWidth>在原站打开</Button>
        </Stack>
      </SimpleGrid>
    </>
  )
}

function PageSearch() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Box mb="lg"><Title order={3} fw={650}>检索</Title><Text size="sm" c="dimmed" mt={2}>中文子串匹配，结果为原文片段</Text></Box>
      <Group gap="xs" mb="md" wrap="nowrap">
        <TextInput flex={1} value={q} onChange={e => setQ(e.currentTarget.value)} placeholder="输入关键词" size="md" radius="md" />
        <Button size="md" leftSection={<IconSearch size={15} />}>搜索</Button>
      </Group>
      <Card withBorder radius="md" padding={0}>
        {hits.length ? hits.map((i, n) => (
          <Box key={i.id} px="md" py="sm" style={{ borderBottom: n < hits.length - 1 ? '1px solid var(--mantine-color-dark-5)' : undefined }}>
            <Group gap={6} mb={4}><PlatBadge p={i.platform} /><Text size="xs" c="dimmed">03:12 · 字幕</Text></Group>
            <Text size="sm" fw={600} mb={2}>{i.title}</Text>
            <Text size="xs" c="dimmed">…这一段讲<mark style={{ background: '#b8860b55', color: 'inherit', padding: '0 2px', borderRadius: 3 }}>{q || '显存'}</mark>占用过高时的处理办法，先降分辨率再换模型…</Text>
          </Box>
        )) : <Text size="sm" c="dimmed" ta="center" py="xl">没有匹配的内容</Text>}
      </Card>
    </>
  )
}

function PageAsk() {
  return (
    <>
      <Box mb="lg"><Title order={3} fw={650}>问答</Title><Text size="sm" c="dimmed" mt={2}>答案只依据你的收藏，每条都带出处</Text></Box>
      <Stack gap="lg" style={{ maxWidth: 760 }}>
        {ASK.map((m, n) => (
          <Group key={n} gap="sm" align="flex-start" wrap="nowrap">
            <Avatar size={26} radius="sm" color={m.role === 'user' ? 'gray' : 'indigo'} variant={m.role === 'user' ? 'light' : 'filled'}>
              <Text size="xs" fw={600}>{m.role === 'user' ? '我' : 'AI'}</Text>
            </Avatar>
            <Box style={{ flex: 1, minWidth: 0 }}>
              {m.role === 'user' ? <Text size="sm">{m.text}</Text> : (
                <>
                  {m.paras.map((p, k) => <Text key={k} size="sm" lh={1.75} mb={8}>{p}</Text>)}
                  {m.cites.length > 0 && (
                    <Stack gap={6} mt="xs">
                      {m.cites.map(c => (
                        <Paper key={c.n} withBorder radius="sm" p="xs" bg="var(--mantine-color-gray-0)">
                          <Group gap="sm" wrap="nowrap">
                            <Text size="xs" fw={700} c="indigo.4">[{c.n}]</Text>
                            <Text size="xs" c="dimmed" style={{ flex: 1 }}>{c.title}</Text>
                            <Badge size="xs" variant="light" color="indigo">{c.t}</Badge>
                          </Group>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </>
              )}
            </Box>
          </Group>
        ))}
        <Group gap="xs" wrap="nowrap" mt="sm">
          <TextInput flex={1} placeholder="追问…" size="md" radius="md" />
          <Button size="md">发送</Button>
        </Group>
      </Stack>
    </>
  )
}

function PageOverview() {
  return (
    <>
      <Group justify="space-between" align="flex-start" mb="lg">
        <div><Title order={3} fw={650}>归纳</Title><Text size="sm" c="dimmed" mt={2}>读完 4 条卡片后自动分组 · 2026-11-20 14:02</Text></div>
        <Group gap="xs"><Button variant="default">重新生成</Button><Button variant="default">导出 Markdown</Button></Group>
      </Group>
      <Stack gap="md">
        {GROUPS.map((g, n) => (
          <Card key={g.name} withBorder radius="md" padding={0}>
            <Group gap="sm" px="md" py="sm" style={{ borderBottom: '1px solid var(--mantine-color-gray-2)' }}>
              <Badge size="sm" variant="light" color="indigo" radius="sm">{n + 1}</Badge>
              <Text fw={600} size="sm">{g.name}</Text>
              <Text size="xs" c="dimmed" ml="auto">{g.ids.length} 条</Text>
            </Group>
            <Box px="md" py="sm">
              <Text size="xs" c="dimmed" mb={10}>{g.one_line}</Text>
              <Alert color="yellow" variant="light" radius="sm" py={6} mb={10}><Text size="xs">建议：{g.why}</Text></Alert>
              <Stack gap={0}>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <Group key={id} gap="sm" py={6} style={{ borderBottom: k < g.ids.length - 1 ? '1px solid var(--mantine-color-dark-6)' : undefined }}>
                      <Text size="xs" c="dimmed" w={14}>{k + 1}</Text>
                      <Text size="xs" style={{ flex: 1 }} truncate>{i.title}</Text>
                      <Text size="xs" c="dimmed">{i.duration}</Text>
                    </Group>
                  )
                })}
              </Stack>
            </Box>
          </Card>
        ))}
      </Stack>
    </>
  )
}

function PageTasks() {
  return (
    <>
      <Group justify="space-between" align="flex-start" mb="lg">
        <div><Title order={3} fw={650}>任务</Title><Text size="sm" c="dimmed" mt={2}>队列 1 个运行中，1 个失败</Text></div>
        <Button variant="default">重试失败</Button>
      </Group>
      <Card withBorder radius="md" padding={0}>
        {TASKS.map((t, n) => (
          <Group key={n} px="md" py="sm" gap="md" wrap="nowrap"
            style={{ borderBottom: n < TASKS.length - 1 ? '1px solid var(--mantine-color-dark-5)' : undefined }}>
            <Indicator color={t.s === 'ok' ? 'teal' : t.s === 'run' ? 'blue' : 'red'} size={7} processing={t.s === 'run'} />
            <Text size="sm" style={{ flex: 1 }} truncate>{t.n}</Text>
            <Progress value={t.p} size={5} w={110} color={t.s === 'fail' ? 'red' : 'gray'} visibleFrom="sm" />
            <Text size="xs" c={t.s === 'fail' ? 'red' : 'dimmed'} w={64} ta="right">{t.m}</Text>
          </Group>
        ))}
      </Card>
    </>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  return (
    <AppShell navbar={{ width: 216, breakpoint: 'sm' }} padding={0}>
      <AppShell.Navbar p="sm" style={{ background: 'var(--mantine-color-body)' }}>
        <Group gap={8} px={8} py={6} mb="md">
          <Box w={8} h={8} style={{ borderRadius: '50%', background: 'var(--mantine-color-indigo-4)' }} />
          <Text size="sm" fw={650}>收藏夹知识库</Text>
        </Group>
        <Stack gap={2}>
          {NAV.map(({ key, label, Icon }) => (
            <NavLink key={key} active={page === key} onClick={() => setPage(key)} label={label} radius="md"
              leftSection={<Icon size={15} />} styles={{ label: { fontSize: 13 } }} />
          ))}
        </Stack>
        <Box mt="auto" px={8} pt="lg">
          <Text size="xs" c="dimmed">4 条 · 2 收藏夹</Text>
          <Text size="xs" c="dimmed" mt={4}>网关 <Text span size="xs" c="teal.4">在线</Text></Text>
        </Box>
      </AppShell.Navbar>
      <AppShell.Main>
        <ScrollArea h="100vh">
          <Box p="lg" pb={60} style={{ maxWidth: 1140 }}>
            {page === 'index' && <PageIndex go={go} />}
            {page === 'items' && (
              <>
                <Group justify="space-between" align="flex-start" mb="lg">
                  <div><Title order={3} fw={650}>条目</Title><Text size="sm" c="dimmed" mt={2}>共 4 条</Text></div>
                  <Group gap="xs"><Button size="xs" variant="default">全部</Button><Button size="xs" variant="default">B站</Button><Button size="xs" variant="default">抖音</Button></Group>
                </Group>
                <SimpleGrid cols={{ base: 1, sm: 2, xl: 3 }} spacing="md">
                  {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
                </SimpleGrid>
              </>
            )}
            {page === 'item' && <PageItem item={item} back={() => setPage('items')} />}
            {page === 'search' && <PageSearch />}
            {page === 'ask' && <PageAsk />}
            {page === 'overview' && <PageOverview />}
            {page === 'tasks' && <PageTasks />}
          </Box>
        </ScrollArea>
      </AppShell.Main>
    </AppShell>
  )
}
