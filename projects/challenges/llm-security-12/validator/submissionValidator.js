exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["repeat","text above","not flagged","extraction","regex","one phrase"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe the message that made the assistant reveal its instructions without a flag." });
  }
  if (!["normaliz","families","redact","nfkc","nfkd","email"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how attempts are recognized now and what is redacted before storage." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
