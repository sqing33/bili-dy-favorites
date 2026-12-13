export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        leather: { 950: '#170f0b', 900: '#1b120d', 800: '#241a14', 700: '#2e2118', 600: '#3a2a1e', 500: '#4a3527' },
        brass: { 100: '#f6e7b8', 200: '#e6cf94', 300: '#d9b76e', 400: '#c9a45c', 500: '#b08d4f', 600: '#8a6a35', 700: '#6b512c', 800: '#4a3620' },
        copper: { DEFAULT: '#9a5b3a', 300: '#c07a52', 700: '#6f4028' },
        verdigris: '#4f7a6a',
        paper: { DEFAULT: '#e8dcc3', dim: '#dccbaa' },
        ink: { DEFAULT: '#241d16', soft: '#3b2c1c', mute: '#6f5a41' },
        cream: { DEFAULT: '#eadcc0', soft: '#d3c09c', mute: '#b39e7c', faint: '#8f7a5c' },
        ok: '#6fa87a',
        warn: '#d8a24a',
        fail: '#c2553f',
      },
      boxShadow: {
        plate: 'inset 0 1px 0 rgba(255,249,226,.75), inset 0 -1px 0 rgba(74,54,32,.55), 0 1px 2px rgba(0,0,0,.45)',
        rivet: 'inset 0 1px 0 rgba(255,249,226,.6), inset 0 -1px 1px rgba(36,29,22,.55), 0 1px 2px rgba(0,0,0,.6)',
      },
      keyframes: {
        'lamp-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.45' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'lamp-pulse': 'lamp-pulse 1.9s ease-in-out infinite',
        rise: 'rise .38s ease both',
      },
    },
  },
  plugins: [],
}
