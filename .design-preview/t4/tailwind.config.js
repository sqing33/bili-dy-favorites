export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#f7f2e6', deep: '#ece5d3', clean: '#fbf7ec' },
        ink: { DEFAULT: '#232138', soft: '#4e4a60', mute: '#7d7788', line: '#c9c2b0' },
        ochre: { DEFAULT: '#8a713c', soft: '#bda578' },
        seal: { DEFAULT: '#b23a2c', deep: '#9b3126', soft: '#d18f7d' },
      },
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','PingFang SC','Hiragino Sans GB','Microsoft YaHei','sans-serif'],
        serif: ['"Noto Serif CJK SC"','"Source Han Serif SC"','Songti SC','"Times New Roman"','serif'],
        mono: ['ui-monospace','SFMono-Regular','Monaco','Menlo','Consolas','monospace'],
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { rise: 'rise .3s cubic-bezier(.2,.7,.3,1) both' },
    },
  },
  plugins: [],
}
