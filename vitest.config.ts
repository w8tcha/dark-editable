import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Inline config, so that Vite does not load postcss.config.js (see vite.config.ts)
  css: { postcss: {} },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/Interfaces/**'],
      reporter: ['text', 'html', 'json-summary']
    }
  }
});
