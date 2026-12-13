export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['ui-sans-serif', '-apple-system', 'PingFang SC', 'sans-serif'] },
      colors: {
        action: { DEFAULT: 'var(--action)', soft: 'var(--action-soft)', line: 'var(--action-line)' },
        bili: { DEFAULT: 'var(--bili)', soft: 'var(--bili-soft)', line: 'var(--bili-line)' },
        dy: { DEFAULT: 'var(--dy)', soft: 'var(--dy-soft)', line: 'var(--dy-line)' },
        ok: { DEFAULT: 'var(--ok)', soft: 'var(--ok-soft)' },
        run: { DEFAULT: 'var(--run)', soft: 'var(--run-soft)' },
        bad: { DEFAULT: 'var(--bad)', soft: 'var(--bad-soft)' },
      },
    },
  },
  plugins: [],
}
