export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        paper: '#faf9f7',
        ink: { DEFAULT: '#1c1917', soft: '#44403c', mute: '#78716c' },
        ember: { DEFAULT: '#c2410c', soft: '#fff1e9', line: '#fed7c3' },
        bili: { DEFAULT: '#db2777', soft: '#fdf2f8', line: '#fbcfe8' },
        dy: { DEFAULT: '#e11d48', soft: '#fff1f2', line: '#fecdd3' },
      },
      boxShadow: {
        lift: '0 1px 2px rgba(28,25,23,.04), 0 8px 24px -12px rgba(28,25,23,.18)',
        card: '0 1px 1px rgba(28,25,23,.03), 0 2px 6px -2px rgba(28,25,23,.06)',
      },
      keyframes: {
        spotlight: { '0%': { opacity: 0, transform: 'translate(-72%, -62%) scale(0.5)' }, '100%': { opacity: 1, transform: 'translate(-50%,-40%) scale(1)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
      },
      animation: { spotlight: 'spotlight 2s ease .4s 1 forwards', float: 'float 6s ease-in-out infinite' },
    },
  },
  plugins: [],
}
