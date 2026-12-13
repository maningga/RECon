import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/RECon/',
  server: {
    proxy: {
      '/RECon/api/': {
        target: 'http://127.0.0.1:8000',
        rewrite: (path) => path.replace(/^\/RECon/, ''),
      },
    },
  },
})