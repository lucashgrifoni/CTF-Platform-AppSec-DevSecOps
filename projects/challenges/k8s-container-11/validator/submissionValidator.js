function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["egress", "metadata", "169.254.169.254", "ssrf"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the open egress or the metadata address." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["0.0.0.0/0", "any", "metadata", "ssrf", "private"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain what the open egress lets an SSRF reach." });
  }
  if (!hasAny(bundle.remediationProposal, ["allowlist", "203.0.113.0/24", "egress", "deny", "dns"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must restrict egress to the partner and DNS." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
