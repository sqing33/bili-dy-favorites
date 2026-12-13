export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#f6f0e4', light: '#fcf8ef', deep: '#ece0cd', shade: '#e2d3bd' },
        ink: { DEFAULT: '#2b3a4a', soft: '#566a7c', mute: '#8b99a4' },
        mist: { DEFAULT: '#7c9cb5', soft: '#dbe7ee', mid: '#c3d8e4', deep: '#5d7f98' },
        coral: { DEFAULT: '#e8836f', soft: '#f8dcd4', mid: '#f0b6a8', deep: '#cf6552' },
        sage: { DEFAULT: '#9db08a', soft: '#e0e8d6', mid: '#cddcbc', deep: '#7c926a' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', '"Hiragino Sans GB"', '"Noto Sans CJK SC"', '"Microsoft YaHei"', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', '"Songti SC"', 'STSong', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: { paper: '22px', sheet: '24px' },
      boxShadow: {
        'btn-primary': '0 3px 0 #c4604e, 0 12px 18px -14px rgba(207,101,82,.9)',
        'btn-primary-active': '0 1px 0 #c4604e',
        'btn-plain': '0 2px 0 rgba(43,58,74,.10)',
        tile: '0 3px 0 rgba(43,58,74,.14)',
        'tile-sm': '0 2px 0 rgba(43,58,74,.12)',
      },
    },
  },
  plugins: [],
}
