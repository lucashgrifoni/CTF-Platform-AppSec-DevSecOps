import path from "node:path";

/**
 * Disposable state directory used by the E2E run (gitignored).
 * Shared by `global-setup.ts` and `playwright.config.ts` so the seeded profile
 * and the UI server under test always point at the same place.
 */
export const E2E_STATE_DIR = path.resolve(__dirname, "..", ".e2e-state");
