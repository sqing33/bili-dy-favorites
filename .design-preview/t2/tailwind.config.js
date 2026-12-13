export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        album: '#EDE4D0',
        album2: '#E4D9C2',
        paper: '#FCF7EA',
        paper2: '#F6EEDC',
        ink: '#272B26',
        soft: '#5B5D52',
        mute: '#8A8574',
        rule: '#C7B997',
        post: '#4A5A6E',
        verm: '#B23F2A',
        cover: '#2C342C',
        cover2: '#232A23',
        foil: '#D6BC85',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', '"Songti SC"', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        stamp: '0 1px 0 rgba(255,255,255,.7) inset, 0 18px 30px -26px rgba(46,36,16,.55)',
        lift: '0 1px 0 rgba(255,255,255,.85) inset, 0 22px 34px -26px rgba(46,36,16,.62)',
      },
      keyframes: {
        fadeup: {
          '0%': { opacity: '0', transform: 'translateY(7px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        fadeup: 'fadeup .32s ease both',
      },
    },
  },
  plugins: [],
}
