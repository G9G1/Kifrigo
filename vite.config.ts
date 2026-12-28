import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icone.svg', 'apple-touch-icon.png'],
    manifest: {
      name: 'Kifrigo', short_name: 'Kifrigo', lang: 'fr', dir: 'ltr',
      description: 'Des recettes réalisables avec ce que tu as dans la cuisine.',
      start_url: './', scope: './', display: 'standalone',
      background_color: '#a9d3df', theme_color: '#a9d3df', categories: ['food', 'lifestyle'],
      icons: [
        { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icone-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      runtimeCaching: [{
        urlPattern: /^https:\/\/upload\.wikimedia\.org\//, handler: 'CacheFirst',
        options: { cacheName: 'photos', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 180 } },
      }],
    },
  })],
})
