import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    noExternal: [],
  },
  {
    entry: ['src/index.ts'],
    format: ['iife'],
    globalName: 'UniversalPasswordEngine',
    sourcemap: true,
    minify: true,
    noExternal: [/.*/],
    outExtension: () => ({ js: '.global.js' }),
  },
]);
