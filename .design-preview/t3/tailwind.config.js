export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: '#E6E9E8',
        face: '#F7F8F6',
        face2: '#EDF1EF',
        shelf: '#D2D9D7',
        line: '#C2CAC9',
        line2: '#A6B1B0',
        ink: '#141A1D',
        soft: '#465055',
        mute: '#7A858A',
        sig: '#BE3A1B',
        sigdeep: '#8E2A12',
        sigsoft: '#F5E4DD',
        rail: '#151B1F',
        rail2: '#1E262B',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'SF Mono', 'Menlo', 'Consolas', 'monospace'],
        serif: ['Noto Serif CJK SC', 'Source Han Serif SC', 'Songti SC', 'serif'],
      },
      boxShadow: {
        plate: '2px 2px 0 #D2D9D7',
        plate2: '3px 3px 0 #C9D1CF',
      },
      keyframes: {
        sweep: { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
        rise: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.25' } },
        blip: { '0%,100%': { opacity: '.35' }, '50%': { opacity: '1' } },
      },
      animation: {
        sweep: 'sweep 16s linear infinite',
        rise: 'rise .34s cubic-bezier(.22,.7,.2,1) both',
        blink: 'blink 1.8s ease-in-out infinite',
        blip: 'blip 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
