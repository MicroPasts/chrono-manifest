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
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  optimizeDeps: {
    exclude: ['maplibre-gl', '@micropasts/iiif-viewer'],
    include: ['openseadragon', 'three'],
  },
});
