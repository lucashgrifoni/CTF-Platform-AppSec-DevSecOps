import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  bootstrapLab,
  buildDashboardCohortView,
  buildLocalLeaderboardView,
  createOrActivateProfile,
  generateEvidenceBundleTemplate,
  startChallenge,
  validateChallenge,
} from "../application";

/**
 * Anti-forgery coverage for the READ path.
 *
 * `submitEvidence` is guarded (see submissionForgery.test.ts), but it is not the only
 * way a file reaches `submissions/` — the directory is a plain folder. A bundle dropped
 * in by hand was read back and scored with no check at all, so a document whose
 * `validationResultHash` did not even match its own `validationResult` reached the
 * leaderboard with full points without `submit` ever running.
 *
 * The same reader feeds the dashboard and the workshop view, so the gap was not limited
 * to the leaderboard.
 */

const CHALLENGE_ID = "fix-path-traversal-01";

/** Same deterministic stringify the platform uses. */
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

describe("submission read path forgery resistance", () => {
  let stateHome: string;
  let prevHome: string | undefined;
  let profileId: string;

  beforeEach(async () => {
    prevHome = process.env.APPSEC_CTF_HOME;
    stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-readforge-"));
    process.env.APPSEC_CTF_HOME = stateHome;
    await bootstrapLab();
    const profile = await createOrActivateProfile({ displayName: "Read Path Tester" });
    profileId = profile.profileId;
    await startChallenge({ profileId, challengeId: CHALLENGE_ID });
    await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
  });

  afterEach(async () => {
    if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
    else process.env.APPSEC_CTF_HOME = prevHome;
    await fs.rm(stateHome, { recursive: true, force: true });
  });

  /** Writes a bundle straight into `submissions/`, bypassing `submitEvidence` entirely. */
  async function plant(name: string, mutate?: (bundle: Record<string, unknown>) => void): Promise<void> {
    const template = (await generateEvidenceBundleTemplate({ challengeId: CHALLENGE_ID })) as unknown as Record<
      string,
      unknown
    >;
    mutate?.(template);
    const dir = path.join(stateHome, "submissions");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), JSON.stringify(template, null, 2), "utf8");
  }

  /** Flips the verdict to a full pass, as a forger would. */
  function flipToPass(b: Record<string, unknown>): Record<string, unknown> {
    const vr = b.validationResult as Record<string, unknown>;
    vr.finalDecision = "pass";
    vr.challengeSpecific = {
      phaseStatus: "passed",
      validatorId: "forged",
      findings: [],
      executedAt: new Date().toISOString(),
    };
    vr.feedback = [];
    return vr;
  }

  it("ignores a planted bundle whose hash does not match its own validationResult", async () => {
    await plant("forged.json", (b) => {
      flipToPass(b);
      // Hash deliberately left stale — the bundle is inconsistent on its face.
    });

    const view = await buildLocalLeaderboardView();
    expect(view.entries).toHaveLength(0);
  });

  it("ignores a planted bundle with an outright invalid hash", async () => {
    await plant("garbage-hash.json", (b) => {
      flipToPass(b);
      b.validationResultHash = "deadbeef".repeat(8);
    });

    const view = await buildLocalLeaderboardView();
    expect(view.entries).toHaveLength(0);
  });

  it("keeps the dashboard cohort view clean of the same planted bundle", async () => {
    await plant("forged.json", (b) => {
      flipToPass(b);
    });

    const cohort = await buildDashboardCohortView();
    const totals = cohort.participants?.reduce((sum, p) => sum + (p.totalScore ?? 0), 0) ?? 0;
    expect(totals).toBe(0);
  });

  it("still reads a bundle that is internally consistent", async () => {
    // A template built from the recorded (failing) validation is consistent, so it is
    // read — the new check is an integrity gate, not a second verdict. The bundle must
    // reach the view; the failing verdict is what keeps its score at zero.
    await plant("genuine.json");

    const view = await buildLocalLeaderboardView();
    expect(view.entries).toHaveLength(1);
    expect(view.entries[0].submissionsCount).toBe(1);
    expect(view.entries[0].totalScore).toBe(0);
    expect(view.entries[0].completedChallenges).toHaveLength(0);
  });

  /**
   * States the honest limit of this layer: the hash is keyless and the algorithm ships
   * in this repo, so a local user who recomputes it still gets through here. The
   * authoritative binding lives at submit time, against `progress.lastValidation`.
   */
  it("does not claim to stop a forger who recomputes the hash", async () => {
    await plant("recomputed.json", (b) => {
      const vr = flipToPass(b);
      b.validationResultHash = sha256(stableStringify(vr));
    });

    const view = await buildLocalLeaderboardView();
    expect(view.entries).toHaveLength(1);
  });
});
