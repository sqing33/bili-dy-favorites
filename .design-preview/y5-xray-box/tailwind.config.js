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
        /* 阅片室（灯箱外壳之外的环境） */
        room: '#10161a',
        /* 铝框 / 拉丝金属 */
        alu: { DEFAULT: '#9aa4a9', dark: '#5b656a', deep: '#454e53', lit: '#dce3e6' },
        /* 背光乳白面板 */
        panel: { DEFAULT: '#e7edef', deep: '#d2dcde' },
        /* 胶片：近黑片基 + 灰阶字 */
        film: { DEFAULT: '#0d1316', soft: '#151e22', line: '#1d262b', txt: '#dfe7ea', sub: '#c2ccd1', mute: '#a4b2b9' },
        /* 面板上的深色字 */
        ink: { DEFAULT: '#141b1e', soft: '#33424a', mute: '#4f5e65' },
        /* 阅片灯指示灯冷蓝 */
        beam: { DEFAULT: '#3a6b7a', deep: '#2b525e', lit: '#79b3c4' },
        /* 琥珀状态 */
        amber: { DEFAULT: '#d9963f', lit: '#e8b268' },
      },
      boxShadow: {
        frame: 'inset 0 1px 0 rgba(255,255,255,.5), inset 0 -1px 0 rgba(0,0,0,.5), 0 26px 60px -30px rgba(0,0,0,.95)',
        backlit: 'inset 0 0 0 1px rgba(255,255,255,.72), inset 0 3px 18px rgba(64,92,104,.18)',
      },
      keyframes: {
        sweep: { '0%': { transform: 'translateX(-160%)' }, '100%': { transform: 'translateX(420%)' } },
        lamp: { '0%,100%': { opacity: 1 }, '50%': { opacity: .34 } },
      },
      animation: {
        sweep: 'sweep 7.5s ease-in-out infinite',
        lamp: 'lamp 1.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
