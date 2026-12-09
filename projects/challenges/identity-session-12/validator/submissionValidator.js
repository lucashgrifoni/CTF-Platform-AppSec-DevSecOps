function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["sso", "claims", "groups", "email"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the claim mapping that granted the wrong account or role." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["endswith", "substring", "email", "issuer", "unverified"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which claims were trusted too loosely." });
  }
  if (!hasAny(bundle.remediationProposal, ["sub", "issuer", "email_verified", "exact group"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must key on issuer and sub, verify email and map exact groups." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
