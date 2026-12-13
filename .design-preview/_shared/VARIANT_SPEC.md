# Bento 混合变体 · 实现规范（VARIANT_SPEC）

5 套新变体都以 `s1-bento` 为骨架：**保留 bento 网格布局**，换掉材质/配色/排版/组件语言。
每套是一个独立的 Vite + React + Tailwind v3 应用，7 个页面共用同一份数据。

## 目录与端口（已创建好，勿改名）

第一批（已完成，**不要动**，可作为质量参照）：

| 目录 | 端口 | 主题 |
|---|---|---|
| `m1-swiss` | 8117 | Bento × 瑞士国际主义网格 |
| `m2-soft` | 8118 | Bento × 新拟态软 UI |
| `m3-neon` | 8119 | Bento × 暗色霓虹终端 |
| `m4-washi` | 8120 | Bento × 和纸水墨 |
| `m5-brutal` | 8121 | Bento × 新粗野主义 |

第二批（本轮）：

| 目录 | 端口 | 主题 |
|---|---|---|
| `n1-blueprint` | 8122 | Bento × 蓝图工程制图 |
| `n2-riso` | 8123 | Bento × 孔版印刷 Riso |
| `n3-pixel` | 8124 | Bento × 像素游戏机 |
| `n4-origami` | 8125 | Bento × 折纸几何 |
| `n5-sketch` | 8126 | Bento × 手绘笔记本 |

第三批（本轮）：

| 目录 | 端口 | 主题 |
|---|---|---|
| `p1-deco` | 8127 | Bento × 装饰艺术 Art Deco |
| `p2-textile` | 8128 | Bento × 织物缝纫 Textile |
| `p3-contour` | 8129 | Bento × 等高线地形图 Contour |
| `p4-circuit` | 8130 | Bento × 电路板 PCB |
| `p5-retro-gui` | 8131 | Bento × 早期 Macintosh GUI |

## 前两批踩过的坑（务必避开）

1. **Tailwind v3 会 tree-shake `@layer components` 里源码中没出现过的类名。**
   用 `'tape-' + tone` 这种拼接生成的类名会在构建后被整条删掉，页面上完全不可见。
   → 材质类名一律用**字面量映射表**，或写进 `tailwind.config.js` 的 `safelist`。
2. **不要用 `server.watch` 以外的手段假设端口可用。** 兄弟变体的临时静态服务可能占着端口，
   `python3 -m http.server` 会静默失败但 curl 仍返回 200，截到的是别人的页面。
   → 截图前先校验 `<title>`。
3. `border-ink/12` 这类**不在 Tailwind 默认透明度刻度上**的修饰符不会生成 CSS，
   分隔线会掉回 preflight 默认色。→ 用 `/15`、`/10` 这类刻度值，或写进配置扩展。

## 与已有 10 套的区隔（硬要求）

已存在的风格：S1 纸感暖橙 / S2 杂志深红 / S3 玻璃靛紫 / S4 Linear 暗色蓝紫 /
M1 瑞士黑白红 / M2 新拟态 teal / M3 暗色霓虹青 / M4 和纸水墨藍 / M5 粗野黄粉蓝。

**你这套的材质语言必须和上面 9 套都明显不同**，不是换个颜色就行。
判断标准：把两套的截图并排放，一眼能看出是两套不同的东西。

## 已为你准备好（不要重复创建/覆盖）

- `<dir>/node_modules` → 指向 `../s1-bento/node_modules` 的软链接（依赖完全一致，**不要跑 npm install**）
- `<dir>/src/data.js` → 已从 `_shared/data.js` 复制好，**直接用，不要改内容**

## 你要创建的文件

```
<dir>/index.html            标题写 "<代号> · <中文名>"
<dir>/package.json          name = 目录名，scripts.dev = "vite --host 0.0.0.0 --port <端口>"
<dir>/vite.config.js        见下方模板（cacheDir 必须写，否则会和其它 4 个服务抢缓存）
<dir>/tailwind.config.js    在这里定义你的调色板 / 阴影 / 圆角 / 动画
<dir>/postcss.config.js     固定内容见下
<dir>/src/main.jsx          固定内容见下
<dir>/src/lib/utils.js      固定内容见下
<dir>/src/index.css         @tailwind 三行 + 你的自定义材质（.tex 之类的类）
<dir>/src/components/*.jsx  你的材质组件（卡片外壳、装饰件等）
<dir>/src/App.jsx           主程序，从 s1-bento/src/App.jsx 改写
```

### vite.config.js 模板（只改端口）

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins:[react()],
  cacheDir:'./.vite-cache',
  server:{host:'0.0.0.0',port:<端口>,allowedHosts:true,watch:null}
})
```

### postcss.config.js / main.jsx / lib/utils.js（逐字照抄）

```js
// postcss.config.js
export default { plugins:{ tailwindcss:{}, autoprefixer:{} } }
```
```jsx
// src/main.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
createRoot(document.getElementById('root')).render(<App/>)
```
```js
// src/lib/utils.js
export function cn(...c) { return c.filter(Boolean).join(' ') }
```

### package.json 模板

```json
{"name":"<目录名>","private":true,"type":"module","scripts":{"dev":"vite --host 0.0.0.0 --port <端口>"},
"dependencies":{"react":"^18.3.1","react-dom":"^18.3.1","lucide-react":"^0.454.0"},
"devDependencies":{"@vitejs/plugin-react":"^4.3.3","vite":"^5.4.10","tailwindcss":"^3.4.14","postcss":"^8.4.47","autoprefixer":"^10.4.20"}}
```

## 硬性要求

1. **7 个页面一个不能少**，导航 key 与 s1 完全一致：
   `index`(总览) / `items`(条目) / `search`(检索) / `ask`(问答) / `overview`(归纳) / `tasks`(任务)，
   外加从条目点进去的 `item`(详情)。文案沿用 s1 的中文文案。
2. **总览页必须是 bento 网格**：不等宽的卡片拼贴（大卡 + 窄列 + 底部三列），
   这是这一系列的身份特征，不能退化成等宽列表。
3. **数据只用 `./data.js`**（ITEMS / GROUPS / ASK / TASKS），字段名不要改。
4. **外壳保持**：左侧 216px 固定侧栏 + 右侧 `max-w-[1120px]` 主区。
5. 图标用 `lucide-react`（已装）。**不要 import motion / framer-motion**，动画一律用 CSS 或 Tailwind keyframes。
6. 中文正文用系统中文字体栈；衬线用 `"Noto Serif CJK SC","Source Han Serif SC",Songti SC,serif`。
7. **不要修改 `.design-preview/` 下的任何其它文件**（s1-bento、_shared、index.html、README、其它 m* 目录都不许动）。
8. 不要启动 dev server（端口由我统一管理）；**不要跑 npm install**。

## 交付前自检（必做）

```bash
cd /home/sqing/Codes/bili-dy-favorites/.design-preview/<目录名>
./node_modules/.bin/vite build          # 必须 exit 0
rm -rf dist .vite-cache                 # 构建产物清掉，保持目录干净
```

另外自查：7 个页面是否都写了？bento 是否还在？有没有 import 不存在的组件？

## 视觉质量底线

- 层级靠**尺寸对比 + 留白 + 一处强调色**，不要靠满屏彩色。
- 强调色只用在：当前导航项、主按钮、关键数字、引用标记。正文永远是中性色。
- 每套必须有一个**记得住的signature细节**（比如瑞士的可见栏线、新拟态的内凹按钮、
  霓虹的辉光边、和纸的印章、粗野的硬投影），全站贯彻。
- 正文行高 ≥1.7，字号 12.5–14px 为主，不要出现 10px 以下正文。
- 所有交互元素要有 hover / active 反馈。

## 已知的坑（第 1–5 批累计，开工前先看一遍）

### 写文件 / 建项目

1. **单次 `write` 超过约 50KB 会被静默截断**——不报错，文件尾部直接丢失，最后 build 报
   “default is not exported by src/App.jsx”。大文件先 `write` 主体，再用 `edit` 或 `cat >>` 追加。
2. 临时验证服务挑一个 **18000–19999** 的空闲端口，**不要用 8132–8142**（那是宿主管的）。
3. **起临时服务后先 `curl` 校验 `<title>`** 确认是自己的页面再截图。本机 `http.server`
   遇到端口被占会静默失败，而 curl 仍然返回 200——已经有三套变体因此截到别人的页面还以为成功了。
4. `pkill -f "http.server 18xxx"` 的模式串会匹配到自己的命令行，把当前 shell 一起杀掉
   （表现为 exit null）。用 `ss` / `curl` 复核端口是否真的关了。

### CSS / Tailwind

5. **材质类写在 `@tailwind utilities` 之后会盖掉同特异度的工具类**。两个方向都行得通：
   写进 `@layer components`（推荐），或者干脆写在 utilities 之前。
6. **材质类里不要写 `position` / `display` / `padding` / `align-items` / `height`**：
   `.pad{position:relative}` 压掉 `absolute` 让焊盘掉回文档流；`.rowp{align-items:center}`
   压掉 `items-start`；`.fieldp{padding}` 压掉 `sm:pl-10`。需要变体就写专用修饰类。
7. **透明度只能用 5 的倍数**：`/12` 这类不在默认刻度上，Tailwind **不生成任何 CSS**，
   会静默回落到浏览器默认值（两批里都有人踩）。
8. **拼接类名会被 purge**：`'text-' + tone` 不会出现在产物里。材质类一律写成字面量映射表，
   或者配 `safelist`。
9. **大圆角 + 1px border + `overflow-hidden`** 在 Chrome 圆角处会有白边接缝，改用
   `box-shadow: inset 0 0 0 1px` 画内环。
10. **内联 SVG 要 1:1 像素尺寸**，否则 viewBox 缩放会让图形错位（谱号/符头踩过）。

### 布局

11. **百分比高度连锁会撑爆卡片**：材质组件根写 `h-full` + 内部再 `h-full`，在 grid 行里
    会把详情页每张卡撑到 780px。根不写高度（靠 grid `stretch`），只有 body 内层用 `h-full`。
12. **`flex-col` 容器里的 `inline-flex` 子元素会被 `align-items:stretch` 拉满宽**，加 `self-start`。
13. **Card 基类写死 `flex-col` 时，body 的 `flex-wrap items-center` 救不回来**（CSS 顺序 ≠
    className 顺序）。需要横排就拆出 `bodyFlex` 属性或在 body 里再包一层。
14. **grid 子项漏写 `col-span`** 会被挤成 40px 宽的竖排文字，只看截图才能发现。

### 其它

15. **JSX 属性字符串里的 `\uXXXX` 不会转义**：`coord="N 31.23\u00B0"` 原样打印出 `\u00B0`。
    属性值直接写字面量 `° ▲ ×`；写在 `{...}` 表达式里的字符串字面量才正常。
16. **lucide 图标名要核对**：`HashMap` 不存在会直接 build 失败（改用 `Hash`）。
