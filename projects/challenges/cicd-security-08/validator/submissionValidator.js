function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["access key", "oidc", "trust policy", "sub"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the static key or the broad trust policy." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["long-lived", "static", "repo:lab-org/*", "wildcard"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the static key or the wildcard subject." });
  }
  if (!hasAny(bundle.remediationProposal, ["oidc", "id-token", "role-to-assume", "sub", "environment"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use OIDC and pin the subject and audience." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
