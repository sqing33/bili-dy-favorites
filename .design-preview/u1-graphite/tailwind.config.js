export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#faf7f0',
        paper2: '#f4efe3',
        paper3: '#ebe4d4',
        graph: {
          900: '#2b2926',
          800: '#3a3733',
          700: '#4c4842',
          600: '#5d5851',
          500: '#736d64',
          400: '#948d82',
          300: '#b3ab9e',
          200: '#cdc5b7',
          100: '#e2dbcd',
        },
        red: '#c0392b',
        red2: '#a32e21',
      },
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei','sans-serif'],
        hand: ['Z003','"Segoe Print"','"Bradley Hand"','"Comic Sans MS"','cursive'],
        serif: ['"Noto Serif CJK SC"','"Source Han Serif SC"','Songti SC','serif'],
        mono: ['ui-monospace','SFMono-Regular','Menlo','Consolas','"Noto Sans Mono CJK SC"','monospace'],
      },
      maxWidth: { shell: '1120px' },
      keyframes: {
        'draw-in': {
          '0%': { opacity: '0', transform: 'translateY(7px) rotate(-.35deg)' },
          '100%': { opacity: '1', transform: 'translateY(0) rotate(0deg)' },
        },
        'pencil-in': {
          '0%': { opacity: '0', transform: 'translateX(-5px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'draw-in': 'draw-in .42s cubic-bezier(.2,.7,.3,1) both',
        'pencil-in': 'pencil-in .34s ease-out both',
      },
    },
  },
  plugins: [],
}
