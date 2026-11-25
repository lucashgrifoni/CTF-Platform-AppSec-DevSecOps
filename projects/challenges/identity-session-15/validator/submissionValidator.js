exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["md5","unsalted","legacy"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe the problem with the old password records." });
  }
  if (!["scrypt","rehash","migrat"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how a legacy account moves to the new format." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
