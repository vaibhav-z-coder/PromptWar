import 'dotenv/config';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createApp } from './server/index.js';

function expressApiPlugin() {
  return {
    name: 'express-api-middleware',
    configureServer(server) {
      const { app } = createApp({ serveStatic: false });
      server.middlewares.use((req, res, next) => {
        if (req.url && req.url.startsWith('/api')) {
          return app(req, res, next);
        }
        return next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), expressApiPlugin()],
  server: {
    port: 5173,
  },
});
