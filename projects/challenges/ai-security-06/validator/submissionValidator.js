function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["prompt", "context", "secret", "redact"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the data sent to the AI service." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["verbatim", "everything", "no filter", "external"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain what left the company and why." });
  }
  if (!hasAny(bundle.remediationProposal, ["exclude", "redact", "classification", "path"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must exclude sensitive files and redact secrets and personal data." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
