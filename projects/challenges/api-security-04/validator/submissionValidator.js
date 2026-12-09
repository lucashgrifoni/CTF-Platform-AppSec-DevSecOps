function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["token", "signature", "expired", "startswith"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the token that should have been rejected." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["startswith", "prefix", "expiry", "query"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the prefix comparison, missing expiry or URL tokens." });
  }
  if (!hasAny(bundle.remediationProposal, ["timingsafeequal", "constant time", "expiry", "authorization header", "exact"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must compare in constant time, check expiry and read only the header." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
