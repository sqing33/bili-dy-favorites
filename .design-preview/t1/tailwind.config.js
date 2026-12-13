export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#F4F3EE', deep: '#EDEBE2', card: '#FBFAF5' },
        ink: { DEFAULT: '#1A1712', soft: '#494339', mute: '#8A8477', line: '#CFC9BC' },
        accent: { DEFAULT: '#B23B2A', soft: '#EBD9D2' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'SimSun', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        lift: '0 20px 34px -28px rgba(26,23,18,0.5)',
        press: 'inset 0 1px 2px rgba(26,23,18,0.12)',
      },
      keyframes: {
        pagein: {
          '0%': { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        breathe: {
          '0%,100%': { opacity: '0.35' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        pagein: 'pagein 320ms cubic-bezier(.2,.7,.3,1) both',
        breathe: 'breathe 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
