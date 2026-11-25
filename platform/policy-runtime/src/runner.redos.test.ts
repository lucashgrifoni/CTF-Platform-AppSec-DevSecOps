import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { runPolicyPack } from "./runner";

/**
 * Two defects lived in one guard.
 *
 * 1. The rejection path built a finding with `filePath: ""`, but the field is declared
 *    `z.string().min(1).max(800).optional()`, so the schema parse threw and took the whole
 *    policy phase down with a raw ZodError instead of reporting the rejected rule.
 *
 * 2. `isSafeRegex` denied `(.)\1{4,}` — a character repeated five times in the *pattern*,
 *    which is not a backtracking risk — so `-----BEGIN RSA PRIVATE KEY` was rejected for
 *    its dashes, while the shape that actually backtracks, a quantified group containing a
 *    quantifier such as `(a+)+`, passed and was compiled and run.
 */

let packDir: string;
let workspace: string;

async function writePack(rule: Record<string, unknown>): Promise<void> {
  await fs.writeFile(
    path.join(packDir, "pack.json"),
    JSON.stringify(
      { schemaVersion: 1, packId: "edu.test.redos", version: 1, title: "ReDoS guard test" },
      null,
      2,
    ),
    "utf8",
  );
  await fs.writeFile(
    path.join(packDir, "guard.policy.json"),
    JSON.stringify(
      {
        id: "redos-guard",
        version: 1,
        title: "guard",
        rules: [{ type: "forbidden_regex", ruleId: "redos-rule-1", category: "config", severity: "high", ...rule }],
      },
      null,
      2,
    ),
    "utf8",
  );
}

beforeEach(async () => {
  packDir = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-pack-"));
  workspace = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-ws-"));
});

afterEach(async () => {
  await fs.rm(packDir, { recursive: true, force: true });
  await fs.rm(workspace, { recursive: true, force: true });
});

describe("forbidden_regex guard", () => {
  it("runs an ordinary secret-detection rule instead of rejecting it for repeated dashes", async () => {
    await writePack({ pattern: "-----BEGIN RSA PRIVATE KEY" });
    await fs.writeFile(path.join(workspace, "id_rsa"), "-----BEGIN RSA PRIVATE KEY-----\nabc\n", "utf8");

    const result = await runPolicyPack({ packDir, workspacePath: workspace });

    const rejected = result.findings.filter((f) => /rejected as potentially unsafe/i.test(f.message));
    expect(rejected, "a legitimate secret rule must not be rejected").toHaveLength(0);
    // And it must actually match the planted key.
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("rejects a nested-quantifier pattern without throwing", async () => {
    await writePack({ pattern: "(a+)+$" });
    await fs.writeFile(path.join(workspace, "input.txt"), `${"a".repeat(40)}!`, "utf8");

    // Before: this either compiled and hung, or threw a ZodError from the rejection path.
    const result = await runPolicyPack({ packDir, workspacePath: workspace });

    const rejected = result.findings.filter((f) => /rejected as potentially unsafe/i.test(f.message));
    expect(rejected).toHaveLength(1);
    expect(rejected[0].severity).toBe("low");
    // The rejection is about a rule, not a file, so it must carry no filePath.
    expect(rejected[0].filePath ?? undefined).toBeUndefined();
  });

  it.each(["(a+)+$", "([a-z]+)+#", "(a*)*b", "(.*)+x", "(.+)*x"])(
    "refuses to run %s and returns in reasonable time",
    async (pattern) => {
      await writePack({ pattern });
      await fs.writeFile(path.join(workspace, "input.txt"), `${"a".repeat(40)}!`, "utf8");

      const started = Date.now();
      const result = await runPolicyPack({ packDir, workspacePath: workspace });
      const elapsed = Date.now() - started;

      expect(result.findings.some((f) => /rejected as potentially unsafe/i.test(f.message))).toBe(true);
      // The whole point: it returns rather than backtracking forever.
      expect(elapsed).toBeLessThan(5_000);
    },
  );
});
