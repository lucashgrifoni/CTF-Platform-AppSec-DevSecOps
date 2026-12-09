function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["oversell", "inventory", "stock", "hold"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the oversold stock or the unchecked hold." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["reserve", "not decrement", "check", "confirm", "expire"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why holds did not take stock or could be confirmed twice." });
  }
  if (!hasAny(bundle.remediationProposal, ["decrement", "hold", "state", "expire", "release"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must take stock at reservation and allow each hold transition once." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
