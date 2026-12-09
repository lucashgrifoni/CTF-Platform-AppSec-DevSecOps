function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["header", "csp", "content-security-policy", "frame"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the missing headers." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["missing", "no csp", "framed", "banner"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain what the missing headers allowed." });
  }
  if (!hasAny(bundle.remediationProposal, ["content-security-policy", "frame-ancestors", "hsts", "nosniff"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must add a strict CSP and the other security headers." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
