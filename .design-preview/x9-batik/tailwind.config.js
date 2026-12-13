export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0b152b',
        dye: { DEFAULT: '#14213d', 800: '#1b2f52', 700: '#233b63', 600: '#2d4a75', 500: '#3c5a88' },
        wax: { DEFAULT: '#f2ede0', dim: '#ddd6c6', deep: '#cfc8b8' },
        mist: '#a9b8cd',
        fade: '#6e86a8',
        turmeric: '#c8952f',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
    },
  },
  plugins: [],
}
