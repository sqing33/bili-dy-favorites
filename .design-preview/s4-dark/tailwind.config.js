export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: '#fbfbfc',
        panel: '#ffffff',
        line: { DEFAULT: '#e9e9ef', soft: '#f1f1f5' },
        ink: { DEFAULT: '#16161d', soft: '#4a4a58', mute: '#84848f', faint: '#a8a8b3' },
        brand: { DEFAULT: '#5e6ad2', hover: '#4f5ab8', soft: '#eef0fb' },
        good: '#1a9c6b',
        warn: '#c47b16',
        bad: '#d0455b',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(22,22,29,.04), 0 0 0 1px rgba(22,22,29,.04)',
        pop: '0 1px 3px rgba(22,22,29,.06), 0 12px 32px -12px rgba(22,22,29,.16), 0 0 0 1px rgba(22,22,29,.05)',
        btn: '0 1px 2px rgba(22,22,29,.14), inset 0 1px 0 rgba(255,255,255,.18)',
      },
      fontSize: {
        '2xs': ['10.5px', '1.4'],
      },
    },
  },
  plugins: [],
}
