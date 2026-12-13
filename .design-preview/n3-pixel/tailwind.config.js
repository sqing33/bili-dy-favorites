export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'DejaVu Sans Mono', 'monospace'],
      },
      colors: {
        night: { DEFAULT: '#1b1033', deep: '#150c2b', side: '#170d2c' },
        panel: { DEFAULT: '#2a1b4a', hi: '#35215c', lo: '#221541' },
        edge: { DEFAULT: '#5b3fa6', dim: '#46327a' },
        px: { yellow: '#ffd166', green: '#06d6a0', pink: '#ef476f', blue: '#4cc9f0' },
        txt: { DEFAULT: '#f2e9ff', soft: '#b3a2d6', mute: '#7d6ba3' },
      },
      keyframes: {
        blink: { '0%, 48%': { opacity: '1' }, '49%, 100%': { opacity: '0' } },
        sweep: {
          '0%': { transform: 'translateY(-10vh)', opacity: '.85' },
          '80%': { opacity: '.45' },
          '100%': { transform: 'translateY(112vh)', opacity: '0' },
        },
        boot: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
        march: { '0%': { backgroundPosition: '0 0' }, '100%': { backgroundPosition: '16px 0' } },
      },
      animation: {
        blink: 'blink 1s steps(1, end) infinite',
        sweep: 'sweep 560ms steps(12, end) 1 forwards',
        boot: 'boot 200ms steps(3, end) 1',
        march: 'march 600ms steps(4, end) infinite',
      },
    },
  },
  plugins: [],
}
