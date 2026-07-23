import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin, ViteDevServer } from 'vite';
import { mockPosts } from './src/dev-api/mobile-api';

/** Serves /api/mobile/* routes locally so the Flutter app can connect during dev. */
function mobileApiPlugin(): Plugin {
  return {
    name: 'mobile-api',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/api/mobile', (req, res, next) => {
        const url = req.url ?? '/';

        // GET /api/mobile/posts
        if (req.method === 'GET' && (url === '/posts' || url === '/posts/')) {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(JSON.stringify({ data: mockPosts }));
          return;
        }

        // GET /api/mobile/posts/:id
        const postMatch = url.match(/^\/posts\/([^/?]+)/);
        if (req.method === 'GET' && postMatch) {
          const postId = decodeURIComponent(postMatch[1]);
          const post = mockPosts.find((p) => p.id === postId);
          if (post) {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(JSON.stringify({ data: post }));
          } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: { message: 'Post not found' } }));
          }
          return;
        }

        // POST /api/mobile/reports — accept and acknowledge
        if (req.method === 'POST' && url === '/reports') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.statusCode = 201;
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        // OPTIONS pre-flight
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
          res.statusCode = 204;
          res.end();
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mobileApiPlugin()],
  server: {
    port: 3000,
  },
});

