import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import type { ChallengeManifest } from "@appsec/contracts";

import { runChallengeLabTests } from "./runner";

/**
 * Regression coverage for the isolation guarantee.
 *
 * `runIsolated` existed but no production caller ever passed `isolated: true`,
 * so every lab-test actually ran via `require()` inside the parent process
 * while the docs claimed otherwise. These tests fail if the default ever flips
 * back, because the hostile fixtures below can only be survived by a real
 * child process.
 */

function manifest(id: string): ChallengeManifest {
  return {
    id,
    projectId: "isolation-fixture",
    title: "Isolation fixture",
    category: "appsec",
    difficulty: "easy",
    severity: "high",
    status: "published",
    format: "mission",
    technicalTags: [],
    learningObjectives: [],
    validationType: "static_analysis",
    validator: { entry: "validator.js" },
  };
}

/** Temp dirs created by fixturePackage, removed in afterAll so runs do not accumulate. */
const createdDirs: string[] = [];

afterAll(async () => {
  await Promise.allSettled(createdDirs.map((d) => fs.rm(d, { recursive: true, force: true })));
});

/** Writes a throwaway challenge package whose lab-tests/run.js has the given body. */
async function fixturePackage(runJs: string): Promise<{ pkgDir: string; workspacePath: string }> {
  const pkgDir = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-iso-pkg-"));
  const workspacePath = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-iso-ws-"));
  createdDirs.push(pkgDir, workspacePath);
  await fs.mkdir(path.join(pkgDir, "lab-tests"), { recursive: true });
  await fs.writeFile(path.join(pkgDir, "lab-tests", "run.js"), runJs, "utf8");
  return { pkgDir, workspacePath };
}

describe("lab-tests isolation", () => {
  it("survives a lab-test that calls process.exit — proving it does not share the parent process", async () => {
    // In-process this terminates the whole test runner. Only a child process
    // can absorb it, so reaching the assertion at all is the evidence.
    const { pkgDir, workspacePath } = await fixturePackage(
      `module.exports.runLabTests = function () { process.exit(42); };`,
    );

    const r = await runChallengeLabTests({
      manifest: manifest("iso-exit"),
      challengePackagePath: pkgDir,
      workspacePath,
    });

    expect(r.kind).toBe("ok");
    if (r.kind === "ok") {
      expect(r.result.ok).toBe(false);
      // The child died with a non-zero code; the runner reports it as an
      // execution error instead of propagating the exit to the parent.
      expect(r.result.cases.map((c) => c.id)).toContain("lab-tests-exec-error");
      expect(JSON.stringify(r.result.cases)).toMatch(/42/);
    }
  });

  it("kills a lab-test stuck in a synchronous infinite loop via the hard timeout", async () => {
    // A synchronous busy loop cannot be interrupted by Promise.race — the event
    // loop never yields. Only SIGKILL on a child process ends this.
    const { pkgDir, workspacePath } = await fixturePackage(
      `module.exports.runLabTests = function () { while (true) {} };`,
    );

    const startedAt = Date.now();
    const r = await runChallengeLabTests({
      manifest: manifest("iso-spin"),
      challengePackagePath: pkgDir,
      workspacePath,
      timeoutMs: 1500,
    });
    const elapsed = Date.now() - startedAt;

    expect(r.kind).toBe("ok");
    if (r.kind === "ok") {
      expect(r.result.ok).toBe(false);
      expect(JSON.stringify(r.result.cases)).toMatch(/timeout/i);
    }
    // Bounded by the timeout, not left hanging.
    expect(elapsed).toBeLessThan(15_000);
  }, 20_000);

  it("does not leak parent environment variables into the child", async () => {
    const { pkgDir, workspacePath } = await fixturePackage(
      `module.exports.runLabTests = function () {
         return {
           ok: false,
           findings: [{
             code: "env-probe",
             message: "SECRET=" + String(process.env.APPSEC_ISOLATION_PROBE),
             severity: "low",
           }],
         };
       };`,
    );

    process.env.APPSEC_ISOLATION_PROBE = "must-not-be-visible";
    try {
      const r = await runChallengeLabTests({
        manifest: manifest("iso-env"),
        challengePackagePath: pkgDir,
        workspacePath,
      });

      expect(r.kind).toBe("ok");
      if (r.kind === "ok") {
        const messages = JSON.stringify(r.result.cases);
        expect(messages).not.toMatch(/must-not-be-visible/);
        expect(messages).toMatch(/SECRET=undefined/);
      }
    } finally {
      delete process.env.APPSEC_ISOLATION_PROBE;
    }
  });

  it("still supports the explicit in-process opt-out for callers that need it", async () => {
    const { pkgDir, workspacePath } = await fixturePackage(
      `module.exports.runLabTests = function () {
         return { ok: true, findings: [] };
       };`,
    );

    const r = await runChallengeLabTests({
      manifest: manifest("iso-optout"),
      challengePackagePath: pkgDir,
      workspacePath,
      isolated: false,
    });

    expect(r.kind).toBe("ok");
    if (r.kind === "ok") expect(r.result.ok).toBe(true);
  });
});
