function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["xss", "attribute", "script", "javascript:"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the context where the payload executed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["context", "attribute", "only < and >", "script"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why one escaping function fails in other contexts." });
  }
  if (!hasAny(bundle.remediationProposal, ["context", "encode", "allowlist", "json.stringify", "csp"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must encode each value for its output context." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
