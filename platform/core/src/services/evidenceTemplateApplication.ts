import { EvidenceBundleSchema, type EvidenceBundle, type ProgressState, type Profile } from "@appsec/contracts";

import { hashJsonDeterministic } from "../infrastructure/crypto/hash";
import { getStateDir } from "../infrastructure/state/statePaths";
import { getActiveProfile, listProgressForProfile } from "./appsecCtfPlatform";

function nowIso(): string {
  return new Date().toISOString();
}

function defaultSubmissionId(profileId: string, challengeId: string, createdAtIso: string): string {
  // Determinístico para o mesmo (profileId, challengeId, createdAt).
  const digest = hashJsonDeterministic({ profileId, challengeId, createdAtIso }).slice(0, 12);
  return `sub-${digest}`;
}

function requireLastValidation(progress: ProgressState): NonNullable<ProgressState["lastValidation"]> {
  if (!progress.lastValidation) throw new Error("Sem lastValidation no progresso. Execute validação antes de gerar o bundle.");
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
  if (!profile) throw new Error("Nenhum perfil ativo. Use CLI: ctf profile set \"Nome\".");

  const progressRows = await listProgressForProfile({ profileId: profile.profileId, stateDir });
  const progress = progressRows.find((p) => p.challengeId === params.challengeId);
  if (!progress) throw new Error(`Desafio não iniciado. Execute: ctf challenge start ${params.challengeId}`);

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
    evidence: "Descreva a evidência (o que observou, onde, como reproduzir).",
    rootCauseExplanation: "Explique a causa raiz (o bug/decisão que permitiu o problema).",
    remediationProposal: "Proponha remediação (mudança concreta no código/config) e porquê.",
    hardeningProposal: "Proponha hardening defensivo adicional (guardrails, validações, testes).",
    validationResult,
    attachments: [],
    references: [],
    validationResultHash: hashJsonDeterministic(validationResult),
  };

  return EvidenceBundleSchema.parse(bundle);
}

