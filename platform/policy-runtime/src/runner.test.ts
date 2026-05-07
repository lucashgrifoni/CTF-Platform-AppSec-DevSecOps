import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { runPolicyPack } from "./runner";

async function mkTmpDir(prefix: string) {
  return fs.mkdtemp(path.join(os.tmpdir(), prefix));
}

describe("policy-runtime", () => {
  it("detects secrets in text and excessive permissions (heuristic)", async () => {
    const ws = await mkTmpDir("appsec-ctf-ws-");
    const packDir = path.join(process.cwd(), "policies", "packs", "cicd-secrets-and-permissions");

    await fs.mkdir(path.join(ws, ".github", "workflows"), { recursive: true });
    await fs.writeFile(
      path.join(ws, ".github", "workflows", "ci.yml"),
      "name: ci\npermissions: write-all\njobs: {}\n# token: abc\n",
      "utf8",
    );

    const r = await runPolicyPack({ packDir, workspacePath: ws });
    expect(r.pack.packId).toBe("edu.cicd.secrets-and-permissions");
    expect(r.ok).toBe(false);
    expect(r.findings.length).toBeGreaterThan(0);
  });
});

