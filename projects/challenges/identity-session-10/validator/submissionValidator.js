function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["audit", "failed login", "spraying", "authentication"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the authentication events that were missing." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["no event", "missing", "failure", "context"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which events or fields were missing." });
  }
  if (!hasAny(bundle.remediationProposal, ["structured", "failure", "lockout", "ip", "no password"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must record every authentication event with context and no secrets." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
