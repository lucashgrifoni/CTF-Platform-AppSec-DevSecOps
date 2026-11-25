import { access, constants, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

import { checkMasterMatrixIntegrity } from "@appsec/contracts";

import { getMasterMatrixPath, getRepoRootDir } from "../infrastructure/repo/repoPaths";
import {
  catalogCachePath,
  getStateDir,
  installKeyPath,
  profilesPath,
  progressPath,
  settingsPath,
  workshopProjectSessionsPath,
  workshopTracksPath,
} from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";

export type DoctorCheck = { id: string; ok: boolean; detail: string };

export async function runLabDoctor(): Promise<{ checks: DoctorCheck[]; allOk: boolean }> {
  const checks: DoctorCheck[] = [];
  const push = (id: string, ok: boolean, detail: string) => checks.push({ id, ok, detail });

  // commander 15 is ESM-only and the CLI loads it through require(esm), available from 22.12.
  const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
  const nodeOk = nodeMajor > 22 || (nodeMajor === 22 && nodeMinor >= 12);
  push("node-version", nodeOk, `Node ${process.versions.node} (minimum 22.12)`);

  const stateDir = getStateDir();
  try {
    await access(installKeyPath(stateDir));
    push("install-key", true, "present");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw new Error("Cannot check installation key presence.");
    push("install-key", true, "absent");
  }
  try {
    await mkdir(stateDir, { recursive: true });
    await access(stateDir, constants.W_OK);
    push("state-writable", true, stateDir);
  } catch (e: unknown) {
    push("state-writable", false, e instanceof Error ? e.message : String(e));
  }

  const matrixPath = getMasterMatrixPath();
  let sourceOk = false;
  let sourceVersion = 0;
  try {
    const raw = JSON.parse(await readFile(matrixPath, "utf8"));
    const integ = checkMasterMatrixIntegrity(raw);
    sourceOk = integ.ok;
    if (integ.ok) sourceVersion = integ.data.version;
    push("matrix-integrity", integ.ok, integ.ok ? `matrix on disk ok (version ${integ.data.version})` : integ.errors.join("; "));
  } catch (e: unknown) {
    push("matrix-integrity", false, e instanceof Error ? e.message : String(e));
  }

  try {
    const cached = await jsonFileStore.readJsonFile<unknown>(catalogCachePath(stateDir));
    if (!cached) {
      push("catalog-cache", true, "No local cache (normal before `bootstrap`).");
    } else {
      const c = checkMasterMatrixIntegrity(cached);
      if (!c.ok) {
        push("catalog-cache", false, `${c.errors.join("; ")} (recommended: run bootstrap to rebuild cache)`);
      } else if (sourceOk && c.data.version !== sourceVersion) {
        push(
          "catalog-cache",
          false,
          `Cache v${c.data.version} out of sync with repo v${sourceVersion}; run bootstrap.`,
        );
      } else {
        push("catalog-cache", true, `Valid cache (version ${c.data.version}).`);
      }
    }
  } catch (e: unknown) {
    push("catalog-cache", false, e instanceof Error ? e.message : String(e));
  }

  /**
   * Parse every state file the CLI reads.
   *
   * `doctor` is the command the docs point users at when something is wrong, but it
   * used to check only the catalog cache. A corrupt `profiles.json`, `progress.json`
   * or `settings.json` left doctor reporting a clean bill of health while every real
   * command died on a JSON parse error — the opposite of what a triage command is for.
   * A missing file is normal (it is created on demand); an unparseable one is not.
   */
  for (const [id, filePath] of [
    ["state-file:profiles.json", profilesPath(stateDir)],
    ["state-file:progress.json", progressPath(stateDir)],
    ["state-file:settings.json", settingsPath(stateDir)],
    ["state-file:workshop-tracks.json", workshopTracksPath(stateDir)],
    ["state-file:workshop-project-sessions.json", workshopProjectSessionsPath(stateDir)],
  ] as const) {
    try {
      const parsed = await jsonFileStore.readJsonFile<unknown>(filePath);
      push(id, true, parsed === null ? "Not created yet (normal)." : `Valid JSON: ${filePath}`);
    } catch (e: unknown) {
      push(id, false, e instanceof Error ? e.message : String(e));
    }
  }

  const repo = getRepoRootDir();
  const challengesDir = path.join(repo, "projects", "challenges");
  try {
    await access(challengesDir);
    push("challenges-dir", true, challengesDir);
  } catch (e: unknown) {
    push("challenges-dir", false, e instanceof Error ? e.message : String(e));
  }

  const templatesDir = path.join(repo, "templates");
  try {
    await access(templatesDir);
    push("templates-dir", true, templatesDir);
  } catch (e: unknown) {
    push("templates-dir", false, e instanceof Error ? e.message : String(e));
  }

  const requiredTemplateFiles = [
    path.join(repo, "templates", "policy", "policy.example.json"),
    path.join(repo, "templates", "challenge-fix-it", "challenge.json"),
    path.join(repo, "templates", "challenge-fix-it", "validator", "validator.js"),
  ];
  for (const p of requiredTemplateFiles) {
    try {
      await access(p);
      push(`template:${path.basename(p)}`, true, p);
    } catch (e: unknown) {
      push(`template:${path.basename(p)}`, false, e instanceof Error ? e.message : String(e));
    }
  }

  const uiPublicDir = path.join(repo, "ui", "localhost-ui", "src", "public");
  const uiFiles = ["index.html", "app.js", "styles.css"].map((f) => path.join(uiPublicDir, f));
  try {
    await access(uiPublicDir);
    push("ui-public-dir", true, uiPublicDir);
  } catch (e: unknown) {
    push("ui-public-dir", false, e instanceof Error ? e.message : String(e));
  }
  for (const p of uiFiles) {
    try {
      await access(p);
      push(`ui-asset:${path.basename(p)}`, true, p);
    } catch (e: unknown) {
      push(`ui-asset:${path.basename(p)}`, false, e instanceof Error ? e.message : String(e));
    }
  }

  const cliEntrypoint = path.join(repo, "cli", "ctf-cli", "src", "main.ts");
  try {
    await access(cliEntrypoint);
    push("cli-entrypoint", true, cliEntrypoint);
  } catch (e: unknown) {
    push("cli-entrypoint", false, e instanceof Error ? e.message : String(e));
  }

  const allOk = checks.every((c) => c.ok);
  return { checks, allOk };
}
