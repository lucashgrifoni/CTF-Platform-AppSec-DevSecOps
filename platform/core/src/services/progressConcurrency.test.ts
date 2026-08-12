import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  listChallenges,
  listProgressForProfile,
  startChallenge,
  validateChallenge,
} from "./appsecCtfPlatform";

/**
 * `upsertProgress` read the whole row array, edited one row and wrote it back.
 * `writeJsonAtomic` makes each write atomic, but nothing ordered the read → modify →
 * write, so the last writer clobbered every row another in-flight call had changed.
 *
 * The localhost UI is exactly that shape: Express serves POST /api/challenges/:id/validate
 * concurrently. Validating three challenges at once returned three successful reports
 * while progress.json kept only one of them — the other two were left at attempts=0 with
 * no lastValidation, so `submitEvidence`, which scores from progress.lastValidation,
 * would refuse a solve the participant had been told succeeded.
 */

let stateHome: string;
let prevHome: string | undefined;
let profileId: string;
let challengeIds: string[];

beforeEach(async () => {
  prevHome = process.env.APPSEC_CTF_HOME;
  stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-race-"));
  process.env.APPSEC_CTF_HOME = stateHome;
  await bootstrapLab();
  const profile = await createOrActivateProfile({ displayName: "Race Tester" });
  profileId = profile.profileId;

  const { challenges } = await listChallenges();
  challengeIds = challenges
    .filter((c) => c.status === "published")
    .slice(0, 4)
    .map((c) => c.id);
  expect(challengeIds.length).toBe(4);

  for (const challengeId of challengeIds) {
    await startChallenge({ profileId, challengeId });
  }
});

afterEach(async () => {
  if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
  else process.env.APPSEC_CTF_HOME = prevHome;
  await fs.rm(stateHome, { recursive: true, force: true });
});

describe("concurrent progress writes", () => {
  it("keeps every validation when several run at once", async () => {
    const reports = await Promise.all(
      challengeIds.map((challengeId) => validateChallenge({ profileId, challengeId })),
    );
    expect(reports).toHaveLength(challengeIds.length);

    const rows = await listProgressForProfile({ profileId });

    for (const challengeId of challengeIds) {
      const row = rows.find((r) => r.challengeId === challengeId);
      expect(row, `no progress row for ${challengeId}`).toBeDefined();
      // Every one of these was reported back to the caller as validated, so every one
      // must survive in the file the platform later scores from.
      expect(row!.attempts, `attempts lost for ${challengeId}`).toBe(1);
      expect(row!.lastValidation, `lastValidation lost for ${challengeId}`).toBeDefined();
    }
  });

  it("counts every attempt when the same challenge is validated repeatedly at once", async () => {
    const challengeId = challengeIds[0];
    await Promise.all(Array.from({ length: 5 }, () => validateChallenge({ profileId, challengeId })));

    const rows = await listProgressForProfile({ profileId });
    const row = rows.find((r) => r.challengeId === challengeId);
    expect(row?.attempts).toBe(5);
  });

  it("does not lose rows when starts and validations interleave", async () => {
    await Promise.all([
      ...challengeIds.map((challengeId) => validateChallenge({ profileId, challengeId })),
      ...challengeIds.map((challengeId) => startChallenge({ profileId, challengeId })),
    ]);

    const rows = await listProgressForProfile({ profileId });
    for (const challengeId of challengeIds) {
      expect(rows.find((r) => r.challengeId === challengeId), `row dropped for ${challengeId}`).toBeDefined();
    }
  });
});
