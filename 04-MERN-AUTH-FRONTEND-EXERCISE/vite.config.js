import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Your Render URL, with no slash at the end. Change it in vercel.json too.
const BACKEND = 'https://mern-fsd-2.onrender.com'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
