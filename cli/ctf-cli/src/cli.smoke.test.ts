import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(__dirname, "../../..");
const tsx = path.join(repoRoot, "node_modules", "tsx", "dist", "cli.mjs");
const main = path.join(repoRoot, "cli", "ctf-cli", "src", "main.ts");

function runCli(args: string[]): { status: number | null; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [tsx, main, ...args], {
    cwd: repoRoot,
    encoding: "utf-8",
    env: process.env,
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

describe("ctf cli (smoke)", () => {
  it("--help lista comandos principais", () => {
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
});
