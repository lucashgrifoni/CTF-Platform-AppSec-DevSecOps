import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import colors from './src/generated/tailwind-tokens.js';

const HERE = dirname(fileURLToPath(import.meta.url));

/**
 * Content globs are resolved against this file, not the process cwd.
 *
 * Tailwind resolves relative globs from wherever the process was started, so
 * running vite from the workspace root instead of `gitpage/` matched zero files
 * and silently emitted a stylesheet with no utilities - which surfaced as the
 * baffling "`bg-deep` class does not exist" error rather than anything pointing
 * at the cwd. Absolute globs make the config work from any directory.
 *
 * Forward slashes are required: fast-glob treats a Windows backslash as an
 * escape character, so `resolve()` output has to be normalised.
 */
const from = (glob) => resolve(HERE, glob).replace(/\\/g, '/');

/**
 * Colours come from design-system/tokens/source.json via
 * src/generated/tailwind-tokens.js - never hardcode a hex here.
 *
 * The five legacy names (deep / mist / accent / steel / slate) are preserved so
 * the ~105 existing usages keep compiling; they now resolve to palette-derived
 * tokens instead of the old navy/teal scheme.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: [from('index.html'), from('src/**/*.{js,ts,jsx,tsx}')],
  theme: {
    extend: {
      colors,
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      backgroundImage: {
        // Warm ambient wash from the palette's amber, over the ink ground.
        'radial-glow':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgb(var(--color-accent-solid-rgb) / 0.22), transparent 55%)',
        'mesh-gradient': [
          'radial-gradient(at 40% 20%, rgb(var(--color-accent-solid-rgb) / 0.13) 0px, transparent 50%)',
          'radial-gradient(at 80% 0%, rgb(var(--color-warning-solid-rgb) / 0.10) 0px, transparent 45%)',
          'radial-gradient(at 0% 50%, rgb(var(--color-surface-canvas-rgb) / 0.92) 0px, transparent 50%)',
        ].join(', '),
      },
      boxShadow: {
        glow: '0 0 60px -12px rgb(var(--color-accent-solid-rgb) / 0.45)',
        'glow-sm': '0 0 24px -8px rgb(var(--color-accent-solid-rgb) / 0.35)',
        card: '0 25px 50px -12px rgb(var(--ctf-ink-1-rgb) / 0.55)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
