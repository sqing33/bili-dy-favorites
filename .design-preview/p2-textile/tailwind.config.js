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
        /* 布：亚麻底 / 帆布面 / 深布 */
        linen: '#e8e0d0',
        canvas: '#f2ece0',
        cloth: { DEFAULT: '#ddd2bd', deep: '#d3c7b0' },
        /* 墨：主 / 次 */
        ink: { DEFAULT: '#3a352c', soft: '#6d6555' },
        /* 缝线三色 */
        stitch: { r: '#b8543f', g: '#4a7c6f', y: '#c69a3a' },
        /* 布标 */
        tag: '#d9c9a8',
      },
      boxShadow: {
        cloth: '0 2px 6px rgba(58,53,44,.12)',
        lift: '0 7px 16px rgba(58,53,44,.16)',
      },
      borderRadius: { cloth: '5px' },
      /* 补齐非默认透明度刻度，避免 border-ink/12 之类修饰符不生成 CSS */
      opacity: {
        12: '.12', 15: '.15', 18: '.18', 22: '.22', 28: '.28',
        35: '.35', 45: '.45', 55: '.55', 65: '.65', 85: '.85',
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        sway: { '0%,100%': { transform: 'rotate(-1.6deg)' }, '50%': { transform: 'rotate(1.2deg)' } },
      },
      animation: {
        rise: 'rise .24s ease-out',
        sway: 'sway 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
