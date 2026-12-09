function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["ai", "rejectunauthorized", "sql", "md5"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the insecure suggestion that merged." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["one pattern", "only password", "shortest", "assistant"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the guard missed these patterns." });
  }
  if (!hasAny(bundle.remediationProposal, ["tls", "parameter", "sha-256", "randombytes", "rule"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must flag the insecure patterns and spare their safe equivalents." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
