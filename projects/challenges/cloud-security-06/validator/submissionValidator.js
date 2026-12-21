exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["kms:*","decrypt","calleraccount","grant","any principal"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe who could decrypt data protected by the key under the original policy." });
  }
  if (!["orders-api","separation","grantisforawsresource","admin","least privilege"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how key administration and key use are now separated, including grants." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
