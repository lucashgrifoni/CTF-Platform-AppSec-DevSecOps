import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { runPolicyPack as runPolicyPackRuntime } from "@appsec/policy-runtime";
import type { PolicyRunResult } from "@appsec/contracts";

export type PolicyFileOutcome = { path: string; ok: boolean; policyId?: string; errors: string[] };

/**
 * Executa a suíte Vitest do monorepo (stdio herdado; sem shell).
 */
export function runVitestSuite(extraArgs: string[]): Promise<number> {
  return new Promise((resolve) => {
    const repoRoot = getRepoRootDir();
    const vitestPath = path.join(repoRoot, "node_modules", "vitest", "vitest.mjs");
    const child = spawn(process.execPath, [vitestPath, "run", ...extraArgs], {
      cwd: repoRoot,
      stdio: "inherit",
      shell: false,
    });
    child.on("error", () => resolve(1));
    child.on("exit", (code) => resolve(code === null ? 1 : code));
  });
}

/**
 * Lê ficheiros `.json` do pack (ordem lexicográfica), valida schema e opcionalmente aplica regras ao workspace.
 */
export async function runPolicyPack(params: { packDir: string; workspacePath: string }): Promise<PolicyRunResult> {
  return runPolicyPackRuntime(params);
}
