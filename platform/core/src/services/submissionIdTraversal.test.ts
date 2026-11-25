import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EvidenceBundleSchema, SubmissionIdSchema } from "@appsec/contracts";

import {
  bootstrapLab,
  createOrActivateProfile,
  generateEvidenceBundleTemplate,
  startChallenge,
  submitEvidence,
  validateChallenge,
} from "../application";

/**
 * `submissionId` names the file the bundle is stored as, and its only constraint was
 * length. `ctf submission init --submission-id` hands the value to the user, so
 * `--submission-id "../../pwned-marker"` wrote the bundle two directories above the state
 * directory while `submissions/` stayed empty and the CLI reported success; `../progress`
 * overwrote progress.json and bricked the lab.
 *
 * Bundles are shared artifacts in a workshop, so the id is not always authored by whoever
 * imports it — that is the trust boundary this crosses.
 */

const CHALLENGE_ID = "fix-path-traversal-01";

const TRAVERSING_IDS = [
  "../../pwned-marker",
  "../progress",
  "..\\..\\pwned-win",
  "sub/../../escape",
  "/etc/absolute",
  "C:\\Windows\\Temp\\abs",
  ".hidden-dot-start",
  "..",
];

let stateHome: string;
let prevHome: string | undefined;
let profileId: string;

beforeEach(async () => {
  prevHome = process.env.APPSEC_CTF_HOME;
  stateHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-traversal-"));
  process.env.APPSEC_CTF_HOME = stateHome;
  await bootstrapLab();
  const profile = await createOrActivateProfile({ displayName: "Traversal Tester" });
  profileId = profile.profileId;
  await startChallenge({ profileId, challengeId: CHALLENGE_ID });
  await validateChallenge({ profileId, challengeId: CHALLENGE_ID });
});

afterEach(async () => {
  if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
  else process.env.APPSEC_CTF_HOME = prevHome;
  await fs.rm(stateHome, { recursive: true, force: true });
});

describe("SubmissionIdSchema", () => {
  it.each(TRAVERSING_IDS)("rejects %j", (id) => {
    expect(SubmissionIdSchema.safeParse(id).success).toBe(false);
  });

  it.each(["sub-f19c826c5905", "my-run-2026", "a.b_c-1", "Run12345"])("accepts %j", (id) => {
    expect(SubmissionIdSchema.safeParse(id).success).toBe(true);
  });

  it("still enforces the original length bounds", () => {
    expect(SubmissionIdSchema.safeParse("abcd").success).toBe(false);
    expect(SubmissionIdSchema.safeParse("a".repeat(97)).success).toBe(false);
  });

  it("is the rule the bundle schema applies", () => {
    const parsed = EvidenceBundleSchema.safeParse({ submissionId: "../escape" });
    expect(parsed.success).toBe(false);
    const issues = parsed.success ? [] : parsed.error.issues.filter((i) => i.path[0] === "submissionId");
    expect(issues.length).toBeGreaterThan(0);
  });
});

describe("submitEvidence containment", () => {
  it("refuses a hand-edited bundle whose id escapes the submissions directory", async () => {
    // Build a legitimate bundle, then tamper only with the id — the shape a shared
    // bundle from another participant would arrive in.
    const template = (await generateEvidenceBundleTemplate({ challengeId: CHALLENGE_ID })) as unknown as Record<
      string,
      unknown
    >;
    template.submissionId = "../../pwned-marker";

    const bundlePath = path.join(stateHome, "tampered.json");
    await fs.writeFile(bundlePath, JSON.stringify(template, null, 2), "utf8");

    await expect(
      submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: bundlePath }),
    ).rejects.toThrow();

    // Nothing may have been written outside the state directory.
    const escaped = path.resolve(stateHome, "..", "..", "pwned-marker.json");
    await expect(fs.stat(escaped)).rejects.toThrow();
  });

  it("still stores a well-formed submission inside submissions/", async () => {
    const bundlePath = path.join(stateHome, "good.json");
    const template = await generateEvidenceBundleTemplate({ challengeId: CHALLENGE_ID });
    await fs.writeFile(bundlePath, JSON.stringify(template, null, 2), "utf8");

    await submitEvidence({ profileId, challengeId: CHALLENGE_ID, evidenceBundlePath: bundlePath });

    const stored = await fs.readdir(path.join(stateHome, "submissions"));
    expect(stored).toContain(`${template.submissionId}.json`);
  });
});
