import fs from "node:fs";
import path from "node:path";

import { checkMasterMatrixIntegrity, type ChallengeManifest, type MasterChallengeMatrix } from "@appsec/contracts";

type CheckIssue = { code: string; message: string };

const repoRoot = process.cwd();
const matrixPath = path.join(repoRoot, "projects", "catalog", "master-challenge-matrix.json");
const docsDir = path.join(repoRoot, "docs");
const officialDistributionDoc = path.join(docsDir, "OFFICIAL_CATALOG_DISTRIBUTION.md");

function readJson(p: string): unknown {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function exists(p: string): boolean {
  try {
    fs.statSync(p);
    return true;
  } catch {
    return false;
  }
}

function listFilesRecursive(root: string): string[] {
  const out: string[] = [];
  if (!exists(root)) return out;
  for (const name of fs.readdirSync(root)) {
    const full = path.join(root, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) out.push(...listFilesRecursive(full));
    else if (st.isFile()) out.push(full);
  }
  return out;
}

function checkTopLevelStructure(issues: CheckIssue[]): void {
  const required = ["shared", "platform", "scoring", "cli", "ui", "projects", "docs", "scripts"];
  for (const d of required) {
    const p = path.join(repoRoot, d);
    if (!exists(p)) issues.push({ code: "missing-top-level-dir", message: `Diretório obrigatório ausente: ${d}` });
  }
}

function checkArchitectureImports(issues: CheckIssue[]): void {
  const coreRoot = path.join(repoRoot, "platform", "core", "src");
  const files = listFilesRecursive(coreRoot).filter((f) => f.endsWith(".ts") || f.endsWith(".js"));
  for (const f of files) {
    const rel = path.relative(repoRoot, f).split(path.sep).join("/");
    const raw = fs.readFileSync(f, "utf8");
    if (raw.includes('from "../ui') || raw.includes('from "../../ui') || raw.includes('from "../cli') || raw.includes('from "../../cli')) {
      issues.push({
        code: "architecture-boundary-violation",
        message: `Import proibido em core (dependência de UI/CLI): ${rel}`,
      });
    }
  }
}

function validateChallengePackage(manifest: ChallengeManifest, issues: CheckIssue[]): void {
  const pkgDir = path.join(repoRoot, "projects", "challenges", manifest.id);
  const challengeJsonPath = path.join(pkgDir, "challenge.json");
  const starterReadmePath = path.join(pkgDir, "starter", "README.md");
  const validatorPath = path.join(pkgDir, "validator", manifest.validator.entry);

  if (!exists(pkgDir)) {
    issues.push({ code: "missing-challenge-package", message: `Package ausente para challenge ${manifest.id}: ${pkgDir}` });
    return;
  }
  if (exists(challengeJsonPath)) {
    const raw = readJson(challengeJsonPath) as any;
    if (raw.id !== manifest.id)
      issues.push({ code: "challenge-json-id-mismatch", message: `${manifest.id}: challenge.json id difere do matrix` });
    if (raw.projectId !== manifest.projectId) {
      issues.push({
        code: "challenge-json-project-mismatch",
        message: `${manifest.id}: projectId difere do matrix (${raw.projectId} != ${manifest.projectId})`,
      });
    }
    if (raw.status !== manifest.status) {
      issues.push({
        code: "challenge-json-status-mismatch",
        message: `${manifest.id}: status difere do matrix (${raw.status} != ${manifest.status})`,
      });
    }
  } else {
    issues.push({ code: "missing-challenge-json", message: `challenge.json ausente para ${manifest.id}` });
  }

  if (!exists(starterReadmePath)) {
    issues.push({ code: "missing-starter-readme", message: `${manifest.id}: starter/README.md ausente` });
  }
  if (!exists(validatorPath)) {
    issues.push({
      code: "missing-validator-entry",
      message: `${manifest.id}: validator entry ausente (${path.relative(repoRoot, validatorPath)})`,
    });
  }
}

function checkMatrixAndPackages(issues: CheckIssue[]): MasterChallengeMatrix | null {
  if (!exists(matrixPath)) {
    issues.push({ code: "missing-matrix", message: `Arquivo de matrix ausente: ${path.relative(repoRoot, matrixPath)}` });
    return null;
  }
  const raw = readJson(matrixPath);
  const integrity = checkMasterMatrixIntegrity(raw);
  if (!integrity.ok) {
    for (const e of integrity.errors) issues.push({ code: "matrix-integrity", message: e });
    return null;
  }
  const matrix = integrity.data;
  for (const ch of matrix.challenges) validateChallengePackage(ch, issues);
  return matrix;
}

function checkDocsConsistency(matrix: MasterChallengeMatrix | null, issues: CheckIssue[]): void {
  if (!exists(officialDistributionDoc)) {
    issues.push({
      code: "missing-doc",
      message: `Documento obrigatório ausente: ${path.relative(repoRoot, officialDistributionDoc)}`,
    });
    return;
  }
  if (!matrix) return;
  const docRaw = fs.readFileSync(officialDistributionDoc, "utf8");
  for (const p of matrix.projects) {
    if (!docRaw.includes(p.title)) {
      issues.push({
        code: "doc-project-missing",
        message: `OFFICIAL_CATALOG_DISTRIBUTION.md não referencia projeto: ${p.title}`,
      });
    }
  }
}

function main(): void {
  const issues: CheckIssue[] = [];
  checkTopLevelStructure(issues);
  checkArchitectureImports(issues);
  const matrix = checkMatrixAndPackages(issues);
  checkDocsConsistency(matrix, issues);

  if (issues.length > 0) {
    console.error(`[quality-check] Falha: ${issues.length} problema(s) encontrado(s).`);
    for (const i of issues) console.error(`  - [${i.code}] ${i.message}`);
    process.exit(1);
  }

  const projects = matrix?.projects.length ?? 0;
  const challenges = matrix?.challenges.length ?? 0;
  console.log(
    `[quality-check] OK — estrutura, arquitetura, matrix/packages e docs consistentes (${projects} projetos / ${challenges} desafios).`,
  );
}

main();
