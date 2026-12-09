function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["tamper", "audit log", "edit", "delete"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how log entries could be changed unnoticed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["no integrity", "format", "plain list", "modify"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the log could not show tampering." });
  }
  if (!hasAny(bundle.remediationProposal, ["hash chain", "hmac", "checkpoint", "sha-256", "worm"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must chain hashes and anchor a signed checkpoint elsewhere." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
