import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Default base: root (local dev and preview).
 * For GitHub Pages (project site), use:
 *   npm run build -- --base /YOUR-REPO-NAME/
 * or the `build:gh` script after updating the path in package.json.
 *
 * Bundle splitting: the 3D hero (`three`, `@react-three/*`, `postprocessing`)
 * is heavy by nature (~1 MB). It is already loaded via React.lazy in
 * HeroSection, so it does not block the initial paint. We further split it
 * into vendor chunks so a content-only change does not invalidate the WebGL
 * payload in the user's cache, and so each chunk stays under the warning
 * limit individually.
 */
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    // The hero scene legitimately ships ~1 MB of WebGL code (lazy-loaded).
    // Raise the warning above three.js's footprint after manualChunks split.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core': ['three'],
          'three-helpers': [
            '@react-three/fiber',
            '@react-three/drei',
            '@react-three/postprocessing',
            'postprocessing',
          ],
        },
      },
    },
  },
  test: {
    // Run tests in Node environment — no browser required for pure logic tests.
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
