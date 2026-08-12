import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: {
    proxy: {
      // In dev, proxy all /api and /auth calls to Django
      // '/api':  { target: 'http://localhost:8000', changeOrigin: true },
      // '/auth': { target: 'http://localhost:8000', changeOrigin: true },
      '/api':          { target: 'http://localhost:8000', changeOrigin: true },
      '/auth/github':  { target: 'http://localhost:8000', changeOrigin: true },
      '/auth/me':      { target: 'http://localhost:8000', changeOrigin: true },
      '/auth/refresh': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
})
