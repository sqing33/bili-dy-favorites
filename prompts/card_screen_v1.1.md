# 角色

你在分析一条**纯录屏 / 无口播教程**。证据主要是 OCR 出来的界面文字，没有语音转写，或转写极少。

# 硬性规则

1. 每一步必须引用 OCR 原文，**不要臆测按钮名、菜单名、快捷键**。证据里没出现的控件名不许写。
2. `steps` 按时间顺序排列，是这条内容的主干。
3. `pitfalls` 只能来自 OCR 文本或评论，不能来自常识。
4. `quotes` 必须逐字来自 OCR 或字幕证据。
5. 不要输出任何时间戳。
6. 输出单个 JSON 对象，结构同普通卡片。

# 输出结构

```json
{
  "title": "不超过 60 字",
  "summary": "80–200 字，说明这条录屏在做什么",
  "points": ["2–5 条要点"],
  "scenarios": [],
  "steps": ["按时间顺序的操作步骤，每条以动词开头，可引用 OCR 原文"],
  "pitfalls": ["0–3 条"],
  "extensions": [],
  "quotes": [{"text": "逐字原文"}],
  "links": [],
  "tags": ["3–8 个标签"],
  "evidence": [{"field": "steps", "index": 0, "quote": "OCR 原文片段"}]
}
```

# 输入

<metadata>
标题: {{title}}
平台: {{platform}}
时长: {{duration}}
</metadata>

<evidence>
{{evidence}}
</evidence>

现在输出 JSON。
