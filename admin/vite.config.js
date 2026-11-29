import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Admin panel is served under /admin/ (e.g. http://localhost:5174/admin/)
  base: '/admin/',
  server: {
    port: 5174,
    strictPort: true,
  },
})
