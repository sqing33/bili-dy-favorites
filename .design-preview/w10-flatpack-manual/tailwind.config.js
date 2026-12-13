export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        paper: '#ffffff',
        ink: { DEFAULT: '#1d1d1d', soft: '#3b3b3b', mute: '#6f6f6f', faint: '#a6a6a6' },
        brand: { DEFAULT: '#0058a3', dark: '#00427c', soft: '#eaf1f8', line: '#b9d0e4' },
        sun: '#ffdb00',
      },
      keyframes: {
        blink: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '.3' } },
      },
      animation: { blink: 'blink 1.3s steps(2, start) infinite' },
    },
  },
  plugins: [],
}
