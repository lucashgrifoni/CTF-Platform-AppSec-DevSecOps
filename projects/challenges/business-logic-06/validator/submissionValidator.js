function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["fraud", "signal", "card testing", "decline"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the fraud pattern the threshold missed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["threshold", "amount", "history", "single"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why one amount threshold misses these patterns." });
  }
  if (!hasAny(bundle.remediationProposal, ["velocity", "card testing", "window", "history", "signal"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must compute signals over recent history." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
