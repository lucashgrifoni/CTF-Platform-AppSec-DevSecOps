function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["approval", "agent", "action", "human"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the action that ran without the right approval." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["id", "not bound", "changed", "self-approv"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why approval of an ID allowed a different action." });
  }
  if (!hasAny(bundle.remediationProposal, ["hash", "bind", "human", "expire", "log"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must bind approvals to the action hash and log them." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
