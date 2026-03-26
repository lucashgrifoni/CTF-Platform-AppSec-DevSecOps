import path from "node:path";

import {
  CONTRACT_SCHEMA_VERSION,
  LabTestRunResultSchema,
  type ChallengeManifest,
  type EvidenceBundle,
  type LabTestCaseResult,
  type LabTestRunResult,
} from "@appsec/contracts";

type LegacyLabTestModule = {
  runLabTests?: (params: { workspacePath: string; bundle?: EvidenceBundle; manifest: ChallengeManifest }) => Promise<{
    ok: boolean;
    findings: Array<{ code: string; message: string; severity: string }>;
  }> | {
    ok: boolean;
    findings: Array<{ code: string; message: string; severity: string }>;
  };
};

type NewLabTestModule = {
  runLabTests?: (params: {
    workspacePath: string;
    bundle?: EvidenceBundle;
    manifest: ChallengeManifest;
  }) => Promise<LabTestRunResult> | LabTestRunResult;
};

function nowIso(): string {
  return new Date().toISOString();
}

function coerceSeverity(value: unknown): LabTestCaseResult["severity"] {
  return value === "low" || value === "medium" || value === "high" || value === "critical" ? value : "medium";
}

function toRunResultFromLegacy(params: {
  challengeId: string;
  executedAt: string;
  runnerId: string;
  legacy: { ok: boolean; findings: Array<{ code: string; message: string; severity: string }> };
}): LabTestRunResult {
  const cases: LabTestCaseResult[] = (params.legacy.findings ?? []).map((f, i) => ({
    id: String(f.code ?? `case-${i}`),
    title: String(f.code ?? `case-${i}`),
    ok: false,
    message: String(f.message ?? "Finding"),
    severity: coerceSeverity(f.severity),
  }));
  const ok = Boolean(params.legacy.ok) && cases.length === 0;
  return LabTestRunResultSchema.parse({
    contractVersion: CONTRACT_SCHEMA_VERSION,
    executedAt: params.executedAt,
    challengeId: params.challengeId,
    runnerId: params.runnerId,
    ok,
    cases,
    summary: { total: cases.length, failed: cases.filter((c) => !c.ok).length },
  });
}

export async function runChallengeLabTests(params: {
  manifest: ChallengeManifest;
  challengePackagePath: string;
  workspacePath: string;
  bundle?: EvidenceBundle;
  runnerId?: string;
}): Promise<{ kind: "ok"; result: LabTestRunResult } | { kind: "skipped"; reason: string }> {
  const entry = path.join(params.challengePackagePath, "lab-tests", "run.js");
  let mod: LegacyLabTestModule & NewLabTestModule;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require(entry) as any;
  } catch {
    return { kind: "skipped", reason: "lab-tests/run.js ausente no package" };
  }
  if (!mod?.runLabTests) return { kind: "skipped", reason: "lab-tests/run.js não exporta runLabTests()" };

  const executedAt = nowIso();
  const runnerId = params.runnerId ?? "lab-tests-runtime:v1";
  const out = await mod.runLabTests({
    workspacePath: params.workspacePath,
    bundle: params.bundle,
    manifest: params.manifest,
  });

  // Novo contrato já estruturado.
  if (out && typeof out === "object" && "contractVersion" in out && "cases" in out) {
    const normalized = LabTestRunResultSchema.parse(out);
    return { kind: "ok", result: normalized };
  }

  // Legacy: { ok, findings[] }
  const legacy = out as any;
  return {
    kind: "ok",
    result: toRunResultFromLegacy({
      challengeId: params.manifest.id,
      executedAt,
      runnerId,
      legacy: { ok: Boolean(legacy?.ok), findings: Array.isArray(legacy?.findings) ? legacy.findings : [] },
    }),
  };
}

