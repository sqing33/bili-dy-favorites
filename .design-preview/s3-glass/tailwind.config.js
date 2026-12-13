export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        ink: { DEFAULT: '#141326', soft: '#3f3c58', mute: '#7a7595' },
        iris: { DEFAULT: '#5b4bdb', soft: '#eeecfe', line: '#d7d2fd' },
        mint: '#0f9d7f',
      },
      boxShadow: {
        glass: '0 1px 1px rgba(255,255,255,.65) inset, 0 1px 2px rgba(20,19,38,.04), 0 16px 40px -24px rgba(20,19,38,.28)',
        float: '0 1px 1px rgba(255,255,255,.7) inset, 0 2px 4px rgba(20,19,38,.05), 0 24px 56px -28px rgba(91,75,219,.4)',
      },
    },
  },
  plugins: [],
}
