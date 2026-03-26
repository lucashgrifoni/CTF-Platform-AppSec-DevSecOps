import { CONTRACT_SCHEMA_VERSION, type ProgressState, type WorkshopSession } from "@appsec/contracts";

/** Deriva uma visão de sessão workshop a partir do estado persistido (sem novo armazenamento). */
export function workshopSessionFromProgress(p: ProgressState): WorkshopSession {
  return {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    sessionId: `${p.profileId}::${p.challengeId}`,
    profileId: p.profileId,
    challengeId: p.challengeId,
    currentStep: p.workshopStep,
    startedAt: p.startedAt ?? p.updatedAt,
    updatedAt: p.updatedAt,
    attemptCount: p.attempts,
  };
}
