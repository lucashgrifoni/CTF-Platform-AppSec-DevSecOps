function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["csrf", "double submit", "cookie", "subdomain"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how the attacker chose both values." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["cookie", "attacker", "subdomain", "both values", "not bound"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why an unbound double-submit token fails." });
  }
  if (!hasAny(bundle.remediationProposal, ["hmac", "session", "origin", "bound"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must bind the token to the session and check Origin." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
