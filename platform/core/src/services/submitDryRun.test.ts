import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  generateEvidenceBundleTemplate,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "../application";

/**
 * `--dry-run` is documented as "simulate submission", but it routed to
 * `scoreSubmissionBundle`, which checks only the schema and the bundle's self-consistent
 * hash. A bundle with `finalDecision` flipped to "pass" and the keyless hash recomputed —
 * the exact forgery submissionForgery.test.ts exists for — was answered with points and
 * exit 0 by the dry run, then refused by the real submit.
 *
 * A simulation that does not run the gate it simulates is worse than none: it gives
 * confidence precisely where the platform means to refuse.
 */

const CHALLENGE_ID = "fix-path-traversal-01";

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(",")}}`;
}

let stateHome: string;
let prevHome: string | undefined;
let profileId: string;

async function writeBundle(name: string, mutate?: (b: Record<string, unknown>) => void): Promise<string> {
  const template = (await generateEvidenceBundleTemplate({ challengeId: CHALLENGE_ID })) as unknown as Record<
    string,
    unknown
  >;
  mutate?.(template);
  const out = path.join(stateHome, name);
  await fs.writeFile(out, JSON.stringify(template, null, 2), "utf8");
  return out;
}

beforeEach(async () => {
  prevHome = process.env.APPSEC_CTF_HOME;
  stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-dryrun-"));
  process.env.APPSEC_CTF_HOME = stateHome;
  await bootstrapLab();
  const profile = await createOrActivateProfile({ displayName: "Dry Run Tester" });
  profileId = profile.profileId;
  await startChallenge({ profileId, challengeId: CHALLENGE_ID });
  await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
});

afterEach(async () => {
  if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
  else process.env.APPSEC_CTF_HOME = prevHome;
  await fs.rm(stateHome, { recursive: true, force: true });
});

describe("submit --dry-run", () => {
  it("refuses a forged bundle exactly as the real submit does", async () => {
    const forged = await writeBundle("forged.json", (b) => {
      const vr = b.validationResult as Record<string, unknown>;
      vr.finalDecision = "pass";
      vr.challengeSpecific = {
        phaseStatus: "passed",
        validatorId: "forged",
        findings: [],
        executedAt: new Date().toISOString(),
      };
      vr.feedback = [];
      // Recomputed, so the bundle is internally consistent — this is what used to get
      // past the dry run.
      b.validationResultHash = crypto.createHash("sha256").update(stableStringify(vr), "utf8").digest("hex");
    });

    const dry = submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: forged, dryRun: true });
    await expect(dry).rejects.toThrow(/does not match the validation this platform recorded/i);

    const real = submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: forged });
    await expect(real).rejects.toThrow(/does not match the validation this platform recorded/i);
  });

  it("writes nothing when it succeeds", async () => {
    const bundle = await writeBundle("ok.json");

    const preview = await submitEvidence({
      profileId,
      challengeId: CHALLENGE_ID,
      evidenceBundlePath: bundle,
      dryRun: true,
    });
    expect(typeof preview.points).toBe("number");

    // No submission file, and the leaderboard untouched.
    await expect(fs.readdir(path.join(stateHome, "submissions"))).rejects.toThrow();
    expect(preview.leaderboard.entries ?? []).toHaveLength(0);
  });

  it("reports the same score the real submit then records", async () => {
    const bundle = await writeBundle("same.json");

    const preview = await submitEvidence({
      profileId,
      challengeId: CHALLENGE_ID,
      evidenceBundlePath: bundle,
      dryRun: true,
    });
    const real = await submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: bundle });

    expect(preview.points).toBe(real.points);
    expect(preview.score.ok).toBe(real.score.ok);

    const stored = await fs.readdir(path.join(stateHome, "submissions"));
    expect(stored).toHaveLength(1);
  });

  it("refuses a traversing submissionId on the dry run too", async () => {
    const escaping = await writeBundle("escape.json", (b) => {
      b.submissionId = "../../pwned-dry";
    });

    await expect(
      submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: escaping, dryRun: true }),
    ).rejects.toThrow();
  });
});
