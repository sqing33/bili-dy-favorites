export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        /* 基板 / 亮基板 / 阻焊 */
        board: { DEFAULT: '#0d3b2e', hi: '#124a3a' },
        mask: '#0a2c22',
        /* 走线 */
        trace: { DEFAULT: '#1f7a5a', hi: '#2fa87c' },
        /* 焊盘金 */
        pad: { DEFAULT: '#d4a72c', hi: '#f0c75e' },
        /* 丝印白 */
        silk: '#e8f0ea',
        /* 通电高亮：只给主按钮 / 当前导航 / 关键数字 / 关键路径走线 */
        live: '#35e08a',
        /* 归纳页第三档 */
        aqua: '#46c9d6',
        /* 字：主 = 丝印白 */
        ink: { DEFAULT: '#e8f0ea', soft: '#b9cfc3', mute: '#8fae9f' },
      },
      borderRadius: { pcb: '2px' },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { rise: 'rise .22s ease-out' },
    },
  },
  plugins: [],
}
