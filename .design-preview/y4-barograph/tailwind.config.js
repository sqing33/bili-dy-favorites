export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        desk: { DEFAULT: '#e7e2d4', deep: '#ddd7c6' },
        paper: { DEFAULT: '#f5f3ea', light: '#faf8f2' },
        ink: { DEFAULT: '#2a3038', soft: '#4b5560', mute: '#7b8590' },
        /* 墨水蓝：当前导航 / 关键数字 / 主按钮 */
        inkblue: { DEFAULT: '#1d5c7a', deep: '#14455c', soft: '#e3edf3', line: '#b9d3e0' },
        /* 笔尖红：记录曲线 / 引用标记 / 警示 */
        penred: { DEFAULT: '#a8382c', deep: '#8d2d22', soft: '#f6e9e5', line: '#e6c6bd' },
        /* 第三支笔：湿度通道 */
        moss: { DEFAULT: '#3f6b5a', soft: '#e6efea', line: '#c2d8cd' },
        bili: { DEFAULT: '#1d5c7a', soft: '#e3edf3', line: '#b9d3e0' },
        dy: { DEFAULT: '#5d6169', soft: '#eceeed', line: '#d4d7d6' },
      },
      boxShadow: {
        lift: '0 1px 1px rgba(42,48,56,.04), 0 8px 20px -14px rgba(42,48,56,.45)',
        pen: '0 1px 0 rgba(255,255,255,.28) inset, 0 1px 2px rgba(20,69,92,.28)',
        inset: 'inset 0 1px 0 rgba(255,255,255,.7), inset 0 0 0 1px rgba(42,48,56,.10)',
      },
      keyframes: {
        nib: {
          '0%': { r: '3.4', opacity: '.55' },
          '70%': { r: '11', opacity: '0' },
          '100%': { r: '11', opacity: '0' },
        },
        sway: {
          '0%,100%': { transform: 'rotate(-1.1deg)' },
          '50%': { transform: 'rotate(1.1deg)' },
        },
      },
      animation: {
        nib: 'nib 2.8s ease-out infinite',
        sway: 'sway 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
