export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        /* 纸：图幅底 */
        paper: '#f7f4ec',
        sheet: { DEFAULT: '#fdfbf4', dim: '#faf7ec' },
        /* 海拔色阶：水域 → 低地 → 中坡 → 高地 → 峰顶 */
        water: '#7fb3c8',
        low: '#cfe3c9',
        mid: '#a8c9a0',
        high: '#d9c48f',
        peak: '#b08d5b',
        /* 等高线 */
        contour: { DEFAULT: '#6b7f5e', deep: '#55684a', soft: '#8a9c7c' },
        /* 墨 */
        ink: { DEFAULT: '#2f3a2c', soft: '#64705c', mute: '#67725c' },
        /* 强调标记：只给主按钮 / 当前导航 / 关键数字 / 定位标记 */
        mark: { DEFAULT: '#c1440e', deep: '#a33a0b', soft: '#f4e2d8' },
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.3' } },
      },
      animation: {
        rise: 'rise .22s ease-out',
        blink: 'blink 1.4s steps(2,end) infinite',
      },
    },
  },
  plugins: [],
}
