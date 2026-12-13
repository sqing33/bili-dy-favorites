export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        /* 代数记号 / 评估符号 / 棋子字形：DejaVu Sans 在 Linux 上带 ♔♕♖♗♘♙ */
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'DejaVu Sans Mono', 'DejaVu Sans', 'monospace'],
      },
      colors: {
        page: '#f2eee2',
        paper: '#fcfaf3',
        ink: { DEFAULT: '#23201a', soft: '#463f33', mute: '#6a6153' },
        line: { DEFAULT: '#cdc5b0', soft: '#e2dbc9', hard: '#a89f87' },
        board: { DEFAULT: '#4a7c59', deep: '#356043', soft: '#e9f0e9', line: '#c3d6c6' },
        bili: { DEFAULT: '#1f5f8b', soft: '#e8f0f6', line: '#bfd6e5' },
        dy: { DEFAULT: '#9a4a2c', soft: '#f7ece6', line: '#e5cabc' },
      },
      boxShadow: {
        card: '0 1px 1px rgba(35,32,26,.03), 0 2px 8px -3px rgba(35,32,26,.10)',
        lift: '0 1px 2px rgba(35,32,26,.05), 0 12px 28px -14px rgba(35,32,26,.28)',
      },
      keyframes: {
        movein: {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0 } },
      },
      animation: {
        movein: 'movein .38s cubic-bezier(.2,.7,.3,1) both',
        blink: 'blink 1.15s steps(1,end) infinite',
      },
    },
  },
  plugins: [],
}
