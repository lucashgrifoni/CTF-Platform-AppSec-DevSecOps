import { defineConfig, devices } from "@playwright/test";

import { E2E_STATE_DIR } from "./e2e/stateDir";

/**
 * E2E for the operational UI in `ui/localhost-ui`.
 * Default port is 3100 to avoid colliding with `npm run ui` on 3000 in the developer environment.
 *
 * `APPSEC_CTF_HOME` is pinned to a disposable directory seeded by
 * `e2e/global-setup.ts`, so the run never reads or mutates the developer's real
 * `~/.appsec-ctf` and every spec sees the same starting state.
 */
const e2ePort = process.env.E2E_UI_PORT ?? "3100";
const baseURL = `http://127.0.0.1:${e2ePort}`;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npm run ui",
    env: { ...process.env, PORT: e2ePort, APPSEC_CTF_HOME: E2E_STATE_DIR },
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: "pipe",
    stderr: "pipe",
  },
});
