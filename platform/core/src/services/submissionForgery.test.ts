import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  bootstrapLab,
  createOrActivateProfile,
  generateEvidenceBundleTemplate,
  getLeaderboardSnapshot,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "../application";

/**
 * Anti-forgery coverage for the submission path.
 *
 * `submitEvidence` verified only that `validationResultHash` matched the
 * bundle's own `validationResult`. That hash is a keyless SHA-256 over a
 * deterministic stringify, and the algorithm ships in this repository — so
 * editing `finalDecision` to "pass" and recomputing it produced a bundle that
 * scored and reached the leaderboard for a challenge that was never solved.
 * Reproduced end to end through the CLI before the fix.
 *
 * The scoring input now comes from `progress.lastValidation`, which the
 * platform writes itself, and the bundle must still agree with it.
 */

const CHALLENGE_ID = "fix-path-traversal-01";

/** Same deterministic stringify the platform uses — an attacker has it too. */
function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort((a, b) => a.localeCompare(b));
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(",")}}`;
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

describe("submission forgery resistance", () => {
  let stateHome: string;
  let prevHome: string | undefined;
  let profileId: string;

  beforeEach(async () => {
    prevHome = process.env.APPSEC_CTF_HOME;
    stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-forgery-"));
    process.env.APPSEC_CTF_HOME = stateHome;
    await bootstrapLab();
    const profile = await createOrActivateProfile({ displayName: "Forgery Tester" });
    profileId = profile.profileId;
    await startChallenge({ profileId, challengeId: CHALLENGE_ID });
  });

  afterEach(async () => {
    if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
    else process.env.APPSEC_CTF_HOME = prevHome;
    await fs.rm(stateHome, { recursive: true, force: true });
  });

  async function bundlePathWith(mutate?: (bundle: Record<string, unknown>) => void): Promise<string> {
    const template = (await generateEvidenceBundleTemplate({ challengeId: CHALLENGE_ID })) as unknown as Record<
      string,
      unknown
    >;
    mutate?.(template);
    const out = path.join(stateHome, "bundle.json");
    await fs.writeFile(out, JSON.stringify(template, null, 2), "utf8");
    return out;
  }

  it("the starter really does fail validation, so the forgery below has something to fake", async () => {
    const { report } = await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    expect(report.finalDecision).toBe("fail");
  });

  it("rejects a bundle whose verdict was flipped to pass and whose hash was recomputed", async () => {
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });

    const forged = await bundlePathWith((b) => {
      const vr = b.validationResult as Record<string, unknown>;
      vr.finalDecision = "pass";
      vr.challengeSpecific = {
        phaseStatus: "passed",
        validatorId: "forged",
        findings: [],
        executedAt: new Date().toISOString(),
      };
      vr.feedback = [];
      // Recompute the hash exactly as the platform would — this is the step
      // that used to make the forgery indistinguishable from a real bundle.
      b.validationResultHash = sha256(stableStringify(vr));
    });

    await expect(submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: forged })).rejects.toThrow(
      /does not match the validation this platform recorded/i,
    );

    const leaderboard = await getLeaderboardSnapshot();
    expect(leaderboard.entries).toHaveLength(0);
  });

  it("still rejects a bundle whose hash was not recomputed after tampering", async () => {
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    const forged = await bundlePathWith((b) => {
      (b.validationResult as Record<string, unknown>).finalDecision = "pass";
    });

    await expect(submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: forged })).rejects.toThrow(
      /validationResultHash invalid/i,
    );
  });

  it("accepts an untouched bundle and scores it from the recorded validation", async () => {
    const { report } = await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    expect(report.finalDecision).toBe("fail");

    const legit = await bundlePathWith();
    const result = await submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: legit });

    // A failing validation must score zero and must not reach the leaderboard.
    expect(result.points).toBe(0);
    expect(result.score.ok).toBe(false);
    expect(result.leaderboard.entries).toHaveLength(0);
  });

  it("refuses to submit when the challenge has no recorded validation at all", async () => {
    // generateEvidenceBundleTemplate needs a validation, so craft the bundle
    // from a validated run and then clear the recorded state.
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
    const legit = await bundlePathWith();

    const progressFile = path.join(stateHome, "progress.json");
    const rows = JSON.parse(await fs.readFile(progressFile, "utf8")) as Array<Record<string, unknown>>;
    for (const row of rows) delete row.lastValidation;
    await fs.writeFile(progressFile, JSON.stringify(rows, null, 2), "utf8");

    await expect(submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: legit })).rejects.toThrow(
      /No recorded validation/i,
    );
  });
});
