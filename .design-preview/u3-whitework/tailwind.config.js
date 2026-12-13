export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','PingFang SC','Hiragino Sans GB','Microsoft YaHei','sans-serif'],
        serif: ['"Noto Serif CJK SC"','"Source Han Serif SC"','"Songti SC"','SimSun','serif'],
        mono: ['ui-monospace','SFMono-Regular','Monaco','Menlo','Consolas','monospace'],
      },
      colors: {
        /* 漂白亚麻：一个米白，三个曝光（底布 / 补丁 / 凹槽） */
        linen: '#f2ede2',
        'linen-patch': '#f5f0e6',
        'linen-band': '#f8f4ec',
        'linen-well': '#ebe4d4',
        thread: '#fffdf7',
        /* 中性绣线字色（正文永远中性） */
        ink: '#4a4436',
        'ink-2': '#665e50',
        'ink-3': '#736a5a',
        /* 一缕鼠尾草绿：只用于 主按钮 / 当前导航 / 关键数字 */
        sage: '#9aa88a',
        'sage-deep': '#66735a',
      },
      borderRadius: { card: '16px' },
    },
  },
  plugins: [],
}
