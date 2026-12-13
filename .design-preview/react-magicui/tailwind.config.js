export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['ui-sans-serif', '-apple-system', 'PingFang SC', 'sans-serif'] },
      keyframes: {
        shine: { '0%': { 'background-position': '0% 0%' }, '50%': { 'background-position': '100% 100%' }, '100%': { 'background-position': '0% 0%' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(calc(-100% - var(--gap)))' } },
        'marquee-vertical': { from: { transform: 'translateY(0)' }, to: { transform: 'translateY(calc(-100% - var(--gap)))' } },
        meteor: { '0%': { transform: 'rotate(var(--angle)) translateX(0)', opacity: 1 }, '70%': { opacity: 1 }, '100%': { transform: 'rotate(var(--angle)) translateX(-500px)', opacity: 0 } },
        'shiny-text': { '0%,90%,100%': { 'background-position': 'calc(-100% - var(--shiny-width)) 0' }, '30%,60%': { 'background-position': 'calc(100% + var(--shiny-width)) 0' } },
        'border-beam': { '100%': { 'offset-distance': '100%' } },
      },
      animation: {
        shine: 'shine var(--duration, 14s) infinite linear',
        marquee: 'marquee var(--duration, 40s) linear infinite',
        'marquee-vertical': 'marquee-vertical var(--duration, 40s) linear infinite',
        meteor: 'meteor 5s linear infinite',
        'shiny-text': 'shiny-text 8s infinite',
        'border-beam': 'border-beam calc(var(--duration, 6) * 1s) infinite linear',
      },
    },
  },
  plugins: [],
}
