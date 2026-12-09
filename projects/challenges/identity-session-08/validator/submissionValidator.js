function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["redirect_uri", "oauth", "startswith", "code"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the redirect URI that should have been refused." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["startswith", "prefix", "loose"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why a prefix check is not enough." });
  }
  if (!hasAny(bundle.remediationProposal, ["exact", "registered", "rfc 8252", "loopback", "pkce"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must compare redirect URIs exactly." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
