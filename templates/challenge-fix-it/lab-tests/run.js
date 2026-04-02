const path = require("node:path");

/**
 * Contrato recomendado (novo): retornar LabTestRunResult.
 * Mantém execução local, determinística e sem rede.
 */
module.exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const executedAt = new Date().toISOString();
  const target = path.join(workspacePath, "README.md");

  let exists = false;
  try {
    await require("node:fs/promises").stat(target);
    exists = true;
  } catch {
    exists = false;
  }

  const cases = [
    {
      id: "starter-readme-present",
      title: "Starter contém README.md",
      ok: exists,
      severity: "low",
      message: exists ? "README.md encontrado no workspace." : "README.md ausente no workspace.",
    },
  ];

  return {
    contractVersion: 1,
    executedAt,
    challengeId: manifest.id,
    runnerId: "lab-tests-template:v1",
    ok: cases.every((c) => c.ok),
    cases,
    summary: {
      total: cases.length,
      failed: cases.filter((c) => !c.ok).length,
    },
  };
};
