import fs from "node:fs";
import path from "node:path";

import { LabTargetManifestSchema, type MasterChallengeMatrix } from "@appsec/contracts";

export type LabTargetIssue = { code: string; message: string };

function readJson(p: string): unknown {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function rel(repoRoot: string, p: string): string {
  return path.relative(repoRoot, p);
}

function buildLabTargetIndex(matrix: MasterChallengeMatrix): Map<string, string[]> {
  const byTarget = new Map<string, string[]>();
  for (const ch of matrix.challenges) {
    const tid = ch.labTargetProjectId;
    if (!tid) continue;
    const existing = byTarget.get(tid);
    if (existing) existing.push(ch.id);
    else byTarget.set(tid, [ch.id]);
  }
  return byTarget;
}

function validateReferencedManifests(
  repoRoot: string,
  labRoot: string,
  byTarget: Map<string, string[]>,
  issues: LabTargetIssue[],
): void {
  for (const [targetId, challengeIds] of byTarget) {
    const manifestPath = path.join(labRoot, targetId, "manifest.json");
    if (!fs.existsSync(manifestPath)) {
      issues.push({
        code: "lab-target-missing-manifest",
        message: `labTargetProjectId "${targetId}" referenced by challenges but manifest missing: ${rel(repoRoot, manifestPath)}`,
      });
      continue;
    }
    let raw: unknown;
    try {
      raw = readJson(manifestPath);
    } catch {
      issues.push({
        code: "lab-target-manifest-unreadable",
        message: `manifest unreadable: ${rel(repoRoot, manifestPath)}`,
      });
      continue;
    }
    const parsed = LabTargetManifestSchema.safeParse(raw);
    if (!parsed.success) {
      const detail = parsed.error.issues
        .slice(0, 8)
        .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
        .join("; ");
      issues.push({
        code: "lab-target-manifest-invalid",
        message: `invalid manifest (${rel(repoRoot, manifestPath)}): ${detail}`,
      });
      continue;
    }
    const m = parsed.data;
    if (m.id !== targetId) {
      issues.push({
        code: "lab-target-id-folder-mismatch",
        message: `Folder ${targetId} but manifest.id="${m.id}" (${rel(repoRoot, manifestPath)})`,
      });
    }
    for (const cid of challengeIds) {
      if (!m.linkedChallengeIds.includes(cid)) {
        issues.push({
          code: "lab-target-backlink-missing",
          message: `Challenge ${cid} references ${targetId} but manifest.linkedChallengeIds does not include ${cid}.`,
        });
      }
    }
  }
}

function validateOrphanManifests(
  matrix: MasterChallengeMatrix,
  repoRoot: string,
  labRoot: string,
  issues: LabTargetIssue[],
): void {
  for (const name of fs.readdirSync(labRoot)) {
    const dir = path.join(labRoot, name);
    if (!fs.statSync(dir).isDirectory()) continue;
    const manifestPath = path.join(dir, "manifest.json");
    if (!fs.existsSync(manifestPath)) continue;
    let raw: unknown;
    try {
      raw = readJson(manifestPath);
    } catch {
      continue;
    }
    const parsed = LabTargetManifestSchema.safeParse(raw);
    if (!parsed.success) continue;
    const m = parsed.data;
    for (const cid of m.linkedChallengeIds) {
      const ch = matrix.challenges.find((c) => c.id === cid);
      if (!ch) {
        issues.push({
          code: "lab-target-unknown-challenge",
          message: `manifest ${m.id} references challenge not present in matrix: ${cid}`,
        });
        continue;
      }
      if (ch.labTargetProjectId !== m.id) {
        issues.push({
          code: "lab-target-forwardlink-missing",
          message: `Challenge ${cid} is in linkedChallengeIds of ${m.id} but does not declare labTargetProjectId="${m.id}" (actual: ${ch.labTargetProjectId ?? "undefined"}).`,
        });
      }
    }
  }
}

/**
 * Verifies consistency between matrix, `challenge.json`, and `projects/lab-targets/<id>/manifest.json`.
 * Called by `quality-check` after matrix integrity is verified.
 */
export function collectLabTargetConsistencyIssues(
  matrix: MasterChallengeMatrix,
  repoRoot: string = process.cwd(),
): LabTargetIssue[] {
  const issues: LabTargetIssue[] = [];
  const labRoot = path.join(repoRoot, "projects", "lab-targets");
  const byTarget = buildLabTargetIndex(matrix);

  if (!fs.existsSync(labRoot)) {
    if (byTarget.size > 0) {
      issues.push({
        code: "lab-targets-dir-missing",
        message: `Directory projects/lab-targets missing but matrix references labTargetProjectId.`,
      });
    }
    return issues;
  }

  validateReferencedManifests(repoRoot, labRoot, byTarget, issues);
  validateOrphanManifests(matrix, repoRoot, labRoot, issues);
  return issues;
}
