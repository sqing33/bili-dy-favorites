export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#F6F0E3', light: '#FBF7EE', deep: '#EDE3D0' },
        forest: { DEFAULT: '#2E4634', deep: '#22301F', mid: '#3C5A44', soft: '#587153', light: '#7C9480' },
        moss: { DEFAULT: '#A9BE96', deep: '#829C72', light: '#CBDAC0', pale: '#E2EBD9' },
        clay: { DEFAULT: '#C97F5D', deep: '#A9613F', light: '#E7C4AF', pale: '#F3E0D4' },
        sand: { DEFAULT: '#DCC9A6', deep: '#C0A87F', light: '#EDE2CA', pale: '#F6EEDC' },
        ink: { DEFAULT: '#2A2E25', soft: '#58604E', mute: '#8A8F7F' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Menlo', 'Consolas', 'monospace'],
      },
      opacity: { 8: '0.08', 12: '0.12', 15: '0.15', 18: '0.18', 22: '0.22', 28: '0.28', 35: '0.35', 45: '0.45', 55: '0.55', 65: '0.65', 85: '0.85' },
      letterSpacing: { micro: '0.18em' },
    },
  },
  plugins: [],
}
