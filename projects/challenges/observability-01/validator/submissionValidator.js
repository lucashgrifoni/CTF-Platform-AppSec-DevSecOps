function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["log", "password", "token", "redact"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the credentials or card numbers written to the logs." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["log", "serializ", "whole event", "sensitive"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how sensitive values reached the log line." });
  }
  if (!hasAny(bundle.remediationProposal, ["redact", "mask", "allowlist", "scrub"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must redact sensitive fields and mask secrets in text." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
