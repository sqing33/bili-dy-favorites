import React, { useState } from 'react'
import {
  Box, Flex, VStack, HStack, Stack, Heading, Text, Badge, Button, Input,
  SimpleGrid, Stat, StatLabel, StatNumber, Divider, Progress, Alert, Avatar,
  Card, CardBody, useColorModeValue,
} from '@chakra-ui/react'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [['index', '总览'], ['items', '条目'], ['search', '检索'], ['ask', '问答'], ['overview', '归纳'], ['tasks', '任务']]

const PlatBadge = ({ p }) => (
  <Badge colorScheme={p === 'bili' ? 'cyan' : 'pink'} variant="subtle" borderRadius="sm" fontSize="10px">{p === 'bili' ? 'B站' : '抖音'}</Badge>
)

const NumBox = ({ n }) => (
  <Flex w="19px" h="19px" flex="0 0 19px" mt="2px" borderRadius="sm" bg="brand.500" color="white"
    fontSize="10.5px" fontWeight="700" align="center" justify="center">{n + 1}</Flex>
)

const ItemCard = ({ i, onClick }) => (
  <Card variant="outline" onClick={onClick} cursor="pointer" h="100%"
    transition="all .15s" _hover={{ borderColor: 'brand.500', shadow: 'md', transform: 'translateY(-1px)' }}>
    <CardBody p={4} display="flex" flexDirection="column" gap={2}>
      <HStack spacing={2}><PlatBadge p={i.platform} /><Text fontSize="11px" color="gray.500">{i.duration}</Text></HStack>
      <Text fontSize="14.5px" fontWeight="600" lineHeight={1.45}>{i.title}</Text>
      <Text fontSize="12.5px" color="gray.600" lineHeight={1.65}>{i.summary}</Text>
      <HStack spacing={1.5} flexWrap="wrap">
        {i.tags.map(t => <Badge key={t} fontSize="10px" borderRadius="sm" bg="gray.100" color="gray.600" px={1.5}>{t}</Badge>)}
      </HStack>
      <HStack spacing={3} mt="auto" pt={1}>
        <Text fontSize="11px" color="gray.500">{i.author}</Text>
        <Text fontSize="11px" color="gray.500">收藏 {i.added}</Text>
      </HStack>
    </CardBody>
  </Card>
)

const Sec = ({ t }) => (
  <HStack spacing={2} mb={2.5}>
    <Text fontSize="11px" letterSpacing="wider" textTransform="uppercase" color="gray.500" fontWeight="600" whiteSpace="nowrap" flexShrink={0}>{t}</Text>
    <Divider />
  </HStack>
)

const Head = ({ t, sub, acts }) => (
  <Flex justify="space-between" align="flex-start" gap={6} mb={6}>
    <Box><Heading as="h1" size="md" fontWeight="600">{t}</Heading><Text fontSize="13px" color="gray.600" mt={0.5}>{sub}</Text></Box>
    <HStack spacing={2} flexShrink={0}>{acts}</HStack>
  </Flex>
)

const PAGES = ({ page, go, item, q, setQ }) => {
  if (page === 'index') return (<>
    <Head t="总览" sub="4 条内容已入库 · 最近同步 2 小时前"
      acts={<><Button size="sm" variant="outline">同步收藏夹</Button><Button size="sm" colorScheme="teal" bg="brand.500">生成归纳</Button></>} />
    <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={3} mb={7}>
      {[['条目', 4, 'inherit'], ['已生成卡片', 4, 'green.600'], ['待处理', 0, 'inherit']].map(([k, v, c]) => (
        <Card key={k} variant="outline"><CardBody p={4}><Stat>
          <StatLabel fontSize="11.5px" color="gray.500">{k}</StatLabel>
          <StatNumber fontSize="22px" fontWeight="600" color={c}>{v}</StatNumber>
        </Stat></CardBody></Card>
      ))}
    </SimpleGrid>
    <Sec t="最近入库" />
    <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} spacing={3}>
      {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
    </SimpleGrid>
  </>)

  if (page === 'items') return (<>
    <Head t="条目" sub="共 4 条" acts={<><Button size="xs" variant="outline">全部</Button><Button size="xs" variant="outline">B站</Button><Button size="xs" variant="outline">抖音</Button></>} />
    <SimpleGrid columns={{ base: 1, sm: 2, xl: 3 }} spacing={3}>
      {ITEMS.map(i => <ItemCard key={i.id} i={i} onClick={() => go('item', i.id)} />)}
    </SimpleGrid>
  </>)

  if (page === 'item') return (<>
    <Head t={item.title} sub={item.summary} acts={<Button size="sm" variant="outline" onClick={() => go('items')}>← 返回</Button>} />
    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8} templateColumns={{ lg: '1fr 280px' }}>
      <Box>
        <Sec t="核心要点" />
        {item.points.map((p, n) => <HStack key={n} spacing={2.5} py={2} borderBottom="1px solid #edf2f7" align="flex-start"><NumBox n={n} /><Text fontSize="13px" lineHeight={1.7}>{p}</Text></HStack>)}
        <Box mt={6}><Sec t="可执行步骤" />
          {item.steps.map((p, n) => <HStack key={n} spacing={2.5} py={2} borderBottom="1px solid #edf2f7" align="flex-start"><NumBox n={n} /><Text fontSize="13px" lineHeight={1.7}>{p}</Text></HStack>)}
        </Box>
        <Box mt={6}><Sec t="容易踩的坑" />
          {item.pitfalls.map((p, n) => <HStack key={n} spacing={2.5} py={1.5} align="flex-start"><Text fontSize="12px" color="orange.500" mt="1px">▲</Text><Text fontSize="13px" color="gray.600" lineHeight={1.7}>{p}</Text></HStack>)}
        </Box>
        <Box mt={6}><Sec t="原文金句" />
          {item.quotes.length ? item.quotes.map(qq => (
            <Box key={qq.text} borderLeft="2px solid" borderColor="brand.500" pl={3.5} py={1} my={2}>
              <Text as="span" fontSize="13px" fontStyle="italic">{qq.text}</Text>
              <Badge ml={2} fontSize="10px" colorScheme="teal" variant="subtle">{qq.t}</Badge>
            </Box>
          )) : <Text fontSize="13px" color="gray.400">这条没有提取到金句</Text>}
        </Box>
      </Box>
      <Stack spacing={3} position="sticky" top={6} alignSelf="start">
        <Box aspectRatio="16/9" borderRadius="md" border="1px solid" borderColor="gray.200"
          bg="linear-gradient(135deg,#e6fffa,#f0fff4)" display="grid" placeItems="center" position="relative">
          <Text fontSize="11.5px" color="gray.400">封面 / 代表帧</Text>
          <Badge position="absolute" bottom={2} right={2} fontSize="10px">{item.duration}</Badge>
        </Box>
        <Card variant="outline"><CardBody p={0}>
          {[['平台', item.platform === 'bili' ? 'B站' : '抖音'], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
            <HStack key={k} justify="space-between" px={4} py={2.5} fontSize="12px" borderBottom={n < arr.length - 1 ? '1px solid' : undefined} borderColor="gray.100">
              <Text color="gray.500">{k}</Text><Text>{v}</Text>
            </HStack>
          ))}
        </CardBody></Card>
        <Card variant="outline"><CardBody p={4}>
          <Text fontSize="11px" color="gray.500" mb={2}>标签</Text>
          <HStack spacing={1.5} flexWrap="wrap">{item.tags.map(t => <Badge key={t} fontSize="10px" bg="gray.100" color="gray.600">{t}</Badge>)}</HStack>
        </CardBody></Card>
        <Button size="sm" variant="outline" colorScheme="teal" w="full">在原站打开 ↗</Button>
      </Stack>
    </SimpleGrid>
  </>)

  if (page === 'search') {
    const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
    return (<>
      <Head t="检索" sub="中文子串匹配，结果为原文片段" />
      <HStack spacing={2} mb={4}>
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词" size="sm" />
        <Button size="sm" colorScheme="teal" bg="brand.500">搜索</Button>
      </HStack>
      <Card variant="outline"><CardBody p={4}>
        {hits.length ? hits.map((i, n) => (
          <Box key={i.id} py={2.5} borderBottom={n < hits.length - 1 ? '1px solid' : undefined} borderColor="gray.100">
            <HStack spacing={2} mb={1}><PlatBadge p={i.platform} /><Text fontSize="11px" color="gray.500">03:12 · 字幕</Text></HStack>
            <Text fontSize="13.5px" fontWeight="600">{i.title}</Text>
            <Text fontSize="12.5px" color="gray.600">…这一段讲<Box as="mark" bg="yellow.200" px={0.5} borderRadius="2px">{q || '显存'}</Box>占用过高时的处理办法，先降分辨率再换模型…</Text>
          </Box>
        )) : <Text fontSize="13px" color="gray.400" textAlign="center" py={10}>没有匹配的内容</Text>}
      </CardBody></Card>
    </>)
  }

  if (page === 'ask') return (<>
    <Head t="问答" sub="答案只依据你的收藏，每条都带出处" />
    <VStack align="stretch" spacing={5} maxW="760px">
      {ASK.map((m, n) => (
        <HStack key={n} spacing={3} align="flex-start">
          <Avatar size="sm" name={m.role === 'user' ? '我' : 'AI'} bg={m.role === 'user' ? 'gray.200' : 'brand.500'}
            color={m.role === 'user' ? 'gray.600' : 'white'} fontSize="11px" borderRadius="md" />
          <Box flex={1} minW={0}>
            {m.role === 'user' ? <Text fontSize="13px">{m.text}</Text> : (<>
              {m.paras.map((p, k) => <Text key={k} fontSize="13px" lineHeight={1.8} mb={2.5}>{p}</Text>)}
              {m.cites.length > 0 && (
                <VStack align="stretch" spacing={1.5} mt={3}>
                  {m.cites.map(c => (
                    <HStack key={c.n} spacing={2.5} bg="gray.50" borderRadius="md" px={2.5} py={1.5} fontSize="12px">
                      <Text fontSize="11px" fontWeight="700" color="brand.500">[{c.n}]</Text>
                      <Text color="gray.600" isTruncated flex={1}>{c.title}</Text>
                      <Badge fontSize="10px" colorScheme="teal" variant="subtle" flexShrink={0}>{c.t}</Badge>
                    </HStack>
                  ))}
                </VStack>
              )}
            </>)}
          </Box>
        </HStack>
      ))}
      <HStack spacing={2}><Input placeholder="追问…" size="sm" /><Button size="sm" colorScheme="teal" bg="brand.500">发送</Button></HStack>
    </VStack>
  </>)

  if (page === 'overview') return (<>
    <Head t="归纳" sub="读完 4 条卡片后自动分组 · 2026-11-20 14:02"
      acts={<><Button size="sm" variant="outline">重新生成</Button><Button size="sm" variant="outline">导出 Markdown</Button></>} />
    <VStack align="stretch" spacing={3}>
      {GROUPS.map((g, n) => (
        <Card key={g.name} variant="outline"><CardBody p={0}>
          <HStack spacing={2.5} px={4} py={3} borderBottom="1px solid" borderColor="gray.100">
            <Badge colorScheme="teal" borderRadius="sm" fontSize="10px">{n + 1}</Badge>
            <Text fontWeight="600" fontSize="14px">{g.name}</Text>
            <Text ml="auto" fontSize="11.5px" color="gray.500">{g.ids.length} 条</Text>
          </HStack>
          <Box px={4} py={3}>
            <Text fontSize="12.5px" color="gray.600" mb={2.5}>{g.one_line}</Text>
            <Alert status="warning" size="sm" borderRadius="md" py={1.5} mb={2.5} fontSize="12px">建议：{g.why}</Alert>
            {g.ids.map((id, k) => { const i = ITEMS.find(x => x.id === id); return (
              <HStack key={id} spacing={2.5} py={1.5} fontSize="12.5px" borderBottom={k < g.ids.length - 1 ? '1px solid' : undefined} borderColor="gray.100">
                <Text w={4} fontSize="11px" color="gray.400">{k + 1}</Text>
                <Text isTruncated>{i.title}</Text>
                <Text ml="auto" fontSize="11px" color="gray.400">{i.duration}</Text>
              </HStack>
            )})}
          </Box>
        </CardBody></Card>
      ))}
    </VStack>
  </>)

  if (page === 'tasks') return (<>
    <Head t="任务" sub="队列 1 个运行中，1 个失败" acts={<Button size="sm" variant="outline">重试失败</Button>} />
    <Card variant="outline"><CardBody p={4}>
      {TASKS.map((t, n) => (
        <HStack key={n} spacing={3} py={2.5} fontSize="13px" borderBottom={n < TASKS.length - 1 ? '1px solid' : undefined} borderColor="gray.100">
          <Box w="7px" h="7px" borderRadius="full" flexShrink={0}
            bg={t.s === 'ok' ? 'green.400' : t.s === 'run' ? 'brand.500' : 'red.400'} />
          <Text flex={1} isTruncated>{t.n}</Text>
          <Progress value={t.p} size="xs" w="110px" colorScheme={t.s === 'fail' ? 'red' : 'teal'} borderRadius="full" display={{ base: 'none', sm: 'block' }} />
          <Text w="64px" textAlign="right" fontSize="11px" color={t.s === 'fail' ? 'red.500' : 'gray.500'}>{t.m}</Text>
        </HStack>
      ))}
    </CardBody></Card>
  </>)
  return null
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const [q, setQ] = useState('显存')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  return (
    <Flex minH="100vh">
      <Box w="212px" flex="0 0 212px" borderRight="1px solid" borderColor="gray.200" px={3} py={4}
        position="sticky" top={0} h="100vh" bg="white">
        <HStack spacing={2} px={2} mb={5}>
          <Box w="8px" h="8px" borderRadius="full" bg="brand.500" />
          <Text fontSize="13px" fontWeight="600">收藏夹知识库</Text>
        </HStack>
        <VStack align="stretch" spacing={0.5}>
          {NAV.map(([k, l]) => (
            <Box key={k} onClick={() => setPage(k)} px={2.5} py={1.5} borderRadius="md" fontSize="13px" cursor="pointer"
              bg={page === k ? 'teal.50' : undefined} color={page === k ? 'brand.500' : 'gray.600'}
              fontWeight={page === k ? 600 : 400} _hover={{ bg: page === k ? 'teal.50' : 'gray.50' }}>{l}</Box>
          ))}
        </VStack>
        <Box mt="auto" pt={6} px={2.5}>
          <Text fontSize="11px" color="gray.500">4 条 · 2 收藏夹</Text>
          <Text fontSize="11px" color="gray.500">网关 <Text as="span" color="green.500">在线</Text></Text>
        </Box>
      </Box>
      <Box flex={1} minW={0} maxW="1140px" px={8} pt={7} pb={16}>
        <PAGES page={page} go={go} item={item} q={q} setQ={setQ} />
      </Box>
    </Flex>
  )
}
