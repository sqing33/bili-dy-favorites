export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /* 卡座机身：拉丝铝 + 石墨面板（中性冷灰，避开 W6 的暖牛皮纸） */
        shell: { DEFAULT: '#d9d8d2', deep: '#c6c4bc', hi: '#eeece6' },
        panel: { DEFAULT: '#3a3c40', deep: '#25272a', edge: '#4c4f54', line: '#55585e' },
        /* 磁带盒标签纸：暖白印刷纸 */
        label: { DEFAULT: '#f8f6ef', band: '#ece8dc', deep: '#e2ddcd', rule: '#d5cfc0' },
        /* 正文墨色 */
        ink: { DEFAULT: '#1b1c1e', soft: '#3c3f43', mute: '#565a60' },
        /* 唯一强调色：卡座指示灯琥珀橙 */
        amber: {
          DEFAULT: '#c2571a', /* 指示灯 / 走带色（不承载文字） */
          deep: '#a64714',    /* 浅底上的琥珀文字（≥4.5:1） */
          btn: '#b04c14',     /* 主按钮底色，白字 ≥5:1 */
          hi: '#f0a668',      /* 深底上的琥珀文字（≥6:1） */
          soft: '#f7e7da',
          line: '#e3b795',
        },
        /* 电平表三段（只做仪表，不做正文色） */
        lvl: { green: '#3f8f4f', yellow: '#d6a01a', red: '#c8351f' },
        /* 平台标识：两段都保持深色，保证小标签 ≥3:1 */
        plat: { bili: '#9d174d', dy: '#8f1d2e' },
        steel: { DEFAULT: '#8e9096', hi: '#e6e5e0', dark: '#5a5c60' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      boxShadow: {
        case: 'inset 0 0 0 1px rgba(27,28,30,.20), 0 1px 0 rgba(255,255,255,.55) inset, 0 6px 14px -12px rgba(27,28,30,.55)',
        lift: 'inset 0 0 0 1px rgba(27,28,30,.30), 0 1px 0 rgba(255,255,255,.6) inset, 0 14px 26px -18px rgba(27,28,30,.65)',
        well: 'inset 0 1px 3px rgba(0,0,0,.55), inset 0 -1px 0 rgba(255,255,255,.10)',
        key: '0 1px 0 rgba(255,255,255,.35) inset, 0 2px 3px -2px rgba(0,0,0,.6), 0 1px 0 rgba(0,0,0,.45)',
        keyDown: 'inset 0 2px 4px rgba(0,0,0,.65), inset 0 -1px 0 rgba(255,255,255,.08)',
      },
      keyframes: {
        reel: { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
        needle: {
          '0%,100%': { transform: 'rotate(-13deg)' },
          '35%': { transform: 'rotate(9deg)' },
          '62%': { transform: 'rotate(-4deg)' },
        },
        'lamp-blink': { '0%,72%,100%': { opacity: '1' }, '86%': { opacity: '.35' } },
        'vumeter': {
          '0%,100%': { transform: 'scaleY(.42)' },
          '28%': { transform: 'scaleY(1)' },
          '55%': { transform: 'scaleY(.66)' },
          '78%': { transform: 'scaleY(.88)' },
        },
        'tape-run': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(320%)' } },
      },
      animation: {
        'reel-slow': 'reel 9s linear infinite',
        'reel-fast': 'reel 3.6s linear infinite',
        needle: 'needle 5.2s ease-in-out infinite',
        'lamp-blink': 'lamp-blink 3.2s ease-in-out infinite',
        'tape-run': 'tape-run 3.4s linear infinite',
      },
    },
  },
  plugins: [],
}
