function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["openapi", "drift", "undocumented", "contract"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the undocumented endpoint or field." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["literal", "exact path", "template", "fields"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why comparing literal paths missed the drift." });
  }
  if (!hasAny(bundle.remediationProposal, ["template", "schema", "field", "type", "method"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must match templates and compare methods, fields and types." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
