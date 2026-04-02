import fs from "node:fs/promises";

import { validateEvidenceBundle, type EvidenceBundle } from "@appsec/contracts";
import { calculateScore } from "@appsec/scoring-engine";

import { hashJsonDeterministic } from "../infrastructure/crypto/hash";
import { resolveChallengeManifest } from "./appsecCtfPlatform";

export type SubmissionValidateResult =
  | { ok: true; bundle: EvidenceBundle }
  | { ok: false; errors: string[] };

/** Validação reutilizável (CLI/UI) sem efeitos laterais. */
export async function validateSubmissionBundle(params: { bundlePath: string }): Promise<SubmissionValidateResult> {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(await fs.readFile(params.bundlePath, "utf8"));
  } catch (e: unknown) {
    return { ok: false, errors: [e instanceof Error ? e.message : "Ficheiro JSON inválido"] };
  }
  const v = validateEvidenceBundle(parsedJson);
  if (!v.success) {
    return {
      ok: false,
      errors: v.error.issues.map((e) => `${e.path.join(".") || "(root)"}: ${e.message}`),
    };
  }
  const bundle = v.data;
  const hash = hashJsonDeterministic(bundle.validationResult);
  if (hash !== bundle.validationResultHash) {
    return {
      ok: false,
      errors: ["validationResultHash não coincide com o hash determinístico de validationResult."],
    };
  }
  return { ok: true, bundle };
}

/** Calcula pontuação sem gravar leaderboard ou submissões. */
export async function scoreSubmissionBundle(params: { bundlePath: string; stateDir?: string }) {
  const v = await validateSubmissionBundle({ bundlePath: params.bundlePath });
  if (!v.ok) return { ok: false as const, errors: v.errors };
  let manifest;
  try {
    manifest = await resolveChallengeManifest({ challengeId: v.bundle.challengeId, stateDir: params.stateDir });
  } catch (e: unknown) {
    return {
      ok: false as const,
      errors: [e instanceof Error ? e.message : "Desafio desconhecido no catálogo."],
    };
  }
  const score = calculateScore({ manifest, result: v.bundle.validationResult, evidence: v.bundle });
  return { ok: true as const, bundle: v.bundle, manifest, score };
}
