export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  safelist: [
    'wb', 'wb-face', 'wb-a', 'wb-b', 'wb-c', 'wb-d',
    'wb-hatch', 'wb-hatch-fine', 'wb-hatch-rev', 'wb-hatch-cross', 'wb-hatch-inv',
    'wb-band', 'wb-band-shu', 'wb-band-dian', 'wb-band-teng',
    'wb-rule', 'wb-rule-shu', 'wb-rule-dian', 'wb-rule-teng',
    'wb-tag', 'wb-tag-out',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        /* 纸：木刻是白底黑线，底色关系与拓片相反 */
        kozo: '#f2eee4',
        paper: '#fbfaf6',
        /* 墨 */
        ink: { DEFAULT: '#16120f', soft: '#3d3630', mute: '#756d64' },
        /* 套色三版：朱 / 靛 / 藤黄 */
        shu: { DEFAULT: '#b23a2a', soft: '#f7e9e6', line: '#e2bab2' },
        dian: { DEFAULT: '#2e4a6b', soft: '#e8edf2', line: '#b6c4d3' },
        teng: { DEFAULT: '#b8891f', soft: '#f8f0da', line: '#dfc98f' },
      },
      boxShadow: {
        /* 硬投影：版画压印的错位感，不是弥散阴影 */
        plate: '3px 3px 0 0 #16120f',
        'plate-soft': '3px 3px 0 0 rgba(22,18,15,.20)',
        'plate-xs': '2px 2px 0 0 rgba(22,18,15,.18)',
      },
      keyframes: {
        cutin: {
          '0%': { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        cutin: 'cutin .45s cubic-bezier(.2,.7,.3,1) both',
      },
    },
  },
  plugins: [],
}
