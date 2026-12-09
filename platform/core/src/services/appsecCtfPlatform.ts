import fs from "node:fs/promises";
import path from "node:path";

import { runDiscoveryHarness, runStageChecker } from "@appsec/validation-runtime";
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
import {
  discoveryFlag, loadInstallKey, matchesDiscoveryFlag, newDiscoveryNonce, operationFlag, operationReceipt, verifyOperationFlag,
} from "../infrastructure/crypto/discovery";
import { getChallengePackagePath } from "../infrastructure/repo/repoPaths";
import { unlockLayer } from "../infrastructure/crypto/operationLayers";
import { ensureOfficialCatalogScaffold } from "./officialCatalogScaffold";
import { getCatalogMatrixView, getChallengeManifest, readMasterCatalogMatrix } from "./internal/catalogService";
import {
  resetChallengeWorkspace as resetChallengeWorkspaceLifecycle,
  startChallenge as startChallengeLifecycle,
  newOperationProgress,
} from "./internal/challengeLifecycleService";
import {
  getProgress,
  listAllProgress as listAllProgressFromService,
  listProgressForProfile as listProgressForProfileFromService,
  mutateProgressRow,
  upsertProgress,
} from "./internal/progressService";
import {
  InvalidEvidenceBundleError,
  submitEvidence as submitEvidenceOrchestration,
} from "./internal/submissionOrchestrationService";

/** Thrown when an evidence bundle does not match the schema; carries per-field issues. */
export { InvalidEvidenceBundleError };
export { ExpertLockedError } from "./internal/challengeLifecycleService";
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
}): Promise<{
  points: number;
  leaderboard: Leaderboard;
  score: import("@appsec/contracts").ScoreResult;
  /** Progression before and after; absent on a dry run, which writes nothing. */
  progression?: import("@appsec/contracts").SubmissionProgressionDelta;
}> {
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
  const manifest = (await getCatalogMatrix({ stateDir })).challenges.find(challenge => challenge.id === params.challengeId);
  const discovery = existing.huntNonce || manifest?.hunt;
  await upsertProgress(stateDir, {
    profileId: params.profileId,
    challengeId: params.challengeId,
    workspacePath: existing.workspacePath,
    workshopStep: "plan",
    attempts: 0,
    operation: manifest?.operation ? newOperationProgress(manifest.operation) : undefined,
    huntNonce: discovery ? newDiscoveryNonce() : undefined,
    startedAt: existing.startedAt,
    lastValidation: undefined,
    updatedAt: nowIso(),
  });
}

export type DiscoveryOutcome =
  | { ok: true; output: string }
  | { ok: false; reason: "not-started" | "input-too-large" | "input-has-token" | "timeout" | "harness-error" };

/**
 * Discovery step: runs the challenge harness against the package's original starter with the
 * player's input, as a separate process. The input is stored as the row's `huntLastInput`.
 */
export async function runDiscovery(params: {
  profileId: string;
  challengeId: string;
  input: string;
}): Promise<DiscoveryOutcome> {
  const stateDir = getStateDir();
  const manifest = await getChallengeManifest(stateDir, params.challengeId);
  if (!manifest.hunt) throw new Error("This challenge has no discovery step.");
  if (Buffer.byteLength(params.input, "utf8") > 8192) return { ok: false, reason: "input-too-large" };
  if (/CTF\{[0-9a-f]{32}\}/.test(params.input)) return { ok: false, reason: "input-has-token" };
  const existing = await getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
  if (!existing?.huntNonce) return { ok: false, reason: "not-started" };
  const row = await mutateProgressRow(stateDir, params, current => ({
    ...current, huntLastInput: params.input, updatedAt: nowIso(),
  }));
  const packagePath = getChallengePackagePath(manifest.id);
  const run = runDiscoveryHarness({
    harnessPath: path.join(packagePath, manifest.hunt.harness),
    targetDir: path.join(packagePath, "starter"),
    input: params.input,
    token: discoveryFlag(await loadInstallKey(stateDir), row),
  });
  return run.ok ? { ok: true, output: run.output } : { ok: false, reason: run.reason };
}

export type StageOutcome =
  | { ok: true; output: string; solved: boolean; receipt?: string }
  | { ok: false; reason: "not-started" | "no-such-stage" | "previous-missing" | "input-too-large" | "input-has-token" | "timeout" | "harness-error" };

/**
 * Runs stage `stageNumber` (1-based) of an operation against the package's original starter.
 * A solved run records the stage with a chained receipt and removes every later stage, so
 * redoing an earlier stage means redoing the ones after it. Every run is counted.
 */
export async function runOperationStage(params: {
  profileId: string;
  challengeId: string;
  stageNumber: number;
  input: string;
}): Promise<StageOutcome> {
  const stateDir = getStateDir();
  const manifest = await getChallengeManifest(stateDir, params.challengeId);
  if (!manifest.operation) throw new Error("This challenge is not an operation.");
  const stages = manifest.operation.stages;
  const index = params.stageNumber - 1;
  if (!Number.isInteger(params.stageNumber) || index < 0 || index >= stages.length) return { ok: false, reason: "no-such-stage" };
  if (Buffer.byteLength(params.input, "utf8") > 8192) return { ok: false, reason: "input-too-large" };
  if (/CTF\{[0-9a-f]{32}\}/.test(params.input)) return { ok: false, reason: "input-has-token" };

  const row = await getProgress({ stateDir, profileId: params.profileId, challengeId: params.challengeId });
  const state = row?.operation;
  if (!row || !state) return { ok: false, reason: "not-started" };
  const stage = stages[index];
  const previousRecord = index > 0 ? state.records[stages[index - 1].id] : undefined;
  if (index > 0 && !previousRecord) return { ok: false, reason: "previous-missing" };

  const key = await loadInstallKey(stateDir);
  const isLast = index === stages.length - 1;
  const packagePath = getChallengePackagePath(manifest.id);
  const run = runStageChecker({
    checkerPath: path.join(packagePath, stage.checker),
    targetDir: path.join(packagePath, "starter"),
    input: params.input,
    scenario: state.scenario,
    previous: previousRecord ? { stamps: previousRecord.stamps, solvedAt: previousRecord.solvedAt } : null,
    token: isLast && previousRecord ? operationFlag(key, row, state, previousRecord.receipt) : undefined,
  });

  let receipt: string | undefined;
  await mutateProgressRow(stateDir, params, current => {
    const op = current.operation;
    if (!op) return current;
    const runs = { ...op.runs, [stage.id]: (op.runs[stage.id] ?? 0) + 1 };
    if (!run.ok || !run.solved) return { ...current, updatedAt: nowIso(), operation: { ...op, runs } };
    // The chain may have changed since the checker started; record against the current state.
    const prev = index > 0 ? op.records[stages[index - 1].id] : undefined;
    if (index > 0 && !prev) return { ...current, updatedAt: nowIso(), operation: { ...op, runs } };
    const solvedAt = nowIso();
    receipt = operationReceipt(key, current, op, stage.id, prev?.receipt ?? "", run.stamps);
    const records: typeof op.records = {};
    for (const s of stages.slice(0, index)) if (op.records[s.id]) records[s.id] = op.records[s.id];
    records[stage.id] = { stamps: run.stamps, solvedAt, input: params.input, receipt };
    const { flagCapturedAt: _dropped, ...rest } = op;
    return { ...current, updatedAt: solvedAt, lastValidation: undefined, operation: { ...rest, runs, records } };
  });

  if (!run.ok) return { ok: false, reason: run.reason };
  // A solved stage opens the next stage's layer (briefing and code) in the workspace.
  if (run.solved && receipt) await unlockLayer(row.workspacePath, manifest.operation, index + 1, state, key);
  return run.solved ? { ok: true, output: run.output, solved: true, receipt } : { ok: true, output: run.output, solved: false };
}

type FlagOutcome = "miss" | "captured" | "input-required" | "stages-required";

export async function submitDiscoveryFlag(params: {
  profileId: string;
  challengeId: string;
  value: string;
}): Promise<FlagOutcome> {
  const stateDir = getStateDir();
  const manifest = await getChallengeManifest(stateDir, params.challengeId);
  if (!manifest.hunt && !manifest.operation) throw new Error("This challenge has no discovery step.");
  const key = await loadInstallKey(stateDir);
  let outcome: FlagOutcome = "miss";
  await mutateProgressRow(stateDir, params, row => {
    const updatedAt = nowIso();
    if (manifest.operation) {
      outcome = verifyOperationFlag(key, row, manifest.operation.stages, params.value);
      if (outcome !== "captured" || !row.operation || row.operation.flagCapturedAt) return row;
      return { ...row, updatedAt, operation: { ...row.operation, flagCapturedAt: updatedAt } };
    }
    const next = { ...row, updatedAt, huntAttempts: (row.huntAttempts ?? 0) + 1 };
    if (!matchesDiscoveryFlag(key, row, params.value)) return next;
    if (row.huntLastInput === undefined) {
      outcome = "input-required";
      return next;
    }
    outcome = "captured";
    if (row.huntCapturedAt) return next;
    return { ...next, huntCapturedAt: updatedAt, huntPayload: row.huntLastInput, lastValidation: undefined };
  });
  return outcome;
}
