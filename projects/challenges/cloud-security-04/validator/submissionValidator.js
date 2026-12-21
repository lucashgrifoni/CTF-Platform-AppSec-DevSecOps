exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["owner","ownership","prefix","method","expir","lifetime","other user"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe what the issued link allowed: whose objects, which methods and for how long." });
  }
  if (!["prefix","get","minute","expir","lifetime","userid","user id"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how the presigner limits the link to the caller's invoices, to GET and to a short lifetime." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
