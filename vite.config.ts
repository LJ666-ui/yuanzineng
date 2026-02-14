import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Pathology QA System',
        short_name: 'PathQA',
        description: 'Professional Pathology Knowledge Question Answering System',
        theme_color: '#ffffff',
        icons: [
          {
            src: 'pwa-192x192.png', // 请确保 public 目录下有这些图标
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api/siliconflow': {
        target: 'https://api.siliconflow.cn/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/siliconflow/, '')
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
