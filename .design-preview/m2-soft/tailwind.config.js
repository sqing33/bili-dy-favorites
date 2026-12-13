/* M2 · Bento × 新拟态软 UI（Neumorphism / Soft UI）
   前提：页面底色 = 卡片底色 = #e8edf4，全部层级只靠双向光影。 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        /* 同一块材料 */
        base: '#e8edf4',
        /* 墨：正文一律 #2c3542，次级信息 #6b7688 */
        ink: { DEFAULT: '#2c3542', soft: '#6b7688', mute: '#7c8797', faint: '#bcc5d1' },
        /* 强调色：只给主按钮 / 当前导航 / 进度条 / 关键数字 */
        accent: { DEFAULT: '#0e7c86', deep: '#0a5f67', light: '#14949f' },
        bili: { DEFAULT: '#a83a6b' },
        dy: { DEFAULT: '#a8493a' },
        good: '#2f7d5d',
        warn: '#8a5a12',
        bad: '#a63a4e',
      },
      boxShadow: {
        /* 外凸 */
        raise: '6px 6px 14px #c8d0dc, -6px -6px 14px #ffffff',
        'raise-sm': '3px 3px 8px #c8d0dc, -3px -3px 8px #ffffff',
        'raise-xs': '2px 2px 5px #c8d0dc, -2px -2px 5px #ffffff',
        'raise-lg': '10px 10px 24px #c8d0dc, -10px -10px 24px #ffffff',
        /* 内凹 */
        press: 'inset 4px 4px 10px #c8d0dc, inset -4px -4px 10px #ffffff',
        'press-sm': 'inset 2px 2px 6px #c8d0dc, inset -2px -2px 6px #ffffff',
        groove: 'inset 2px 2px 6px #c3ccd9, inset -2px -2px 6px #ffffff',
        /* accent 实心件按下时陷进 accent 材料里 */
        'press-accent': 'inset 3px 3px 8px #0a5f67, inset -3px -3px 8px #149aa5',
      },
      borderRadius: {
        soft: '22px',
        hero: '28px',
        well: '18px',
        chip: '13px',
      },
      keyframes: {
        glow: {
          '0%,100%': { opacity: '.55', transform: 'translate3d(0,0,0) scale(1)' },
          '50%': { opacity: '.95', transform: 'translate3d(0,-10px,0) scale(1.05)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        glow: 'glow 10s ease-in-out infinite',
        rise: 'rise .45s cubic-bezier(.22,.8,.3,1) both',
      },
    },
  },
  plugins: [],
}
