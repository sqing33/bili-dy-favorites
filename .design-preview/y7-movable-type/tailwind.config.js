export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /* 印刷台面：中性偏冷的浅灰，不是纸也不是木头 */
        bench: '#e5e3de',

        /* 印品：暖白纸 */
        sheet: { DEFAULT: '#fbf8f2', band: '#f4efe4', deep: '#efe8da', edge: '#e2dacb' },

        /* 正文墨色（偏冷的黑，不是纯黑） */
        ink: { DEFAULT: '#22222a', soft: '#45454e', mute: '#5b5b64' },

        /* 铅：材质色 */
        lead: {
          DEFAULT: '#4a4a52',
          deep: '#3a3a42',
          dark: '#2e2e35',
          tray: '#3d3d46',
          hi: '#d2d2da',
          line: '#cfcfd6',
          soft: '#eeedf1',
        },

        /* 朱墨：唯一强调色 */
        verm: { DEFAULT: '#8a3a2a', hi: '#a04a37', deep: '#6b2b1e', soft: '#f7ece8', line: '#e3c6bd' },

        /* 另外两色只做「不同的墨」，低饱和 */
        moss: { DEFAULT: '#4d6152', soft: '#ecf0ec', line: '#cfd9d0' },
        ochre: { DEFAULT: '#7a5d1e', soft: '#f6f0e2', line: '#e2d5b4' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'serif'],
      },
      boxShadow: {
        sheet: 'inset 0 0 0 1px rgba(74,74,82,.11), inset 0 1px 0 rgba(255,255,255,.85), 0 1px 1px rgba(40,38,44,.05), 0 8px 18px -14px rgba(40,38,44,.45)',
        plate: 'inset 0 0 0 1px rgba(255,255,255,.07), inset 0 2px 6px rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.32)',
        lift: '0 2px 4px rgba(40,38,44,.07), 0 14px 26px -18px rgba(40,38,44,.5)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(7px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        inked: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.62' },
        },
      },
      animation: {
        rise: 'rise .34s cubic-bezier(.2,.7,.2,1) both',
        inked: 'inked 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
