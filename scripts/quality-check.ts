import fs from "node:fs";
import path from "node:path";

import { checkMasterMatrixIntegrity, type ChallengeManifest, type MasterChallengeMatrix } from "@appsec/contracts";

import { collectLabTargetConsistencyIssues } from "./labTargetIntegrity";

type CheckIssue = { code: string; message: string };

const repoRoot = process.cwd();
const matrixPath = path.join(repoRoot, "projects", "catalog", "master-challenge-matrix.json");
const docsDir = path.join(repoRoot, "docs");
const officialDistributionDoc = path.join(docsDir, "OFFICIAL_CATALOG_DISTRIBUTION.md");
const challengePackagesRoot = path.join(repoRoot, "projects", "challenges");

// Compatibilidade temporária: challenges já existentes com formato legado.
const legacyLabTestsAllowList = new Set([
  "fix-path-traversal-01",
  "api-security-01",
  "cicd-security-02",
  "iac-security-02",
  "k8s-container-01",
]);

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

function normalizePath(value: string): string {
  return value.split(path.sep).join("/");
}

function isInDir(absFile: string, segments: string[]): boolean {
  const rel = normalizePath(path.relative(repoRoot, absFile));
  return rel.startsWith(`${segments.join("/")}/`);
}

function isPackageRef(target: string, prefix: string): boolean {
  return target === prefix || target.startsWith(`${prefix}/`);
}

function relativeResolvesUnder(absFile: string, target: string, rootSegments: string[]): boolean {
  if (!target.startsWith(".")) return false;
  const resolved = normalizePath(path.resolve(path.dirname(absFile), target));
  const rootAbs = normalizePath(path.join(repoRoot, ...rootSegments));
  return resolved.startsWith(rootAbs);
}

function importTargets(raw: string): string[] {
  const targets: string[] = [];
  const re = /\b(?:from\s+|import\s*\()\s*["']([^"']+)["']/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const target = m[1]?.trim();
    if (target) targets.push(target);
  }
  return targets;
}

function checkCoreDependsOnUiCli(filePath: string, rel: string, targets: string[], issues: CheckIssue[]): void {
  if (!isInDir(filePath, ["platform", "core", "src"])) return;
  for (const t of targets) {
    if (
      isPackageRef(t, "@appsec/ctf-cli") ||
      isPackageRef(t, "@appsec/localhost-ui") ||
      relativeResolvesUnder(filePath, t, ["cli"]) ||
      relativeResolvesUnder(filePath, t, ["ui"])
    ) {
      issues.push({
        code: "architecture-boundary-violation",
        message: `Import proibido em core (dependência de CLI/UI): ${rel} -> ${t}`,
      });
    }
  }
}

function checkContractsIsolation(filePath: string, rel: string, targets: string[], issues: CheckIssue[]): void {
  if (!isInDir(filePath, ["shared", "contracts", "src"])) return;
  for (const t of targets) {
    if (
      isPackageRef(t, "@appsec/platform-core") ||
      isPackageRef(t, "@appsec/validation-runtime") ||
      isPackageRef(t, "@appsec/scoring-engine") ||
      isPackageRef(t, "@appsec/leaderboard-store") ||
      isPackageRef(t, "@appsec/ctf-cli") ||
      isPackageRef(t, "@appsec/localhost-ui") ||
      relativeResolvesUnder(filePath, t, ["platform"]) ||
      relativeResolvesUnder(filePath, t, ["cli"]) ||
      relativeResolvesUnder(filePath, t, ["ui"])
    ) {
      issues.push({
        code: "architecture-boundary-violation",
        message: `Import proibido em contracts (dependência externa de camada): ${rel} -> ${t}`,
      });
    }
  }
}

function checkDomainIsolation(filePath: string, rel: string, targets: string[], issues: CheckIssue[]): void {
  const isDomain = isInDir(filePath, ["platform", "core", "src", "domain"]);
  const isTestFile = rel.endsWith(".test.ts") || rel.endsWith(".test.js");
  if (!isDomain || isTestFile) return;
  for (const t of targets) {
    if (
      relativeResolvesUnder(filePath, t, ["platform", "core", "src", "infrastructure"]) ||
      relativeResolvesUnder(filePath, t, ["platform", "core", "src", "application"]) ||
      relativeResolvesUnder(filePath, t, ["platform", "core", "src", "services"])
    ) {
      issues.push({
        code: "architecture-boundary-violation",
        message: `Import proibido em domain (dependência de camada superior): ${rel} -> ${t}`,
      });
    }
  }
}

function checkNoInterfaceFrameworkInAppServices(filePath: string, rel: string, targets: string[], issues: CheckIssue[]): void {
  const isAppOrService =
    isInDir(filePath, ["platform", "core", "src", "application"]) || isInDir(filePath, ["platform", "core", "src", "services"]);
  if (!isAppOrService) return;
  for (const t of targets) {
    if (t === "commander" || t === "express" || t === "@types/express") {
      issues.push({
        code: "architecture-boundary-violation",
        message: `Import proibido em application/services (framework de interface): ${rel} -> ${t}`,
      });
    }
  }
}

function checkArchitectureImports(issues: CheckIssue[]): void {
  const sourceFiles = listFilesRecursive(repoRoot).filter(
    (f) => (f.endsWith(".ts") || f.endsWith(".js")) && !f.includes(`${path.sep}node_modules${path.sep}`),
  );

  for (const filePath of sourceFiles) {
    const rel = normalizePath(path.relative(repoRoot, filePath));
    const raw = fs.readFileSync(filePath, "utf8");
    const targets = importTargets(raw);
    checkCoreDependsOnUiCli(filePath, rel, targets, issues);
    checkContractsIsolation(filePath, rel, targets, issues);
    checkDomainIsolation(filePath, rel, targets, issues);
    checkNoInterfaceFrameworkInAppServices(filePath, rel, targets, issues);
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
    const rawLab =
      raw && typeof raw === "object" && "labTargetProjectId" in raw
        ? (raw as { labTargetProjectId?: unknown }).labTargetProjectId
        : undefined;
    const rawLabStr = typeof rawLab === "string" ? rawLab : undefined;
    if (rawLabStr !== manifest.labTargetProjectId) {
      issues.push({
        code: "challenge-json-lab-target-mismatch",
        message: `${manifest.id}: labTargetProjectId na matriz (${manifest.labTargetProjectId ?? "undefined"}) difere de challenge.json (${rawLabStr ?? "undefined"})`,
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

function checkLabTestsContractForNewChallenges(issues: CheckIssue[]): void {
  const files = listFilesRecursive(challengePackagesRoot).filter((f) => f.endsWith(path.join("lab-tests", "run.js")));
  for (const filePath of files) {
    const rel = path.relative(repoRoot, filePath).split(path.sep).join("/");
    const challengeId = path.basename(path.dirname(path.dirname(filePath)));
    if (legacyLabTestsAllowList.has(challengeId)) continue;

    const raw = fs.readFileSync(filePath, "utf8");
    const appearsNewContract = raw.includes("contractVersion") && raw.includes("cases") && raw.includes("summary");
    if (!appearsNewContract) {
      issues.push({
        code: "lab-tests-legacy-not-allowed",
        message: `Challenge ${challengeId} usa lab-tests legado. Novos challenges devem retornar LabTestRunResult (${rel}).`,
      });
    }
  }
}

function main(): void {
  const issues: CheckIssue[] = [];
  checkTopLevelStructure(issues);
  checkArchitectureImports(issues);
  const matrix = checkMatrixAndPackages(issues);
  if (matrix) {
    for (const i of collectLabTargetConsistencyIssues(matrix)) issues.push(i);
  }
  checkDocsConsistency(matrix, issues);
  checkLabTestsContractForNewChallenges(issues);

  if (issues.length > 0) {
    console.error(`[quality-check] Falha: ${issues.length} problema(s) encontrado(s).`);
    for (const i of issues) console.error(`  - [${i.code}] ${i.message}`);
    process.exit(1);
  }

  const projects = matrix?.projects.length ?? 0;
  const challenges = matrix?.challenges.length ?? 0;
  console.log(
    `[quality-check] OK — estrutura, arquitetura, matrix/packages, lab-targets e docs consistentes (${projects} projetos / ${challenges} desafios).`,
  );
}

main();
