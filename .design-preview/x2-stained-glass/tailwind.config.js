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
        vault: {
          950: '#0c0e12',
          900: '#101216',
          850: '#14161c',
          800: '#191c24',
          750: '#1e222b',
          700: '#252a35',
          600: '#303642',
          500: '#3f4653',
        },
        lead: '#0a0b0e',
        ivory: '#efe9dc',
        soft: '#d2cbbc',
        mute: '#a8a092',
        faint: '#8b8578',
        ruby: { DEFAULT: '#8e2030', lit: '#d08b96', light: '#c76b79', deep: '#4b0f19' },
        sapphire: { DEFAULT: '#1f3f7a', lit: '#b7c8ea', light: '#7d9bd2', deep: '#122544' },
        emerald: { DEFAULT: '#1f5c46', lit: '#a8d2c2', light: '#6fb298', deep: '#0f3325' },
        amber: { DEFAULT: '#b8862f', lit: '#e2bd79', light: '#e3ba6e', deep: '#684714' },
        violet: { DEFAULT: '#4a2f6b', lit: '#c4b1de', light: '#a68bcb', deep: '#28163d' },
      },
    },
  },
  plugins: [],
}
