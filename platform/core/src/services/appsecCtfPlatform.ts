import fs from "node:fs/promises";

import {
  type ChallengeManifest,
  type Leaderboard,
  type MasterChallengeMatrix,
  type ProgressState,
  type Profile,
  type ValidationResult,
} from "@appsec/contracts";

import { loadLeaderboard } from "@appsec/leaderboard-store";

import {
  catalogCachePath,
  getStateDir,
  progressPath,
  profilesPath,
  settingsPath,
  workspacesRootPath,
} from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";
import { ensureOfficialCatalogScaffold } from "./officialCatalogScaffold";
import { getCatalogMatrixView, getChallengeManifest, readMasterCatalogMatrix } from "./internal/catalogService";
import {
  resetChallengeWorkspace as resetChallengeWorkspaceLifecycle,
  startChallenge as startChallengeLifecycle,
} from "./internal/challengeLifecycleService";
import {
  getProgress,
  listAllProgress as listAllProgressFromService,
  listProgressForProfile as listProgressForProfileFromService,
  upsertProgress,
} from "./internal/progressService";
import {
  InvalidEvidenceBundleError,
  submitEvidence as submitEvidenceOrchestration,
} from "./internal/submissionOrchestrationService";

/** Thrown when an evidence bundle does not match the schema; carries per-field issues. */
export { InvalidEvidenceBundleError };
import { validateChallenge as validateChallengeOrchestration } from "./internal/validationOrchestrationService";
import {
  createProfile,
  findProfileByDisplayName,
  getActiveProfileId,
  listProfiles,
  saveProfiles,
  setActiveProfileId,
} from "./internal/profileService";

function nowIso(): string {
  return new Date().toISOString();
}

export type BootstrapResult = { stateDir: string; catalogVersion: number };

export async function bootstrapLab(): Promise<BootstrapResult> {
  const stateDir = getStateDir();
  await fs.mkdir(stateDir, { recursive: true });
  await fs.mkdir(workspacesRootPath(stateDir), { recursive: true });

  const profiles = await jsonFileStore.readJsonFile<Profile[]>(profilesPath(stateDir));
  if (!profiles) await jsonFileStore.writeJsonAtomic(profilesPath(stateDir), []);

  const progress = await jsonFileStore.readJsonFile<ProgressState[]>(progressPath(stateDir));
  if (!progress) await jsonFileStore.writeJsonAtomic(progressPath(stateDir), []);

  const settings = await jsonFileStore.readJsonFile<unknown>(settingsPath(stateDir));
  if (!settings) await jsonFileStore.writeJsonAtomic(settingsPath(stateDir), { activeProfileId: null });

  const masterMatrix = await readMasterCatalogMatrix();

  // Ensures all challenges in the official catalog are startable locally,
  // without faking implementation: "draft" packages are scaffolded with a placeholder validator.
  await ensureOfficialCatalogScaffold({ matrix: masterMatrix });

  await jsonFileStore.writeJsonAtomic(catalogCachePath(stateDir), masterMatrix);

  return { stateDir, catalogVersion: masterMatrix.version };
}

export async function resolveChallengeManifest(params: { challengeId: string; stateDir?: string }): Promise<ChallengeManifest> {
  const stateDir = params.stateDir ?? getStateDir();
  return getChallengeManifest(stateDir, params.challengeId);
}

export async function getCatalogMatrix(params?: { stateDir?: string }): Promise<{
  projects: MasterChallengeMatrix["projects"];
  challenges: ChallengeManifest[];
}> {
  const stateDir = params?.stateDir ?? getStateDir();
  return getCatalogMatrixView({ stateDir });
}

export async function listAllProgress(params?: { stateDir?: string }): Promise<ProgressState[]> {
  const stateDir = params?.stateDir ?? getStateDir();
  return listAllProgressFromService(stateDir);
}

export async function listProgressForProfile(params: { profileId: string; stateDir?: string }): Promise<ProgressState[]> {
  const stateDir = params.stateDir ?? getStateDir();
  return listProgressForProfileFromService({ stateDir, profileId: params.profileId });
}

export async function listChallenges(params?: {
  stateDir?: string;
}): Promise<{ projects: MasterChallengeMatrix["projects"]; challenges: ChallengeManifest[] }> {
  const stateDir = params?.stateDir ?? getStateDir();
  return getCatalogMatrixView({ stateDir });
}

export async function createOrActivateProfile(params: { displayName: string }): Promise<Profile> {
  const stateDir = getStateDir();
  const profiles = await listProfiles(stateDir);
  const existing = findProfileByDisplayName(profiles, params.displayName);
  if (existing) {
    await setActiveProfileId(stateDir, existing.profileId);
    return existing;
  }

  const profile = createProfile(params.displayName, nowIso());

  await saveProfiles(stateDir, [...profiles, profile]);
  await setActiveProfileId(stateDir, profile.profileId);
  return profile;
}

export async function setActiveProfileByDisplayName(params: { displayName: string }): Promise<Profile> {
  const stateDir = getStateDir();
  const profiles = await listProfiles(stateDir);
  const existing = findProfileByDisplayName(profiles, params.displayName);
  if (!existing) throw new Error(`Profile not found for displayName: ${params.displayName}`);
  await setActiveProfileId(stateDir, existing.profileId);
  return existing;
}

export async function getActiveProfile(params?: { stateDir?: string }): Promise<Profile | null> {
  const stateDir = params?.stateDir ?? getStateDir();
  const profileId = await getActiveProfileId(stateDir);
  if (!profileId) return null;
  const profiles = await listProfiles(stateDir);
  return profiles.find((p) => p.profileId === profileId) ?? null;
}

/**
 * Opens the workspace, creating it from the starter on first use. Idempotent: an
 * existing workspace and its progress are preserved. Use `resetChallengeWorkspace` to
 * discard modifications.
 */
export async function startChallenge(params: {
  profileId: string;
  challengeId: string;
}): Promise<{ workspacePath: string; created: boolean }> {
  const stateDir = getStateDir();
  return startChallengeLifecycle({
    stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
    nowIso,
  });
}

/** Discards the workspace and rebuilds it from the starter. Honours `keepProgress`. */
export async function resetChallengeWorkspace(params: {
  profileId: string;
  challengeId: string;
  keepProgress?: boolean;
}): Promise<{ workspacePath: string }> {
  const stateDir = getStateDir();
  return resetChallengeWorkspaceLifecycle({
    stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
    keepProgress: params.keepProgress ?? false,
    nowIso,
  });
}

export async function validateChallenge(params: {
  profileId: string;
  challengeId: string;
}): Promise<{ report: ValidationResult; points: number; attempts: number }> {
  const stateDir = getStateDir();
  return validateChallengeOrchestration({
    stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
    nowIso,
  });
}

/** `dryRun` runs every submit gate and computes the score without writing anything. */
export async function submitEvidence(params: {
  profileId: string;
  challengeId: string;
  evidenceBundlePath: string;
  dryRun?: boolean;
}): Promise<{ points: number; leaderboard: Leaderboard; score: import("@appsec/contracts").ScoreResult }> {
  const stateDir = getStateDir();
  return submitEvidenceOrchestration({
    stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
    evidenceBundlePath: params.evidenceBundlePath,
    dryRun: params.dryRun,
    nowIso,
  });
}

export async function getWorkshopState(params: { profileId: string; challengeId: string }): Promise<ProgressState | null> {
  const stateDir = getStateDir();
  return getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
}

export async function getLeaderboardSnapshot(): Promise<Leaderboard> {
  const stateDir = getStateDir();
  return loadLeaderboard(stateDir);
}

export async function resetChallengeProgress(params: { profileId: string; challengeId: string }): Promise<void> {
  const stateDir = getStateDir();
  const existing = await getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
  if (!existing) return;
  await upsertProgress(stateDir, {
    profileId: params.profileId,
    challengeId: params.challengeId,
    workspacePath: existing.workspacePath,
    workshopStep: "plan",
    attempts: 0,
    startedAt: existing.startedAt,
    lastValidation: undefined,
    updatedAt: nowIso(),
  });
}
