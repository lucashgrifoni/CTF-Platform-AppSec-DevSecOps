import { CONTRACT_SCHEMA_VERSION, type ProgressState, type WorkshopSession } from "@appsec/contracts";

/** Derives a workshop session view from the persisted state (no new storage). */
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
