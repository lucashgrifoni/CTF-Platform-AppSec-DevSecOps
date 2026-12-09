function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["scan", "critical", "gate", "trivy"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the findings the gate let through." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["threshold", "ten", "exception", "fail open", "crashed"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the threshold, the ignored exceptions or the fail-open behavior." });
  }
  if (!hasAny(bundle.remediationProposal, ["fail closed", "critical", "fixable", "expire", "exception"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must block on critical and fixable high and honor only current, exact exceptions." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
