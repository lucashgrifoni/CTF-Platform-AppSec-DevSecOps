function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["session", "revoke", "password change", "device"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the session that should have ended or the revoke of another user's session." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["ownership", "idor", "password change", "never expire"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the missing ownership check or revocation." });
  }
  if (!hasAny(bundle.remediationProposal, ["ownership", "revoke other sessions", "expire", "30 days"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must check ownership, end other sessions and cap session age." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
