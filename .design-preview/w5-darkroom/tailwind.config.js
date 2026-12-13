export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        room: {
          DEFAULT: '#0b0b0b',
          deep: '#070707',
          panel: '#111111',
          card: '#161616',
          soft: '#1c1c1c',
          line: '#2a2a2a',
          hair: '#383838',
        },
        paper: {
          DEFAULT: '#f2efe9',
          deep: '#e9e4da',
          dim: '#ddd6c9',
          line: '#cfc7b8',
          white: '#fbfaf6',
        },
        ink: {
          DEFAULT: '#1c1b19',
          soft: '#3c3933',
          mute: '#6c665c',
          faint: '#9a9386',
        },
        cream: '#eae5db',
        bone: '#c9c2b5',
        ash: '#938c7f',
        safelight: {
          DEFAULT: '#c0392b',
          bright: '#e05a4e',
          deep: '#8f2a1f',
          dim: '#5c1c15',
          wash: '#2a1310',
        },
        silver: {
          100: '#d8d8d8',
          300: '#b8b8b8',
          500: '#8a8a8a',
          700: '#4a4a4a',
          900: '#2a2a2a',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"PingFang SC"',
          '"Hiragino Sans GB"', '"Noto Sans CJK SC"', '"Microsoft YaHei"', 'sans-serif',
        ],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', '"Noto Sans Mono CJK SC"', 'monospace'],
        hand: ['"Kaiti SC"', 'STKaiti', 'KaiTi', '"Noto Serif CJK SC"', '"Source Han Serif SC"', 'serif'],
      },
      boxShadow: {
        print: 'inset 0 1px 0 rgba(255,255,255,.55), 0 18px 40px -24px rgba(0,0,0,.95)',
        lift: 'inset 0 1px 0 rgba(255,255,255,.6), 0 30px 55px -24px rgba(0,0,0,1)',
        film: 'inset 0 0 0 1px rgba(255,255,255,.08), 0 12px 28px -22px rgba(0,0,0,.9)',
        glow: '0 0 0 1px rgba(224,90,78,.22), 0 0 36px -6px rgba(192,57,43,.38)',
        innerhair: 'inset 0 0 0 1px rgba(28,27,25,.14)',
        photomat: '0 1px 2px rgba(0,0,0,.28), 0 10px 22px -12px rgba(0,0,0,.5)',
      },
      keyframes: {
        'page-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'safe-flicker': {
          '0%, 100%': { opacity: '0.9' },
          '42%': { opacity: '0.72' },
          '48%': { opacity: '1' },
          '76%': { opacity: '0.82' },
        },
      },
      animation: {
        'page-in': 'page-in .28s ease-out both',
        'safe-flicker': 'safe-flicker 5.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
