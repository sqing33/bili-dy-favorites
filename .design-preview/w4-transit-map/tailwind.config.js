export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        canvas: '#fafafa',
        ink: { DEFAULT: '#171717', soft: '#3f3f3f', mute: '#737373' },
        hair: '#e4e1da',
        stop: { red: '#e4572e', blue: '#2f6fd0', green: '#2a9d8f', yellow: '#e9c46a', purple: '#7b5ea7' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,23,23,.04)',
        lift: '0 12px 30px -16px rgba(23,23,23,.28), 0 2px 4px rgba(23,23,23,.04)',
      },
      keyframes: {
        pagein: { '0%': { opacity: '0', transform: 'translateY(4px)' }, '100%': { opacity: '1', transform: 'none' } },
        ping2: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.45' } },
      },
      animation: {
        pagein: 'pagein .35s ease-out both',
        ping2: 'ping2 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
