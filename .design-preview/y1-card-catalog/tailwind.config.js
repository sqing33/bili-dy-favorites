export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /* 阅览室墙面 / 桌面：中性暖灰，不是木头 */
        ground: '#e7e3d9',
        /* 米白卡纸 */
        card: { DEFAULT: '#faf7ee', band: '#f2ece0', under: '#e6ddc9', deep: '#dcd1b8' },
        ink: { DEFAULT: '#241f19', soft: '#4b4338', mute: '#6f6555' },
        /* 榉木棕：唯一强调色 */
        wood: { DEFAULT: '#8a5a2b', deep: '#6b4522', dark: '#4f3319', soft: '#f0e6d6', line: '#d3bd9d' },
        brass: { DEFAULT: '#c9a15a', hi: '#f4e0ae', dim: '#8d6b33' },
        rule: '#c8bda6',
        edge: '#b8ab90',
        moss: '#5b7f4e',
        rust: '#9c3b2e',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      boxShadow: {
        card: '0 1px 1px rgba(36,31,25,.05), 0 3px 8px -6px rgba(36,31,25,.25)',
        pull: '0 2px 6px -2px rgba(36,31,25,.35)',
        plate: '0 1px 0 rgba(255,255,255,.5), 0 2px 6px -4px rgba(36,31,25,.3)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slide: {
          from: { opacity: '0', transform: 'translateX(-6px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        gleam: {
          '0%, 100%': { opacity: '.5' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        rise: 'rise .4s cubic-bezier(.2,.7,.2,1) both',
        slide: 'slide .35s ease-out both',
        gleam: 'gleam 3.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
