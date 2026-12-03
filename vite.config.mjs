import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const DAY = 60 * 60 * 24
// GitHub Pages serves the app under /<repo>/; the deploy workflow sets BASE_PATH.
const base = process.env.BASE_PATH || '/'

// https://vitejs.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    // Installable app that opens offline: the app files are precached,
    // card data and images are cached as they are used.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['yugioh.ico', 'apple-touch-icon.png', 'card_back.jpg', 'demo.ydk'],
      manifest: {
        name: 'Yu-Gi-Oh! Deck Builder',
        short_name: 'Deck Builder',
        description: 'Build, test and share Yu-Gi-Oh! decks.',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,ttf,woff2,ydk}'],
        navigateFallback: `${base}index.html`,
        runtimeCaching: [
          {
            // Card search and deck loading: fresh data online, last answer offline.
            urlPattern: ({ url }) => url.hostname === 'db.ygoprodeck.com',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'card-data',
              networkTimeoutSeconds: 6,
              expiration: { maxEntries: 400, maxAgeSeconds: 7 * DAY },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // Card images never change. They come without CORS (opaque
            // responses), which browsers count as large in the storage
            // quota, so the cache is kept small and dropped if full.
            urlPattern: ({ url }) => url.hostname === 'images.ygoprodeck.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'card-images',
              expiration: { maxEntries: 250, maxAgeSeconds: 60 * DAY, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.js'],
  },
})
