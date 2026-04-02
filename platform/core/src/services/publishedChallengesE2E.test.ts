import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { buildDashboardAggregateForProfile } from "./dashboardApplication";
import { buildLocalLeaderboardView } from "./leaderboardApplication";
import { bootstrapLab, createOrActivateProfile, listChallenges, startChallenge, submitEvidence, validateChallenge } from "./appsecCtfPlatform";
import { generateEvidenceBundleTemplate } from "./evidenceTemplateApplication";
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
      "path traversal ../ path.join escape do baseDir em path resolver; teste de regressão para boundary prefix startsWith.",
    "api-security-01":
      "BOLA object level authorization com id enumeration order-2; ownership check server-side deny by default.",
    "cicd-security-02":
      "github actions workflow com risco em logs de secrets; permissions write-all sem least privilege.",
    "iac-security-02":
      "terraform ingress 0.0.0.0/0 com CIDR exposto ao mundo; restrição por least privilege.",
    "k8s-container-01":
      "kubernetes securityContext runAsNonRoot allowPrivilegeEscalation privileged em baseline defensivo.",
    "web-monolith-02":
      "output encoding template safety e risco de xss; escape por contexto com encode de saída.",
    "api-security-02":
      "mass assignment em API; schema validation e allowlist server-side deny-by-default.",
    "identity-session-02":
      "session fixation com reuso de sessão; rotate session id e regenerate no login.",
    "business-logic-02":
      "coupon stacking em regra de negócio; discount limit e validação de regra deny.",
    "cicd-security-03":
      "dependency scan no pipeline; CVE threshold, policy gate e bloqueio proporcional no CI.",
    "web-monolith-03":
      "reflected xss com payload em output; encoding e escape com teste de regressão.",
    "api-security-03":
      "rate limiting e abuse throttling com janela, quota e resposta 429.",
    "identity-session-03":
      "jwt com validação de alg e claims iss aud exp; verificação de assinatura.",
    "business-logic-03":
      "workflow bypass por step skipping; state machine server-side com precondições.",
    "cicd-security-04":
      "artifact integrity com checksum e verify gate no pipeline para evitar swapping.",
  };

  const generic = "policy gate scan review e testes anti-regressão para impedir reintrodução da falha.";
  const base = byChallenge[challengeId] ?? generic;
  return {
    evidence: `Evidência técnica: ${base}`,
    rootCauseExplanation: `Causa raiz: ${base}; defaults inseguros e ausência de controles de ownership/boundary/permissões.`,
    remediationProposal: `Remediação proposta: aplicar correção concreta com least privilege e validação server-side para ${challengeId}.`,
    hardeningProposal: `Hardening: ${generic} admission controls, logging e alertas locais.`,
  };
}

describe("published challenges e2e loop", () => {
  it("executa start->validate->validate-full->score->submit e projeções para todos published", async () => {
    const prevHome = process.env.APPSEC_CTF_HOME;
    const tempHome = await fs.mkdtemp(path.join(os.tmpdir(), "appsec-ctf-e2e-"));
    process.env.APPSEC_CTF_HOME = tempHome;
    try {
      await bootstrapLab();
      const profile = await createOrActivateProfile({ displayName: "E2E Runner" });
      const { challenges } = await listChallenges();
      const published = challenges.filter((c) => c.status === "published");
      expect(published.length).toBeGreaterThan(0);

      for (const challenge of published) {
        const { workspacePath } = await startChallenge({ profileId: profile.profileId, challengeId: challenge.id });
        const { report } = await validateChallenge({ profileId: profile.profileId, challengeId: challenge.id });
        expect(report.finalDecision === "pass" || report.finalDecision === "fail").toBe(true);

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
      process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });

  it("cobre variações de submissão inválida (hash e challengeId mismatch)", async () => {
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
      process.env.APPSEC_CTF_HOME = prevHome;
      await fs.rm(tempHome, { recursive: true, force: true }).catch(() => undefined);
    }
  });
});

