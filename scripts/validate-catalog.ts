import fs from "node:fs";
import path from "node:path";

import { checkMasterMatrixIntegrity } from "@appsec/contracts";

import { collectMissingChallengePackageDirs } from "./challengePackageDirs";
import { collectChallengeJsonZodErrors } from "./challengeManifestGate";

const repoRoot = process.cwd();
const matrixPath = path.join(repoRoot, "projects", "catalog", "master-challenge-matrix.json");

const raw = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
const result = checkMasterMatrixIntegrity(raw);

if (!result.ok) {
  console.error("[validate-catalog] Falha:");
  for (const err of result.errors) console.error(`  - ${err}`);
  process.exit(1);
}

const ids = result.data.challenges.map((c) => c.id);

const dirErrors = collectMissingChallengePackageDirs(ids);
if (dirErrors.length) {
  console.error("[validate-catalog] Falha — pastas de challenge em falta ou inválidas:");
  for (const err of dirErrors) console.error(`  - ${err}`);
  process.exit(1);
}

const manifestErrors = collectChallengeJsonZodErrors(ids);
if (manifestErrors.length) {
  console.error("[validate-catalog] Falha — challenge.json inválido ou inconsistente com o id do package:");
  for (const err of manifestErrors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `[validate-catalog] OK — schema v${result.data.schemaVersion}, catálogo v${result.data.version}, ` +
    `${result.data.projects.length} projetos, ${result.data.challenges.length} desafios; ` +
    `packages + challenge.json (Zod) verificados.`,
);
