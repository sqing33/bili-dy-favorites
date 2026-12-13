export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f3ead6',
        cream: '#f7efdd',
        bamboo: {
          100: '#e7d3a3',
          200: '#d8c08a',
          300: '#c9ad74',
          400: '#bfa066',
          500: '#a98b52',
          600: '#8f7440',
          700: '#6f5a32',
        },
        moss: '#8a9a6b',
        mossdeep: '#6e7f52',
        ink: '#2a241c',
        inksoft: '#4f4638',
        inkmute: '#7d715d',
        inkfaint: '#9a8d77',
        cord: '#a63a2a',
        corddeep: '#82291d',
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB',
          'Noto Sans CJK SC', 'Microsoft YaHei', 'WenQuanYi Micro Hei', 'sans-serif',
        ],
        serif: [
          '"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'STSong', 'SimSun', 'serif',
        ],
        mono: ['"SFMono-Regular"', 'Menlo', 'Consolas', '"Liberation Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
