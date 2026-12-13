import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  cacheDir: './.vite-cache',
  server: { host: '0.0.0.0', port: 8151, allowedHosts: true, watch: null },
})
