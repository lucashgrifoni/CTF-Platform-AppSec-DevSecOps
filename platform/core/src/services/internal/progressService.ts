import { ProgressStateSchema, type ProgressState } from "@appsec/contracts";

import { progressPath } from "../../infrastructure/state/statePaths";
import { jsonFileStore } from "../../infrastructure/state/jsonFileStore";

export async function listAllProgress(stateDir: string): Promise<ProgressState[]> {
  const all = await jsonFileStore.readJsonFile<ProgressState[]>(progressPath(stateDir));
  return (all ?? []).map((progress) => ProgressStateSchema.parse(progress));
}

export async function listProgressForProfile(params: { stateDir: string; profileId: string }): Promise<ProgressState[]> {
  const rows = await listAllProgress(params.stateDir);
  return rows.filter((progress) => progress.profileId === params.profileId).sort((a, b) => a.challengeId.localeCompare(b.challengeId));
}

export async function getProgress(params: {
  stateDir: string;
  profileId: string;
  challengeId: string;
}): Promise<ProgressState | null> {
  const rows = await listAllProgress(params.stateDir);
  return rows.find((progress) => progress.profileId === params.profileId && progress.challengeId === params.challengeId) ?? null;
}

/**
 * Serialises read-modify-write cycles over one progress file.
 *
 * `writeJsonAtomic` makes each write atomic, but nothing ordered the read → modify →
 * write around it, so the last writer clobbered every row another in-flight call had
 * changed. The localhost UI is exactly that shape — Express serves
 * `POST /api/challenges/:id/validate` concurrently — and validating three challenges at
 * once left two of them with `attempts=0` and no `lastValidation`, after the UI had told
 * the participant all three passed. Losing a recorded validation is not cosmetic: since
 * `submitEvidence` scores from `progress.lastValidation`, the whole submission then fails.
 *
 * This orders callers inside one process, which covers the UI and any single CLI run. Two
 * separate `ctf` processes writing at the same instant still race; that needs an on-disk
 * lock, which is out of scope here and recorded as residual risk.
 */
const progressLocks = new Map<string, Promise<unknown>>();

export function withProgressLock<T>(stateDir: string, fn: () => Promise<T>): Promise<T> {
  const key = progressPath(stateDir);
  const previous = progressLocks.get(key) ?? Promise.resolve();
  // Run whether or not the previous holder settled cleanly, so one failure cannot wedge
  // the queue for the rest of the process.
  const run = previous.then(fn, fn);
  progressLocks.set(
    key,
    run.then(
      () => undefined,
      () => undefined,
    ),
  );
  return run;
}

export async function upsertProgress(stateDir: string, record: ProgressState): Promise<void> {
  await withProgressLock(stateDir, async () => {
    const current = await listAllProgress(stateDir);
    await writeProgressRows(stateDir, upsertInto(current, record));
  });
}

/**
 * Updates one row from its freshest value, under the lock.
 *
 * Callers that derive a field from the row — `attempts + 1` is the one that matters —
 * must not compute it from a copy read before slow work. `validateChallenge` read the row,
 * spent seconds running validators, then wrote `attempts` derived from that stale copy, so
 * five concurrent validations of one challenge all wrote `attempts: 1`. Passing a mutator
 * keeps the slow work outside the lock and the arithmetic inside it.
 */
export async function mutateProgressRow(
  stateDir: string,
  key: { profileId: string; challengeId: string },
  mutate: (current: ProgressState) => ProgressState,
): Promise<ProgressState> {
  return withProgressLock(stateDir, async () => {
    const rows = await listAllProgress(stateDir);
    const current = rows.find((r) => r.profileId === key.profileId && r.challengeId === key.challengeId);
    if (!current) throw new Error(`Challenge not started. Run start first: ${key.challengeId}`);
    const record = mutate(current);
    await writeProgressRows(stateDir, upsertInto(rows, record));
    return record;
  });
}

/** Pure list upsert, so a caller that already holds the rows does not re-read them. */
export function upsertInto(rows: ProgressState[], record: ProgressState): ProgressState[] {
  const index = rows.findIndex(
    (progress) => progress.profileId === record.profileId && progress.challengeId === record.challengeId,
  );
  return index === -1 ? [...rows, record] : rows.map((progress, idx) => (idx === index ? record : progress));
}

export async function writeProgressRows(stateDir: string, rows: ProgressState[]): Promise<void> {
  await jsonFileStore.writeJsonAtomic(progressPath(stateDir), rows);
}
