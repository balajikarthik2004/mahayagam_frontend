import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

/** The booking service on this computer. A hosted site sets VITE_API_BASE instead. */
const proxy = {
  '/api': {
    target: process.env.API_TARGET ?? 'http://localhost:8080',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api/, '/public'),
  },
}

export default defineConfig({
  server: { proxy },
  preview: { proxy },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        // the awards page: plain HTML, with its script, styles and pictures in `public/awards`
        awards: fileURLToPath(new URL('./awards/index.html', import.meta.url)),
      },
    },
    // Three.js is loaded on demand in a chunk of its own and is about 700 kB.
    chunkSizeWarningLimit: 750,
  },
})
