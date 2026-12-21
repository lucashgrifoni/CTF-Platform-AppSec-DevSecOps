exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["startswith","first word","stacked","users","union","drop"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe a query the old gate accepted that reads or changes data outside the reports." });
  }
  if (!["allowlist","token","single select","orders","products"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how the gate now decides what a query may contain." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
