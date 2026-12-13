export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#141414',
        paper: '#fffdf6',
        cream: '#fbf1da',
        red: '#e63946',
        'red-deep': '#c02233',
        sun: '#ffd23f',
        'sun-deep': '#f0b90b',
        sky: '#2a6fdb',
        'sky-deep': '#1b4fa8',
        soft: '#3f3a33',
        mute: '#6f675b',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        display: ['"Arial Black"', 'Arial', 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Menlo', 'Consolas', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      boxShadow: {
        pop: '6px 6px 0 #141414',
        'pop-sm': '3px 3px 0 #141414',
        'pop-md': '4px 4px 0 #141414',
        'pop-lg': '9px 9px 0 #141414',
      },
      borderRadius: {
        pop: '10px',
      },
      keyframes: {
        'pop-in': { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'pop-wobble': { '0%,100%': { transform: 'rotate(-2deg)' }, '50%': { transform: 'rotate(2deg)' } },
      },
      animation: {
        'pop-in': 'pop-in .3s ease-out both',
        'pop-wobble': 'pop-wobble 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
