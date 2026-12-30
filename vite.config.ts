import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    injectRegister: false, // fait par src/lib/version.ts
    includeAssets: ['logo.svg', 'logo-apple.png'],
    manifest: {
      name: 'Kifrigo', short_name: 'Kifrigo', lang: 'fr', dir: 'ltr',
      description: 'Des plats autour de ce que vous aimez, avec ce que vous avez.',
      start_url: './', scope: './', display: 'standalone',
      background_color: '#0e4b3a', theme_color: '#0e4b3a', categories: ['food', 'lifestyle'],
      shortcuts: [['Les courses', 'courses'], ['La semaine', 'semaine'], ['Ma cuisine', 'cuisine'], ['Ajouter une recette', 'ajouter']].map(([name, r]) => ({ name, url: `./#/${r}`, icons: [{ src: 'logo-192.png', sizes: '192x192', type: 'image/png' }] })),
      share_target: { action: './', method: 'GET', params: { title: 'titre', text: 'texte', url: 'url' } },
      icons: [
        { src: 'logo-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'logo-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'logo-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      skipWaiting: true, // la nouvelle version remplace l'ancienne sans attendre (indispensable avec injectRegister: false)
      clientsClaim: true,
      maximumFileSizeToCacheInBytes: 8_000_000,
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      importScripts: ['service.js'],
      runtimeCaching: [{
        urlPattern: /^https:\/\/(upload\.wikimedia\.org|images\.unsplash\.com)\//, handler: 'CacheFirst',
        options: { cacheName: 'photos', cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 1200, maxAgeSeconds: 60 * 60 * 24 * 180 } },
      }],
    },
  })],
})
