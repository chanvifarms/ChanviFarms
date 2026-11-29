import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      // /admin -> /admin/ so the proxied admin app (base '/admin/') resolves
      name: 'admin-trailing-slash',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/admin' || req.url.startsWith('/admin?')) {
            res.writeHead(302, { Location: req.url.replace('/admin', '/admin/') })
            return res.end()
          }
          next()
        })
      },
    },
  ],
  server: {
    port: 5173,
    strictPort: true,
    // Dev only: http://localhost:5173/admin serves the admin panel, which runs
    // as its own Vite app on 5174 with base '/admin/' (start it too).
    proxy: {
      '/admin': {
        target: 'http://localhost:5174',
        changeOrigin: true,
        ws: true,
      },
    },
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        // Long-term cacheable vendor chunks
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          vendor: ['axios', 'react-toastify', 'prop-types', 'date-fns'],
        },
      },
    },
  },
})
