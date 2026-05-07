import fs from "node:fs/promises";
import path from "node:path";

import type { ChallengeManifest, ValidationResult } from "@appsec/contracts";
import { validateSubmissionAllLayers } from "@appsec/validation-runtime";

import { getRepoRootDir } from "../infrastructure/repo/repoPaths";
import { getStateDir, workspacePath as workspacePathFor } from "../infrastructure/state/statePaths";
import { queryChallengeShow } from "./catalogApplication";
import { getActiveProfile, listProgressForProfile } from "./appsecCtfPlatform";

export type FullSubmissionValidationOutcome =
  | { ok: true; result: ValidationResult }
  | { ok: false; error: string; result?: ValidationResult };

function summarizeFailure(result: ValidationResult): string {
  const first = result.feedback[0];
  if (!first) return "Validation failed in one or more layers.";
  return `Validation failed (${first.phase}:${first.code}) - ${first.message}`;
}

function defaultPolicyPackDir(): string {
  // Operational fallback: valid baseline pack (avoids a template incompatible with the runtime).
  return path.join(getRepoRootDir(), "policies", "packs", "secure-config-baselines");
}

function challengePackagePathFromId(challengeId: string): string {
  return path.join(getRepoRootDir(), "projects", "challenges", challengeId);
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.stat(filePath);
    return true;
  } catch (e: unknown) {
    if ((e as { code?: string } | null | undefined)?.code === "ENOENT") return false;
    throw e;
  }
}

function readChallengeId(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return null;
  const challengeId = (raw as { challengeId?: unknown }).challengeId;
  return typeof challengeId === "string" && challengeId.trim().length > 0 ? challengeId : null;
}

async function resolvePolicyPackDir(challengePackagePath: string, explicit?: string): Promise<string | undefined> {
  if (explicit) return explicit;
  const challengePack = path.join(challengePackagePath, "policy");
  if (await exists(path.join(challengePack, "pack.json"))) return challengePack;
  const fallback = defaultPolicyPackDir();
  if (await exists(path.join(fallback, "pack.json"))) return fallback;
  return undefined;
}

async function loadManifest(challengeId: string): Promise<ChallengeManifest> {
  const d = await queryChallengeShow(challengeId);
  if (!d) throw new Error(`Challenge not found in catalog: ${challengeId}`);
  return d.challenge;
}

export async function validateSubmissionFileAllLayers(params: {
  bundlePath: string;
  /** If omitted, tries to use the active profile to resolve the workspace. */
  profileId?: string;
  /** If provided, forces using this workspace. */
  workspacePath?: string;
  policyPackDir?: string;
}): Promise<FullSubmissionValidationOutcome> {
  let raw: unknown;
  try {
    raw = JSON.parse(await fs.readFile(params.bundlePath, "utf8"));
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }

  const challengeId = readChallengeId(raw);
  if (!challengeId) return { ok: false, error: "bundle.challengeId missing or invalid." };

  let manifest: ChallengeManifest;
  try {
    manifest = await loadManifest(challengeId);
  } catch (e: unknown) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed to resolve challenge manifest." };
  }

  const stateDir = getStateDir();
  const profileId =
    params.profileId ??
    (await (async () => {
      const p = await getActiveProfile({ stateDir });
      return p?.profileId ?? undefined;
    })());

  let workspacePath = params.workspacePath;
  if (!workspacePath && profileId) {
    // If progress exists, use the persisted workspace; otherwise build the default path.
    const progress = await listProgressForProfile({ profileId, stateDir });
    const row = progress.find((p) => p.challengeId === challengeId);
    workspacePath = row?.workspacePath ?? workspacePathFor(stateDir, { profileId, challengeId });
  }

  const result = await validateSubmissionAllLayers({
    rawBundle: raw,
    manifest,
    challengePackagePath: challengePackagePathFromId(challengeId),
    workspacePath,
    policyPackDir: await resolvePolicyPackDir(challengePackagePathFromId(challengeId), params.policyPackDir),
    aggregateValidatorId: "submission-validator:v1",
  });

  if (result.finalDecision === "pass") return { ok: true, result };
  return { ok: false, error: summarizeFailure(result), result };
}

