exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["169.254.169.254","metadata","imds","ssrf","credential"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how the link preview could reach the instance metadata service." });
  }
  if (!["httptokens","required","imdsv2","token","ip literal","hostname"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain both layers of the fix: the metadata setting and the preview's destination check." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
