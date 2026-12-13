export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system','BlinkMacSystemFont','PingFang SC','Hiragino Sans GB','Microsoft YaHei','sans-serif'],
        mono: ['ui-monospace','SFMono-Regular','SF Mono','Menlo','Consolas','monospace'],
        serif: ['"Noto Serif CJK SC"','"Source Han Serif SC"','Songti SC','serif'],
      },
      colors: {
        steel: {
          25: '#f8fafb',
          50: '#f1f4f5',
          100: '#e8ecee',
          200: '#d9dfe1',
          300: '#c3ccce',
          400: '#a1adb1',
          500: '#7f8c91',
          600: '#616d72',
          700: '#4a5459',
          800: '#313a3e',
          900: '#1e2529',
        },
        ink: { DEFAULT: '#1e2529', soft: '#4c575c', mute: '#78858b' },
        accent: { DEFAULT: '#cf4a1a', deep: '#a53a12', light: '#e4693c' },
      },
      boxShadow: {
        plate: 'inset 0 1px 0 rgba(255,255,255,.9), inset 0 -1px 0 rgba(30,37,41,.1), 0 10px 20px -14px rgba(20,30,35,.6)',
        lift: '0 18px 26px -18px rgba(20,30,35,.85)',
        raised: 'inset 0 1px 0 rgba(255,255,255,.95), 0 2px 0 #b2bcbf, 0 4px 8px -5px rgba(20,30,35,.55)',
        sunken: 'inset 0 2px 5px rgba(30,37,41,.18), inset 0 -1px 0 rgba(255,255,255,.85)',
      },
      keyframes: {
        'plate-in': {
          '0%': { opacity: '0', transform: 'translateY(7px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'led': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.35' },
        },
        'needle': {
          '0%': { transform: 'rotate(-24deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
      },
      animation: {
        'plate-in': 'plate-in .34s cubic-bezier(.22,.7,.3,1) both',
        'led': 'led 2.2s ease-in-out infinite',
        'needle': 'needle .9s cubic-bezier(.2,.9,.25,1) both',
      },
    },
  },
  plugins: [],
}
