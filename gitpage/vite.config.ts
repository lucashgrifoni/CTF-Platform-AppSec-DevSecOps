import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Default base: root (local dev and preview).
 * For GitHub Pages (project site), use:
 *   npm run build -- --base /YOUR-REPO-NAME/
 * or the `build:gh` script after updating the path in package.json.
 */
export default defineConfig({
  plugins: [react()],
  base: '/',
  test: {
    // Run tests in Node environment — no browser required for pure logic tests.
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
