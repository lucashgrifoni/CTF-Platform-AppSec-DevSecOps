function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["request id", "x-request-id", "correlation", "log"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the request ID or the forged log line." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["newline", "injection", "forg", "unvalidated", "crlf"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how input could forge or break log lines." });
  }
  if (!hasAny(bundle.remediationProposal, ["json", "validate", "randomuuid", "structured", "escape"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must validate or generate IDs and write structured, escaped entries." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
