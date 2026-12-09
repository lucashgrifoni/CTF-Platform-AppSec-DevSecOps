function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["threat model", "stride", "ai", "boundary"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the ungrounded threat or the uncovered flow." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["accepted as written", "invented", "phantom", "missing"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the AI model was trusted without checks." });
  }
  if (!hasAny(bundle.remediationProposal, ["dfd", "ground", "stride", "boundary", "coverage"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must ground threats in the design and report uncovered boundary flows." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
