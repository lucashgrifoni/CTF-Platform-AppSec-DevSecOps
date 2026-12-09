function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["wildcard", "action", "\"*\"", "iam"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the wildcard action or resource in the deploy policy." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["wildcard", "admin", "every action", "least privilege", "*"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the wildcard grants far more than the pipeline needs." });
  }
  if (!hasAny(bundle.remediationProposal, ["least privilege", "s3:putobject", "s3:getobject", "scope", "resource"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must limit the policy to the pipeline's actions and the artifact bucket." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
