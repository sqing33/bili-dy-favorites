export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /* 面板烤漆：深墨绿 */
        panel: {
          DEFAULT: '#2f4f4f',
          hi: '#35595a',
          deep: '#243b3b',
          dark: '#1c2f2f',
          well: '#1b2e2e',
          edge: '#456b6b',
        },
        /* 铜：#8a6a3a 是材质本色；lit/text 是提亮后可用于线条与文字的档位 */
        copper: {
          DEFAULT: '#8a6a3a',
          hi: '#c99a4e',
          lit: '#d9a441',
          text: '#e8bd63',
          deep: '#5d4525',
        },
        /* ink = 深底上的浅色文字 */
        ink: {
          DEFAULT: '#e8e2d4',
          soft: '#c3ccc2',
          mute: '#b6c0b7',
          /* faint 在烤漆面板 #2f4f4f 上 ≥4.5:1，侧栏更深处更高 */
          faint: '#b0bcb2',
        },
        amber: { DEFAULT: '#f2b544', deep: '#a86a15' },
        bili: { DEFAULT: '#cfe0e6', line: 'rgba(150,190,205,.38)', soft: 'rgba(120,160,175,.14)' },
        dy: { DEFAULT: '#e8cfc9', line: 'rgba(205,150,135,.38)', soft: 'rgba(190,130,115,.14)' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans CJK SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'Liberation Mono', 'monospace'],
        serif: ['"Noto Serif CJK SC"', '"Source Han Serif SC"', 'Songti SC', 'STSong', 'serif'],
      },
      borderRadius: { plate: '4px' },
      keyframes: {
        'sb-rise': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'sb-rise': 'sb-rise .4s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
}
