import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy GRT Jewels images to bypass CORS
      '/grt-proxy': {
        target: 'https://media.grtjewels.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/grt-proxy/, ''),
        secure: false,
      }
    }
  }
})
