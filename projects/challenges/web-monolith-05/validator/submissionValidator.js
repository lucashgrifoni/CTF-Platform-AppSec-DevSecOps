function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["csrf", "get", "transfer", "cross-site"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the cross-site request that moved money." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["get", "_method", "no token", "origin"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how another site could trigger the transfer." });
  }
  if (!hasAny(bundle.remediationProposal, ["post", "csrf token", "origin", "samesite"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must require POST, a same-site origin and a CSRF token." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
