export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  /* Tailwind v3 会 tree-shake 掉 @layer components 里内容中未出现的类名。
     这里的修饰类一律写成字面量，仍再兜一层 safelist。 */
  safelist: [
    'tape-y', 'tape-b', 'tape-r',
    'ring-b', 'ring-p', 'ring-y',
    'mk-b', 'mk-r', 'mk-ink',
    'mk-tick-b', 'mk-tick-r', 'mk-tick-p',
    'on-grid', 'lift', 'on', 'f-b', 'f-c',
    'soft', 'red', 'dash',
    'btn-md', 'btn-sm', 'btn-primary',
    'plat-bili', 'plat-dy',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      colors: {
        /* 纸：米白方格纸；字：墨 / 铅笔 / 浅铅笔 */
        paper: '#fbfaf4',
        'paper-2': '#f5f2e6',
        grid: '#dfe6f0',
        ink: { DEFAULT: '#2f2f2f', soft: '#4f4f4f', mute: '#7a7a7a' },
        pencil: { DEFAULT: '#7a7a7a', light: '#b0b0b0', line: '#cfcbba' },
        /* 三支笔：荧光黄 / 马克蓝 / 马克红 */
        marker: { DEFAULT: '#ffe066', blue: '#4a90d9', red: '#e5533d' },
      },
      borderWidth: { '1.5': '1.5px' },
      boxShadow: {
        /* 纸片投影：柔和、低对比，像纸叠在纸上 */
        sheet: '0 1px 1px rgba(47,47,47,.04), 0 6px 14px -8px rgba(47,47,47,.22)',
        'sheet-lift': '0 2px 3px rgba(47,47,47,.06), 0 18px 30px -14px rgba(47,47,47,.32)',
        tape: '0 1px 2px rgba(47,47,47,.10)',
      },
      keyframes: {
        popin: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'pulse-soft': { '0%,100%': { opacity: '1', transform: 'scale(1)' }, '50%': { opacity: '.4', transform: 'scale(.78)' } },
        draw: { '0%': { strokeDashoffset: '340' }, '100%': { strokeDashoffset: '0' } },
      },
      animation: {
        popin: 'popin .22s ease-out',
        'pulse-soft': 'pulse-soft 1.5s ease-in-out infinite',
        draw: 'draw 1.4s ease-out forwards',
      },
    },
  },
  plugins: [],
}
