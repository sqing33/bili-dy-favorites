/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fdf6e3',
        paper: '#fffaf0',
        honey: {
          DEFAULT: '#f6c453',
          50: '#fff9e6',
          100: '#fef2c8',
          200: '#fbe3a0',
          300: '#f8d478',
          400: '#f6c453',
          500: '#e9ad35',
          600: '#d99a2b',
          700: '#b8791a',
          800: '#8a5a13',
        },
        wax: { DEFAULT: '#d99a2b', deep: '#b8791a', soft: '#fdf0c7' },
        bark: { DEFAULT: '#3b2a1a', soft: '#6b5236', mute: '#7d6549', line: '#d9c6a8' },
        leaf: { DEFAULT: '#6b8f4e', soft: '#eef3e4', deep: '#4f6d38' },
        clay: { DEFAULT: '#b4553e', soft: '#f8e9e3' },
        pond: { DEFAULT: '#42706a', soft: '#e6f0ee' },
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Hiragino Sans GB"', '"Source Han Sans SC"', '"Noto Sans CJK SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', '"Songti SC"', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
