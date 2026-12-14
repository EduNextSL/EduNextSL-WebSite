import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      // `npm run dev`: send /api to a local EduNext SL backend (python manage.py runserver).
      proxy: { '/api': { target: env.VITE_DEV_BACKEND || 'http://localhost:8000', changeOrigin: true } },
    },
  }
})
