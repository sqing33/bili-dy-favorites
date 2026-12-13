export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        paper: { DEFAULT: '#f5efe2', lite: '#faf6ec', deep: '#efe7d6' },
        ink: { DEFAULT: '#23201c', soft: '#6f675c', mute: '#9a9186' },
        indigo: { DEFAULT: '#2b4c7e', soft: 'rgba(43,76,126,.08)', line: 'rgba(43,76,126,.26)' },
        seal: { DEFAULT: '#a8322d', soft: 'rgba(168,50,45,.08)', line: 'rgba(168,50,45,.26)' },
        bili: { DEFAULT: '#2b4c7e', soft: 'rgba(43,76,126,.07)', line: 'rgba(43,76,126,.22)' },
        dy: { DEFAULT: '#6f675c', soft: 'rgba(111,103,92,.08)', line: 'rgba(111,103,92,.26)' },
        rule: 'rgba(35,32,28,.14)',
      },
      borderRadius: { washi: '4px', chip: '3px' },
      boxShadow: {
        card: '0 1px 2px rgba(35,32,28,.05)',
        lift: '0 2px 8px rgba(35,32,28,.09)',
        seal: 'inset 0 0 0 1px rgba(250,246,236,.55), 0 1px 2px rgba(35,32,28,.12)',
      },
      keyframes: {
        'ink-pulse': { '0%,100%': { opacity: '.35', transform: 'scale(.8)' }, '50%': { opacity: '1', transform: 'scale(1)' } },
        'ink-rise': { '0%': { opacity: '0', transform: 'translateY(7px)' }, '100%': { opacity: '1', transform: 'none' } },
        'ink-breathe': { '0%,100%': { opacity: '.45' }, '50%': { opacity: '.9' } },
      },
      animation: {
        inkpulse: 'ink-pulse 1.9s ease-in-out infinite',
        inkrise: 'ink-rise .55s ease both',
        inkbreathe: 'ink-breathe 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
