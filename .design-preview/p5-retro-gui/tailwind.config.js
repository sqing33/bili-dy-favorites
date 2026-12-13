export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Chicago', 'Geneva', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        /* 桌面灰 face：经典 System 1 窗口底色 */
        face: { DEFAULT: '#d4d0c8', hi: '#ffffff', lo: '#808080', deep: '#555555' },
        /* 字：纯黑单色 */
        ink: { DEFAULT: '#000000', soft: '#2f2f2f', mute: '#5f5f5f' },
        /* 选中蓝：只给选中态 */
        sel: '#000080',
        paper: '#ffffff',
      },
      keyframes: {
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
        march: { from: { backgroundPositionX: '0' }, to: { backgroundPositionX: '4px' } },
        winopen: { '0%': { opacity: '0', transform: 'scale(.985)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
      },
      animation: {
        blink: 'blink 1.1s steps(2,end) infinite',
        march: 'march .55s linear infinite',
        winopen: 'winopen .14s ease-out',
      },
    },
  },
  plugins: [],
}
