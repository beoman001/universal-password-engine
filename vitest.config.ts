import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  esbuild: {
    jsx: 'automatic',
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'vue'],
    alias: {
      '@beoman001/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      '@beoman001/javascript-sdk': path.resolve(__dirname, 'packages/javascript-sdk/src/index.ts'),
      '@beoman001/web-component': path.resolve(__dirname, 'packages/web-component/src/index.ts'),
      '@beoman001/react': path.resolve(__dirname, 'packages/react/src/index.tsx'),
      '@beoman001/vue': path.resolve(__dirname, 'packages/vue/src/index.ts'),
      react: path.resolve(__dirname, 'packages/react/node_modules/react'),
      'react-dom': path.resolve(__dirname, 'apps/demo/node_modules/react-dom'),
      vue: path.resolve(__dirname, 'packages/vue/node_modules/vue'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.{ts,tsx}', 'packages/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['packages/*/src/**/*.{ts,tsx}'],
    },
  },
});
