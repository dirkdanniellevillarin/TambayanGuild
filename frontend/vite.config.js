import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

function offlineAppShell() {
  return {
    name: 'offline-app-shell',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((file) => file === 'index.html' || /\.(js|css|png|svg|woff2?)$/.test(file))
        .map((file) => `/${file}`)
      const precache = JSON.stringify([...new Set(['/', '/index.html', ...files])])
      const serviceWorker = `
        const CACHE_NAME = 'tambayan-app-shell-v1';
        const APP_FILES = ${precache};

        self.addEventListener('install', (event) => {
          event.waitUntil(
            caches.open(CACHE_NAME)
              .then((cache) => cache.addAll(APP_FILES))
              .then(() => self.skipWaiting())
          );
        });

        self.addEventListener('activate', (event) => {
          event.waitUntil(
            caches.keys()
              .then((names) => Promise.all(
                names.filter((name) => name.startsWith('tambayan-app-shell-') && name !== CACHE_NAME)
                  .map((name) => caches.delete(name))
              ))
              .then(() => self.clients.claim())
          );
        });

        self.addEventListener('fetch', (event) => {
          const request = event.request;
          const url = new URL(request.url);
          if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

          if (request.mode === 'navigate') {
            event.respondWith(
              fetch(request).catch(() => caches.match('/index.html'))
            );
            return;
          }

          event.respondWith(
            caches.match(request).then((cached) => cached || fetch(request).then((response) => {
              if (response.ok) {
                const copy = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
              }
              return response;
            }))
          );
        });
      `
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: serviceWorker })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineAppShell()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
})
