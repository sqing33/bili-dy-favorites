# 第十批（Y1–Y10）· 实现规范

10 套新变体，以 `s1-bento` 为骨架：**保留 bento 网格布局**，换掉材质/配色/排版/组件语言。
每套是独立的 Vite + React + Tailwind v3 应用，7 个页面共用同一份数据。

**先读这两个文件再动手：**
- `s1-bento/src/App.jsx` —— 骨架与文案来源（你要从这里改写）
- `_shared/VARIANT_SPEC.md` —— 前九批累计的全部踩坑清单

## 你的目录与端口（已创建好，勿改名）

| 目录 | 端口 | 主题 |
|---|---|---|
| `y1-card-catalog` | 8172 | 图书馆卡片目录抽屉 |
| `y2-core-log` | 8173 | 地质岩芯记录 |
| `y3-woodblock` | 8174 | 木刻版画 |
| `y4-barograph` | 8175 | 气象自记纸 |
| `y5-xray-box` | 8176 | X 光观片灯箱 |
| `y6-chess` | 8177 | 国际象棋棋谱 |
| `y7-movable-type` | 8178 | 汉字铅活字 |
| `y8-frost` | 8179 | 冰霜结晶 |
| `y9-cassette` | 8180 | 磁带卡座 |
| `y10-switchboard` | 8181 | 电话交换机 |

## 已为你准备好（不要重复创建/覆盖）

- `<dir>/node_modules` → 软链接到 `../s1-bento/node_modules`（**不要跑 npm install**）
- `<dir>/src/data.js` → 已从 `_shared/data.js` 复制好（**直接用，不要改内容**）
- `<dir>/index.html` / `package.json` / `vite.config.js` / `postcss.config.js` /
  `src/main.jsx` / `src/lib/utils.js` → 固定样板，已写好，**不要动**

## 你要创建的文件

```
<dir>/tailwind.config.js    你的调色板 / 阴影 / 圆角 / 动画
<dir>/src/index.css         @tailwind 三行 + 你的自定义材质类
<dir>/src/components/*.jsx  你的材质组件（卡片外壳、装饰件等）
<dir>/src/App.jsx           主程序，从 s1-bento/src/App.jsx 改写
```

## 硬性要求

1. **7 个页面一个不能少**，导航 key 与 s1 完全一致：
   `index`(总览) / `items`(条目) / `search`(检索) / `ask`(问答) / `overview`(归纳) / `tasks`(任务)，
   外加从条目点进去的 `item`(详情)。**侧栏导航文案必须逐字是**：总览 / 条目 / 检索 / 问答 / 归纳 / 任务
   （宿主截图脚本按这六个词点导航，改文案会直接漏页）。正文文案沿用 s1。
2. **总览页必须是 bento 网格**：不等宽卡片拼贴（大卡 + 窄列 + 底部三列），不能退化成等宽列表。
3. **数据只用 `./data.js`**（ITEMS / GROUPS / ASK / TASKS），字段名不要改。
4. **外壳保持**：左侧 216px 固定侧栏 + 右侧 `max-w-[1120px]` 主区。
5. 图标用 `lucide-react`（已装）。**不要 import motion / framer-motion**，动画一律 CSS / Tailwind keyframes。
6. 中文正文用系统中文字体栈；衬线用 `"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif`。
7. **不要修改 `.design-preview/` 下的任何其它文件**（s1-bento、_shared、index.html、README、其它变体目录都不许动）。
8. **不要启动 dev server**（端口由宿主统一管理）；**不要跑 npm install**。
9. 临时验证用 `./node_modules/.bin/vite build`，验完 `rm -rf dist .vite-cache`。
   需要起临时静态服务时挑 **18000–19999** 空闲端口，绝不用 8172–8181。

## 与已有 59 套的区隔（硬要求）

已存在的 59 套材质语言（**不要撞**）：

- S1 纸感暖橙 / S2 杂志深红 / S3 玻璃靛紫 / S4 Linear 暗色蓝紫
- M1 瑞士黑白红 / M2 新拟态 teal / M3 暗色霓虹青 / M4 和纸水墨 / M5 粗野黄粉蓝
- N1 蓝图制图 / N2 孔版印刷 / N3 像素 CRT / N4 折纸切面 / N5 手绘笔记本
- P1 装饰艺术 / P2 织物缝纫 / P3 等高线地形 / P4 电路板 / P5 早期 Mac GUI
- R1 生物形态 / R2 枯山水 / R3 剪纸叠层 / R4 孟菲斯 / R5 水磨石 / R6 波普漫画
- T1 铜版乐谱 / T2 邮票集邮册 / T3 塔台进程单 / T4 钞票钢版雕刻 / T5 工业铭牌
- U1 铅笔素描 / U2 白底蓝图 / U3 白绣亚麻 / U4 复写纸
- V1 黑板粉笔 / V2 水彩晕染 / V3 霓虹手写招牌 / V4 古航海图 / V5 白板马克笔
- W1 液态金属 / W2 星图 / W3 建筑模型 / W4 地铁线路图 / W5 暗房接触印相 /
  W6 唱片封套 / W7 电影分镜 / W8 软木板拍立得 / W9 蜂巢 / W10 家具说明书
- X1 青花瓷 / X2 哥特彩窗 / X3 洛可可 / X4 竹简 / X5 碑刻拓片 /
  X6 植物标本 / X7 航班翻牌板 / X8 蒸汽朋克 / X9 靛蓝蜡染 / X10 泥金手抄本

判断标准：把两套的截图并排放，一眼能看出是两套不同的东西。

**特别容易撞的几处，本批已刻意避开，你也不要往回靠：**
- 「牛皮纸 + 胶带 + 手写标签」已被 X6 植物标本占满
- 「深底 + 机械字符 / 铆钉 / 齿轮」已被 X7 翻牌板、X8 蒸汽朋克占满
- 「蓝底白线技术网格 + 尺寸标注」已被 N1 蓝图、U2 白底蓝图占满
- 「墨拓 / 黑白高对比 + 朱印」已被 X5 拓片占满
- 「木纹 + 编号方块」已被 W3 建筑模型、T5 铭牌部分占用——若你的主题带木头，
  走**印刷/雕版**而不是**模型/铭牌**方向

## 视觉质量底线

- 层级靠**尺寸对比 + 留白 + 一处强调色**，不要靠满屏彩色。
- 强调色只用在：当前导航项、主按钮、关键数字、引用标记。正文永远是中性色。
- 每套必须有一个**记得住的 signature 细节**，全站贯彻。
- 正文行高 ≥1.7，字号 12.5–14px 为主，不要出现 10px 以下正文。
- 所有交互元素要有 hover / active 反馈。
- 装饰层不能压住正文；所有文字最近的不透明背景必须是可读的实色/浅色。

## 交付前自检（必做，逐条跑）

```bash
cd /home/sqing/Codes/bili-dy-favorites/.design-preview/<你的目录>
./node_modules/.bin/vite build          # 必须 exit 0
rm -rf dist .vite-cache                 # 清掉产物
```

自查清单：
1. 7 个页面都写了？`index/items/search/ask/overview/tasks` + `item` 详情。
2. bento 总览还在？（大卡 + 右侧窄列两块 + 底部三列小卡）
3. 有没有 import 不存在的组件 / 不存在的 lucide 图标名？
4. 侧栏六个导航文案逐字对了吗？
5. `data.js` 没被改过？（`cmp -s src/data.js ../_shared/data.js && echo OK`）
6. 1440×1000 视口下有没有横向溢出？

## 高频踩坑速查（完整版见 `_shared/VARIANT_SPEC.md`）

1. **单次 write 超 ~50KB 会被静默截断**——大文件先写主体再 `edit` 追加。
2. **透明度只能用 5 的倍数**：`/12` 不生成 CSS（`/10`、`/15` 可以）。
3. **拼接类名会被 purge**：`'text-' + tone` 不进产物。材质类用字面量映射表或 safelist。
4. **材质类写在 `@tailwind utilities` 之后会盖掉同特异度工具类**；写进 `@layer components`。
5. **材质类里不要写 `position`/`display`/`padding`/`align-items`/`height`**——会压掉工具类。
6. **grid 子项漏写 `col-span`** 会被挤成 40px 竖排文字。
7. **`flex-col` 里的 `inline-flex` 子元素会被拉满宽**，加 `self-start`。
8. **JSX 属性字符串里的 `\uXXXX` 不转义**——直接写字面量 `° ▲ ×`。
9. **lucide 图标名要核对**（`HashMap` 不存在会直接 build 失败）。
10. **大圆角 + 1px border + overflow-hidden 在 Chrome 有白边接缝**——改用 `box-shadow: inset 0 0 0 1px`。
11. **React key 警告只在 dev 报**，生产构建看不到——所以宿主会跑 dev server 复验。
12. **`z-index:-1` 装饰层会被祖先背景盖住**——底纹放 `body`，根 div 不给背景。
