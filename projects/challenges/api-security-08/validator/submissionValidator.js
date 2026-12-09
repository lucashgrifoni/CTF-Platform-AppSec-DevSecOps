function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["cors", "origin", "credentials", "reflect"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the reflected origin with credentials." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["reflect", "any origin", "endswith", "null"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why reflecting origins with credentials is dangerous." });
  }
  if (!hasAny(bundle.remediationProposal, ["allowlist", "exact", "vary", "origin"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must allow exact origins and vary on Origin." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
