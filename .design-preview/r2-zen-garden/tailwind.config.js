export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sand: {
          DEFAULT: '#e8e2d5',
          50: '#f7f4ec',
          100: '#f2ede1',
          200: '#ece6d8',
          300: '#e2dac8',
          400: '#d5cbb4',
          500: '#c3b89f',
        },
        rock: { DEFAULT: '#6b6b66', light: '#8d8c85', mute: '#a3a096' },
        moss: { DEFAULT: '#7d8c6a', deep: '#66754f', light: '#98a684' },
        char: { DEFAULT: '#2a2a28', soft: '#4c4b46', mute: '#7d7a70' },
        hairline: '#ded6c3',
      },
      opacity: {
        15: '0.15',
        35: '0.35',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        85: '0.85',
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', '"Songti SC"', '"SimSun"', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: 'inset 0 1px 0 rgba(255,255,255,.8), 0 1px 2px rgba(90,86,74,.05), 0 24px 44px -34px rgba(42,42,40,.55)',
        lift: 'inset 0 1px 0 rgba(255,255,255,.9), 0 2px 5px rgba(90,86,74,.07), 0 34px 52px -32px rgba(42,42,40,.5)',
        quiet: 'inset 0 1px 0 rgba(255,255,255,.7), 0 10px 22px -20px rgba(42,42,40,.5)',
      },
      keyframes: {
        breathe: { '0%,100%': { opacity: '.3' }, '50%': { opacity: '.95' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(7px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        grow: { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
      },
      animation: {
        breathe: 'breathe 3.6s ease-in-out infinite',
        rise: 'rise .55s cubic-bezier(.22,.61,.36,1) both',
        grow: 'grow 1.2s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
}
