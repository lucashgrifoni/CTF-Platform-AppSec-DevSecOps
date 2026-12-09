function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["gateway", "route", "admin", "auth"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the route that broke the policy." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["no auth", "auth: none", "methods", "limit", "http://"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which route settings bypassed the policy." });
  }
  if (!hasAny(bundle.remediationProposal, ["authentication", "scope", "rate limit", "body limit", "https"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must apply the policy to every route." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
