export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  /* Tailwind v3 会把 @layer components 里源码中没出现过的类名整条删掉。
     材质修饰类一律在 JSX 里用字面量映射，这里再兜一层 safelist。 */
  safelist: [
    'chalk-frame', 'chalk-frame-ghost',
    'f-b', 'f-c',
    'tone-y', 'tone-b', 'tone-r', 'tone-soft',
    'chalk-card', 'is-link',
    'chalk-btn', 'btn-md', 'btn-sm', 'btn-primary',
    'chip', 'chip-bili', 'chip-dy',
    'tag', 'nav-btn', 'is-on',
    'chalk-tray', 'chalk-stick', 'stick-w', 'stick-y', 'stick-b', 'stick-r',
    'hatch', 'bar-fill', 'bar-chalk', 'bar-y', 'bar-b', 'bar-r',
    'page-in',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'sans-serif'],
        /* 标题：楷体栈；Linux 上回落到 Noto Serif CJK 保证截图里仍有笔锋 */
        kai: ['"Kaiti SC"', 'STKaiti', 'KaiTi', '"Noto Serif CJK SC"', '"Source Han Serif SC"', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        /* 黑板：墨绿底、略不均匀 */
        board: { DEFAULT: '#22312b', deep: '#1b2722', soft: '#263830' },
        /* 粉笔：主白 / 柔白 / 灰白 / 很淡的灰绿 */
        chalk: { DEFAULT: '#f3efe4', soft: '#d9dfd4', mute: '#a6b2a7', faint: '#7f8d83' },
        /* 三支彩粉笔，全站只用这三支 */
        chalky: { yellow: '#f2d98b', blue: '#9fc6e8', red: '#e8a1a1' },
        /* 木槽 */
        wood: { DEFAULT: '#8a6a4a', dark: '#6b4e33', light: '#a8835c' },
      },
      keyframes: {
        'page-in': {
          '0%': { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-dot': {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(0.8)' },
        },
      },
      animation: {
        'page-in': 'page-in .26s ease-out both',
        'pulse-dot': 'pulse-dot 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
