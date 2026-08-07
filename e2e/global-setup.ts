import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { E2E_STATE_DIR } from "./stateDir";

const repoRoot = path.resolve(__dirname, "..");
const tsx = path.join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs");
const cliMain = path.join(repoRoot, "cli", "ctf-cli", "src", "main.ts");

function ctf(args: string[]): void {
  const r = spawnSync(process.execPath, [tsx, cliMain, ...args], {
    cwd: repoRoot,
    encoding: "utf-8",
    env: { ...process.env, APPSEC_CTF_HOME: E2E_STATE_DIR, NO_COLOR: "1" },
  });
  if (r.status !== 0) {
    throw new Error(`e2e setup: "ctf ${args.join(" ")}" exited ${r.status}\n${r.stdout ?? ""}\n${r.stderr ?? ""}`);
  }
}

/**
 * Gives the E2E run a known, disposable state directory.
 *
 * Without this the UI server reads the developer's real `~/.appsec-ctf`, so the
 * dashboard and workshop specs asserted different things depending on whether
 * that machine happened to have an active profile — passing on a laptop and
 * exercising a different branch on a clean CI runner. Seeding a profile here
 * lets those specs assert the populated view deterministically.
 */
export default function globalSetup(): void {
  fs.rmSync(E2E_STATE_DIR, { recursive: true, force: true });
  fs.mkdirSync(E2E_STATE_DIR, { recursive: true });
  ctf(["bootstrap"]);
  ctf(["profile", "set", "E2E Runner"]);
}
