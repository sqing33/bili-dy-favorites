export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        vellum: { DEFAULT: '#efe3c8', deep: '#e6d6b3', hi: '#f6eeda', lo: '#d9c49c' },
        gold: { DEFAULT: '#b8913f', light: '#d4af5f', pale: '#e3cf9c', deep: '#7d5e22' },
        lapis: { DEFAULT: '#1f3f7a', deep: '#18305c', pale: '#c9d3e4' },
        vermilion: { DEFAULT: '#a83228', deep: '#85241c' },
        verdigris: { DEFAULT: '#3f6b5a', deep: '#2f5244' },
        ink: { DEFAULT: '#2a2118', soft: '#5a4a37', mute: '#6f5c44', faint: '#7a664d' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'STSong', 'serif'],
      },
      keyframes: {
        'ms-rise': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'ms-rise': 'ms-rise .42s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
}
