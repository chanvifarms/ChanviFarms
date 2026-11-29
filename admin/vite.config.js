import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Where the admin panel lives:
  // - dev server: /admin/ (http://localhost:5174/admin/, proxied at localhost:5173/admin)
  // - standalone build (its own site, e.g. chanvifarmsstoreadmin.onrender.com): /
  // - bundled into the store build: ADMIN_BASE=/admin/ (set by frontend/scripts/build-admin.mjs)
  base: process.env.ADMIN_BASE || (command === 'serve' ? '/admin/' : '/'),
  server: {
    port: 5174,
    strictPort: true,
  },
}))
