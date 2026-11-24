import fs from "node:fs/promises";
import path from "node:path";

import { ProgressStateSchema } from "@appsec/contracts";

import { getChallengePackagePath } from "../../infrastructure/repo/repoPaths";
import { workspacePath } from "../../infrastructure/state/statePaths";
import { newDiscoveryNonce } from "../../infrastructure/crypto/discovery";
import { copyDirRecursive } from "../../infrastructure/fileUtils/copyDir";
import { getChallengeManifest } from "./catalogService";
import { listAllProgress, upsertInto, withProgressLock, writeProgressRows } from "./progressService";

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

    if (existing && (await exists(resolvedWorkspacePath))) {
      if (manifest.hunt && !existing.huntNonce) {
        await writeProgressRows(params.stateDir, upsertInto(rows, {
          ...existing, huntNonce: newDiscoveryNonce(), updatedAt: params.nowIso(),
        }));
      }
      return { workspacePath: resolvedWorkspacePath, created: false };
    }

    await fs.mkdir(resolvedWorkspacePath, { recursive: true });
    await copyDirRecursive({ src: starterDir, dst: resolvedWorkspacePath });

    const startedAt = params.nowIso();
    const record = ProgressStateSchema.parse({
      ...(existing ?? {}),
      huntNonce: manifest.hunt ? existing?.huntNonce ?? newDiscoveryNonce() : undefined,
      profileId: params.profileId,
      challengeId: manifest.id,
      workspacePath: resolvedWorkspacePath,
      workshopStep: existing?.workshopStep ?? "workspace",
      attempts: existing?.attempts ?? 0,
      startedAt: existing?.startedAt ?? startedAt,
      updatedAt: startedAt,
    });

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

    await fs.rm(resolvedWorkspacePath, { recursive: true, force: true }).catch(() => undefined);
    await fs.mkdir(resolvedWorkspacePath, { recursive: true });
    await copyDirRecursive({ src: starterDir, dst: resolvedWorkspacePath });

    const now = params.nowIso();
    const kept = params.keepProgress && existing !== null;

    const record = ProgressStateSchema.parse({
      ...(kept ? existing : {}),
      huntNonce: manifest.hunt ? (kept ? existing?.huntNonce : undefined) ?? newDiscoveryNonce() : undefined,
      profileId: params.profileId,
      challengeId: manifest.id,
      workspacePath: resolvedWorkspacePath,
      workshopStep: kept ? existing!.workshopStep : "workspace",
      attempts: kept ? existing!.attempts : 0,
      startedAt: kept ? existing!.startedAt : now,
      updatedAt: now,
    });

    await writeProgressRows(params.stateDir, upsertInto(rows, record));

    return { workspacePath: resolvedWorkspacePath };
  });
}
