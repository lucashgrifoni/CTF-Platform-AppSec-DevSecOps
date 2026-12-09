function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["__proto__", "prototype pollution", "merge", "isadmin"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the pollution or the client-set flag." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["merge", "__proto__", "prototype", "type"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how the merge wrote to the prototype or trusted types." });
  }
  if (!hasAny(bundle.remediationProposal, ["explicit", "own property", "schema", "type", "no merge"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must read fields explicitly with their types and stop merging input." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
