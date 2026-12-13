export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  safelist: [
    'tag-indigo', 'tag-ochre', 'tag-sage', 'tag-rouge',
    'pigment-indigo', 'pigment-ochre', 'pigment-sage', 'pigment-rouge',
    'text-indigo-ink', 'text-ochre-ink', 'text-sage-ink', 'text-rouge-ink',
    'bg-indigo-soft', 'bg-ochre-soft', 'bg-sage-soft', 'bg-rouge-soft',
    'border-indigo-ink', 'border-ochre-ink', 'border-sage-ink', 'border-rouge-ink',
    'wc-card', 'btn-brush', 'btn-quiet', 'wc-field', 'paint-track', 'paint-strip',
    'tag', 'tag-indigo', 'tag-ochre', 'tag-sage', 'tag-rouge',
    'btn-primary', 'btn-md', 'btn-sm', 'on', 'page-enter',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'SimSun', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        paper: { DEFAULT: '#fdfcf8', 2: '#faf7f0', 3: '#f4efe5' },
        ink: { DEFAULT: '#3a3a3a', soft: '#55524b', mute: '#797469', faint: '#9a9488' },
        line: { DEFAULT: '#d9d2c4', soft: '#e8e1d5' },
        indigo: { DEFAULT: '#4a6fa5', deep: '#35537d', soft: '#eef2f8', ink: '#395475' },
        ochre: { DEFAULT: '#c08a5a', deep: '#95623a', soft: '#f8f1e7', ink: '#8a5a32' },
        sage: { DEFAULT: '#8fa383', deep: '#66795c', soft: '#f0f3ed', ink: '#5e7052' },
        rouge: { DEFAULT: '#c98a8a', deep: '#a35f5f', soft: '#f9efef', ink: '#8d5151' },
      },
      boxShadow: {
        card: 'inset 0 0 0 1px rgba(58,58,58,.055), 0 1px 0 rgba(255,255,255,.65), 0 18px 34px -26px rgba(58,58,58,.34)',
        'card-hover': 'inset 0 0 0 1px rgba(58,58,58,.07), 0 2px 0 rgba(255,255,255,.7), 0 24px 40px -26px rgba(58,58,58,.42)',
        soft: '0 10px 28px -22px rgba(58,58,58,.35)',
        paper: 'inset 0 0 0 1px rgba(58,58,58,.06)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(7px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'pulse-soft': { '0%,100%': { opacity: '1', transform: 'scale(1)' }, '50%': { opacity: '.45', transform: 'scale(.8)' } },
        'paint-run': { '0%': { transform: 'translateX(-120%)' }, '100%': { transform: 'translateX(420%)' } },
        'bloom-in': { '0%': { opacity: '0', transform: 'scale(.96) rotate(-1deg)' }, '100%': { opacity: '1', transform: 'scale(1) rotate(0deg)' } },
      },
      animation: {
        'fade-up': 'fade-up .38s cubic-bezier(.2,.7,.3,1) both',
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
        'paint-run': 'paint-run 2.6s ease-in-out infinite',
        'bloom-in': 'bloom-in .45s ease-out both',
      },
    },
  },
  plugins: [],
}
