import path from "node:path";

import type { ChallengeManifest, LabTestRunResult } from "@appsec/contracts";
import { runChallengeLabTests } from "@appsec/lab-tests-runtime";

import { getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { getStateDir, workspacePath as workspacePathFor } from "../infrastructure/state/statePaths";
import { getActiveProfile, listProgressForProfile } from "./appsecCtfPlatform";
import { queryCatalogList } from "./catalogApplication";
import type { CatalogListFilter } from "../domain/catalogFilter";

function challengePackagePathFromId(challengeId: string): string {
  return path.join(getRepoRootDir(), "projects", "challenges", challengeId);
}

export async function runLabTestsForChallenge(params: {
  manifest: ChallengeManifest;
  workspacePath: string;
}): Promise<{ ok: true; result: LabTestRunResult } | { ok: false; skipped: true; reason: string }> {
  const r = await runChallengeLabTests({
    manifest: params.manifest,
    challengePackagePath: challengePackagePathFromId(params.manifest.id),
    workspacePath: params.workspacePath,
  });
  if (r.kind === "skipped") return { ok: false, skipped: true, reason: r.reason };
  return { ok: true, result: r.result };
}

export async function runLabTestsForSelection(params: {
  filter: CatalogListFilter;
  /** Uses the active profile to resolve the workspace. */
  profileId?: string;
}): Promise<{ challenges: Array<{ manifest: ChallengeManifest; outcome: Awaited<ReturnType<typeof runLabTestsForChallenge>> }> }> {
  const { challenges } = await queryCatalogList(params.filter);
  const stateDir = getStateDir();
  const profileId =
    params.profileId ??
    (await (async () => {
      const p = await getActiveProfile({ stateDir });
      return p?.profileId ?? undefined;
    })());

  let progress = [] as Awaited<ReturnType<typeof listProgressForProfile>>;
  if (profileId) progress = await listProgressForProfile({ profileId, stateDir });

  const out: Array<{ manifest: ChallengeManifest; outcome: Awaited<ReturnType<typeof runLabTestsForChallenge>> }> = [];
  for (const m of challenges) {
    const row = profileId ? progress.find((p) => p.challengeId === m.id) : undefined;
    const ws = row?.workspacePath ?? (profileId ? workspacePathFor(stateDir, { profileId, challengeId: m.id }) : "");
    if (!ws) {
      out.push({ manifest: m, outcome: { ok: false, skipped: true, reason: "No profile/workspace" } });
      continue;
    }
    out.push({ manifest: m, outcome: await runLabTestsForChallenge({ manifest: m, workspacePath: ws }) });
  }
  return { challenges: out };
}

