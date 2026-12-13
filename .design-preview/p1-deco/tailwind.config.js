export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        /* 底：深午夜蓝；面：铭牌面；深：更深的槽 */
        bg: '#101a2e',
        deep: '#0b1220',
        face: { DEFAULT: '#16223a', hi: '#1a2844' },
        /* 金：主线 / 亮金 / 暗金 */
        gold: { DEFAULT: '#c9a227', hi: '#e8c766', dim: '#8a6f1c' },
        /* 米白：正文 / 次 / 更次 */
        cream: { DEFAULT: '#f2ede1', dim: '#b8b19c', mute: '#8a8471' },
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        glint: { '0%,100%': { opacity: '.85' }, '50%': { opacity: '.35' } },
      },
      animation: {
        rise: 'rise .24s ease-out',
        glint: 'glint 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
