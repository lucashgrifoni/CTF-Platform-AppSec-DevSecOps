function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["mfa", "remember", "recovery code", "bypass"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how MFA was skipped." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["client flag", "remember", "admin", "recovery", "unlimited"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which path skipped the second factor." });
  }
  if (!hasAny(bundle.remediationProposal, ["trusted device", "single-use", "attempt", "enforce", "admin"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must bind trusted devices, enforce admin MFA, consume recovery codes and limit attempts." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
