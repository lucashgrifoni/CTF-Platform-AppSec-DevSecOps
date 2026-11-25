exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["prefix","mismatch","early","timing"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how the position of a mismatch affected the check." });
  }
  if (!["digest","sha-256","sha256","timingsafeequal"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "medium", message: "Explain how you compare different-length candidates." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
