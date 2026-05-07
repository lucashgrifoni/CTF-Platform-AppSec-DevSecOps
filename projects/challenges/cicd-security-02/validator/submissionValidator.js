function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["workflow", "github actions", "ci", "logs", "secrets"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention the workflow/CI, logs, and the risk of secrets.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["permissions", "write-all", "least privilege", "echo", "secrets"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Root cause must explain excessive permissions and/or secrets in logs.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["contents: read", "permissions", "remove", "least privilege"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must propose reducing permissions and removing secret leakage.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["policy", "gate", "review", "pre-commit", "scan"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening must mention policies/gates and automated review for workflows.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

