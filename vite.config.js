import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      '5173-ivlnwd5g908ga1r0zfka8-94364366.manusvm.computer',
      '5174-ivlnwd5g908ga1r0zfka8-94364366.manusvm.computer'
    ]
  }
})

