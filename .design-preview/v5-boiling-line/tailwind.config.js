export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"PingFang SC"',
          '"Hiragino Sans GB"', '"Noto Sans CJK SC"', '"Microsoft YaHei"', 'sans-serif',
        ],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        board: { DEFAULT: '#fbfbf9', soft: '#f5f7f5', gray: '#eef1f0' },
        ink: { DEFAULT: '#2b2b2b', soft: '#4a4d4b', mute: '#737875', faint: '#a4a9a5' },
        mark: {
          blue: '#2f6fd0',
          red: '#e04b3a',
          green: '#3aa06b',
          yellow: '#ffe08a',
        },
      },
      boxShadow: {
        board: '0 1px 1px rgba(43,43,43,.03), 0 18px 34px -30px rgba(43,43,43,.35)',
        note: '0 1px 2px rgba(43,43,43,.08), 0 14px 22px -16px rgba(43,43,43,.4)',
      },
    },
  },
  plugins: [],
}
