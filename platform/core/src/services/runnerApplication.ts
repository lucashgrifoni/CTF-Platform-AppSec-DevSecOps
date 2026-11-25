import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { runPolicyPack as runPolicyPackRuntime } from "@appsec/policy-runtime";
import type { PolicyRunResult } from "@appsec/contracts";

export type PolicyFileOutcome = { path: string; ok: boolean; policyId?: string; errors: string[] };

/**
 * Runs the monorepo's Vitest suite (inherited stdio; no shell).
 *
 * `keepStdoutClean` exists for `--json`. Vitest inherits stdout, so its human report
 * landed on the same stream as the CLI's result document and stdout was never parseable
 * — the flag documented as "suitable for scripts and CI" was unusable on this command.
 * With it set, the child's stdout is forwarded to stderr instead: the operator still
 * sees the report, and stdout carries only the result document.
 */
export function runVitestSuite(extraArgs: string[], options?: { keepStdoutClean?: boolean }): Promise<number> {
  return new Promise((resolve) => {
    const repoRoot = getRepoRootDir();
    const vitestPath = path.join(repoRoot, "node_modules", "vitest", "vitest.mjs");
    const keepStdoutClean = options?.keepStdoutClean ?? false;
    const child = spawn(process.execPath, [vitestPath, "run", ...extraArgs], {
      cwd: repoRoot,
      stdio: keepStdoutClean ? ["inherit", "pipe", "inherit"] : "inherit",
      shell: false,
    });
    if (keepStdoutClean) child.stdout?.pipe(process.stderr);
    child.on("error", () => resolve(1));
    child.on("exit", (code) => resolve(code === null ? 1 : code));
  });
}

/**
 * Reads `.json` files from the pack (lexicographic order), validates the schema and optionally applies rules to the workspace.
 */
export async function runPolicyPack(params: { packDir: string; workspacePath: string }): Promise<PolicyRunResult> {
  return runPolicyPackRuntime(params);
}
