import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { syncDocsFromReadme } from './scripts/build-docs-pages.mjs';

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function createGuideMiddleware(guideDir: string) {
  return (req: { url?: string }, res: { statusCode: number; setHeader: (k: string, v: string) => void; end: () => void }, next: () => void) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath === '/guide') {
      res.statusCode = 302;
      res.setHeader('Location', '/guide/index.html');
      res.end();
      return;
    }
    if (urlPath === '/guide/') {
      const indexFile = path.resolve(guideDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        fs.createReadStream(indexFile).pipe(res as unknown as NodeJS.WritableStream);
        return;
      }
    }
    if (urlPath.startsWith('/guide/')) {
      const rel = urlPath.slice('/guide/'.length) || 'index.html';
      const safeFile = path.resolve(guideDir, rel);
      if (safeFile.startsWith(guideDir) && fs.existsSync(safeFile) && fs.statSync(safeFile).isFile()) {
        const ext = path.extname(safeFile).toLowerCase();
        res.setHeader('Content-Type', CONTENT_TYPES[ext] || 'application/octet-stream');
        fs.createReadStream(safeFile).pipe(res as unknown as NodeJS.WritableStream);
        return;
      }
    }
    next();
  };
}

/**
 * Automatically regenerates docs/guide/ from README.md on dev start, whenever
 * README.md changes on disk, and at the end of every docs build, while serving
 * /guide/* live during `npm run dev` and `npm run preview:docs`.
 */
function syncReadmeDocsPlugin(): Plugin {
  const rootDir = process.cwd();
  const readmePath = path.resolve(rootDir, 'README.md');
  const guideDir = path.resolve(rootDir, 'docs', 'guide');

  return {
    name: 'chronomanifest-sync-readme-docs',
    configureServer(server) {
      syncDocsFromReadme({ rootDir });
      server.watcher.add(readmePath);
      server.watcher.on('change', (changedPath) => {
        if (path.resolve(changedPath) === readmePath) {
          const result = syncDocsFromReadme({ rootDir });
          server.config.logger.info(
            `[docs:sync] Rebuilt ${result.pageCount} documentation pages from README.md`,
            { timestamp: true },
          );
          server.ws.send({ type: 'full-reload' });
        }
      });

      server.middlewares.use(createGuideMiddleware(guideDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createGuideMiddleware(guideDir));
    },
    closeBundle() {
      // Keep docs/guide/ synced whenever Vite finishes writing the docs build
      if (fs.existsSync(path.resolve(rootDir, 'docs', 'index.html'))) {
        syncDocsFromReadme({ rootDir });
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react({
      babel: {
        browserslistConfigFile: false,
      },
    }),
    tailwindcss(),
    syncReadmeDocsPlugin(),
  ],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  optimizeDeps: {
    exclude: ['maplibre-gl', '@micropasts/iiif-viewer'],
    include: ['openseadragon', 'three'],
  },
});
