import fs from "node:fs/promises";

import {
  ProgressStateSchema,
  validateEvidenceBundle,
  type ChallengeManifest,
  type EvidenceBundle as EvidenceBundleT,
  type Leaderboard,
  type LeaderboardEntry,
  type MasterChallengeMatrix,
  type ProgressState,
  type Profile,
  type ValidationResult,
} from "@appsec/contracts";

import { runChallengeValidator } from "@appsec/validation-runtime";
import { calculateScore } from "@appsec/scoring-engine";
import { loadLeaderboard, mergeLeaderboardEntry, saveLeaderboard } from "@appsec/leaderboard-store";

import {
  catalogCachePath,
  getStateDir,
  progressPath,
  profilesPath,
  settingsPath,
  workspacesRootPath,
} from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";
import { hashJsonDeterministic } from "../infrastructure/crypto/hash";
import { ensureOfficialCatalogScaffold } from "./officialCatalogScaffold";
import { getCatalogMatrixView, getChallengeManifest, readMasterCatalogMatrix } from "./internal/catalogService";
import { startChallenge as startChallengeLifecycle } from "./internal/challengeLifecycleService";
import {
  getProgress,
  listAllProgress as listAllProgressFromService,
  listProgressForProfile as listProgressForProfileFromService,
  upsertProgress,
} from "./internal/progressService";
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

  const settings = await jsonFileStore.readJsonFile<any>(settingsPath(stateDir));
  if (!settings) await jsonFileStore.writeJsonAtomic(settingsPath(stateDir), { activeProfileId: null });

  const masterMatrix = await readMasterCatalogMatrix();

  // Garante que todos os challenges do catálogo oficial são startáveis localmente,
  // sem fingir implementação: packages "draft" ficam scaffolded com validator placeholder.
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

export async function listChallenges(params?: { stateDir?: string }): Promise<{ projects: MasterChallengeMatrix["projects"]; challenges: ChallengeManifest[] }> {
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

export async function startChallenge(params: { profileId: string; challengeId: string }): Promise<{ workspacePath: string }> {
  const stateDir = getStateDir();
  return startChallengeLifecycle({
    stateDir,
    profileId: params.profileId,
    challengeId: params.challengeId,
    nowIso,
  });
}

export async function validateChallenge(params: {
  profileId: string;
  challengeId: string;
}): Promise<{ report: ValidationResult; points: number }> {
  const stateDir = getStateDir();
  const progress = await getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
  if (!progress) throw new Error(`Challenge not started. Run start first: ${params.challengeId}`);

  const manifest = await getChallengeManifest(stateDir, params.challengeId);
  const challengePackagePath = getChallengePackagePath(manifest.id);

  const report = await runChallengeValidator({
    workspacePath: progress.workspacePath,
    manifest,
    challengePackagePath,
  });

  const score = calculateScore({ manifest, result: report });

  const updated: ProgressState = {
    ...progress,
    workshopStep: "validate",
    attempts: progress.attempts + 1,
    lastValidation: report,
    updatedAt: nowIso(),
  };

  await upsertProgress(stateDir, updated);

  return { report, points: score.totalPoints };
}

export async function submitEvidence(params: {
  profileId: string;
  challengeId: string;
  evidenceBundlePath: string;
}): Promise<{ points: number; leaderboard: Leaderboard }> {
  const stateDir = getStateDir();
  const progress = await getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
  if (!progress) throw new Error(`Challenge not started. Run start first: ${params.challengeId}`);

  const manifest = await getChallengeManifest(stateDir, params.challengeId);
  const raw = await fs.readFile(params.evidenceBundlePath, "utf8");
  const parsed = validateEvidenceBundle(JSON.parse(raw));
  if (!parsed.success) throw new Error(`Evidence bundle inválido: ${parsed.error.message}`);
  const evidence: EvidenceBundleT = parsed.data;

  if (evidence.challengeId !== params.challengeId) throw new Error(`Evidence bundle challengeId mismatch.`);
  if (evidence.participant.profileId !== params.profileId) throw new Error(`Evidence bundle profileId mismatch.`);

  const computedHash = hashJsonDeterministic(evidence.validationResult);
  if (computedHash !== evidence.validationResultHash) throw new Error(`Evidence bundle validationResultHash invalid.`);

  const score = calculateScore({ manifest, result: evidence.validationResult, evidence });

  const submissionDir = path.join(stateDir, "submissions");
  await fs.mkdir(submissionDir, { recursive: true });
  const storedPath = path.join(submissionDir, `${evidence.submissionId}.json`);
  await fs.writeFile(storedPath, JSON.stringify(evidence, null, 2), "utf8");

  const updatedProgress: ProgressState = {
    ...progress,
    workshopStep: "submit",
    updatedAt: nowIso(),
  };
  await upsertProgress(stateDir, updatedProgress);

  // Update leaderboard only on pass in this foundation.
  const current = await loadLeaderboard(stateDir);
  const nextEntry: Omit<LeaderboardEntry, "bestSubmittedAt" | "bestValidationAt"> & {
    bestValidationAt: string;
    bestSubmittedAt: string;
  } = {
    profileId: params.profileId,
    displayName: evidence.participant.displayName ?? "Participant",
    challengeId: params.challengeId,
    totalPoints: score.totalPoints,
    pointsByCategory: score.pointsByCategory,
    bestValidationAt: evidence.createdAt,
    bestSubmittedAt: nowIso(),
  };

  const merged =
    score.ok
      ? mergeLeaderboardEntry({
          current,
          next: nextEntry,
        })
      : current;

  await saveLeaderboard(stateDir, merged);
  return { points: score.totalPoints, leaderboard: merged };
}

export async function getWorkshopState(params: { profileId: string; challengeId: string }): Promise<ProgressState | null> {
  const stateDir = getStateDir();
  return getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
}

export async function getLeaderboardSnapshot(): Promise<Leaderboard> {
  const stateDir = getStateDir();
  return loadLeaderboard(stateDir);
}

