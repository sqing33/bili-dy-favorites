export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /* 纸：极浅蓝灰制图纸 */
        paper: '#eef2f6',
        sheet: '#f7fafc',
        /* 制图线：全部内容都靠这几种线画出来 */
        line: { DEFAULT: '#2f6d9e', hi: '#1d4f77', soft: '#7ba3c6', faint: '#b9cfe0' },
        /* 字：主 / 次 / 微 */
        ink: { DEFAULT: '#173650', soft: '#4b6f8e', mute: '#7d99b1' },
        /* 标注橙：只给「当前导航 / 主按钮 / 关键数字」三处 */
        mark: '#e07a1f',
      },
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','PingFang SC','Hiragino Sans GB','Microsoft YaHei','sans-serif'],
        mono: ['ui-monospace','SFMono-Regular','Monaco','Menlo','Consolas','monospace'],
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        draw: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
      },
      animation: {
        rise: 'rise .24s ease-out both',
        draw: 'draw .3s ease-out both',
      },
    },
  },
  plugins: [],
}
