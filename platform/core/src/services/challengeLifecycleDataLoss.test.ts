import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  listProgressForProfile,
  resetChallengeWorkspace,
  startChallenge,
  validateChallenge,
} from "./appsecCtfPlatform";

/**
 * `startChallenge` opened with an unconditional `rm -rf` of the workspace and then wrote
 * a fresh progress row over the existing one. Two consequences, both reproduced through
 * the CLI before the fix:
 *
 *   - Re-running `ctf challenge start` — the obvious way to re-read the path the command
 *     prints — deleted every edit the participant had made and reset their attempt
 *     history, reporting only "Workspace ready".
 *   - `ctf challenge reset --keep-progress` called startChallenge first and only then
 *     decided whether to honour the flag, so the flag could never preserve anything. The
 *     CLI printed "Progress kept (--keep-progress active)" over a row whose attempts had
 *     gone to 0 and whose lastValidation was gone, after which `ctf submission init`
 *     failed with "No lastValidation in progress".
 */

const CHALLENGE_ID = "fix-path-traversal-01";
const NOTES = "MY_NOTES.txt";

let stateHome: string;
let prevHome: string | undefined;
let profileId: string;

async function progressRow() {
  const rows = await listProgressForProfile({ profileId });
  return rows.find((r) => r.challengeId === CHALLENGE_ID);
}

beforeEach(async () => {
  prevHome = process.env.APPSEC_CTF_HOME;
  stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-lifecycle-"));
  process.env.APPSEC_CTF_HOME = stateHome;
  await bootstrapLab();
  const profile = await createOrActivateProfile({ displayName: "Lifecycle Tester" });
  profileId = profile.profileId;
});

afterEach(async () => {
  if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
  else process.env.APPSEC_CTF_HOME = prevHome;
  await fs.rm(stateHome, { recursive: true, force: true });
});

describe("challenge start", () => {
  it("creates the workspace on first use and reports that it did", async () => {
    const first = await startChallenge({ profileId, challengeId: CHALLENGE_ID });

    expect(first.created).toBe(true);
    await expect(fs.stat(first.workspacePath)).resolves.toBeDefined();
    expect((await progressRow())?.attempts).toBe(0);
  });

  it("does not delete the participant's files when run again", async () => {
    const { workspacePath } = await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await fs.writeFile(path.join(workspacePath, NOTES), "hours of work", "utf8");

    const second = await startChallenge({ profileId, challengeId: CHALLENGE_ID });

    expect(second.created).toBe(false);
    expect(second.workspacePath).toBe(workspacePath);
    await expect(fs.readFile(path.join(workspacePath, NOTES), "utf8")).resolves.toBe("hours of work");
  });

  it("does not reset attempt history or the recorded validation when run again", async () => {
    await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });

    const before = await progressRow();
    expect(before?.attempts).toBe(2);
    expect(before?.lastValidation).toBeDefined();

    await startChallenge({ profileId, challengeId: CHALLENGE_ID });

    const after = await progressRow();
    expect(after?.attempts).toBe(2);
    expect(after?.lastValidation).toBeDefined();
    expect(after?.startedAt).toBe(before?.startedAt);
    expect(after?.workshopStep).toBe(before?.workshopStep);
  });

  it("still rebuilds the workspace if the directory was removed behind its back", async () => {
    const { workspacePath } = await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await fs.rm(workspacePath, { recursive: true, force: true });

    const again = await startChallenge({ profileId, challengeId: CHALLENGE_ID });

    expect(again.created).toBe(true);
    await expect(fs.stat(again.workspacePath)).resolves.toBeDefined();
  });
});

describe("challenge reset", () => {
  it("discards workspace modifications, which is its documented job", async () => {
    const { workspacePath } = await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await fs.writeFile(path.join(workspacePath, NOTES), "scratch", "utf8");

    await resetChallengeWorkspace({ profileId, challengeId: CHALLENGE_ID });

    await expect(fs.stat(path.join(workspacePath, NOTES))).rejects.toThrow();
  });

  it("keeps attempts and the recorded validation when keepProgress is set", async () => {
    await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });

    const before = await progressRow();
    expect(before?.attempts).toBe(3);

    await resetChallengeWorkspace({ profileId, challengeId: CHALLENGE_ID, keepProgress: true });

    const after = await progressRow();
    expect(after?.attempts).toBe(3);
    expect(after?.lastValidation).toBeDefined();
    expect(after?.startedAt).toBe(before?.startedAt);
    expect(after?.workshopStep).toBe(before?.workshopStep);
  });

  it("clears attempts and the recorded validation when keepProgress is not set", async () => {
    await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });

    await resetChallengeWorkspace({ profileId, challengeId: CHALLENGE_ID });

    const after = await progressRow();
    expect(after?.attempts).toBe(0);
    expect(after?.lastValidation).toBeUndefined();
  });
});
