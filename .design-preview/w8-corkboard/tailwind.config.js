/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cork: {
          50: '#f0dfc2',
          100: '#e2c79b',
          200: '#d2ab74',
          300: '#c09155',
          400: '#ab7b42',
          500: '#91672f',
          600: '#765021',
          deep: '#5e3f18',
        },
        paper: {
          DEFAULT: '#fbfaf5',
          warm: '#f7efdc',
          cream: '#f3e8d2',
          lined: '#f8f1dd',
          edge: '#e2d4b8',
        },
        kraft: {
          DEFAULT: '#d9b98c',
          light: '#e6cda4',
          dark: '#c4a071',
          deep: '#a98252',
        },
        ink: {
          DEFAULT: '#3a2b1a',
          soft: '#55422b',
          mute: '#7a6446',
          faint: '#806a49',
        },
        pin: {
          red: '#b23a2b',
          'red-deep': '#7c2c1e',
          blue: '#2f6389',
          green: '#3e7a4e',
          brass: '#8a6a2f',
        },
        wood: {
          DEFAULT: '#3d2916',
          light: '#4a321b',
          dark: '#2e1e0d',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"PingFang SC"',
          '"Hiragino Sans GB"', '"Noto Sans CJK SC"', '"Microsoft YaHei"', 'sans-serif',
        ],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'STSong', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        paper: '0 1px 1px rgba(58,38,14,.12), 0 10px 18px -12px rgba(58,38,14,.5)',
        polaroid: '0 2px 3px rgba(58,38,14,.14), 0 18px 30px -18px rgba(58,38,14,.55)',
        index: '0 1px 1px rgba(58,38,14,.1), 0 9px 16px -11px rgba(58,38,14,.45)',
        lift: '0 7px 12px -5px rgba(58,38,14,.22), 0 28px 44px -22px rgba(58,38,14,.6)',
      },
      keyframes: {
        pagein: {
          '0%': { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        pagein: 'pagein .28s ease-out both',
      },
    },
  },
  plugins: [],
}
