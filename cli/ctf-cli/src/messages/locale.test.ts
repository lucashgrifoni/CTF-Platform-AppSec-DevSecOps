import { describe, expect, it } from "vitest";

import { EN } from "./en.js";
import { PT } from "./pt.js";

/**
 * Guards the `CTF_LANG=pt` locale, which README.md, QUICKSTART.md, STATUS.md and
 * docs/CLI_GUIDE.md all advertise.
 *
 * A bulk find-and-replace once overwrote pt.ts with the English strings, leaving
 * the two files byte-identical apart from the exported name. Nothing failed, so
 * the advertised feature silently returned English for every key. These tests
 * make that failure mode loud.
 */

type Bag = Record<string, unknown>;

const en = EN as unknown as Bag;
const pt = PT as unknown as Bag;

/** Renders a value to a comparable string, calling message factories with placeholder args. */
function render(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value !== "function") return JSON.stringify(value);
  const fn = value as (...args: unknown[]) => string;
  // Message factories take (string | number | boolean) positionally; these stand-ins
  // satisfy every signature currently in use.
  const args = Array.from({ length: fn.length }, (_, i) => (i === 1 || i === 2 ? 1 : "x"));
  try {
    return String(fn(...args));
  } catch {
    return "<uncallable>";
  }
}

describe("CLI locales", () => {
  it("PT defines exactly the same keys as EN", () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
  });

  it("PT entries have the same shape and arity as EN", () => {
    for (const key of Object.keys(en)) {
      expect(typeof pt[key], `type mismatch for ${key}`).toBe(typeof en[key]);
      if (typeof en[key] === "function") {
        expect((pt[key] as (...a: unknown[]) => string).length, `arity mismatch for ${key}`).toBe(
          (en[key] as (...a: unknown[]) => string).length,
        );
      }
    }
  });

  it("PT is not a copy of EN — most messages actually differ", () => {
    const keys = Object.keys(en);
    const identical = keys.filter((k) => render(en[k]) === render(pt[k]));
    // A handful may legitimately coincide (pure command echoes), but a locale
    // where nothing differs is the regression this test exists to catch.
    expect(
      identical.length,
      `PT is identical to EN for ${identical.length}/${keys.length} keys: ${identical.join(", ")}`,
    ).toBeLessThan(keys.length / 2);
  });

  it("PT renders Portuguese for the messages a first-time user hits", () => {
    expect(render(pt.NO_ACTIVE_PROFILE)).toMatch(/perfil/i);
    expect(render(pt.CHALLENGE_NOT_FOUND)).toMatch(/desafio/i);
    expect(render(pt.CATALOG_HEADER)).toMatch(/projetos/i);
    expect(render(pt.SUBMISSION_RECORDED)).toMatch(/submiss/i);
  });
});
