export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#151515',
        coal: '#1d1d1b',
        paper: '#ece7dc',
        rice: '#e2dccd',
        stone: '#8a857a',
        ash: '#5f5b52',
        cinnabar: '#a83228',
        'cinnabar-deep': '#8c281f',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        press: {
          '0%': { opacity: '0', transform: 'scale(.94)' },
          '55%': { opacity: '1', transform: 'scale(1.02)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        chisel: {
          '0%, 100%': { opacity: '.65' },
          '50%': { opacity: '1' },
        },
        rub: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '28px 0' },
        },
      },
      animation: {
        rise: 'rise .45s cubic-bezier(.2,.7,.2,1) both',
        press: 'press .4s ease-out both',
        chisel: 'chisel 2.6s ease-in-out infinite',
        rub: 'rub 1.8s linear infinite',
      },
    },
  },
  plugins: [],
}
