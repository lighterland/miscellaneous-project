import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  worker: { format: 'iife' },
  plugins: [tailwindcss(), VitePWA({
    registerType: 'prompt',
    manifest: { name: 'Akutoo', short_name: 'Akutoo', description: 'A simple photo guide for Higgsfield Soul ID, on your device.', start_url: './', scope: './', display: 'standalone', theme_color: '#F4F1FB', background_color: '#F4F1FB', icons: [192, 512].map(size => ({ src: `icons/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any' })) },
    workbox: {
      globPatterns: ['**/*.{html,js,css,png,webp,svg,woff2,mp3,wav}'],
      globIgnores: ['models/**', 'wasm/**', 'assets/worker-*.js', 'assets/hair-worker-*.js', 'assets/pose-worker-*.js'],
      maximumFileSizeToCacheInBytes: 20000000, cleanupOutdatedCaches: true, navigateFallback: 'index.html', clientsClaim: true,
      // The guide stays lightweight. Legacy analysis assets are cached only after use.
      runtimeCaching: [{
        urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/(?:models|wasm)\/|\/assets\/(?:worker|hair-worker|pose-worker)-[^/]+\.js$/.test(url.pathname),
        handler: 'CacheFirst', options: { cacheName: 'akutoo-analysis-on-demand-v1', cacheableResponse: { statuses: [200] } },
      }],
    },
  })],
  test: { include: ['tests/unit/**/*.test.ts'] },
});
