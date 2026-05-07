import { EvidenceBundleSchema, type EvidenceBundle, type ProgressState, type Profile } from "@appsec/contracts";

import { hashJsonDeterministic } from "../infrastructure/crypto/hash";
import { getStateDir } from "../infrastructure/state/statePaths";
import { getActiveProfile, listProgressForProfile } from "./appsecCtfPlatform";

function nowIso(): string {
  return new Date().toISOString();
}

function defaultSubmissionId(profileId: string, challengeId: string, createdAtIso: string): string {
  // Deterministic for the same (profileId, challengeId, createdAt).
  const digest = hashJsonDeterministic({ profileId, challengeId, createdAtIso }).slice(0, 12);
  return `sub-${digest}`;
}

function requireLastValidation(progress: ProgressState): NonNullable<ProgressState["lastValidation"]> {
  if (!progress.lastValidation) throw new Error("No lastValidation in progress. Run validation before generating the bundle.");
  return progress.lastValidation;
}

export async function generateEvidenceBundleTemplate(params: {
  challengeId: string;
  profile?: Profile;
  createdAt?: string;
  submissionId?: string;
  localAlias?: string;
}): Promise<EvidenceBundle> {
  const stateDir = getStateDir();
  const profile = params.profile ?? (await getActiveProfile({ stateDir }));
  if (!profile) throw new Error("No active profile. Use CLI: ctf profile set \"Name\".");

  const progressRows = await listProgressForProfile({ profileId: profile.profileId, stateDir });
  const progress = progressRows.find((p) => p.challengeId === params.challengeId);
  if (!progress) throw new Error(`Challenge not started. Run: ctf challenge start ${params.challengeId}`);

  const createdAtIso = params.createdAt ?? nowIso();
  const validationResult = requireLastValidation(progress);
  const submissionId = params.submissionId ?? defaultSubmissionId(profile.profileId, params.challengeId, createdAtIso);

  const bundle: EvidenceBundle = {
    contractVersion: 1,
    submissionId,
    challengeId: params.challengeId,
    participant: {
      profileId: profile.profileId,
      localAlias: params.localAlias,
      displayName: profile.displayName,
    },
    createdAt: createdAtIso,
    evidence: "Describe the evidence (what you observed, where, how to reproduce).",
    rootCauseExplanation: "Explain the root cause (the bug/decision that enabled the issue).",
    remediationProposal: "Propose a remediation (concrete change in code/config) and why.",
    hardeningProposal: "Propose additional defensive hardening (guardrails, validations, tests).",
    validationResult,
    attachments: [],
    references: [],
    validationResultHash: hashJsonDeterministic(validationResult),
  };

  return EvidenceBundleSchema.parse(bundle);
}

