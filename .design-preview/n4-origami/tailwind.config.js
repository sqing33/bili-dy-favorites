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
        /* 底：冷白纸面；面：三个明度阶（折纸靠明度差分层，不靠描边） */
        sheet: '#eef1f6',
        face: { DEFAULT: '#ffffff', 2: '#f4f6fb', 3: '#e6ebf4' },
        crease: '#d5dce8',
        /* 强调色只用在：当前导航 / 主按钮 / 关键数字 / 引用标记 */
        accent: { DEFAULT: '#6c4bf4', deep: '#5333d6', soft: '#efeaff', line: '#d8cffc' },
        /* 两块辅面：薄荷 / 蜜桃 */
        mint: { DEFAULT: '#b8f2e6', deep: '#2fae95', soft: '#e3f8f2', line: '#8fe0cd' },
        peach: { DEFAULT: '#ffd9c9', deep: '#e07a4f', soft: '#ffeee6', line: '#f8bda3' },
        ink: { DEFAULT: '#1e2233', soft: '#5c6478', mute: '#98a0b3' },
      },
      boxShadow: {
        /* 卡片一律用 filter: drop-shadow（跟随切角形状），这里只留给小件 */
        chip: '0 1px 2px rgba(30,34,51,.08)',
      },
      keyframes: {
        /* 页面切换：像一张纸被展开 */
        unfold: {
          '0%': { opacity: '0', transform: 'perspective(900px) rotateX(-5deg) translateY(10px)' },
          '100%': { opacity: '1', transform: 'perspective(900px) rotateX(0) translateY(0)' },
        },
        /* 运行中任务：折面呼吸 */
        foldpulse: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.28' } },
        /* 折角轻微掀动 */
        earfloat: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-3px)' } },
      },
      animation: {
        unfold: 'unfold .34s cubic-bezier(.22,.8,.3,1) both',
        foldpulse: 'foldpulse 1.4s ease-in-out infinite',
        earfloat: 'earfloat 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
