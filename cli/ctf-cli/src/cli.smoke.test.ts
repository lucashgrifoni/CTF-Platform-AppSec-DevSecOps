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

  it("challenge start com id inexistente sai com código 1 e mensagem limpa sem stack trace", () => {
    const r = runCli(["challenge", "start", "challenge-that-does-not-exist-xyz-smoke"]);
    expect(r.status).toBe(1);
    const output = r.stdout + r.stderr;
    expect(output).toMatch(/não encontrado|not found|challenge-that-does-not-exist-xyz-smoke/i);
    expect(output).not.toMatch(/at Object\./);
    expect(output).not.toMatch(/at async /);
  });

  it("challenge validate com id inexistente sai com código 1 sem stack trace", () => {
    const r = runCli(["challenge", "validate", "challenge-never-started-xyz-smoke"]);
    expect(r.status).toBe(1);
    const output = r.stdout + r.stderr;
    expect(output).not.toMatch(/at Object\./);
    expect(output).not.toMatch(/at async /);
  });
});
