export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#2f2a22',
          soft: '#4a4134',
          mute: '#6a5d48',
          faint: '#8a7a60',
        },
        desk: '#c6b18b',
        kraft: '#d9c7a3',
        sheet: '#e6d7b8',
        label: '#f4ecd9',
        leaf: {
          900: '#3f4d36',
          700: '#5f6f4a',
          500: '#8a9a6b',
          300: '#aebc8f',
          soft: '#dfe5cf',
        },
        ochre: {
          DEFAULT: '#b08a4f',
          deep: '#7f5f2e',
          soft: '#ecdfc2',
        },
        seal: '#9c3b2e',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
    },
  },
  plugins: [],
}
