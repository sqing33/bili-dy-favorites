/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          950: '#070b1c',
          900: '#0b1026',
          850: '#0e132b',
          800: '#141a33',
          700: '#1c2444',
          600: '#273155',
        },
        gold: {
          DEFAULT: '#d4af6a',
          bright: '#eed49b',
          dim: '#9c8252',
          deep: '#6b5935',
        },
        starlight: '#eef2ff',
        mist: '#7fa7c9',
        ink: {
          DEFAULT: '#e9edf8',
          soft: '#c4cee3',
          mute: '#98a6c2',
          faint: '#8492ad',
        },
        mars: '#d08472',
      },
      fontFamily: {
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'Georgia', 'serif'],
        sans: ['"Noto Sans CJK SC"', '"Source Han Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        plate: 'inset 0 0 0 1px rgba(212,175,106,0.07), 0 18px 40px -28px rgba(0,0,0,0.9)',
        'gold-soft': '0 0 0 1px rgba(212,175,106,0.18), 0 0 28px -10px rgba(212,175,106,0.18)',
        'inner-gold': 'inset 0 0 0 1px rgba(212,175,106,0.14)',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '1' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(212,175,106,0.45)' },
          '70%': { boxShadow: '0 0 0 5px rgba(212,175,106,0)' },
        },
        drift: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
      },
      animation: {
        twinkle: 'twinkle 3.6s ease-in-out infinite',
        'pulse-gold': 'pulse-gold 2.6s ease-out infinite',
        drift: 'drift 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
