import { randomInt } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { type ChallengeManifest, type ProgressState, ProgressStateSchema } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { workspacePath } from "../../infrastructure/state/statePaths";
import { loadInstallKey, newDiscoveryNonce } from "../../infrastructure/crypto/discovery";
import { lockLayers, unlockEarnedLayers } from "../../infrastructure/crypto/operationLayers";
import { copyDirRecursive } from "../../infrastructure/fileUtils/copyDir";
import { getChallengeManifest, loadCatalog } from "./catalogService";
import { listAllProgress, upsertInto, withProgressLock, writeProgressRows } from "./progressService";

export class ExpertLockedError extends Error {
  constructor(readonly passed: number) {
    super(`Expert challenges require three distinct advanced passes. Passed: ${passed}/3.`);
  }
}

async function checkUnlock(stateDir: string, profileId: string, rows: ProgressState[]) {
  const catalog = await loadCatalog(stateDir);
  const advanced = new Set(catalog.challenges.filter(c => c.difficulty === "advanced").map(c => c.id));
  const passed = new Set(rows.filter(row => row.profileId === profileId && advanced.has(row.challengeId)
    && row.lastValidation?.finalDecision === "pass").map(row => row.challengeId));
  if (passed.size < 3) throw new ExpertLockedError(passed.size);
}

export function newOperationProgress(operation: NonNullable<ChallengeManifest["operation"]>): NonNullable<ProgressState["operation"]> {
  const scenario = Object.fromEntries(Object.entries(operation.randomize).map(([name, values]) => [name, values[randomInt(values.length)]]));
  return { nonce: newDiscoveryNonce(), scenario, runs: {}, records: {} };
}

async function resolveStarter(params: { stateDir: string; profileId: string; challengeId: string }) {
  const manifest = await getChallengeManifest(params.stateDir, params.challengeId);
  return {
    manifest,
    starterDir: path.join(getChallengePackagePath(manifest.id), "starter"),
    resolvedWorkspacePath: workspacePath(params.stateDir, {
      profileId: params.profileId,
      challengeId: manifest.id,
    }),
  };
}

/**
 * For an operation, a freshly copied workspace gets every later stage's layer encrypted, then
 * the layers already earned by recorded stages (kept progress) are opened again.
 */
async function layerWorkspace(stateDir: string, manifest: ChallengeManifest, record: ProgressState, workspace: string) {
  if (!manifest.operation || !record.operation) return;
  const key = await loadInstallKey(stateDir);
  await lockLayers(workspace, manifest.operation, record.operation, key);
  await unlockEarnedLayers(workspace, manifest.operation, record.operation, key);
}

async function exists(target: string): Promise<boolean> {
  try {
    await fs.stat(target);
    return true;
  } catch {
    return false;
  }
}

/**
 * Opens a challenge workspace, creating it from the starter on first use.
 *
 * This used to begin with an unconditional `rm -rf` of the workspace and then overwrite
 * the progress row with a fresh one. Re-running `ctf challenge start` — the obvious way
 * to re-read the path the command prints — silently deleted every edit the participant
 * had made and reset their attempt history, reporting only "Workspace ready". The same
 * destruction reached `ctf workshop init`, the legacy alias, and both UI start endpoints,
 * none of which promise anything destructive.
 *
 * Starting is now idempotent: an existing workspace and its progress are left alone.
 * Throwing the work away is what `resetChallengeWorkspace` is for, which is reached only
 * through `ctf challenge reset`, documented as discarding modifications.
 */
export async function startChallenge(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
  nowIso: () => string;
}): Promise<{ workspacePath: string; created: boolean }> {
  const { manifest, starterDir, resolvedWorkspacePath } = await resolveStarter(params);

  // Under the progress lock, and using the non-locking primitives inside it so this does
  // not deadlock against itself. Read the rows once and write them back once: fetching
  // the row through getProgress and then calling upsertProgress read the whole file twice
  // per start, which on the 120-challenge sweep pushed that suite past its timeout.
  return withProgressLock(params.stateDir, async () => {
    const rows = await listAllProgress(params.stateDir);
    const existing =
      rows.find((r) => r.profileId === params.profileId && r.challengeId === manifest.id) ?? null;

    if (manifest.difficulty === "expert") await checkUnlock(params.stateDir, params.profileId, rows);
    const operation = manifest.operation ? existing?.operation ?? newOperationProgress(manifest.operation) : undefined;

    if (existing && (await exists(resolvedWorkspacePath))) {
      if ((manifest.hunt && !existing.huntNonce) || (operation && !existing.operation)) {
        await writeProgressRows(params.stateDir, upsertInto(rows, {
          ...existing, operation, huntNonce: manifest.hunt ? newDiscoveryNonce() : undefined, updatedAt: params.nowIso(),
        }));
      }
      return { workspacePath: resolvedWorkspacePath, created: false };
    }

    await fs.mkdir(resolvedWorkspacePath, { recursive: true });
    await copyDirRecursive({ src: starterDir, dst: resolvedWorkspacePath });

    const startedAt = params.nowIso();
    const record = ProgressStateSchema.parse({
      ...(existing ?? {}),
      operation,
      huntNonce: manifest.hunt ? existing?.huntNonce ?? newDiscoveryNonce() : undefined,
      profileId: params.profileId,
      challengeId: manifest.id,
      workspacePath: resolvedWorkspacePath,
      workshopStep: existing?.workshopStep ?? "workspace",
      attempts: existing?.attempts ?? 0,
      startedAt: existing?.startedAt ?? startedAt,
      updatedAt: startedAt,
    });

    await layerWorkspace(params.stateDir, manifest, record, resolvedWorkspacePath);
    await writeProgressRows(params.stateDir, upsertInto(rows, record));

    return { workspacePath: resolvedWorkspacePath, created: true };
  });
}

/**
 * Discards the workspace and rebuilds it from the starter.
 *
 * `keepProgress` honours `ctf challenge reset --keep-progress`. That flag used to be
 * inert: the command called `startChallenge` first, which reset the progress row on its
 * way through, so the CLI printed "Progress kept (--keep-progress active)" over a row
 * whose attempts had gone to 0 and whose `lastValidation` was gone — after which
 * `ctf submission init` failed with "No lastValidation in progress".
 */
export async function resetChallengeWorkspace(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
  nowIso: () => string;
  keepProgress: boolean;
}): Promise<{ workspacePath: string }> {
  const { manifest, starterDir, resolvedWorkspacePath } = await resolveStarter(params);

  return withProgressLock(params.stateDir, async () => {
    const rows = await listAllProgress(params.stateDir);
    const existing =
      rows.find((r) => r.profileId === params.profileId && r.challengeId === manifest.id) ?? null;

    if (!existing && manifest.difficulty === "expert") await checkUnlock(params.stateDir, params.profileId, rows);
    await fs.rm(resolvedWorkspacePath, { recursive: true, force: true }).catch(() => undefined);
    await fs.mkdir(resolvedWorkspacePath, { recursive: true });
    await copyDirRecursive({ src: starterDir, dst: resolvedWorkspacePath });

    const now = params.nowIso();
    const kept = params.keepProgress && existing !== null;

    const record = ProgressStateSchema.parse({
      ...(kept ? existing : {}),
      operation: manifest.operation ? (kept ? existing.operation : undefined) ?? newOperationProgress(manifest.operation) : undefined,
      huntNonce: manifest.hunt ? (kept ? existing?.huntNonce : undefined) ?? newDiscoveryNonce() : undefined,
      profileId: params.profileId,
      challengeId: manifest.id,
      workspacePath: resolvedWorkspacePath,
      workshopStep: kept ? existing!.workshopStep : "workspace",
      attempts: kept ? existing!.attempts : 0,
      startedAt: kept ? existing!.startedAt : now,
      updatedAt: now,
    });

    await layerWorkspace(params.stateDir, manifest, record, resolvedWorkspacePath);
    await writeProgressRows(params.stateDir, upsertInto(rows, record));

    return { workspacePath: resolvedWorkspacePath };
  });
}
