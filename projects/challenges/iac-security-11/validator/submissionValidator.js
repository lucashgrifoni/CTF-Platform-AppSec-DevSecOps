function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["rotation", "secret", "never rotated", "secrets manager"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the secret that never rotates or is broadly readable." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["rotation", "never", "any role", "recovery"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the risk of a long-lived, broadly readable secret." });
  }
  if (!hasAny(bundle.remediationProposal, ["rotation", "automatically_after_days", "resource policy", "kms", "deny"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must add rotation, a KMS key and a restrictive resource policy." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
