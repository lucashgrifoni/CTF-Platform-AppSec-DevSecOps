function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["breakglass", "trust policy", "assumerole", "principal"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the open trust policy or the silent use." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["principal", "*", "mfa", "anyone", "no alert"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain who could assume the role and why nobody would know." });
  }
  if (!hasAny(bundle.remediationProposal, ["mfa", "named", "session", "alert", "eventbridge"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must restrict principals, require MFA, shorten sessions and alert on use." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
