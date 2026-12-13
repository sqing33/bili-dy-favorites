/* M1 · Bento × 瑞士国际主义网格（Swiss / International Typographic Style）
   规则：零圆角、零阴影、全无衬线、单一信号红。 */
const NONE = { none: '0', sm: '0', DEFAULT: '0', md: '0', lg: '0', xl: '0', '2xl': '0', '3xl': '0', full: '0' }
const FLAT = { none: 'none', sm: 'none', DEFAULT: 'none', md: 'none', lg: 'none', xl: 'none', '2xl': 'none', inner: 'none' }

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Helvetica Neue', 'Helvetica', 'Arial', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        paper: '#ffffff',
        ink: { DEFAULT: '#111111', soft: '#6b6b6b', mute: '#9a9a9a' },
        line: { DEFAULT: '#e6e6e6', hard: '#111111' },
        accent: { DEFAULT: '#e0301e', deep: '#b3251a' },
        ghost: '#f2f2f2',
      },
      borderColor: { DEFAULT: '#e6e6e6' },
      borderRadius: NONE,
      boxShadow: FLAT,
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.22' } },
        stripe: { '0%': { backgroundPosition: '0 0' }, '100%': { backgroundPosition: '14px 0' } },
        sweep: { '0%': { transform: 'scaleX(0)', transformOrigin: 'left' }, '100%': { transform: 'scaleX(1)', transformOrigin: 'left' } },
      },
      animation: {
        rise: 'rise .32s cubic-bezier(.2,.7,.3,1) both',
        blink: 'blink 1.5s ease-in-out infinite',
        stripe: 'stripe .7s linear infinite',
        sweep: 'sweep .7s cubic-bezier(.2,.7,.3,1) both',
      },
    },
  },
  plugins: [],
}
