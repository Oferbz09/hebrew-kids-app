import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png', 'audio/manifest.json'],
      manifest: {
        name: 'לומדים עם פופה',
        short_name: 'פופה',
        description: 'לימוד קריאה וכתיבה לכיתה א׳ – אותיות, ניקוד, סיפורים ומשחקים',
        lang: 'he',
        dir: 'rtl',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        background_color: '#fff4e6',
        theme_color: '#8e7dff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,webp,woff2,json}'] },
    }),
  ],
});
