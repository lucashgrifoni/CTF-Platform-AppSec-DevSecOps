import { readFile } from "node:fs/promises";
import path from "node:path";
import { getChallengePackagePath } from "../infrastructure/repo/repoPaths";
import { getActiveProfile, getWorkshopState } from "./appsecCtfPlatform";
import { queryChallengeShow } from "./catalogApplication";

async function resolveMission(challengeId: string) {
  const entry = await queryChallengeShow(challengeId);
  if (!entry) return { ok: false, reason: "CHALLENGE_NOT_FOUND" } as const;
  if (entry.challenge.format === "concept") return { ok: false, reason: "MISSION_ONLY" } as const;
  return { ok: true, hunt: entry.challenge.hunt, operation: entry.challenge.operation, directory: getChallengePackagePath(entry.challenge.id) } as const;
}

async function readContent<R extends "HINT_MISSING" | "WRITEUP_MISSING">(file: string, missing: R) {
  try {
    const text = await readFile(file, "utf8");
    if (text.trim()) return { ok: true, text } as const;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT" && code !== "ENOTDIR" && code !== "EISDIR") throw error;
  }
  return { ok: false, reason: missing } as const;
}

export async function readChallengeHint(challengeId: string, n = 1, stageNumber?: number) {
  if (!Number.isInteger(n) || n < 1 || n > 3) return { ok: false, reason: "HINT_NUMBER_INVALID" } as const;
  const mission = await resolveMission(challengeId);
  if (!mission.ok) return mission;
  const stage = stageNumber === undefined ? undefined : mission.operation?.stages[stageNumber - 1];
  if ((stageNumber !== undefined || mission.operation) && !stage) {
    return { ok: false, reason: "OPERATION_STAGE_INVALID" } as const;
  }
  return readContent(path.join(mission.directory, "hints", stage?.id ?? "", `${n}.md`), "HINT_MISSING");
}

export async function readOperationProgress(profileId: string, challengeId: string) {
  const entry = await queryChallengeShow(challengeId);
  if (!entry) return { ok: false, reason: "CHALLENGE_NOT_FOUND" } as const;
  if (!entry.challenge.operation) return { ok: false, reason: "OPERATION_REQUIRED" } as const;
  const progress = await getWorkshopState({ profileId, challengeId });
  if (!progress?.operation) return { ok: false, reason: "OPERATION_NOT_STARTED" } as const;
  const { records, runs } = progress.operation;
  const stages = entry.challenge.operation.stages.map(({ id, title }, i) => ({
    number: i + 1, id, title, solved: Object.hasOwn(records, id), solvedAt: records[id]?.solvedAt ?? null, runs: runs[id] ?? 0,
  }));
  return { ok: true, stages } as const;
}

export async function readChallengeWriteup(challengeId: string) {
  const mission = await resolveMission(challengeId);
  if (!mission.ok) return mission;
  const profile = await getActiveProfile();
  const progress = profile && await getWorkshopState({ profileId: profile.profileId, challengeId });
  if (progress?.lastValidation?.finalDecision !== "pass" || (mission.hunt && !progress.huntCapturedAt)) {
    return { ok: false, reason: mission.operation ? "OPERATION_WRITEUP_LOCKED" : "WRITEUP_LOCKED" } as const;
  }
  if (mission.operation && (!progress.operation?.flagCapturedAt ||
      !mission.operation.stages.every(stage => Object.hasOwn(progress.operation!.records, stage.id)))) {
    return { ok: false, reason: "OPERATION_WRITEUP_LOCKED" } as const;
  }
  return readContent(path.join(mission.directory, "solution", "WRITEUP.md"), "WRITEUP_MISSING");
}
