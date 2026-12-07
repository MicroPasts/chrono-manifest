import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Avoid Vitest's local-pkg parent-directory walk when jsdom is already installed locally.
process.env.VITEST_SKIP_INSTALL_CHECKS ??= '1';

export default defineConfig({
  plugins: [
    react({
      babel: {
        browserslistConfigFile: false,
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{js,mjs}'],
    exclude: ['node_modules', 'dist', 'docs'],
  },
});
