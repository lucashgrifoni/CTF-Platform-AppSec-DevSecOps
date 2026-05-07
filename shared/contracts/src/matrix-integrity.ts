import { parseMasterChallengeMatrix } from "./matrix";
import type { MasterChallengeMatrixParsed } from "./matrix";

export type MatrixIntegrityResult =
  | { ok: true; data: MasterChallengeMatrixParsed }
  | { ok: false; errors: string[] };

/**
 * Deterministic validation: Zod + referential integrity invariants.
 */
export function checkMasterMatrixIntegrity(raw: unknown): MatrixIntegrityResult {
  let data: MasterChallengeMatrixParsed;
  try {
    data = parseMasterChallengeMatrix(raw);
  } catch (e: unknown) {
    return {
      ok: false,
      errors: [e instanceof Error ? e.message : String(e)],
    };
  }

  const errors: string[] = [];
  const ids = new Set<string>();

  for (const c of data.challenges) {
    if (ids.has(c.id)) errors.push(`duplicate challenge id: ${c.id}`);
    ids.add(c.id);
  }

  const projectIds = new Set(data.projects.map((p) => p.id));

  for (const c of data.challenges) {
    if (!projectIds.has(c.projectId)) {
      errors.push(`challenge "${c.id}" references unknown projectId: ${c.projectId}`);
    }
  }

  for (const p of data.projects) {
    for (const cid of p.challengeIds) {
      if (!ids.has(cid)) {
        errors.push(`project "${p.id}" lists nonexistent challengeId: ${cid}`);
      }
    }
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, data };
}
