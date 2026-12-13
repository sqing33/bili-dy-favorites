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
        /* 底：奶油纸面；面：纯白卡；字：纯墨黑（正文永远纯黑） */
        paper: '#fdf3d8',
        ink: { DEFAULT: '#0a0a0a' },
        /* 四个跳色只做块面填充 / 标签底色 */
        pop: { yellow: '#ffd23f', blue: '#3b82f6', pink: '#ff5d8f', green: '#4ade80' },
      },
      borderWidth: { '3': '3px', '5': '5px' },
      boxShadow: {
        /* signature：硬投影，零模糊 */
        hard: '5px 5px 0 #0a0a0a',
        'hard-sm': '3px 3px 0 #0a0a0a',
        'hard-xs': '2px 2px 0 #0a0a0a',
        press: '2px 2px 0 #0a0a0a',
      },
      keyframes: {
        popin: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.2' } },
      },
      animation: {
        popin: 'popin .2s ease-out',
        blink: 'blink 1.2s steps(2,end) infinite',
      },
    },
  },
  plugins: [],
}
