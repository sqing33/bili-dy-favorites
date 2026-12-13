export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF3E2',
        'cream-deep': '#F3E6CE',
        paper: '#FFFBF1',
        ink: '#141414',
        'ink-soft': '#4C4540',
        'ink-mute': '#8B8078',
        pink: '#FF3D7F',
        blue: '#2C5FD4',
        yellow: '#FFC93C',
        mint: '#6FD8B0',
        'pink-soft': '#FFD9E6',
        'blue-soft': '#DCE5FF',
        'yellow-soft': '#FFEEC2',
        'mint-soft': '#D9F5E9',
      },
      opacity: { 8: '0.08', 12: '0.12', 15: '0.15', 18: '0.18', 22: '0.22', 35: '0.35', 45: '0.45', 55: '0.55', 65: '0.65', 85: '0.85' },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      boxShadow: {
        slab: '6px 6px 0 0 #141414',
        'slab-sm': '3px 3px 0 0 #141414',
        'slab-lg': '9px 9px 0 0 #141414',
        'slab-pink': '6px 6px 0 0 #FF3D7F',
      },
      borderRadius: { slab: '20px' },
      keyframes: {
        pop: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        bob: { '0%,100%': { transform: 'translateY(0) rotate(-2deg)' }, '50%': { transform: 'translateY(-5px) rotate(2deg)' } },
        tick: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.35' } },
      },
      animation: {
        pop: 'pop .26s cubic-bezier(.2,.8,.3,1) both',
        bob: 'bob 3.6s ease-in-out infinite',
        tick: 'tick 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
