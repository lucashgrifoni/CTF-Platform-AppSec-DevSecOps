exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["tenant","startswith","prefix","acme-labs","after ranking","other customer"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe which documents from other tenants or groups could reach the prompt." });
  }
  if (!["before ranking","exact","tenantid","groups","filter"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain where access is checked now and how the tenant and group match is done." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
