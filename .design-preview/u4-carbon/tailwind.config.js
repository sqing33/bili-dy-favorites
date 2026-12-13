export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f7f5f0',
        desk: '#e5e3db',
        side: '#efede5',
        ink: '#2b2b2f',
        soft: '#57544e',
        faint: '#8a867d',
        rule: '#d5d0c4',
        hair: '#e1dcd0',
        carbon: '#3f5f8f',
        ghost: '#a9b8ce',
        steel: '#7d90ad',
      },
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei','sans-serif'],
        serif: ['"Noto Serif CJK SC"','"Source Han Serif SC"','Songti SC','SimSun','serif'],
        mono: ['ui-monospace','SFMono-Regular','Menlo','Consolas','"Noto Sans Mono CJK SC"','monospace'],
      },
      keyframes: {
        'sheet-in': {
          '0%': { opacity: '0', transform: 'translateY(7px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'stamp-in': {
          '0%': { opacity: '0', transform: 'rotate(-16deg) scale(1.3)' },
          '60%': { opacity: '1', transform: 'rotate(-3deg) scale(.97)' },
          '100%': { opacity: '1', transform: 'rotate(-5deg) scale(1)' },
        },
        'rule-in': {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
      },
      animation: {
        'sheet-in': 'sheet-in .34s cubic-bezier(.22,.7,.3,1) both',
        'stamp-in': 'stamp-in .42s cubic-bezier(.2,.8,.3,1) both',
        'rule-in': 'rule-in .5s cubic-bezier(.22,.7,.3,1) both',
      },
    },
  },
  plugins: [],
}
