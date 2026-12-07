import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Two build modes:
 *  - `npm run build`         → dist/ (PWA with service worker, for hosting)
 *  - `npm run build:single`  → ../hebrew-kids-app-release/hebrew-kids-app.html
 *                              one self-contained file (JS/CSS/fonts/images inlined, no SW),
 *                              opens by double-click via file://
 */
export default defineConfig(({ mode }) => {
  const single = mode === 'single';

  // In single-file mode drop links to files in /public (icons/manifest) – nothing external may be referenced.
  const stripPublicLinks: Plugin = {
    name: 'strip-public-links',
    transformIndexHtml: (html) => html.replace(/\s*<link rel="(icon|apple-touch-icon)"[^>]*>/g, ''),
  };

  return {
    base: './',
    define: { __SINGLE_FILE__: JSON.stringify(single) },
    publicDir: single ? false : 'public',
    build: single
      ? { outDir: '../hebrew-kids-app-release', emptyOutDir: false, assetsInlineLimit: 100_000_000, cssCodeSplit: false }
      : undefined,
    plugins: single
      ? [react(), stripPublicLinks, viteSingleFile({ removeViteModuleLoader: true })]
      : [
          react(),
          VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon-192.png', 'icon-512.png', 'audio/manifest.json'],
            manifest: {
              name: 'לומדים עם לולו',
              short_name: 'לולו',
              description: 'לימוד קריאה וכתיבה לכיתה א׳ – אותיות, ניקוד, סיפורים ומשחקים',
              lang: 'he',
              dir: 'rtl',
              display: 'standalone',
              orientation: 'any',
              start_url: './',
              background_color: '#fde6c8',
              theme_color: '#8b6ad6',
              icons: [
                { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,png,webp,woff2,json}'],
              // natural-voice recordings: cached as they are played (or all at once from the parent screen)
              runtimeCaching: [{ urlPattern: /\/audio\/.*\.mp3$/, handler: 'CacheFirst', options: { cacheName: 'audio-v1', rangeRequests: true } }],
            },
          }),
        ],
  };
});
