export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        /* 底：深蓝图纸；图面：略浅的蓝；线：制图线 */
        draft: '#0e2a47',
        sheet: { DEFAULT: '#12325a', hi: '#16406f' },
        line: { DEFAULT: '#3f74ab', soft: '#2b5480', hi: '#7fb2e0' },
        /* 字：主 / 次 / 微 */
        ink: { DEFAULT: '#e6f0fa', soft: '#9dc0e0', mute: '#6d95bb' },
        /* 标注橙：只给尺寸标注 / 主按钮 / 关键数字 / 当前导航 */
        mark: '#ffb703',
        /* 归纳页第三档 */
        aqua: '#8fd3c8',
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.25' } },
      },
      animation: {
        rise: 'rise .22s ease-out',
        blink: 'blink 1.3s steps(2,end) infinite',
      },
    },
  },
  plugins: [],
}
