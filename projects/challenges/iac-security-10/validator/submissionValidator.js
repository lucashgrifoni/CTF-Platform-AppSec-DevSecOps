function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["tls", "ssl_policy", "http"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the old TLS policy or the plain HTTP listener." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["tls 1.0", "tls 1.1", "deprecated", "plain http", "clear text", "cleartext"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the risk of old TLS versions or plain HTTP." });
  }
  if (!hasAny(bundle.remediationProposal, ["tls 1.2", "tls13", "redirect", "ssl_policy"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must require TLS 1.2 or newer and redirect HTTP to HTTPS." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
