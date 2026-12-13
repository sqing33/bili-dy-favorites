/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#ece0c6',
          deep: '#e6d7b8',
          light: '#f4ead5',
          dim: '#efe3ca',
          dark: '#dccbaa',
        },
        ink: {
          DEFAULT: '#4a3826',
          soft: '#5c4936',
          mute: '#6f5c45',
          faint: '#8a765c',
        },
        rust: {
          DEFAULT: '#a4553f',
          deep: '#84412f',
          soft: '#e4cdbb',
        },
        verd: {
          DEFAULT: '#5f7f78',
          deep: '#4b6963',
          soft: '#d6dfd6',
        },
        gold: {
          DEFAULT: '#a98a4f',
          soft: '#e8dcc0',
        },
        line: '#c3ae8c',
      },
      fontFamily: {
        sans: ['PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'STSong', 'Georgia', 'serif'],
        chart: ['Georgia', '"Times New Roman"', '"Songti SC"', 'serif'],
      },
      boxShadow: {
        chart: '0 1px 0 rgba(74,56,38,.07), 0 18px 34px -28px rgba(74,56,38,.55), inset 0 0 26px rgba(169,138,79,.07)',
        charthover: '0 2px 0 rgba(74,56,38,.08), 0 24px 42px -28px rgba(74,56,38,.62), inset 0 0 30px rgba(169,138,79,.09)',
      },
      keyframes: {
        pagein: {
          '0%': { opacity: '0', transform: 'translateY(5px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        drift: {
          '0%, 100%': { transform: 'rotate(-1.5deg)' },
          '50%': { transform: 'rotate(1.5deg)' },
        },
      },
      animation: {
        pagein: 'pagein .26s ease-out both',
        drift: 'drift 9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
