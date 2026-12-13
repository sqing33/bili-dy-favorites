export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        bench: '#ecebe7',
        foam: '#f6f5f1',
        balsa: '#d8c39a',
        kraft: '#b98f5e',
        cut: '#8c8c88',
        ink: { DEFAULT: '#2b2823', soft: '#48433a', mute: '#6e695f' },
        mark: { DEFAULT: '#e06b3c', deep: '#b8502a', soft: '#f8e4da', line: '#eab69d' },
        mat: { DEFAULT: '#c9d3c4', line: '#7d947f' },
        fail: '#a8432f',
      },
      keyframes: {
        settle: {
          '0%': { opacity: '.55', transform: 'translateY(-3px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: { settle: 'settle .28s ease-out both' },
      /* 补齐 5 的倍数透明度刻度，避免 /35、/45 这类类名不生成 */
      opacity: { 15: '0.15', 35: '0.35', 45: '0.45', 55: '0.55', 65: '0.65', 85: '0.85' },
    },
  },
  plugins: [],
}
