export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        night: '#0a0a0c',
        carbon: { 900: '#0d0d11', 800: '#101015', 700: '#14141a', 600: '#191920', 500: '#1e1e26' },
        line: { DEFAULT: '#26262e', hi: '#363640', lo: '#1c1c23' },
        chrome: { 50: '#f7f7fb', 100: '#e8e8ee', 200: '#d6d6df', 300: '#b9b9c6', 400: '#9a9aa6', 500: '#7a7a86', 600: '#5b5b66' },
        ink: { DEFAULT: '#ececf2', soft: '#b9b9c6', mute: '#90909c', faint: '#70707b' },
        iris: { violet: '#b9a8e8', cyan: '#a8d8e8', rose: '#e8b3c4' },
        ok: '#86c9a3',
        warn: '#d9c189',
        fail: '#dfa0b0',
      },
      boxShadow: {
        bead: 'inset 0 0 0 1px rgba(247,247,251,.25), 0 1px 2px rgba(0,0,0,.7)',
        plate: 'inset 0 1px 0 rgba(247,247,251,.05), 0 24px 48px -32px rgba(0,0,0,.9)',
      },
      keyframes: {
        'flow-a': {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(34px, -18px) scale(1.05)' },
        },
        'flow-b': {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(-46px, 20px) scale(0.95)' },
        },
        'flow-c': {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(28px, 24px) scale(1.16)' },
        },
        'flow-d': {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(-26px, -30px) scale(1.12)' },
        },
        'pool-drift': {
          '0%, 100%': { transform: 'translateX(-50%) translateY(-50%) scale(1, 1)' },
          '50%': { transform: 'translateX(-50%) translateY(-53%) scale(1.07, 0.94)' },
        },
        'bar-flow': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.45' },
        },
      },
      animation: {
        'flow-a': 'flow-a 17s ease-in-out infinite',
        'flow-b': 'flow-b 21s ease-in-out infinite',
        'flow-c': 'flow-c 26s ease-in-out infinite',
        'flow-d': 'flow-d 23s ease-in-out infinite',
        'pool-drift': 'pool-drift 14s ease-in-out infinite',
        'bar-flow': 'bar-flow 3.2s linear infinite',
        rise: 'rise .4s ease both',
        'soft-pulse': 'soft-pulse 1.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
