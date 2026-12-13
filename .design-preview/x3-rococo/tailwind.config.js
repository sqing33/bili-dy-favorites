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
        cream: { DEFAULT: '#fbf6ee', deep: '#f6eee2', paper: '#fffaf3' },
        blush: { DEFAULT: '#f2d9d4', deep: '#e7c6be', pale: '#f8eae5' },
        sage: { DEFAULT: '#cdd8c8', pale: '#e9eee4' },
        powder: { DEFAULT: '#d7e3ea', pale: '#edf3f6' },
        gold: { DEFAULT: '#b08d4f', hi: '#c9a96a', dim: '#806236', faint: '#d9c8a8' },
        ink: { DEFAULT: '#3a3230', soft: '#6c5d54', mute: '#7a6a5e', faint: '#99897d' },
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(7px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { opacity: '.58' },
          '50%': { opacity: '.9' },
        },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.22,.7,.25,1) both',
        breathe: 'breathe 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
