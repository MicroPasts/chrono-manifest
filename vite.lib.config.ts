import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react({
      babel: {
        browserslistConfigFile: false,
      },
    }),
    tailwindcss(),
  ],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false, // Preserve tsc-emitted .d.ts files generated before vite build
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ChronoManifest',
      formats: ['es'],
      fileName: () => 'chrono-manifest.js',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: (id) =>
        id === 'react' ||
        id === 'react-dom' ||
        id.startsWith('react/') ||
        id.startsWith('react-dom/') ||
        id === 'three' ||
        id.startsWith('three/') ||
        id === 'lucide-react' ||
        id === 'maplibre-gl' ||
        (id.startsWith('maplibre-gl/') && !id.endsWith('.css')) ||
        id === '@micropasts/iiif-viewer' ||
        id === '@micropasts/glb-model-viewer' ||
        id === '@micropasts/glb-model-viewer/web-component' ||
        id === '@micropasts/linked-art-viewer' ||
        id === '@micropasts/provenance-timeline',
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((n) => n.endsWith('.css'))) {
            return 'chrono-manifest.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
