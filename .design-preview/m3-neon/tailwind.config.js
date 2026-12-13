export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        night: '#0a0c11',
        panel: { DEFAULT: '#10141c', hi: '#161b25' },
        edge: { DEFAULT: '#1e2531', hi: '#2b3444' },
        ink: { DEFAULT: '#e8eef7', soft: '#8b97a8', mute: '#5b6675' },
        cyan: { DEFAULT: '#22d3ee', soft: 'rgba(34,211,238,.12)', line: 'rgba(34,211,238,.30)' },
        magenta: { DEFAULT: '#f472b6', soft: 'rgba(244,114,182,.12)', line: 'rgba(244,114,182,.30)' },
        ok: '#34d399',
        warn: '#fbbf24',
        fail: '#fb7185',
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(34,211,238,.35), 0 10px 34px -14px rgba(34,211,238,.45)',
        'neon-sm': '0 0 0 1px rgba(34,211,238,.28), 0 0 20px -8px rgba(34,211,238,.60)',
        'neon-mg': '0 0 0 1px rgba(244,114,182,.30), 0 0 20px -8px rgba(244,114,182,.55)',
        'neon-btn': '0 0 0 1px rgba(34,211,238,.50), 0 0 24px -6px rgba(34,211,238,.80)',
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
        sweep: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(220%)' } },
      },
      animation: {
        rise: 'rise .34s ease both',
        sweep: 'sweep 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
