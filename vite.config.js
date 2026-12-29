import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// En développement, les appels /api sont redirigés vers le backend FastAPI (uvicorn sur le port 8000) :
// le navigateur voit une seule origine, comme en production derrière Nginx.
const proxy = { '/api': { target: 'http://localhost:8000', changeOrigin: true } }

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
  build: {
    chunkSizeWarningLimit: 1000,
  },
})
