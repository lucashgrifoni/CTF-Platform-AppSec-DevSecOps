function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["alert", "mfa", "admin", "takeover"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the sensitive actions that raised no alert." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["only", "deleted", "no alert", "missing rule"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which sensitive actions went unwatched." });
  }
  if (!hasAny(bundle.remediationProposal, ["alert", "privileged", "correlat", "mfa", "new country"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must alert on sensitive actions and correlate the takeover pattern." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
