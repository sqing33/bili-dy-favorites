export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"PingFang SC"',
          '"Hiragino Sans GB"', '"Noto Sans CJK SC"', '"Microsoft YaHei"', 'sans-serif',
        ],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        paper: { DEFAULT: '#f7f5ef', card: '#fbfaf5', deep: '#efeadd', shade: '#e9e4d7' },
        ink: { DEFAULT: '#26231e', pencil: '#3a3a3a', soft: '#4b4740', mute: '#6b665c', faint: '#9b9587' },
        rule: { DEFAULT: '#d3ccbd', soft: '#e6e1d4', strong: '#b5ad9c' },
        marker: { red: '#c94034', blue: '#3f5f8f', redsoft: '#f3e0dc', bluesoft: '#e6ebf1' },
      },
      boxShadow: {
        sheet: '0 1px 0 rgba(38,35,30,.04), 0 14px 24px -26px rgba(38,35,30,.55)',
        lift: '0 2px 0 rgba(38,35,30,.05), 0 20px 32px -24px rgba(38,35,30,.45)',
      },
    },
  },
  plugins: [],
}
