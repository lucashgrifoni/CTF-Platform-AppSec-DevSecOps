import path from "node:path";
import { spawn } from "node:child_process";
import { writeFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";

import {
  CONTRACT_SCHEMA_VERSION,
  LabTestRunResultSchema,
  type ChallengeManifest,
  type EvidenceBundle,
  type LabTestCaseResult,
  type LabTestRunResult,
} from "@appsec/contracts";

/** Timeout padrão para execução isolada de lab-tests (ms). */
export const LAB_TESTS_DEFAULT_TIMEOUT_MS = 30_000;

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

/**
 * Executa lab-tests no mesmo processo Node (comportamento original).
 * Usado quando `isolated` é false (padrão de compatibilidade retroativa).
 */
async function runInProcess(params: {
  manifest: ChallengeManifest;
  challengePackagePath: string;
  workspacePath: string;
  bundle?: EvidenceBundle;
  runnerId: string;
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
  const out = await mod.runLabTests({
    workspacePath: params.workspacePath,
    bundle: params.bundle,
    manifest: params.manifest,
  });

  if (out && typeof out === "object" && "contractVersion" in out && "cases" in out) {
    const normalized = LabTestRunResultSchema.parse(out);
    return { kind: "ok", result: normalized };
  }

  const legacy = out as any;
  return {
    kind: "ok",
    result: toRunResultFromLegacy({
      challengeId: params.manifest.id,
      executedAt,
      runnerId: params.runnerId,
      legacy: { ok: Boolean(legacy?.ok), findings: Array.isArray(legacy?.findings) ? legacy.findings : [] },
    }),
  };
}

/**
 * Executa lab-tests num processo filho isolado.
 *
 * Isolamento garantido:
 * - Processo filho separado (crash no teste não derruba o processo pai)
 * - Variáveis de ambiente limpas (apenas WORKSPACE_PATH + NODE_PATH herdado)
 * - stdin fechado (sem leitura de teclado)
 * - Timeout forçado com SIGKILL
 * - stdout limitado a 512 KB para prevenir OOM
 *
 * O processo filho carrega `run.js`, chama `runLabTests`, serializa o resultado
 * para stdout como JSON e termina com exit code 0.
 */
async function runIsolated(params: {
  manifest: ChallengeManifest;
  challengePackagePath: string;
  workspacePath: string;
  bundle?: EvidenceBundle;
  runnerId: string;
  timeoutMs: number;
}): Promise<{ kind: "ok"; result: LabTestRunResult } | { kind: "skipped"; reason: string }> {
  const entry = path.join(params.challengePackagePath, "lab-tests", "run.js");

  // Grava um script bootstrap temporário para que o processo filho possa receber
  // params via ficheiro JSON (evita argumentos de linha de comando com dados sensíveis).
  const tmpBase = path.join(tmpdir(), `lab-tests-${randomBytes(8).toString("hex")}`);
  const paramsFile = `${tmpBase}-params.json`;
  const scriptFile = `${tmpBase}-runner.js`;

  const paramsPayload = JSON.stringify({
    entry,
    workspacePath: params.workspacePath,
    manifest: params.manifest,
    bundle: params.bundle ?? null,
  });

  const scriptContent = `
"use strict";
const fs = require("node:fs");
const data = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const mod = require(data.entry);
if (!mod || typeof mod.runLabTests !== "function") {
  process.stdout.write(JSON.stringify({ skipped: true, reason: "lab-tests/run.js não exporta runLabTests()" }));
  process.exit(0);
}
Promise.resolve(mod.runLabTests({ workspacePath: data.workspacePath, bundle: data.bundle, manifest: data.manifest }))
  .then(result => {
    process.stdout.write(JSON.stringify({ skipped: false, result }));
    process.exit(0);
  })
  .catch(err => {
    process.stdout.write(JSON.stringify({ skipped: false, error: String(err && err.message ? err.message : err) }));
    process.exit(1);
  });
`;

  await writeFile(paramsFile, paramsPayload, "utf8");
  await writeFile(scriptFile, scriptContent, "utf8");

  const executedAt = nowIso();

  try {
    const output = await new Promise<string>((resolve, reject) => {
      const child = spawn(process.execPath, [scriptFile, paramsFile], {
        stdio: ["ignore", "pipe", "ignore"],
        env: {
          // Ambiente limpo — apenas variáveis necessárias para a execução Node
          PATH: process.env["PATH"] ?? "",
          HOME: process.env["HOME"] ?? process.env["USERPROFILE"] ?? "",
          WORKSPACE_PATH: params.workspacePath,
        },
      });

      const chunks: Buffer[] = [];
      let totalBytes = 0;
      const MAX_OUTPUT_BYTES = 512 * 1024; // 512 KB

      child.stdout.on("data", (chunk: Buffer) => {
        totalBytes += chunk.length;
        if (totalBytes <= MAX_OUTPUT_BYTES) chunks.push(chunk);
      });

      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new Error(`lab-tests timeout após ${params.timeoutMs}ms`));
      }, params.timeoutMs);

      child.on("close", (code) => {
        clearTimeout(timer);
        if (code !== 0 && code !== null) {
          // Processo terminou com erro — tentar ler o JSON de saída mesmo assim
          const raw = Buffer.concat(chunks).toString("utf8").trim();
          if (raw) {
            try {
              const parsed = JSON.parse(raw) as { error?: string };
              reject(new Error(parsed.error ?? `exit code ${code}`));
            } catch {
              reject(new Error(`exit code ${code}`));
            }
          } else {
            reject(new Error(`exit code ${code}`));
          }
          return;
        }
        resolve(Buffer.concat(chunks).toString("utf8").trim());
      });

      child.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    const parsed = JSON.parse(output) as {
      skipped?: boolean;
      reason?: string;
      result?: unknown;
      error?: string;
    };

    if (parsed.skipped) {
      return { kind: "skipped", reason: parsed.reason ?? "lab-tests/run.js ausente ou sem export" };
    }

    if (parsed.error) {
      return {
        kind: "ok",
        result: toRunResultFromLegacy({
          challengeId: params.manifest.id,
          executedAt,
          runnerId: params.runnerId,
          legacy: { ok: false, findings: [{ code: "lab-tests-exec-error", message: parsed.error, severity: "medium" }] },
        }),
      };
    }

    const raw = parsed.result;
    if (raw && typeof raw === "object" && "contractVersion" in raw && "cases" in raw) {
      return { kind: "ok", result: LabTestRunResultSchema.parse(raw) };
    }

    const legacy = raw as any;
    return {
      kind: "ok",
      result: toRunResultFromLegacy({
        challengeId: params.manifest.id,
        executedAt,
        runnerId: params.runnerId,
        legacy: { ok: Boolean(legacy?.ok), findings: Array.isArray(legacy?.findings) ? legacy.findings : [] },
      }),
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      kind: "ok",
      result: toRunResultFromLegacy({
        challengeId: params.manifest.id,
        executedAt,
        runnerId: params.runnerId,
        legacy: { ok: false, findings: [{ code: "lab-tests-exec-error", message, severity: "medium" }] },
      }),
    };
  } finally {
    // Cleanup de ficheiros temporários — ignora erros de remoção
    await Promise.allSettled([unlink(paramsFile), unlink(scriptFile)]);
  }
}

/**
 * Executa lab-tests para um desafio.
 *
 * @param params.isolated - Quando `true`, executa em processo filho isolado com timeout e env limpo.
 *   Padrão: `false` (compatibilidade retroativa — mesmo processo Node).
 * @param params.timeoutMs - Timeout para modo isolado (ms). Padrão: `LAB_TESTS_DEFAULT_TIMEOUT_MS` (30s).
 */
export async function runChallengeLabTests(params: {
  manifest: ChallengeManifest;
  challengePackagePath: string;
  workspacePath: string;
  bundle?: EvidenceBundle;
  runnerId?: string;
  /** Quando true, executa em processo filho isolado. Padrão: false. */
  isolated?: boolean;
  /** Timeout em ms para modo isolado. Padrão: 30 000 ms. */
  timeoutMs?: number;
}): Promise<{ kind: "ok"; result: LabTestRunResult } | { kind: "skipped"; reason: string }> {
  const runnerId = params.runnerId ?? "lab-tests-runtime:v1";

  if (params.isolated) {
    return runIsolated({
      manifest: params.manifest,
      challengePackagePath: params.challengePackagePath,
      workspacePath: params.workspacePath,
      bundle: params.bundle,
      runnerId,
      timeoutMs: params.timeoutMs ?? LAB_TESTS_DEFAULT_TIMEOUT_MS,
    });
  }

  return runInProcess({
    manifest: params.manifest,
    challengePackagePath: params.challengePackagePath,
    workspacePath: params.workspacePath,
    bundle: params.bundle,
    runnerId,
  });
}
