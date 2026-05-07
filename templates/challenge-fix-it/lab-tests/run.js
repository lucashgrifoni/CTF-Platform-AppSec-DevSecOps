const path = require("node:path");

/**
 * Recommended (new) contract: return LabTestRunResult.
 * Keeps execution local, deterministic, and offline.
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
      title: "Starter contains README.md",
      ok: exists,
      severity: "low",
      message: exists ? "README.md found in workspace." : "README.md missing in workspace.",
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
