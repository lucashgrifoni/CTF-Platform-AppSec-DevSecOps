exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["external id","externalid","confused deputy","vendor","other customer"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how another customer of the vendor could make it act on this account." });
  }
  if (!["sts:externalid","external id","externalid","condition"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which condition and which principal the trust policy now requires." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
