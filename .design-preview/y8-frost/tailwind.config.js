export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      colors: {
        /* 冰蓝：唯一强调色。DEFAULT 用于描边/大数字/装饰；
           deep 用于小号强调文字与主按钮底（保证 ≥4.5:1） */
        ice: {
          DEFAULT: '#4a7fa8',
          deep: '#35617f',
          dark: '#2b4f6d',
          soft: '#e6f0f7',
          line: '#bcd6e6',
          pale: '#f2f8fc',
        },
        /* 冷玻璃 */
        frost: { DEFAULT: '#fbfdfe', deep: '#eef5f9', edge: '#d7e6f0' },
        /* 中性冷灰文字：mute 在最深的卡片底色上仍 ≥4.7:1 */
        ink: { DEFAULT: '#16242f', soft: '#3a4c5b', mute: '#4a6076' },
        bili: { DEFAULT: '#2b6a88', soft: '#e8f1f6', line: '#c3d9e6' },
        dy: { DEFAULT: '#4f6396', soft: '#eceff7', line: '#ccd3e8' },
        /* 归纳三组：三种冷调 */
        grp: {
          a: '#3d6b91', aSoft: '#e9f2f8', aLine: '#c6dcea',
          b: '#2a6f68', bSoft: '#e7f3f1', bLine: '#bfdcd8',
          c: '#4f6396', cSoft: '#eceff7', cLine: '#ccd3e8',
        },
        st: { ok: '#2a6f68', run: '#3d6b91', fail: '#8f4742' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(30,60,85,.05), 0 12px 26px -20px rgba(30,60,85,.45)',
        lift: '0 2px 4px rgba(30,60,85,.06), 0 20px 38px -22px rgba(30,60,85,.5)',
        ring: 'inset 0 0 0 1px rgba(122,163,192,.35)',
      },
      keyframes: {
        drift: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-6px) rotate(2.5deg)' },
        },
        glint: {
          '0%, 100%': { opacity: '.28' },
          '50%': { opacity: '.62' },
        },
      },
      animation: {
        drift: 'drift 18s ease-in-out infinite',
        glint: 'glint 9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
