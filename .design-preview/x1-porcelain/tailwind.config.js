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
        ink: { DEFAULT: '#22394d', soft: '#3a566d', mute: '#5c7387', faint: '#8ba1b4' },
        porcelain: { 50: '#fbfdfe', 100: '#f7f9fb', 200: '#eef4f8', 300: '#e3edf3', 400: '#d5e4ee', 500: '#c4d8e6' },
        cobalt: { 50: '#f1f6fb', 100: '#dfebf6', 200: '#c2d8ec', 300: '#9cbcdc', 400: '#6c99c4', 500: '#2f6fb0', 600: '#1e4f8f', 700: '#193f72', 800: '#14325a', 900: '#0f2744' },
        celadon: { 50: '#f4f8fa', 100: '#e9f1f5', 200: '#d5e5ee', 300: '#b6d0e0', 400: '#8fb4cf', 500: '#7299b4', 600: '#5a819c', 700: '#48677c' },
        cinnabar: { DEFAULT: '#b23a2a', soft: '#f8eeec', line: '#e7c9c4', deep: '#8f2a1d' },
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'halo-breathe': {
          '0%, 100%': { opacity: '.5' },
          '50%': { opacity: '.85' },
        },
        sheen: {
          '0%': { transform: 'translateX(-160%)' },
          '100%': { transform: 'translateX(560%)' },
        },
        grow: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
      },
      animation: {
        rise: 'rise .55s cubic-bezier(.2,.7,.25,1) both',
        'halo-breathe': 'halo-breathe 9s ease-in-out infinite',
        'task-sheen': 'sheen 3.2s linear infinite',
        grow: 'grow .9s cubic-bezier(.2,.7,.25,1) both',
      },
    },
  },
  plugins: [],
}
