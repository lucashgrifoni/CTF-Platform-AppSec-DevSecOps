function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["logout", "refresh token", "revoke", "session"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the session that stayed alive." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["never invalidated", "reuse", "logout does nothing", "forever"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why logout and old refresh tokens did not end the session." });
  }
  if (!hasAny(bundle.remediationProposal, ["rotation", "reuse detection", "family", "revoke"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must rotate refresh tokens, detect reuse and revoke the family on logout." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
