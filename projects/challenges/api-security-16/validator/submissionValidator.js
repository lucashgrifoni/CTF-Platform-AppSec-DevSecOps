exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["depth","alias","batch","budget"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe the query shape that exceeded the limits." });
  }
  if (!["preflight","budget","before resol","cost"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain when and across which operations the budget is checked." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
