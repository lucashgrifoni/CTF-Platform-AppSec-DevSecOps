function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["dast", "production", "active scan", "zap"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the active scan against production." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["production", "admin", "active", "no gate"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why scanning production with an admin login is harmful." });
  }
  if (!hasAny(bundle.remediationProposal, ["ephemeral", "localhost", "test account", "exclude", "fail"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must scan a throwaway instance with test credentials and a blocking threshold." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
