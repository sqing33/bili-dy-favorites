export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        board: {
          950: '#0d0f12',
          900: '#14171b',
          850: '#171b1f',
          800: '#1b1f24',
          750: '#22272d',
          700: '#2a3037',
          600: '#394049',
        },
        bone: {
          DEFAULT: '#f2efe6',
          soft: '#cfccc3',
          mute: '#9b988f',
          faint: '#85837b',
        },
        amber: {
          DEFAULT: '#f0b44a',
          dim: '#b5812f',
          soft: 'rgba(240,180,74,0.12)',
          line: 'rgba(240,180,74,0.38)',
        },
        steel: {
          DEFAULT: '#3d7ea6',
          light: '#83b6d3',
          soft: 'rgba(61,126,166,0.14)',
          line: 'rgba(61,126,166,0.40)',
        },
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
