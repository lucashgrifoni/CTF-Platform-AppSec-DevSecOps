import { CONTRACT_SCHEMA_VERSION, LeaderboardSchema, type Leaderboard, type LeaderboardEntry } from "@appsec/contracts";
import fs from "node:fs/promises";
import path from "node:path";

function leaderboardPath(stateDir: string): string {
  return path.join(stateDir, "leaderboard.json");
}

async function writeJsonAtomic(filePath: string, value: unknown): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  await fs.writeFile(tmpPath, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

export async function loadLeaderboard(stateDir: string): Promise<Leaderboard> {
  const filePath = leaderboardPath(stateDir);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return LeaderboardSchema.parse(JSON.parse(raw));
  } catch (err: unknown) {
    if ((err as { code?: string } | null | undefined)?.code === "ENOENT") {
      return { schemaVersion: CONTRACT_SCHEMA_VERSION, version: 1, entries: [] };
    }
    throw err;
  }
}

export function mergeLeaderboardEntry(params: {
  current: Leaderboard;
  next: Omit<LeaderboardEntry, "bestSubmittedAt" | "bestValidationAt"> & {
    bestValidationAt: string;
    bestSubmittedAt: string;
  };
}): Leaderboard {
  const { current, next } = params;
  const idx = current.entries.findIndex((e) => e.profileId === next.profileId && e.challengeId === next.challengeId);

  if (idx === -1) {
    return { ...current, entries: [...current.entries, next] };
  }

  const existing = current.entries[idx];

  const better =
    next.totalPoints > existing.totalPoints ||
    (next.totalPoints === existing.totalPoints && next.bestValidationAt < existing.bestValidationAt);

  if (!better) return current;

  const updatedEntries = [...current.entries];
  updatedEntries[idx] = { ...existing, ...next };
  return { ...current, entries: updatedEntries };
}

export async function saveLeaderboard(stateDir: string, leaderboard: Leaderboard): Promise<void> {
  await writeJsonAtomic(leaderboardPath(stateDir), leaderboard);
}
