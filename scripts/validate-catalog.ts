import fs from "node:fs";
import path from "node:path";

import { checkMasterMatrixIntegrity } from "@appsec/contracts";

const repoRoot = process.cwd();
const matrixPath = path.join(repoRoot, "projects", "catalog", "master-challenge-matrix.json");

const raw = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
const result = checkMasterMatrixIntegrity(raw);

if (!result.ok) {
  console.error("[validate-catalog] Falha:");
  for (const err of result.errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `[validate-catalog] OK — schema v${result.data.schemaVersion}, catálogo v${result.data.version}, ` +
    `${result.data.projects.length} projetos, ${result.data.challenges.length} desafios.`,
);
