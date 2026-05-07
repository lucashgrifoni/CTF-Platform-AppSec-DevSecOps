import fs from "node:fs";
import path from "node:path";

import { checkMasterMatrixIntegrity } from "@appsec/contracts";

import { collectMissingChallengePackageDirs } from "./challengePackageDirs";
import { collectChallengeJsonZodErrors } from "./challengeManifestGate";

const repoRoot = process.cwd();
const matrixPath = path.join(repoRoot, "projects", "catalog", "master-challenge-matrix.json");
const packsRoot = path.join(repoRoot, "policies", "packs");

const raw = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
const result = checkMasterMatrixIntegrity(raw);

if (!result.ok) {
  console.error("[validate-catalog] Failed:");
  for (const err of result.errors) console.error(`  - ${err}`);
  process.exit(1);
}

const ids = result.data.challenges.map((c) => c.id);

const dirErrors = collectMissingChallengePackageDirs(ids);
if (dirErrors.length) {
  console.error("[validate-catalog] Failed — missing or invalid challenge folders:");
  for (const err of dirErrors) console.error(`  - ${err}`);
  process.exit(1);
}

const manifestErrors = collectChallengeJsonZodErrors(ids);
if (manifestErrors.length) {
  console.error("[validate-catalog] Failed — challenge.json invalid or inconsistent with the package id:");
  for (const err of manifestErrors) console.error(`  - ${err}`);
  process.exit(1);
}

// Verifies policyPackIds references: each referenced packId must exist in policies/packs/.
function loadKnownPackIds(): Set<string> {
  const known = new Set<string>();
  if (!fs.existsSync(packsRoot)) return known;
  for (const entry of fs.readdirSync(packsRoot)) {
    const packJson = path.join(packsRoot, entry, "pack.json");
    if (fs.existsSync(packJson)) {
      try {
        const manifest = JSON.parse(fs.readFileSync(packJson, "utf8")) as { packId?: unknown };
        if (typeof manifest.packId === "string") known.add(manifest.packId);
      } catch {
        // invalid file — silently ignore; malformed pack.json will be detected by policy-runtime
      }
    }
  }
  return known;
}

const knownPackIds = loadKnownPackIds();
const policyPackErrors: string[] = [];
for (const challenge of result.data.challenges) {
  const packIds: string[] = (challenge as { policyPackIds?: string[] }).policyPackIds ?? [];
  for (const packId of packIds) {
    if (!knownPackIds.has(packId)) {
      policyPackErrors.push(`challenge "${challenge.id}" references unknown packId: "${packId}" (not found in policies/packs/)`);
    }
  }
}
if (policyPackErrors.length) {
  console.error("[validate-catalog] Failed — invalid policyPackIds:");
  for (const err of policyPackErrors) console.error(`  - ${err}`);
  process.exit(1);
}

// Verifies that all tags use kebab-case (lowercase, hyphens, no spaces or slashes).
function toKebab(tag: string): string {
  return tag.toLowerCase().replace(/[/ ]+/g, "-");
}

const tagErrors: string[] = [];
for (const challenge of result.data.challenges) {
  const tags: string[] = (challenge as { technicalTags?: string[] }).technicalTags ?? [];
  for (const tag of tags) {
    if (tag !== toKebab(tag)) {
      tagErrors.push(`challenge "${challenge.id}": tag is not in kebab-case: "${tag}" (expected: "${toKebab(tag)}")`);
    }
  }
}
if (tagErrors.length) {
  console.error("[validate-catalog] Failed — tags not normalized (must be kebab-case):");
  for (const err of tagErrors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `[validate-catalog] OK — schema v${result.data.schemaVersion}, catalog v${result.data.version}, ` +
    `${result.data.projects.length} projects, ${result.data.challenges.length} challenges; ` +
    `packages + challenge.json (Zod) + policyPackIds verified.`,
);
