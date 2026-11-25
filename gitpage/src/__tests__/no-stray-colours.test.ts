import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Colour must come from the token pipeline, not from literals pasted into
 * components.
 *
 * Two stray `rgba(8,185,139,...)` gradients survived the palette migration
 * because nothing was watching: they compiled fine, passed type-checking, and
 * simply rendered the previous brand's teal inside an otherwise retheme'd page.
 * This test is the thing that was missing.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(HERE, '..');

/**
 * The 3D hero legitimately holds hex: Three.js materials need literal values at
 * construction time. It is bound to the generated ramps by palette.contract.test.ts
 * instead, which is a stronger guarantee than this scan could give.
 */
const ALLOWED = new Set(['components/effects/hero-control-plane/palette.ts']);

const SCANNED_EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === 'generated' || entry === '__tests__' || entry === 'node_modules') continue;
      walk(full, acc);
    } else if (SCANNED_EXTENSIONS.has(extname(entry))) {
      acc.push(full);
    }
  }
  return acc;
}

const rel = (f: string) => relative(SRC, f).replace(/\\/g, '/');

/** Hex literals, and rgb()/rgba() with numeric channels (a var() reference is fine). */
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const NUMERIC_RGB = /rgba?\(\s*\d+\s*[,\s]/g;

describe('gitpage colour hygiene', () => {
  const files = walk(SRC).filter((f) => !ALLOWED.has(rel(f)));

  it('scans a meaningful number of files', () => {
    // Guards against the walker silently matching nothing and the suite
    // reporting a vacuous pass.
    expect(files.length).toBeGreaterThan(10);
  });

  it('has no hardcoded hex colours outside the 3D scene', () => {
    const offenders = files.flatMap((file) => {
      const matches = readFileSync(file, 'utf8').match(HEX) ?? [];
      return matches.map((m) => `${rel(file)}: ${m}`);
    });
    expect(offenders).toEqual([]);
  });

  it('has no numeric rgb()/rgba() literals - use rgb(var(--token-rgb) / a)', () => {
    const offenders = files.flatMap((file) => {
      const matches = readFileSync(file, 'utf8').match(NUMERIC_RGB) ?? [];
      return matches.map((m) => `${rel(file)}: ${m.trim()}...`);
    });
    expect(offenders).toEqual([]);
  });

  it('retains no colours from the pre-palette navy/teal scheme', () => {
    const RETIRED = ['08b98b', '0c124c', 'd5d8dd', '5a6876', '7c8394', '8,185,139', '12,18,76'];
    const offenders = files.flatMap((file) => {
      const text = readFileSync(file, 'utf8').replace(/\s+/g, '');
      return RETIRED.filter((c) => text.toLowerCase().includes(c)).map((c) => `${rel(file)}: ${c}`);
    });
    expect(offenders).toEqual([]);
  });
});
