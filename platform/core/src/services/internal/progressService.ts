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

export async function upsertProgress(stateDir: string, record: ProgressState): Promise<void> {
  const current = await listAllProgress(stateDir);
  const index = current.findIndex((progress) => progress.profileId === record.profileId && progress.challengeId === record.challengeId);
  const next = index === -1 ? [...current, record] : current.map((progress, idx) => (idx === index ? record : progress));
  await jsonFileStore.writeJsonAtomic(progressPath(stateDir), next);
}
