import { createHmac } from "node:crypto";
import { loadInstallKey } from "../../infrastructure/crypto/discovery";
import { workshopExport } from "../workshopOrchestrationApplication";
import { readFileSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildValidationResultFromChallengePhase, ChallengeManifestSchema, type ProgressState } from "@appsec/contracts";
import { calculateScore } from "@appsec/scoring-engine";
import * as paths from "../../infrastructure/repo/repoPaths";
import { createOrActivateProfile, getWorkshopState, resetChallengeWorkspace, runOperationStage, startChallenge, submitDiscoveryFlag, validateChallenge } from "../appsecCtfPlatform";
import { readChallengeHint, readChallengeWriteup } from "../missionContent";
import { upsertProgress } from "../internal/progressService";

const pkg = path.join(__dirname, "fixtures", "operation");
const raw = JSON.parse(readFileSync(path.join(pkg, "challenge.json"), "utf8"));
const stages = raw.operation.stages;
const now = new Date(0).toISOString();
const report = (id: string, ok: boolean) => buildValidationResultFromChallengePhase({
  challengeId: id, ok, findings: [], aggregateValidatorId: "classroom", executedAt: now,
});

it("bounds operation metadata and rejects mismatched formats, duplicate stages and unsafe paths", () => {
  expect(ChallengeManifestSchema.safeParse(raw).success).toBe(true);
  for (const bad of [
    { operation: undefined }, { format: "mission" }, { hunt: { harness: "h.js", referenceInput: "i" } },
    ...[[stages[0]], Array(13).fill(stages[0]), [stages[0], stages[0]],
      [{ ...stages[0], checker: "../x.js" }, stages[1]]].map(stages => ({ operation: { ...raw.operation, stages } })),
    { operation: { stages, randomize: { agency: [] } } },
  ]) expect(ChallengeManifestSchema.safeParse({ ...raw, ...bad }).success).toBe(false);
});

it.each([[0, 0], [2, 80], [3, 120]])("scores %i of three stages independently of a passing edit", (count, points) => {
  const manifest = ChallengeManifestSchema.parse(raw);
  for (const ok of [true, false]) {
    const result = { ...report(raw.id, ok), operationSolvedStages: count };
    expect(calculateScore({ manifest, result }).totalPoints).toBe(points + (ok ? 180 : 0));
  }
});

describe("operation lifecycle", () => {
  let home: string;
  let args: { profileId: string; challengeId: string };
  async function pass(i: number, profileId = args.profileId) {
    const challengeId = "advanced-" + i;
    await upsertProgress(home, { profileId, challengeId, workspacePath: home, workshopStep: "validate",
      attempts: 1, updatedAt: now, lastValidation: report(challengeId, true) });
  }
  beforeEach(async () => {
    home = await fs.mkdtemp(path.join(os.tmpdir(), "classroom-operation-"));
    vi.stubEnv("APPSEC_CTF_HOME", home);
    vi.spyOn(paths, "getChallengePackagePath").mockReturnValue(pkg);
    vi.spyOn(paths, "getMasterMatrixPath").mockReturnValue(path.join(home, "catalog.json"));
    const advanced = [1, 2, 3].map(i => ({ ...raw, id: "advanced-" + i, difficulty: "advanced", format: "mission", operation: undefined }));
    await fs.writeFile(path.join(home, "catalog.json"), JSON.stringify({ schemaVersion: 1, version: 1, projects: [], challenges: [raw, ...advanced] }));
    const profile = await createOrActivateProfile({ displayName: "Learner" });
    args = { profileId: profile.profileId, challengeId: raw.id };
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    await fs.rm(home, { recursive: true, force: true });
  });
  it("requires three distinct advanced passes for the same profile; keeps progress until reset", async () => {
    await pass(1); await pass(2); await pass(2); await pass(3, "other");
    await expect(startChallenge(args)).rejects.toMatchObject({ passed: 2 });
    await expect(resetChallengeWorkspace(args)).rejects.toMatchObject({ passed: 2 });
    await pass(3);
    await startChallenge(args);
    const initial = (await getWorkshopState(args))!;
    const op = initial.operation!;
    expect(typeof op.nonce === "string" && /^[a-f0-9]{32}$/.test(op.nonce)).toBe(true);
    expect(raw.operation.randomize.vaultAgency.includes(op.scenario.vaultAgency)).toBe(true);
    expect(raw.operation.randomize.requiredCredentialType.includes(op.scenario.requiredCredentialType)).toBe(true);
    const seeded: ProgressState = { ...initial, operation: { ...op, runs: { s1: 2 }, records: {
      s1: { stamps: { agency: "north" }, solvedAt: now, input: "open north", receipt: "1".repeat(32) },
    } } };
    await upsertProgress(home, seeded);
    await startChallenge(args);
    expect(JSON.stringify((await getWorkshopState(args))?.operation) === JSON.stringify(seeded.operation)).toBe(true);
    await resetChallengeWorkspace({ ...args, keepProgress: true });
    expect(JSON.stringify((await getWorkshopState(args))?.operation) === JSON.stringify(seeded.operation)).toBe(true);
    const cache = path.join(home, "catalog.json");
    const catalog = JSON.parse(await fs.readFile(cache, "utf8"));
    catalog.challenges[0].operation.randomize.vaultAgency = ["west"];
    await fs.writeFile(cache, JSON.stringify(catalog));
    await resetChallengeWorkspace(args);
    const reset = (await getWorkshopState(args))!.operation!;
    expect(reset.nonce !== op.nonce).toBe(true);
    expect(reset.scenario.vaultAgency).toBe("west");
    expect(reset.records).toEqual({});
    expect(reset.runs).toEqual({});
    expect(reset.flagCapturedAt).toBeUndefined();
  });
  it("captures only a complete signed record chain and keeps its token out of progress and exports", async () => {
    await pass(1); await pass(2); await pass(3);
    await startChallenge(args);
    const row = (await getWorkshopState(args))!;
    const op = row.operation!;
    const key = await loadInstallKey(home);
    const sign = (parts: string[]) => createHmac("sha256", key).update(parts.join("\n")).digest("hex").slice(0, 32);
    let previous = "";
    for (const { id } of stages) {
      const receipt = sign([args.profileId, args.challengeId, op.nonce, id, previous, '{"a":"1","b":"2"}']);
      op.records[id] = { input: "word", stamps: { b: "2", a: "1" }, solvedAt: now, receipt };
      previous = receipt;
    }
    const value = "CTF{" + sign(["operation-flag", args.profileId, raw.id, op.nonce, op.records.s2.receipt]) + "}";
    await expect(submitDiscoveryFlag({ ...args, value })).resolves.toBe("stages-required");
    await upsertProgress(home, row);
    expect(await submitDiscoveryFlag({ ...args, value: "incorrect" })).toBe("miss");
    expect(await submitDiscoveryFlag({ ...args, value })).toBe("captured");
    expect(Boolean((await getWorkshopState(args))!.operation!.flagCapturedAt)).toBe(true);
    await workshopExport({ outPath: "classroom.json" });
    for (const file of ["progress.json", "exports/classroom.json"]) {
      expect((await fs.readFile(path.join(home, file), "utf8")).includes(value)).toBe(false);
    }
    await resetChallengeWorkspace(args);
    const fresh = (await getWorkshopState(args))!;
    fresh.operation!.records = op.records;
    await upsertProgress(home, fresh);
    expect(await submitDiscoveryFlag({ ...args, value })).toBe("miss");
    expect((await getWorkshopState(args))!.operation!.flagCapturedAt).toBeUndefined();
  });
  it("reads stage hints and requires validation, flag capture and every record for the write-up", async () => {
    expect(await readChallengeHint(raw.id, 1, 2)).toMatchObject({ ok: true, text: expect.stringContaining("?") });
    expect((await readChallengeHint(raw.id, 4, 2)).ok).toBe(false);
    expect((await readChallengeHint(raw.id, 1, 4)).ok).toBe(false);
    await pass(1); await pass(2); await pass(3);
    const { workspacePath } = await startChallenge(args);
    await fs.copyFile(path.join(pkg, "solution/fixed/state.json"), path.join(workspacePath, "state.json"));
    const clean = await validateChallenge(args);
    expect(clean.report.finalDecision).toBe("pass");
    expect(clean.points).toBe(180);
    const started = (await getWorkshopState(args))!;
    started.operation!.records.s1 = { input: "open north", stamps: { agency: "north" }, solvedAt: now, receipt: "1".repeat(32) };
    await upsertProgress(home, started);
    // The recorded input no longer solves stage 1 against the fixed workspace...
    const replayedClean = await validateChallenge(args);
    expect(replayedClean.report.finalDecision).toBe("pass");
    // ...but it still does against the original data.
    await fs.copyFile(path.join(pkg, "starter/state.json"), path.join(workspacePath, "state.json"));
    const { report: result } = await validateChallenge(args);
    expect(result.finalDecision).toBe("fail");
    expect(result.feedback.some(f => f.code === "operation-replay-solves")).toBe(true);
    const row = (await getWorkshopState(args))!;
    row.lastValidation = report(raw.id, true);
    row.operation!.flagCapturedAt = now;
    await upsertProgress(home, row);
    expect((await readChallengeWriteup(raw.id)).ok).toBe(false);
    for (const { id } of stages) row.operation!.records[id] = { stamps: {}, solvedAt: now, input: "word", receipt: "1".repeat(32) };
    await upsertProgress(home, row);
    expect((await readChallengeWriteup(raw.id)).ok).toBe(true);
    delete row.operation!.flagCapturedAt;
    await upsertProgress(home, row);
    expect((await readChallengeWriteup(raw.id)).ok).toBe(false);
  });

  it("runs stages in order, chains receipts, drops later stages when an earlier one is redone, and gates on the scenario", async () => {
    await pass(1); await pass(2); await pass(3);
    const cache = path.join(home, "catalog.json");
    const catalog = JSON.parse(await fs.readFile(cache, "utf8"));
    catalog.challenges[0].operation.randomize.vaultAgency = ["south"];
    await fs.writeFile(cache, JSON.stringify(catalog));
    await startChallenge(args);
    const stage = (stageNumber: number, input: string) => runOperationStage({ ...args, stageNumber, input });

    expect(await stage(2, "x")).toEqual({ ok: false, reason: "previous-missing" });
    expect(await stage(9, "x")).toEqual({ ok: false, reason: "no-such-stage" });
    expect(await stage(1, "x".repeat(8193))).toEqual({ ok: false, reason: "input-too-large" });

    // Wrong agency: stage 1 solves, stage 2 refuses because the vault is in the south.
    const north = await stage(1, "open north");
    expect(north).toMatchObject({ ok: true, solved: true, receipt: expect.stringMatching(/^[0-9a-f]{32}$/) });
    expect(await stage(2, "go")).toMatchObject({ ok: true, solved: false });
    expect((await getWorkshopState(args))!.operation!.records.s2).toBeUndefined();

    // Redo stage 1 for the south, then go on to the end.
    const south = await stage(1, "open south");
    expect(south.ok && south.receipt !== (north.ok ? north.receipt : "")).toBe(true);
    expect(await stage(2, "go")).toMatchObject({ ok: true, solved: true });
    const final = await stage(3, "final");
    expect(final.ok && final.solved).toBe(true);
    const token = final.ok ? (/CTF\{[0-9a-f]{32}\}/.exec(final.output)?.[0] ?? "") : "";
    expect(token).not.toBe("");
    expect((await fs.readFile(path.join(home, "progress.json"), "utf8")).includes(token)).toBe(false);
    expect(await submitDiscoveryFlag({ ...args, value: token })).toBe("captured");

    // Redoing stage 1 removes stages 2 and 3 and the capture; the old token stops working.
    await stage(1, "open south");
    const after = (await getWorkshopState(args))!.operation!;
    expect(Object.keys(after.records)).toEqual(["s1"]);
    expect(after.flagCapturedAt).toBeUndefined();
    expect(after.runs).toMatchObject({ s1: 3, s2: 2, s3: 1 });
    expect(await submitDiscoveryFlag({ ...args, value: token })).toBe("stages-required");
  });

  it("keeps a later stage's layer encrypted until the stage before it is solved", async () => {
    await pass(1); await pass(2); await pass(3);
    const plain = await fs.readFile(path.join(pkg, "starter/notes/s2.md"), "utf8");
    const { workspacePath } = await startChallenge(args);
    const note = path.join(workspacePath, "notes/s2.md");
    const exists = (file: string) => fs.stat(file).then(() => true, () => false);

    expect(await exists(note)).toBe(false);
    const sealed = await fs.readFile(note + ".locked", "utf8");
    expect(sealed.includes("match the agency")).toBe(false);

    expect(await runOperationStage({ ...args, stageNumber: 1, input: "open north" })).toMatchObject({ solved: true });
    expect(await fs.readFile(note, "utf8")).toBe(plain);
    expect(await exists(note + ".locked")).toBe(false);

    // keep-progress rebuilds the workspace and reopens what the records have earned
    await resetChallengeWorkspace({ ...args, keepProgress: true });
    expect(await fs.readFile(note, "utf8")).toBe(plain);

    // a regular reset locks it again, with a key from the new nonce
    await resetChallengeWorkspace(args);
    expect(await exists(note)).toBe(false);
    expect((await fs.readFile(note + ".locked", "utf8")) === sealed).toBe(false);
  });
});

it("grades the fixture words and rejects them on the fixed data", () => {
  const [first, second, last] = raw.operation.stages.map(({ checker }: { checker: string }) => require(path.join(pkg, checker)).run);
  const scenario = { vaultAgency: "north" };
  const token = "test marker";
  const original = path.join(pkg, "starter");
  const fixed = path.join(pkg, "solution", "fixed");
  expect(first({ targetDir: original, input: "open north" })).toMatchObject({ solved: true, stamps: { agency: "north" } });
  expect(first({ targetDir: fixed, input: "open north" }).solved).toBe(false);
  const previous = { stamps: { agency: "north" }, solvedAt: now };
  expect(second({ targetDir: original, previous, scenario }).solved).toBe(true);
  expect(second({ targetDir: original, previous, scenario: { vaultAgency: "south" } }).solved).toBe(false);
  expect(second({ targetDir: fixed, previous, scenario }).solved).toBe(false);
  expect(last({ targetDir: original, input: "final", token }).output === token).toBe(true);
  expect(last({ targetDir: fixed, input: "final", token }).solved).toBe(false);
});

it("resolves expert directories first and falls back to challenges", async () => {
  const projects = await fs.mkdtemp(path.join(os.tmpdir(), "classroom-projects-"));
  try {
    expect(paths.getChallengePackagePath(raw.id, projects)).toBe(path.join(projects, "challenges", raw.id));
    await fs.mkdir(path.join(projects, "expert", raw.id), { recursive: true });
    expect(paths.getChallengePackagePath(raw.id, projects)).toBe(path.join(projects, "expert", raw.id));
  } finally {
    await fs.rm(projects, { recursive: true, force: true });
  }
});
