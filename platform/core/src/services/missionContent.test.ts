import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as paths from "../infrastructure/repo/repoPaths";
import { createOrActivateProfile, startChallenge, validateChallenge } from "./appsecCtfPlatform";
import { readChallengeHint, readChallengeWriteup } from "./missionContent";

describe("mission content", () => {
  const id = "example-mission";
  let home: string;
  let pkg: string;

  beforeEach(async () => {
    home = await fs.mkdtemp(path.join(os.tmpdir(), "ctf-mission-content-"));
    vi.stubEnv("APPSEC_CTF_HOME", home);
    pkg = path.join(home, "package");
    vi.spyOn(paths, "getChallengePackagePath").mockReturnValue(pkg);
    vi.spyOn(paths, "getMasterMatrixPath").mockReturnValue(path.join(home, "catalog.json"));
    const mission = { id, projectId: "demo", title: "Demo", category: "appsec", difficulty: "easy",
      severity: "low", format: "mission", validator: { entry: "check.cjs" } };
    await fs.writeFile(path.join(home, "catalog.json"), JSON.stringify({
      schemaVersion: 1, version: 1, projects: [], challenges: [mission, { ...mission, id: "concept-demo", format: "concept" }],
    }));
    for (const dir of ["hints", "starter", "solution", "validator"]) await fs.mkdir(path.join(pkg, dir), { recursive: true });
    await fs.writeFile(path.join(pkg, "hints", "1.md"), "First?");
    await fs.writeFile(path.join(pkg, "hints", "3.md"), "Third?");
    await fs.writeFile(path.join(pkg, "solution", "WRITEUP.md"), "The explanation");
    await fs.writeFile(path.join(pkg, "validator", "check.cjs"),
      'exports.validate = workspace => ({ ok: require("node:fs").existsSync(require("node:path").join(workspace, "ready")), findings: [] });');
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    await fs.rm(home, { recursive: true, force: true });
  });

  it("reads free numbered hints before a profile exists", async () => {
    expect(await readChallengeHint(id)).toEqual({ ok: true, text: "First?" });
    expect(await readChallengeHint(id, 3)).toEqual({ ok: true, text: "Third?" });
    expect(await fs.readdir(home)).toEqual(expect.arrayContaining(["package", "catalog.json"]));
    expect((await fs.readdir(home)).length).toBe(2);
  });

  it("distinguishes invalid numbers, missing hints, concepts and unknown ids", async () => {
    for (const n of [0, 4, 1.5, NaN]) {
      expect(await readChallengeHint(id, n)).toEqual({ ok: false, reason: "HINT_NUMBER_INVALID" });
    }
    expect(await readChallengeHint(id, 2)).toEqual({ ok: false, reason: "HINT_MISSING" });
    expect(await readChallengeHint("concept-demo")).toEqual({ ok: false, reason: "MISSION_ONLY" });
    expect(await readChallengeHint("unknown-id")).toEqual({ ok: false, reason: "CHALLENGE_NOT_FOUND" });
  });

  it("unlocks only for the active profile's latest passing validation of this mission", async () => {
    const locked = { ok: false, reason: "WRITEUP_LOCKED" };
    expect(await readChallengeWriteup(id)).toEqual(locked);
    const profile = await createOrActivateProfile({ displayName: "First" });
    const args = { profileId: profile.profileId, challengeId: id };
    const { workspacePath } = await startChallenge(args);
    expect(await readChallengeWriteup(id)).toEqual(locked);
    const marker = path.join(workspacePath, "ready");
    await fs.writeFile(marker, "ready");
    await validateChallenge(args);
    expect(await readChallengeWriteup(id)).toEqual({ ok: true, text: "The explanation" });
    await createOrActivateProfile({ displayName: "Second" });
    expect(await readChallengeWriteup(id)).toEqual(locked);
    await createOrActivateProfile({ displayName: "First" });
    await fs.unlink(marker);
    await validateChallenge(args);
    expect(await readChallengeWriteup(id)).toEqual(locked);
  });
});
