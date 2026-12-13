export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        /* 纸：新闻纸底 + 略亮的卡面 */
        paper: '#f0e9dc',
        card: '#f6f1e7',
        /* 墨黑：正文与线条 */
        ink: { DEFAULT: '#1a1a1a', soft: '#3b3a37', mute: '#6f6a62' },
        /* 两色油墨 —— 叠印处颜色由 multiply 自己算，不手动调 */
        fluo: '#ff4f8b',
        riso: '#0f5fd6',
      },
      borderRadius: { riso: '2px' },
      boxShadow: {
        /* 极淡：纸面本身没有投影，只有套印错位时的「第二块版」 */
        sheet: '0 1px 0 rgba(26,26,26,.05)',
        plate: '2px 2px 0 rgba(255,79,139,.85)',
        'plate-lg': '3px 3px 0 rgba(255,79,139,.9)',
      },
      keyframes: {
        /* 套印错位：正在运行的任务标记轻微错位抖动 */
        plate: {
          '0%,100%': { transform: 'translate(0,0)' },
          '50%': { transform: 'translate(1.5px,1px)' },
        },
        /* 油墨滚过：进度条上的网点缓慢横移 */
        roll: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '4px 0' },
        },
      },
      animation: {
        plate: 'plate 1.6s steps(2,end) infinite',
        roll: 'roll 1.1s linear infinite',
      },
    },
  },
  plugins: [],
}
