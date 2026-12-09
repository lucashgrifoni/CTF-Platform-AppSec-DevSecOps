import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { buildDashboardAggregateForProfile } from "./dashboardApplication";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { bootstrapLab, createOrActivateProfile, listChallenges, startChallenge, submitEvidence, validateChallenge } from "./appsecCtfPlatform";
import { generateEvidenceBundleTemplate } from "./evidenceTemplateApplication";
import { getChallengePackagePath } from "../infrastructure/repo/repoPaths";
import { copyDirRecursive } from "../infrastructure/fileUtils/copyDir";
import { scoreSubmissionBundle, validateSubmissionBundle } from "./submissionApplication";
import { validateSubmissionFileAllLayers } from "./submissionValidationApplication";

function getRichSubmissionText(challengeId: string): {
  evidence: string;
  rootCauseExplanation: string;
  remediationProposal: string;
  hardeningProposal: string;
} {
  const byChallenge: Record<string, string> = {
    "fix-path-traversal-01":
      "path traversal ../ path.join escapes baseDir in path resolver; regression test for boundary prefix startsWith.",
    "api-security-01":
      "BOLA object level authorization with id enumeration order-2; server-side ownership check deny by default.",
    "cicd-security-02":
      "github actions workflow with risk in secrets logs; permissions write-all without least privilege.",
    "iac-security-02":
      "terraform ingress 0.0.0.0/0 with CIDR exposed to the world; least-privilege restriction.",
    "k8s-container-01":
      "kubernetes securityContext runAsNonRoot allowPrivilegeEscalation privileged in defensive baseline.",
    "web-monolith-02":
      "output encoding template safety and xss risk; per-context escape with output encoding.",
    "api-security-02":
      "mass assignment in API; schema validation and allowlist server-side deny-by-default.",
    "identity-session-02":
      "session fixation with session reuse; rotate session id and regenerate on login.",
    "business-logic-02":
      "coupon stacking in business rule; discount limit and rule validation deny.",
    "cicd-security-03":
      "dependency scan in the pipeline; CVE threshold, policy gate and proportional blocking in CI.",
    "web-monolith-03":
      "reflected xss with payload in output; encoding and escape with regression test.",
    "api-security-03":
      "rate limiting and abuse throttling with window, quota and 429 response.",
    "identity-session-03":
      "jwt with alg validation and iss aud exp claims; signature verification.",
    "business-logic-03":
      "workflow bypass via step skipping; server-side state machine with preconditions.",
    "cicd-security-04":
      "artifact integrity with checksum and verify gate in the pipeline to prevent swapping.",
  };

  const generic = "policy gate scan review and anti-regression tests to prevent re-introduction of the flaw.";
  const base = byChallenge[challengeId] ?? generic;
  return {
    evidence: `Technical evidence: ${base}`,
    rootCauseExplanation: `Root cause: ${base}; insecure defaults and missing ownership/boundary/permission controls.`,
    remediationProposal: `Proposed remediation: apply a concrete fix with least privilege and server-side validation for ${challengeId}.`,
    hardeningProposal: `Hardening: ${generic} admission controls, logging and local alerts.`,
  };
}

describe("published challenges e2e loop", () => {
  it("runs start->validate->validate-full->score->submit and projections for all published", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-e2e-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "E2E Runner" });
      const { challenges } = await listChallenges();
      // Expert operations unlock after three advanced passes, so they go last.
      const published = challenges
        .filter((c) => c.status === "published")
        .sort((a, b) => Number(a.difficulty === "expert") - Number(b.difficulty === "expert"));
      expect(published.length).toBeGreaterThan(0);

      let advancedFixed = 0;
      for (const challenge of published) {
        const { workspacePath } = await startChallenge({ profileId: profile.profileId, challengeId: challenge.id });
        // Every mission fails on its untouched starter. Apply the reference fix to the first
        // three advanced missions, so the pass path is exercised and the Expert operation unlocks.
        const fixed = path.join(getChallengePackagePath(challenge.id), "solution", "fixed");
        const applyFix = challenge.difficulty === "advanced" && advancedFixed < 3
          && (await fs.stat(fixed).catch(() => null))?.isDirectory() === true;
        if (applyFix) await copyDirRecursive({ src: fixed, dst: workspacePath });
        const { report } = await validateChallenge({ profileId: profile.profileId, challengeId: challenge.id });
        expect(report.finalDecision === "pass" || report.finalDecision === "fail").toBe(true);
        if (applyFix) {
          expect(report.finalDecision).toBe("pass");
          advancedFixed += 1;
        }

        const bundle = await generateEvidenceBundleTemplate({
          challengeId: challenge.id,
          profile,
        });
        const text = getRichSubmissionText(challenge.id);
        bundle.evidence = text.evidence;
        bundle.rootCauseExplanation = text.rootCauseExplanation;
        bundle.remediationProposal = text.remediationProposal;
        bundle.hardeningProposal = text.hardeningProposal;
        const bundlePath = path.join(tempHome, `${bundle.submissionId}.json`);
        await fs.writeFile(bundlePath, JSON.stringify(bundle, null, 2), "utf8");

        const schemaValidation = await validateSubmissionBundle({ bundlePath });
        expect(schemaValidation.ok).toBe(true);

        const fullValidation = await validateSubmissionFileAllLayers({
          bundlePath,
          profileId: profile.profileId,
          workspacePath,
        });
        expect(fullValidation.result).toBeDefined();
        const decision = fullValidation.result?.finalDecision;
        expect(decision === "pass" || decision === "fail").toBe(true);

        const score = await scoreSubmissionBundle({ bundlePath });
        expect(score.ok).toBe(true);
        if (!score.ok) continue;
        expect(score.score.totalPoints).toBeGreaterThanOrEqual(0);

        const submitted = await submitEvidence({
          profileId: profile.profileId,
          challengeId: challenge.id,
          evidenceBundlePath: bundlePath,
        });
        expect(submitted.points).toBeGreaterThanOrEqual(0);
      }

      const leaderboard = await buildLocalLeaderboardView();
      const dashboard = await buildDashboardAggregateForProfile({ profileId: profile.profileId });
      expect(Array.isArray(leaderboard.entries)).toBe(true);
      expect((dashboard.overall?.attempted ?? 0)).toBeGreaterThanOrEqual(published.length);
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
    // This drives every published challenge through start -> validate -> validate-full
    // -> score -> submit. Missions run their lab tests in child processes, so the cost grows
    // with the number of missions: 64s for 88 missions (about 0.75s each) on an idle
    // developer machine in December 2026, heading to about 105s once all 139 packages are
    // missions. The budget leaves room for a busy CI runner. The assertions are unchanged;
    // only the clock gets room proportional to the work.
  }, 300_000);

  it("covers invalid submission variations (hash and challengeId mismatch)", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-e2e-invalid-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "E2E Runner Invalid" });
      const { challenges } = await listChallenges();
      const challenge = challenges.find((c) => c.status === "published");
      expect(challenge).toBeDefined();
      if (!challenge) return;

      await startChallenge({ profileId: profile.profileId, challengeId: challenge.id });
      await validateChallenge({ profileId: profile.profileId, challengeId: challenge.id });

      const bundle = await generateEvidenceBundleTemplate({
        challengeId: challenge.id,
        profile,
      });
      const text = getRichSubmissionText(challenge.id);
      bundle.evidence = text.evidence;
      bundle.rootCauseExplanation = text.rootCauseExplanation;
      bundle.remediationProposal = text.remediationProposal;
      bundle.hardeningProposal = text.hardeningProposal;

      const invalidHashPath = path.join(tempHome, `${bundle.submissionId}-invalid-hash.json`);
      await fs.writeFile(
        invalidHashPath,
        JSON.stringify(
          {
            ...bundle,
            validationResultHash: "0".repeat(64),
          },
          null,
          2,
        ),
        "utf8",
      );

      const invalidHashValidation = await validateSubmissionBundle({ bundlePath: invalidHashPath });
      expect(invalidHashValidation.ok).toBe(false);
      if (!invalidHashValidation.ok) {
        expect(invalidHashValidation.errors.some((e) => e.includes("validationResultHash"))).toBe(true);
      }

      const invalidHashScore = await scoreSubmissionBundle({ bundlePath: invalidHashPath });
      expect(invalidHashScore.ok).toBe(false);
      await expect(
        submitEvidence({
          profileId: profile.profileId,
          challengeId: challenge.id,
          evidenceBundlePath: invalidHashPath,
        }),
      ).rejects.toThrow("validationResultHash invalid");

      const mismatchPath = path.join(tempHome, `${bundle.submissionId}-mismatch.json`);
      await fs.writeFile(
        mismatchPath,
        JSON.stringify(
          {
            ...bundle,
            challengeId: `${challenge.id}-other`,
          },
          null,
          2,
        ),
        "utf8",
      );

      const mismatchValidation = await validateSubmissionBundle({ bundlePath: mismatchPath });
      expect(mismatchValidation.ok).toBe(true);
      await expect(
        submitEvidence({
          profileId: profile.profileId,
          challengeId: challenge.id,
          evidenceBundlePath: mismatchPath,
        }),
      ).rejects.toThrow("challengeId mismatch");
    } finally {
      // Assigning `undefined` to a process.env property stores the STRING
      // "undefined", which would make getStateDir() resolve to <cwd>/undefined.
      if (prevHome === undefined) delete process.env.APPSEC_CTF_HOME;
      else process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});

