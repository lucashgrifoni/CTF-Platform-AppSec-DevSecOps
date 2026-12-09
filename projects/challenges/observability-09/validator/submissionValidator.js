function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["ssrf", "metadata", "egress", "proxy"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the egress traffic the rule missed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["text", "url", "string", "hostname", "decimal"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why matching URL text misses SSRF." });
  }
  if (!hasAny(bundle.remediationProposal, ["destip", "cidr", "address", "port", "scheme"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must detect on the destination address, port, scheme and volume." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
