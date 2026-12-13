/// <reference types="vitest/config" />
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Unaccepted (rights-pending) evaluation assets live in ./local-assets (git-ignored).
// They are served ONLY by the dev server and never copied into a production build.
function localAssets(): Plugin {
  const dir = path.resolve(__dirname, 'local-assets');
  return {
    name: 'local-assets-dev-only',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/local-assets', (req, res, next) => {
        const rel = decodeURIComponent((req.url ?? '').split('?')[0] ?? '');
        const file = path.resolve(dir, '.' + rel);
        if (!file.startsWith(dir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('Content-Type', file.endsWith('.glb') ? 'model/gltf-binary' : 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localAssets()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
