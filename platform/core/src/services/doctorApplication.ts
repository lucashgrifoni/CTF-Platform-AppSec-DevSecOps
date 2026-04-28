import { access, constants, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

import { checkMasterMatrixIntegrity } from "@appsec/contracts";

import { getMasterMatrixPath, getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { catalogCachePath, getStateDir } from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";

export type DoctorCheck = { id: string; ok: boolean; detail: string };

export async function runLabDoctor(): Promise<{ checks: DoctorCheck[]; allOk: boolean }> {
  const checks: DoctorCheck[] = [];
  const push = (id: string, ok: boolean, detail: string) => checks.push({ id, ok, detail });

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  push("node-version", nodeMajor >= 22, `Node ${process.versions.node} (mínimo 22)`);

  const stateDir = getStateDir();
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
    push("matrix-integrity", integ.ok, integ.ok ? `matrix em disco ok (versão ${integ.data.version})` : integ.errors.join("; "));
  } catch (e: unknown) {
    push("matrix-integrity", false, e instanceof Error ? e.message : String(e));
  }

  try {
    const cached = await jsonFileStore.readJsonFile<unknown>(catalogCachePath(stateDir));
    if (!cached) {
      push("catalog-cache", true, "Sem cache local (normal antes de `bootstrap`).");
    } else {
      const c = checkMasterMatrixIntegrity(cached);
      if (!c.ok) {
        push("catalog-cache", false, `${c.errors.join("; ")} (recomendado: executar bootstrap para reconstruir cache)`);
      } else if (sourceOk && c.data.version !== sourceVersion) {
        push(
          "catalog-cache",
          false,
          `Cache v${c.data.version} desalinhado do repo v${sourceVersion}; execute bootstrap.`,
        );
      } else {
        push("catalog-cache", true, `Cache válido (versão ${c.data.version}).`);
      }
    }
  } catch (e: unknown) {
    push("catalog-cache", false, e instanceof Error ? e.message : String(e));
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
    path.join(repo, "templates", "challenge-fix-it", "challenge.manifest.example.json"),
    path.join(repo, "templates", "challenge-fix-it", "validator", "validator.example.js"),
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
