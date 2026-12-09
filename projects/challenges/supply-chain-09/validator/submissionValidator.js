function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["license", "spdx", "gpl", "expression"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the license expression that was wrongly allowed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["substring", "includes", "text", "and"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why text matching misreads license expressions." });
  }
  if (!hasAny(bundle.remediationProposal, ["parse", "spdx", "and", "or", "review"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must parse SPDX expressions and send unknowns to review." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
