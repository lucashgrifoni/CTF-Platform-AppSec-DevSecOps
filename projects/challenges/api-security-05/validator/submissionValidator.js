function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["$ne", "nosql", "injection", "operator"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the operator injection in the login." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["object", "operator", "json", "query", "type"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how a JSON object became a query operator." });
  }
  if (!hasAny(bundle.remediationProposal, ["string", "typeof", "schema", "validate", "hash compar"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must accept only strings and verify the password in the application." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
