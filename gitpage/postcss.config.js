import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/**
 * Tailwind's config path is pinned explicitly.
 *
 * Left implicit, Tailwind searches for `tailwind.config.js` from the process
 * cwd. Running vite from the workspace root therefore found no config at all
 * and silently fell back to Tailwind's built-in defaults - empty `content`, so
 * zero utilities were generated and `@apply bg-deep` failed with a misleading
 * "class does not exist" error. Pinning the path makes the build behave the
 * same from `gitpage/` and from the workspace root.
 */
export default {
  plugins: {
    tailwindcss: { config: resolve(HERE, 'tailwind.config.js') },
    autoprefixer: {},
  },
};
