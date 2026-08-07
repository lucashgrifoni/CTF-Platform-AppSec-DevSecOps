import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const repoRoot = path.resolve(__dirname, "../../..");
const tsx = path.join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs");
const main = path.join(repoRoot, "cli", "ctf-cli", "src", "main.ts");

/**
 * Hermetic state dir: the CLI resolves state via `APPSEC_CTF_HOME` (see
 * platform/core/src/infrastructure/state/statePaths.ts). Without this the smoke
 * tests read the developer's real `~/.appsec-ctf`, so their result depends on
 * whether that machine happens to have an active profile — the suite then
 * passes locally and fails on a clean CI runner (or vice versa).
 */
let stateDir: string;

type CliResult = { status: number | null; stdout: string; stderr: string };

function runCli(args: string[], env: Record<string, string | undefined> = {}): CliResult {
  const r = spawnSync(process.execPath, [tsx, main, ...args], {
    cwd: repoRoot,
    encoding: "utf-8",
    env: { ...process.env, APPSEC_CTF_HOME: stateDir, NO_COLOR: "1", ...env },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

beforeAll(() => {
  stateDir = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-smoke-"));
});

afterAll(() => {
  fs.rmSync(stateDir, { recursive: true, force: true });
});

describe("ctf cli (smoke)", () => {
  it("--help lists main commands", () => {
    const r = runCli(["--help"]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("catalog");
    expect(r.stdout).toContain("matrix");
  });

  it("matrix validate --json", () => {
    const r = runCli(["matrix", "validate", "--json"]);
    expect(r.status).toBe(0);
    const j = JSON.parse(r.stdout) as { ok: boolean; version?: number };
    expect(j.ok).toBe(true);
    expect(j.version).toBeGreaterThanOrEqual(1);
  });

  // Exit-code contract (see docs/CLI_GUIDE.md "Exit codes"):
  //   2 = precondition / user error (missing profile, unknown id, missing file)
  //   1 = operation attempted and failed at runtime
  describe("exit-code contract", () => {
    it("challenge start without an active profile exits 2 with an actionable message", () => {
      // Deliberately runs against a state dir that has no profile yet.
      const emptyHome = fs.mkdtempSync(path.join(os.tmpdir(), "appsec-ctf-noprofile-"));
      try {
        const r = runCli(["challenge", "start", "fix-path-traversal-01"], { APPSEC_CTF_HOME: emptyHome });
        expect(r.status).toBe(2);
        const output = r.stdout + r.stderr;
        expect(output).toMatch(/no active profile/i);
        expect(output).toMatch(/profile set/i);
        expect(output).not.toMatch(/at Object\./);
        expect(output).not.toMatch(/at async /);
      } finally {
        fs.rmSync(emptyHome, { recursive: true, force: true });
      }
    });

    it("challenge show with a non-existent id exits 2 without a stack trace", () => {
      const r = runCli(["challenge", "show", "challenge-that-does-not-exist-xyz-smoke"]);
      expect(r.status).toBe(2);
      const output = r.stdout + r.stderr;
      expect(output).toMatch(/challenge-that-does-not-exist-xyz-smoke|not found/i);
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
    });
  });

  describe("with an active profile", () => {
    beforeAll(() => {
      const boot = runCli(["bootstrap"]);
      expect(boot.status).toBe(0);
      const prof = runCli(["profile", "set", "SmokeTester"]);
      expect(prof.status).toBe(0);
    });

    it("challenge start with a non-existent id exits 1 with a clean message and no stack trace", () => {
      const r = runCli(["challenge", "start", "challenge-that-does-not-exist-xyz-smoke"]);
      expect(r.status).toBe(1);
      const output = r.stdout + r.stderr;
      expect(output).toMatch(/challenge-that-does-not-exist-xyz-smoke|not found/i);
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
    });

    it("challenge validate on a challenge never started exits 1 without a stack trace", () => {
      const r = runCli(["challenge", "validate", "challenge-never-started-xyz-smoke"]);
      expect(r.status).toBe(1);
      const output = r.stdout + r.stderr;
      expect(output).not.toMatch(/at Object\./);
      expect(output).not.toMatch(/at async /);
    });

    it("--json emits machine-readable failure on the error path", () => {
      const r = runCli(["--json", "challenge", "show", "challenge-that-does-not-exist-xyz-smoke"]);
      expect(r.status).toBe(2);
      const parsed = JSON.parse(r.stdout) as { ok: boolean; error: string };
      expect(parsed.ok).toBe(false);
      expect(typeof parsed.error).toBe("string");
      expect(parsed.error.length).toBeGreaterThan(0);
    });
  });
});
