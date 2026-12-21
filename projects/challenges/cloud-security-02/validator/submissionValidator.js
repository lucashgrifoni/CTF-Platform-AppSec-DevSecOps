exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["principal","*","anyone","any account","trust"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe who could assume the role under the original trust policy." });
  }
  if (!["principal","lab-ci-runner","arn","specific role"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which principal the trust policy now names and why only that one." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
