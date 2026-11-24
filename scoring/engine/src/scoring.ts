import type { ChallengeManifest, EvidenceBundle, ScoreResult, ValidationResult } from "@appsec/contracts";
import { CONTRACT_SCHEMA_VERSION, isValidationSuccess, ScoreResultSchema } from "@appsec/contracts";

const severityWeights: Record<ChallengeManifest["severity"], number> = {
  critical: 100,
  high: 70,
  medium: 40,
  low: 20,
};

const difficultyMultipliers: Record<ChallengeManifest["difficulty"], number> = {
  easy: 1,
  medium: 1.5,
  advanced: 2,
  expert: 3,
};

function completenessFromEvidence(evidence?: EvidenceBundle): ScoreResult["completeness"] {
  if (!evidence) {
    return {
      evidenceNarrative: false,
      rootCause: false,
      remediation: false,
      hardening: false,
      attachmentsPresent: false,
    };
  }
  return {
    evidenceNarrative: evidence.evidence.trim().length > 0,
    rootCause: evidence.rootCauseExplanation.trim().length > 0,
    remediation: evidence.remediationProposal.trim().length > 0,
    hardening: evidence.hardeningProposal.trim().length > 0,
    attachmentsPresent: evidence.attachments.length > 0,
  };
}

function normalizeText(s: string): string {
  return s.toLowerCase();
}

function qualityBonus(params: {
  code: string;
  reason: string;
  points: number;
  enabled: boolean;
}): { code: string; reason: string; points: number } | null {
  if (!params.enabled) return null;
  if (params.points <= 0) return null;
  return { code: params.code, reason: params.reason, points: params.points };
}

function hasKeywords(text: string, keywords: string[]): boolean {
  const t = normalizeText(text);
  return keywords.every((k) => t.includes(k));
}

export function calculateScore(params: {
  manifest: ChallengeManifest;
  result: ValidationResult;
  evidence?: EvidenceBundle;
}): ScoreResult {
  const { manifest, result, evidence } = params;
  const ok = isValidationSuccess(result);
  const completeness = completenessFromEvidence(evidence);

  const isConcept = manifest.format === "concept";
  const basePointsRaw = severityWeights[manifest.severity] * difficultyMultipliers[manifest.difficulty];
  const basePoints = Math.round(basePointsRaw);
  const discovery = !isConcept && !!manifest.hunt;
  const discoveryPoints = discovery && result.huntCapturedAt ? basePoints * 0.4 : 0;
  const stageCount = manifest.operation?.stages.length ?? 0;
  const solvedStages = Math.min(result.operationSolvedStages ?? 0, stageCount);
  const stagePoints = stageCount ? basePoints * 0.4 * solvedStages / stageCount : 0;
  const earned = discoveryPoints + stagePoints;
  const editBase = discovery || stageCount ? basePoints * 0.6 : basePoints;
  if (isConcept || !ok) {
    const out: ScoreResult = {
      contractVersion: CONTRACT_SCHEMA_VERSION,
      challengeId: manifest.id,
      ok,
      totalPoints: Math.round(earned),
      pointsByCategory: { [manifest.category]: Math.round(earned) },
      deductions: [],
      bonuses: [],
      breakdown: { basePoints: earned, bonuses: [], deductions: [] },
      explanation: [
        isConcept ? "This concept is study material and awards no points."
          : stageCount ? `Stages = ${solvedStages}/${stageCount}. Edit = 0.`
          : discovery ? `Edit = 0 (validation failed). Discovery = ${discoveryPoints}.`
          : "Score = 0 because finalDecision != pass.",
        `finalDecision=${result.finalDecision}`,
      ],
      completeness,
    };
    return ScoreResultSchema.parse(out);
  }

  const bonuses: ScoreResult["bonuses"] = [];
  const deductions: ScoreResult["deductions"] = [];
  const explanation: string[] = [];

  explanation.push(`Base = weight(severity=${manifest.severity}) * multiplier(difficulty=${manifest.difficulty}) = ${basePointsRaw} -> ${basePoints}`);

  // Completeness bonus (educational): only when evidence exists.
  if (evidence) {
    const bonusFull = 10;
    const bonusPartial = 4;
    const full =
      completeness.evidenceNarrative &&
      completeness.rootCause &&
      completeness.remediation &&
      completeness.hardening;
    const b = qualityBonus({
      code: "bonus-completeness",
      reason: full ? "Complete evidence (evidence/rootCause/remediation/hardening)" : "Partial evidence",
      points: full ? bonusFull : bonusPartial,
      enabled: completeness.evidenceNarrative || completeness.rootCause || completeness.remediation || completeness.hardening,
    });
    if (b) {
      bonuses.push(b);
      explanation.push(`${b.code}: +${b.points} (${b.reason})`);
    }

    // Quality bonus (heuristic, transparent): minimum keywords.
    const evidenceText = evidence.evidence ?? "";
    const rootCauseText = evidence.rootCauseExplanation ?? "";
    const remediationText = evidence.remediationProposal ?? "";
    const hardeningText = evidence.hardeningProposal ?? "";

    const q1 = qualityBonus({
      code: "bonus-root-cause-specificity",
      reason: "Root cause mentions technical elements (e.g. baseDir + join/resolve + boundary)",
      points: 6,
      enabled: hasKeywords(rootCauseText, ["base"]) && (rootCauseText.toLowerCase().includes("join") || rootCauseText.toLowerCase().includes("resolve")),
    });
    if (q1) {
      bonuses.push(q1);
      explanation.push(`${q1.code}: +${q1.points} (${q1.reason})`);
    }

    const q2 = qualityBonus({
      code: "bonus-remediation-quality",
      reason: "Remediation proposes canonical validation + boundary (e.g. resolve + startsWith/prefix)",
      points: 6,
      enabled:
        remediationText.toLowerCase().includes("resolve") &&
        (remediationText.toLowerCase().includes("startswith") || remediationText.toLowerCase().includes("prefix") || remediationText.toLowerCase().includes("boundary")),
    });
    if (q2) {
      bonuses.push(q2);
      explanation.push(`${q2.code}: +${q2.points} (${q2.reason})`);
    }

    const q3 = qualityBonus({
      code: "bonus-hardening-quality",
      reason: "Hardening mentions tests/guardrails (e.g. regression test, policy, lint)",
      points: 4,
      enabled: hasKeywords(hardeningText, ["test"]) || hardeningText.toLowerCase().includes("policy") || hardeningText.toLowerCase().includes("guard"),
    });
    if (q3) {
      bonuses.push(q3);
      explanation.push(`${q3.code}: +${q3.points} (${q3.reason})`);
    }

    // Transparent deductions for missing fields (when evidence was provided).
    const missing = [
      ["missing-evidence", completeness.evidenceNarrative],
      ["missing-root-cause", completeness.rootCause],
      ["missing-remediation", completeness.remediation],
      ["missing-hardening", completeness.hardening],
    ] as const;
    for (const [code, present] of missing) {
      if (!present) {
        deductions.push({ code, reason: "Required submission field is empty (educational)", points: -5 });
        explanation.push(`${code}: -5 (empty field)`);
      }
    }
    if (!completeness.attachmentsPresent) {
      deductions.push({ code: "no-attachments", reason: "No attachments (optional) - small deduction to encourage evidence", points: -2 });
      explanation.push("no-attachments: -2 (no attachments)");
    }
    if (!evidenceText || evidenceText.trim().length < 80) {
      deductions.push({ code: "evidence-too-short", reason: "Evidence too short", points: -3 });
      explanation.push("evidence-too-short: -3");
    }
  } else {
    explanation.push("No evidence bundle: no completeness/quality bonus (base only).");
  }

  // Policy/test factors (when applicable): if the ValidationResult signals policy/test failure, apply deductions.
  // Note: in layered validation, finalDecision tends to fail; we still keep the rule explicit.
  if (result.policy?.phaseStatus === "failed") {
    deductions.push({ code: "policy-failed", reason: "Policy validation failed", points: -20 });
    explanation.push("policy-failed: -20");
  }
  if (result.executableTest?.phaseStatus === "failed") {
    deductions.push({ code: "lab-tests-failed", reason: "Lab-only tests failed", points: -20 });
    explanation.push("lab-tests-failed: -20");
  }

  const totalBonus = bonuses.reduce((a, b) => a + b.points, 0);
  const totalDeduction = deductions.reduce((a, d) => a + d.points, 0); // negative or zero
  const editPoints = Math.max(0, editBase + totalBonus + totalDeduction);
  if (discovery) explanation.push(`Edit = ${editPoints} (60% base plus adjustments). Discovery = ${discoveryPoints} (40% base on capture).`);
  if (stageCount) explanation.push(`Stages = ${solvedStages}/${stageCount} (${stagePoints} points). Edit = ${editPoints}.`);
  const totalPoints = Math.round(editPoints + earned);

  const pointsByCategory: Record<string, number> = { [manifest.category]: totalPoints };

  const out: ScoreResult = {
    contractVersion: CONTRACT_SCHEMA_VERSION,
    challengeId: manifest.id,
    ok: true,
    totalPoints,
    pointsByCategory,
    deductions,
    bonuses,
    breakdown: {
      basePoints: editBase + earned,
      bonuses,
      deductions,
    },
    explanation,
    completeness,
  };
  return ScoreResultSchema.parse(out);
}
