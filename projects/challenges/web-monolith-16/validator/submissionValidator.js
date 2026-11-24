function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["xxe", "external entity", "doctype", "entity"])) {
    findings.push({ code: "missing-evidence-topic", message: "Evidence must show how a declared entity pulled data into the invoice.", severity: "medium" });
  }
  if (!hasAny(bundle.remediationProposal, ["disable", "doctype", "dtd", "entities"])) {
    findings.push({ code: "remediation-not-aligned", message: "Remediation must turn off DTD processing and entity expansion.", severity: "high" });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
