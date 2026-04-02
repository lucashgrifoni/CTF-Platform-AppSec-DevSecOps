import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Default base: root (local dev and preview).
 * For GitHub Pages (project site), use:
 *   npm run build -- --base /YOUR-REPO-NAME/
 * or the `build:gh` script after updating the path in package.json.
 */
export default defineConfig({
  plugins: [react()],
  base: '/',
});
