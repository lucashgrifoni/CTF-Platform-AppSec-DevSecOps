import { createHmac } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import * as repo from "../infrastructure/repo/repoPaths";
import * as platform from "./appsecCtfPlatform";
import { runLabDoctor } from "./doctorApplication";
import { mutateProgressRow } from "./internal/progressService";
import { readChallengeWriteup } from "./missionContent";
import { workshopExport } from "./workshopOrchestrationApplication";

let home: string;
let profileId: string;
const challengeId = "demo-mission";
const args = () => ({ profileId, challengeId });
const state = () => platform.getWorkshopState(args());
const keyPath = () => path.join(home, "secrets", "install.key");

beforeEach(async () => {
  home = await fs.mkdtemp(path.join(os.tmpdir(), "ctf-hunt-state-"));
  vi.stubEnv("APPSEC_CTF_HOME", home);
  const pkg = path.join(home, "package");
  vi.spyOn(repo, "getChallengePackagePath").mockReturnValue(pkg);
  vi.spyOn(repo, "getMasterMatrixPath").mockReturnValue(path.join(home, "catalog.json"));
  await fs.mkdir(path.join(pkg, "starter"), { recursive: true });
  await fs.mkdir(path.join(pkg, "solution"));
  await fs.writeFile(path.join(pkg, "solution", "WRITEUP.md"), "Class notes");
  const mission = { id: challengeId, projectId: "demo", title: "Demo", category: "appsec", difficulty: "easy",
    severity: "low", format: "mission", validator: { entry: "check.cjs" },
    hunt: { harness: "hunt/harness.js", referenceInput: "solution/reference-input.txt" } };
  await fs.writeFile(path.join(home, "catalog.json"), JSON.stringify({
    schemaVersion: 1, version: 1, projects: [], challenges: [mission],
  }));
  profileId = (await platform.createOrActivateProfile({ displayName: "Reader" })).profileId;
  await platform.startChallenge(args());
});
afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await fs.rm(home, { recursive: true, force: true });
});

it("rotates discovery state on both resets and preserves it on start and keep-progress", async () => {
  await mutateProgressRow(home, args(), row => ({ ...row, huntNonce: undefined }));
  await platform.startChallenge(args());
  const nonce = (await state())?.huntNonce;
  expect(typeof nonce === "string" && /^[0-9a-f]{32}$/.test(nonce)).toBe(true);
  const captured = { huntCapturedAt: new Date(0).toISOString(), huntPayload: "note", huntLastInput: "", huntAttempts: 2 };
  await mutateProgressRow(home, args(), row => ({ ...row, ...captured }));
  await platform.startChallenge(args());
  await platform.resetChallengeWorkspace({ ...args(), keepProgress: true });
  expect(await state()).toMatchObject({ huntNonce: nonce, ...captured });
  await platform.resetChallengeWorkspace(args());
  const reset = await state();
  expect(reset?.huntNonce).toBeDefined();
  expect(reset?.huntNonce === nonce).toBe(false);
  for (const field of Object.keys(captured)) expect(reset).not.toHaveProperty(field);
  await mutateProgressRow(home, args(), row => ({ ...row, ...captured }));
  await platform.resetChallengeProgress(args());
  const cleared = await state();
  expect(cleared?.huntNonce).toBeDefined();
  expect(cleared?.huntNonce === reset?.huntNonce).toBe(false);
  for (const field of Object.keys(captured)) expect(cleared).not.toHaveProperty(field);
  await mutateProgressRow(home, args(), row => ({ ...row, huntNonce: undefined }));
  await platform.resetChallengeProgress(args());
  expect((await state())?.huntNonce).toBeDefined();
});

it("creates one private key, counts flag attempts and never persists the submitted token", async () => {
  const doctor = async () => (await runLabDoctor()).checks.find(c => c.id === "install-key")?.detail;
  expect(await doctor()).toBe("absent");
  const submit = (value: string) => platform.submitDiscoveryFlag({ ...args(), value });
  await Promise.all([submit("miss"), submit("miss")]);
  expect(await doctor()).toBe("present");
  const key = await fs.readFile(keyPath());
  expect(key.length).toBe(32);
  if (process.platform !== "win32") expect((await fs.stat(keyPath())).mode & 0o777).toBe(0o600);
  const nonce = (await state())!.huntNonce!;
  const token = "CTF{" + createHmac("sha256", key).update([profileId, challengeId, nonce].join("\n")).digest("hex").slice(0, 32) + "}";
  const { matchesDiscoveryFlag } = await import("../infrastructure/crypto/discovery.js");
  const original = (await state())!;
  expect(matchesDiscoveryFlag(key, original, token)).toBe(true);
  expect(matchesDiscoveryFlag(Buffer.from(key).fill(0), original, token)).toBe(false);
  expect(matchesDiscoveryFlag(key, { ...original, profileId: profileId + "-other" }, token)).toBe(false);
  expect(matchesDiscoveryFlag(key, { ...original, challengeId: "demo-other" }, token)).toBe(false);
  expect(matchesDiscoveryFlag(key, { ...original, huntNonce: "0".repeat(32) }, token)).toBe(false);
  expect(await submit(token)).toBe("input-required");
  await mutateProgressRow(home, args(), row => ({ ...row, huntLastInput: "" }));
  expect(await submit("x".repeat(token.length))).toBe("miss");
  expect(await submit(token)).toBe("captured");
  const row = await state();
  expect(row?.huntAttempts).toBe(5);
  expect(row?.huntPayload).toBe("");
  expect(row?.huntCapturedAt).toBeTruthy();
  expect((await fs.readFile(keyPath())).equals(key)).toBe(true);
  expect((await fs.readFile(path.join(home, "progress.json"), "utf8")).includes(token)).toBe(false);
  await workshopExport({ outPath: "class.json" });
  for (const output of [JSON.stringify(await runLabDoctor()), await fs.readFile(path.join(home, "exports", "class.json"), "utf8")]) {
    expect([key.toString("hex"), key.toString("base64"), token].some(secret => output.includes(secret))).toBe(false);
  }
});

it("requires capture in addition to a passing validation for the writeup", async () => {
  const { buildValidationResultFromChallengePhase } = await import("@appsec/contracts");
  const date = new Date(0).toISOString();
  const passed = buildValidationResultFromChallengePhase({ challengeId, aggregateValidatorId: "check",
    ok: true, findings: [], executedAt: date });
  await mutateProgressRow(home, args(), row => ({ ...row, lastValidation: passed }));
  expect(await readChallengeWriteup(challengeId)).toEqual({ ok: false, reason: "WRITEUP_LOCKED" });
  await mutateProgressRow(home, args(), row => ({ ...row, huntCapturedAt: date }));
  expect(await readChallengeWriteup(challengeId)).toEqual({ ok: true, text: "Class notes" });
});

async function writeDiscoveryPackage() {
  // The fixture module reveals the token only when the target holds `open.txt` and the input is "show".
  const pkg = repo.getChallengePackagePath(challengeId);
  await fs.mkdir(path.join(pkg, "hunt"), { recursive: true });
  await fs.writeFile(path.join(pkg, "hunt", "harness.js"), `
    const fs = require("node:fs"); const path = require("node:path");
    exports.run = ({ targetDir, input, token }) => ({
      output: input === "show" && fs.existsSync(path.join(targetDir, "open.txt")) ? "note: " + token : "nothing",
    });`);
  await fs.writeFile(path.join(pkg, "starter", "open.txt"), "x");
  await platform.resetChallengeWorkspace(args());
  return pkg;
}

it("runs discovery against the original starter, stores the input and lets the token be captured", async () => {
  await writeDiscoveryPackage();
  const miss = await platform.runDiscovery({ ...args(), input: "hello" });
  expect(miss).toEqual({ ok: true, output: "nothing" });
  const hit = await platform.runDiscovery({ ...args(), input: "show" });
  expect(hit.ok).toBe(true);
  const token = hit.ok ? hit.output.replace("note: ", "") : "";
  expect(token).toMatch(/^CTF\{[0-9a-f]{32}\}$/);
  expect(await platform.submitDiscoveryFlag({ ...args(), value: token })).toBe("captured");
  expect((await state())?.huntPayload).toBe("show");
  expect(await platform.runDiscovery({ ...args(), input: "x".repeat(8193) })).toEqual({ ok: false, reason: "input-too-large" });
  expect(await platform.runDiscovery({ ...args(), input: token })).toEqual({ ok: false, reason: "input-has-token" });
  expect((await fs.readFile(path.join(home, "progress.json"), "utf8")).includes(token)).toBe(false);
});

it("replays the captured input on validate: fails while the workspace reveals, clears once it does not", async () => {
  await writeDiscoveryPackage();
  const hit = await platform.runDiscovery({ ...args(), input: "show" });
  const token = hit.ok ? hit.output.replace("note: ", "") : "";
  expect(await platform.submitDiscoveryFlag({ ...args(), value: token })).toBe("captured");

  const leaking = await platform.validateChallenge(args());
  expect(leaking.report.finalDecision).toBe("fail");
  expect(leaking.report.feedback.map(item => item.code)).toContain("hunt-replay-reveals");
  expect(leaking.points).toBe(8);
  expect(JSON.stringify(leaking.report).includes(token)).toBe(false);

  await fs.rm(path.join((await state())!.workspacePath, "open.txt"));
  const fixed = await platform.validateChallenge(args());
  expect(fixed.report.feedback.map(item => item.code)).not.toContain("hunt-replay-reveals");
  expect((await state())?.lastValidation?.huntCapturedAt).toBeTruthy();
});
