export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        /* 工作台 / 岩芯盒 / 卡片纸 */
        bench: '#ecebe5',
        tray: { DEFAULT: '#e3e0d8', deep: '#d5d1c6' },
        card: '#fbfaf8',
        ink: { DEFAULT: '#23211d', soft: '#4b4740', mute: '#7e786d' },
        rule: { DEFAULT: '#cdc7ba', soft: '#e0dbd0', hard: '#a29b8c' },
        /* 强调色：赭石，只用于当前导航 / 关键数字 / 层界线 */
        ochre: { DEFAULT: '#b05c1e', deep: '#9c5019', soft: '#f7ece0', line: '#e6cfae' },
        /* 三种岩性 */
        sandstone: { DEFAULT: '#c2823f', soft: '#f4e6d2', edge: '#a86c26' },
        shale: { DEFAULT: '#75866b', soft: '#e6eae0', edge: '#5b6b52' },
        limestone: { DEFAULT: '#7a9fb5', soft: '#e2ecf1', edge: '#5b8399' },
        warn: { DEFAULT: '#8a5a1f', soft: '#f6ecda', line: '#e0cba6' },
        fault: '#a8452f',
      },
      borderRadius: { slot: '4px', panel: '5px' },
      boxShadow: {
        panel: 'inset 0 0 0 1px rgba(35,33,29,.12), 0 1px 2px rgba(35,33,29,.05)',
        groove: 'inset 0 1px 3px rgba(35,33,29,.20), inset 0 0 0 1px rgba(35,33,29,.10)',
      },
      keyframes: {
        settle: { '0%': { opacity: '0', transform: 'translateY(5px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { settle: 'settle .32s ease-out both' },
    },
  },
  plugins: [],
}
