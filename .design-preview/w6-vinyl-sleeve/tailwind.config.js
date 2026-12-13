export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#ece6da', cream: '#f7f2e6', deep: '#e2d8c6', board: '#f4eee1' },
        ink: { DEFAULT: '#1b1712', soft: '#3b342b', mute: '#6b6051' },
        sleeve: {
          orange: '#d95f2b',
          blue: '#2e5fa3',
          green: '#3f7d5a',
          mustard: '#c9a227',
        },
        rust: '#a63c28',
        vinyl: '#14110d',
      },
      fontFamily: {
        sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      boxShadow: {
        sleeve: 'inset 0 0 0 1px rgba(27,23,18,.22), 0 10px 22px -20px rgba(27,23,18,.55)',
        lift: 'inset 0 0 0 1px rgba(27,23,18,.26), 0 16px 30px -20px rgba(27,23,18,.6)',
        board: 'inset 0 0 0 1px rgba(27,23,18,.20), 0 1px 0 rgba(255,255,255,.35) inset',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .45s ease both',
      },
    },
  },
  plugins: [],
}
