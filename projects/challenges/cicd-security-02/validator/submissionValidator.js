function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["workflow", "github actions", "ci", "logs", "secrets"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar workflow/CI, logs e o risco de secrets.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.rootCauseExplanation, ["permissions", "write-all", "least privilege", "echo", "secrets"])) {
    findings.push({
      code: "root-cause-not-aligned",
      message: "Causa raiz deve explicar permissões excessivas e/ou secrets em logs.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["contents: read", "permissions", "remove", "least privilege"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve propor reduzir permissions e remover vazamento de secrets.",
      severity: "high",
    });
  }

  if (!hasAny(bundle.hardeningProposal, ["policy", "gate", "review", "pre-commit", "scan"])) {
    findings.push({
      code: "hardening-not-aligned",
      message: "Hardening deve mencionar policies/gates e revisão automatizada para workflows.",
      severity: "low",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };

