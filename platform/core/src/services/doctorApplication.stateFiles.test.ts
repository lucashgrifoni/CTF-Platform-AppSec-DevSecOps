import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { runLabDoctor } from "./doctorApplication";

/**
 * `doctor` is the command the docs send users to when something is wrong, but it only
 * ever validated the catalog cache. A corrupt `profiles.json`, `progress.json` or
 * `settings.json` left doctor reporting a clean bill of health while every real command
 * died on a JSON parse error, which is the opposite of what a triage command is for.
 */

let stateDir: string;
let previousHome: string | undefined;

beforeEach(async () => {
  previousHome = process.env.APPSEC_CTF_HOME;
  stateDir = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-doctor-"));
  process.env.APPSEC_CTF_HOME = stateDir;
});

afterEach(async () => {
  if (previousHome === undefined) delete process.env.APPSEC_CTF_HOME;
  else process.env.APPSEC_CTF_HOME = previousHome;
  await fs.rm(stateDir, { recursive: true, force: true });
});

function check(checks: { id: string; ok: boolean; detail: string }[], id: string) {
  const found = checks.find((c) => c.id === id);
  expect(found, `expected a '${id}' check`).toBeDefined();
  return found!;
}

describe("doctor: state file integrity", () => {
  it("passes when the state files are absent, which is the normal first run", async () => {
    const { checks } = await runLabDoctor();

    const profiles = check(checks, "state-file:profiles.json");
    expect(profiles.ok).toBe(true);
    expect(profiles.detail).toMatch(/not created yet/i);
  });

  it("passes when the state files are valid JSON", async () => {
    await fs.writeFile(
      path.join(stateDir, "profiles.json"),
      JSON.stringify([{ profileId: "p-1", displayName: "A", updatedAt: "2026-01-01T00:00:00.000Z" }]),
      "utf8",
    );

    const { checks } = await runLabDoctor();
    expect(check(checks, "state-file:profiles.json").ok).toBe(true);
  });

  it.each([
    "profiles.json",
    "progress.json",
    "settings.json",
    "workshop-tracks.json",
    "workshop-project-sessions.json",
  ])("fails, and names the file, when %s is corrupt", async (fileName) => {
    await fs.writeFile(path.join(stateDir, fileName), "NOT JSON {{{", "utf8");

    const { checks, allOk } = await runLabDoctor();

    const failed = check(checks, `state-file:${fileName}`);
    expect(failed.ok).toBe(false);
    expect(failed.detail).toContain(fileName);
    expect(failed.detail).toMatch(/not valid JSON/i);
    // The whole run must go red, otherwise the CLI still exits 0 on broken state.
    expect(allOk).toBe(false);
  });

  it("keeps the other state-file checks green when only one file is corrupt", async () => {
    await fs.writeFile(path.join(stateDir, "progress.json"), "{{{", "utf8");

    const { checks } = await runLabDoctor();

    expect(check(checks, "state-file:progress.json").ok).toBe(false);
    expect(check(checks, "state-file:profiles.json").ok).toBe(true);
    expect(check(checks, "state-file:settings.json").ok).toBe(true);
  });
});
