import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { feed } from './indigo/feed.mjs';

export default defineConfig({
  plugins: [
    react(),
    {
      // Vercel Web Analytics: on every built page, not on the local copy.
      // The Super Naveen game sits in a frame inside these pages, so it needs no line of its own.
      name: 'visit-counter',
      apply: 'build',
      transformIndexHtml: () => [
        { tag: 'script', attrs: { defer: true, src: '/_vercel/insights/script.js' }, injectTo: 'head' }
      ]
    },
    {
      name: 'work-route-fallback',
      configureServer(server) {
        server.middlewares.use('/indigo', feed); // the live flights of the IndiGo project
        server.middlewares.use((req, res, next) => {
          if (req.url && req.url.startsWith('/work/')) {
            req.url = '/work.html';
          }
          next();
        });
      }
    }
  ],
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        work: resolve(__dirname, 'work.html'),
        about: resolve(__dirname, 'about.html'),
        experience: resolve(__dirname, 'experience.html'),
        playground: resolve(__dirname, 'playground.html'),
        contact: resolve(__dirname, 'contact.html'),
        notFound: resolve(__dirname, '404.html')
      }
    }
  },
  server: {
    port: 5050,
    host: '127.0.0.1'
  }
});
