function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["log", "authorization", "password", "body"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the credentials or data copied into logs." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["everything", "whole", "headers", "body", "response"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why serializing the whole exchange leaks data." });
  }
  if (!hasAny(bundle.remediationProposal, ["allowlist", "redact", "omit", "truncate"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must allowlist headers, redact parameters, omit sensitive bodies and truncate." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
