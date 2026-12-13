/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  safelist: [
    'sign-card', 'sign-card-lift', 'sign-field', 'neon-title', 'neon-title-cyan',
    'neon-mark', 'page-in', 'open-flicker', 'lamp-flicker', 'sign-thumb',
    'nav-on', 'sign-row', 'tube-pink', 'tube-cyan', 'tube-amber',
  ],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#0b0b12',
          900: '#101018',
          850: '#14141f',
          800: '#171722',
          750: '#1a1a27',
          700: '#1d1d2a',
        },
        frost: {
          100: '#f0f1f7',
          200: '#d8d8e2',
          300: '#b9bacb',
          400: '#9a9bb0',
          500: '#7b7c92',
          600: '#5e5f75',
          700: '#424356',
        },
        neon: {
          pink: '#ff5fa2',
          cyan: '#4de1ff',
          amber: '#ffcf5c',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"SF Pro SC"', '"PingFang SC"',
          '"Hiragino Sans GB"', '"Microsoft YaHei"', '"Noto Sans CJK SC"', 'sans-serif',
        ],
        mono: ['"SFMono-Regular"', 'Menlo', 'Consolas', '"Liberation Mono"', 'monospace'],
      },
      borderRadius: {
        sign: '12px',
      },
      boxShadow: {
        'sign-card': 'inset 0 0 0 1px rgba(216,216,226,.07), inset 0 1px 0 rgba(255,255,255,.05), 0 24px 48px -36px #000',
      },
    },
  },
  plugins: [],
}
