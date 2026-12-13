import React, { useState } from 'react'
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography,
  Card, CardContent, Chip, Button, TextField, Stack, Grid, Paper, Divider,
  LinearProgress, Alert, IconButton, Avatar, Tooltip,
} from '@mui/material'
import {
  Dashboard as DashboardIcon, FormatListBulleted, Search as SearchIcon,
  Chat as ChatIcon, Layers as LayersIcon, Sync as SyncIcon, OpenInNew,
  WarningAmber, FormatQuote, Send as SendIcon, ArrowBack,
} from '@mui/icons-material'
import { ITEMS, GROUPS, ASK, TASKS } from './data.js'

const NAV = [
  { key: 'index', label: '总览', Icon: DashboardIcon },
  { key: 'items', label: '条目', Icon: FormatListBulleted },
  { key: 'search', label: '检索', Icon: SearchIcon },
  { key: 'ask', label: '问答', Icon: ChatIcon },
  { key: 'overview', label: '归纳', Icon: LayersIcon },
  { key: 'tasks', label: '任务', Icon: SyncIcon },
]

const NumBadge = ({ n }) => (
  <Box sx={{
    width: 22, height: 22, borderRadius: 1, bgcolor: 'primary.main', color: 'primary.contrastText',
    fontSize: 11, fontWeight: 700, display: 'grid', placeItems: 'center', flexShrink: 0, mt: '1px',
  }}>{n + 1}</Box>
)

const PlatChip = ({ p }) => (
  <Chip size="small" label={p === 'bili' ? 'B站' : '抖音'}
    sx={{
      height: 20, fontSize: 11, fontWeight: 600,
      bgcolor: p === 'bili' ? 'rgba(0,161,214,.16)' : 'rgba(254,44,85,.16)',
      color: p === 'bili' ? '#4fc3f7' : '#ff8a9e',
    }} />
)

const ItemCard = ({ i, onClick }) => (
  <Card variant="outlined" onClick={onClick}
    sx={{ height: '100%', cursor: 'pointer', display: 'flex',
      transition: 'all .15s', '&:hover': { borderColor: 'primary.main', transform: 'translateY(-2px)', boxShadow: 3 } }}>
    <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1, '&:last-child': { pb: 2 } }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <PlatChip p={i.platform} />
        <Typography variant="caption" color="text.secondary">{i.duration}</Typography>
      </Stack>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.5 }}>{i.title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>{i.summary}</Typography>
      <Stack direction="row" spacing={.5} flexWrap="wrap" useFlexGap>
        {i.tags.map(t => <Chip key={t} label={t} size="small" variant="outlined" sx={{ height: 20, fontSize: 11 }} />)}
      </Stack>
      <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: .5 }}>
        <Typography variant="caption" color="text.secondary">{i.author}</Typography>
        <Typography variant="caption" color="text.secondary">收藏 {i.added}</Typography>
      </Stack>
    </CardContent>
  </Card>
)

const SectionTitle = ({ children }) => (
  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
    <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1, fontWeight: 600 }}>{children}</Typography>
    <Divider sx={{ flex: 1 }} />
  </Stack>
)

function PageIndex({ go }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={600}>总览</Typography>
          <Typography variant="body2" color="text.secondary">4 条内容已入库 · 最近同步 2 小时前</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small">同步收藏夹</Button>
          <Button variant="contained" size="small" disableElevation>生成归纳</Button>
        </Stack>
      </Stack>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[['条目', '4', 'text.primary'], ['已生成卡片', '4', 'success.main'], ['待处理', '0', 'text.primary']].map(([k, v, c]) => (
          <Grid item xs={12} sm={4} key={k}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary">{k}</Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, color: c }}>{v}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <SectionTitle>最近入库</SectionTitle>
      <Grid container spacing={2}>
        {ITEMS.map(i => (
          <Grid item xs={12} sm={6} xl={4} key={i.id}><ItemCard i={i} onClick={() => go('item', i.id)} /></Grid>
        ))}
      </Grid>
    </>
  )
}

function PageItem({ item, back }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={600} sx={{ lineHeight: 1.45 }}>{item.title}</Typography>
          <Typography variant="body2" color="text.secondary">{item.summary}</Typography>
        </Box>
        <Button variant="outlined" size="small" startIcon={<ArrowBack />} onClick={back}>返回</Button>
      </Stack>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Box sx={{ mb: 3 }}>
            <SectionTitle>核心要点</SectionTitle>
            <Stack spacing={1}>
              {item.points.map((p, n) => (
                <Stack key={n} direction="row" spacing={1.5} alignItems="flex-start">
                  <NumBadge n={n} /><Typography variant="body2" sx={{ lineHeight: 1.75 }}>{p}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
          <Box sx={{ mb: 3 }}>
            <SectionTitle>可执行步骤</SectionTitle>
            <Stack spacing={1}>
              {item.steps.map((p, n) => (
                <Stack key={n} direction="row" spacing={1.5} alignItems="flex-start">
                  <NumBadge n={n} /><Typography variant="body2" sx={{ lineHeight: 1.75 }}>{p}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
          <Box sx={{ mb: 3 }}>
            <SectionTitle>容易踩的坑</SectionTitle>
            <Stack spacing={1}>
              {item.pitfalls.map((p, n) => (
                <Stack key={n} direction="row" spacing={1.5} alignItems="flex-start">
                  <WarningAmber sx={{ fontSize: 17, color: 'warning.main', mt: '2px' }} />
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>{p}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
          <Box>
            <SectionTitle>原文金句</SectionTitle>
            {item.quotes.length ? item.quotes.map(q => (
              <Paper key={q.text} variant="outlined" sx={{ p: 1.5, mb: 1, borderLeft: 3, borderColor: 'primary.main' }}>
                <Stack direction="row" spacing={1} alignItems="flex-start">
                  <FormatQuote sx={{ fontSize: 18, color: 'text.disabled', transform: 'scaleX(-1)' }} />
                  <Box>
                    <Typography variant="body2" fontStyle="italic">{q.text}</Typography>
                    <Chip label={q.t} size="small" color="primary" variant="outlined" sx={{ mt: .75, height: 20, fontSize: 11 }} />
                  </Box>
                </Stack>
              </Paper>
            )) : <Typography variant="body2" color="text.disabled">这条没有提取到金句</Typography>}
          </Box>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Stack spacing={2} sx={{ position: 'sticky', top: 24 }}>
            <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
              <Box sx={{ aspectRatio: '16/9', display: 'grid', placeItems: 'center',
                background: 'linear-gradient(135deg,#1e2a3a,#0f1419)', position: 'relative' }}>
                <Typography variant="caption" color="text.secondary">封面 / 代表帧</Typography>
                <Chip label={item.duration} size="small" sx={{ position: 'absolute', bottom: 8, right: 8, height: 20, fontSize: 11 }} />
              </Box>
            </Paper>
            <Paper variant="outlined" sx={{ p: 1.5 }}>
              {[['平台', item.platform === 'bili' ? 'B站' : '抖音'], ['作者', item.author], ['时长', item.duration], ['收藏于', item.added]].map(([k, v], n, arr) => (
                <Stack key={k} direction="row" justifyContent="space-between"
                  sx={{ py: .75, borderBottom: n < arr.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary">{k}</Typography>
                  <Typography variant="caption">{v}</Typography>
                </Stack>
              ))}
            </Paper>
            <Paper variant="outlined" sx={{ p: 1.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>标签</Typography>
              <Stack direction="row" spacing={.5} flexWrap="wrap" useFlexGap>
                {item.tags.map(t => <Chip key={t} label={t} size="small" sx={{ height: 20, fontSize: 11 }} />)}
              </Stack>
            </Paper>
            <Button variant="outlined" endIcon={<OpenInNew />} fullWidth>在原站打开</Button>
          </Stack>
        </Grid>
      </Grid>
    </>
  )
}

function PageSearch() {
  const [q, setQ] = useState('显存')
  const hits = ITEMS.filter(i => !q || i.title.includes(q) || i.summary.includes(q) || i.points.some(p => p.includes(q)))
  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>检索</Typography>
        <Typography variant="body2" color="text.secondary">中文子串匹配，结果为原文片段</Typography>
      </Box>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <TextField fullWidth size="small" value={q} onChange={e => setQ(e.target.value)} placeholder="输入关键词" />
        <Button variant="contained" disableElevation startIcon={<SearchIcon />}>搜索</Button>
      </Stack>
      <Paper variant="outlined">
        {hits.length ? hits.map((i, n) => (
          <Box key={i.id} sx={{ px: 2, py: 1.5, borderBottom: n < hits.length - 1 ? 1 : 0, borderColor: 'divider' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: .5 }}>
              <PlatChip p={i.platform} />
              <Typography variant="caption" color="text.secondary">03:12 · 字幕</Typography>
            </Stack>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{i.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              …这一段讲<Box component="mark" sx={{ bgcolor: 'rgba(255,193,7,.3)', color: 'text.primary', px: .25, borderRadius: .5 }}>{q || '显存'}</Box>占用过高时的处理办法，先降分辨率再换模型…
            </Typography>
          </Box>
        )) : <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center', py: 6 }}>没有匹配的内容</Typography>}
      </Paper>
    </>
  )
}

function PageAsk() {
  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>问答</Typography>
        <Typography variant="body2" color="text.secondary">答案只依据你的收藏，每条都带出处</Typography>
      </Box>
      <Stack spacing={3} sx={{ maxWidth: 760 }}>
        {ASK.map((m, n) => (
          <Stack key={n} direction="row" spacing={1.5} alignItems="flex-start">
            <Avatar sx={{ width: 28, height: 28, fontSize: 12,
              bgcolor: m.role === 'user' ? 'action.selected' : 'primary.main',
              color: m.role === 'user' ? 'text.secondary' : 'primary.contrastText' }}>
              {m.role === 'user' ? '我' : 'AI'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {m.role === 'user' ? <Typography variant="body2">{m.text}</Typography> : (
                <>
                  {m.paras.map((p, k) => <Typography key={k} variant="body2" sx={{ lineHeight: 1.8, mb: 1 }}>{p}</Typography>)}
                  {m.cites.length > 0 && (
                    <Stack spacing={.75} sx={{ mt: 1.5 }}>
                      {m.cites.map(c => (
                        <Paper key={c.n} variant="outlined" sx={{ px: 1.25, py: .75, bgcolor: 'action.hover' }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>[{c.n}]</Typography>
                            <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1 }}>{c.title}</Typography>
                            <Chip label={c.t} size="small" color="primary" variant="outlined" sx={{ height: 20, fontSize: 11 }} />
                          </Stack>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </>
              )}
            </Box>
          </Stack>
        ))}
        <Stack direction="row" spacing={1}>
          <TextField fullWidth size="small" placeholder="追问…" />
          <Button variant="contained" disableElevation endIcon={<SendIcon />}>发送</Button>
        </Stack>
      </Stack>
    </>
  )
}

function PageOverview() {
  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={600}>归纳</Typography>
          <Typography variant="body2" color="text.secondary">读完 4 条卡片后自动分组 · 2026-11-20 14:02</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" size="small">重新生成</Button>
          <Button variant="outlined" size="small">导出 Markdown</Button>
        </Stack>
      </Stack>
      <Stack spacing={2}>
        {GROUPS.map((g, n) => (
          <Paper key={g.name} variant="outlined">
            <Stack direction="row" spacing={1.5} alignItems="center"
              sx={{ px: 2, py: 1.25, borderBottom: 1, borderColor: 'divider' }}>
              <Avatar sx={{ width: 22, height: 22, fontSize: 11, fontWeight: 700, bgcolor: 'primary.main' }}>{n + 1}</Avatar>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{g.name}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>{g.ids.length} 条</Typography>
            </Stack>
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>{g.one_line}</Typography>
              <Alert severity="warning" variant="outlined" sx={{ py: 0, mb: 1.25 }}>
                <Typography variant="caption">建议：{g.why}</Typography>
              </Alert>
              <Stack spacing={0}>
                {g.ids.map((id, k) => {
                  const i = ITEMS.find(x => x.id === id)
                  return (
                    <Stack key={id} direction="row" spacing={1} alignItems="center"
                      sx={{ py: .75, borderBottom: k < g.ids.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ width: 14 }}>{k + 1}</Typography>
                      <Typography variant="body2" noWrap sx={{ flex: 1 }}>{i.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{i.duration}</Typography>
                    </Stack>
                  )
                })}
              </Stack>
            </Box>
          </Paper>
        ))}
      </Stack>
    </>
  )
}

function PageTasks() {
  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={600}>任务</Typography>
          <Typography variant="body2" color="text.secondary">队列 1 个运行中，1 个失败</Typography>
        </Box>
        <Button variant="outlined" size="small">重试失败</Button>
      </Stack>
      <Paper variant="outlined">
        {TASKS.map((t, n) => (
          <Stack key={n} direction="row" spacing={2} alignItems="center"
            sx={{ px: 2, py: 1.25, borderBottom: n < TASKS.length - 1 ? 1 : 0, borderColor: 'divider' }}>
            <Box sx={{ width: 9, height: 9, borderRadius: '50%', flexShrink: 0,
              bgcolor: t.s === 'ok' ? 'success.main' : t.s === 'run' ? 'primary.main' : 'error.main' }} />
            <Typography variant="body2" noWrap sx={{ flex: 1 }}>{t.n}</Typography>
            <LinearProgress variant="determinate" value={t.p} color={t.s === 'fail' ? 'error' : 'primary'}
              sx={{ width: 110, height: 4, borderRadius: 2, display: { xs: 'none', sm: 'block' } }} />
            <Typography variant="caption" sx={{ width: 64, textAlign: 'right',
              color: t.s === 'fail' ? 'error.main' : 'text.secondary' }}>{t.m}</Typography>
          </Stack>
        ))}
      </Paper>
    </>
  )
}

export default function App() {
  const [page, setPage] = useState('index')
  const [itemId, setItemId] = useState('1')
  const go = (p, id) => { setPage(p); if (id) setItemId(id) }
  const item = ITEMS.find(x => x.id === itemId) || ITEMS[0]
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer variant="permanent" sx={{ width: 216, flexShrink: 0,
        '& .MuiDrawer-paper': { width: 216, bgcolor: 'background.paper', borderRight: 1, borderColor: 'divider' } }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: 'primary.main' }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 650 }}>收藏夹知识库</Typography>
        </Stack>
        <List dense sx={{ px: 1 }}>
          {NAV.map(({ key, label, Icon }) => (
            <ListItemButton key={key} selected={page === key} onClick={() => setPage(key)}
              sx={{ borderRadius: 2, mb: .25, '&.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.dark' }, '& .MuiListItemIcon-root': { color: 'inherit' } } }}>
              <ListItemIcon sx={{ minWidth: 34 }}><Icon sx={{ fontSize: 18 }} /></ListItemIcon>
              <ListItemText primary={label} primaryTypographyProps={{ fontSize: 13 }} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ mt: 'auto', px: 2.5, pb: 2.5 }}>
          <Typography variant="caption" color="text.secondary" display="block">4 条 · 2 收藏夹</Typography>
          <Typography variant="caption" color="text.secondary">
            网关 <Box component="span" sx={{ color: 'success.main' }}>在线</Box>
          </Typography>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flex: 1, minWidth: 0, maxWidth: 1140, px: 4, pt: 3.5, pb: 8 }}>
        {page === 'index' && <PageIndex go={go} />}
        {page === 'items' && (
          <>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
              <Box><Typography variant="h5" fontWeight={600}>条目</Typography>
                <Typography variant="body2" color="text.secondary">共 4 条</Typography></Box>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined">全部</Button>
                <Button size="small" variant="outlined">B站</Button>
                <Button size="small" variant="outlined">抖音</Button>
              </Stack>
            </Stack>
            <Grid container spacing={2}>
              {ITEMS.map(i => <Grid item xs={12} sm={6} xl={4} key={i.id}><ItemCard i={i} onClick={() => go('item', i.id)} /></Grid>)}
            </Grid>
          </>
        )}
        {page === 'item' && <PageItem item={item} back={() => setPage('items')} />}
        {page === 'search' && <PageSearch />}
        {page === 'ask' && <PageAsk />}
        {page === 'overview' && <PageOverview />}
        {page === 'tasks' && <PageTasks />}
      </Box>
    </Box>
  )
}
