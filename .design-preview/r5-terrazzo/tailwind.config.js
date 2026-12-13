export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f6f0e4',
        cream: '#fffdf8',
        sand: '#fbf5e8',
        ink: '#33415c',
        body: '#5d574e',
        mute: '#7c7568',
        line: '#e9dfcd',
        line2: '#f2e9da',
        coral: { DEFAULT: '#e08a72', deep: '#b95f45', soft: '#f9e4db', tint: '#fdf1ec' },
        sage: { DEFAULT: '#93b3a1', deep: '#5c7f6c', soft: '#e6efe8' },
        ochre: { DEFAULT: '#e3b23c', deep: '#8f6a12', soft: '#f8ecd0' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', '"Noto Sans CJK SC"', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', '"Songti SC"', 'SimSun', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        slab: 'inset 0 1px 0 rgba(255,255,255,.86), 0 1px 2px rgba(101,80,52,.04), 0 18px 38px -22px rgba(101,80,52,.30)',
        'slab-hover': 'inset 0 1px 0 rgba(255,255,255,.9), 0 3px 6px rgba(101,80,52,.05), 0 30px 54px -26px rgba(101,80,52,.36)',
        pip: '0 1px 2px rgba(101,80,52,.12), 0 8px 16px -10px rgba(101,80,52,.35)',
        well: 'inset 0 1px 3px rgba(101,80,52,.07)',
      },
      borderRadius: {
        slab: '26px',
        slab2: '20px',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        breathe: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '.45' },
        },
        sheen: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        rise: 'rise .42s cubic-bezier(.22,.8,.3,1) both',
        floaty: 'floaty 6s ease-in-out infinite',
        breathe: 'breathe 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
