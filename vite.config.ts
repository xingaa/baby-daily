import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/app-icon.svg',
        'icons/maskable-icon.svg',
        'icons/apple-touch-icon.svg'
      ],
      manifest: {
        name: '宝宝日常记录',
        short_name: '宝宝记录',
        description: '面向家庭的宝宝日常记录 PWA，支持喝奶、便便、辅食、户外和洗澡。',
        theme_color: '#fff9f4',
        background_color: '#fff9f4',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        shortcuts: [
          { name: '记录喝奶', short_name: '喝奶', url: '/?quick=feeding' },
          { name: '记录便便', short_name: '便便', url: '/?quick=poop' },
          { name: '查看趋势', short_name: '趋势', url: '/trends' }
        ],
        icons: [
          { src: '/icons/app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          {
            src: '/icons/maskable-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable'
          },
          {
            src: '/icons/apple-touch-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json,woff2}'],
        navigateFallback: 'index.html'
      },
      devOptions: {
        enabled: true
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
