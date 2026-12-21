exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["assumedrole","assumed role","role session","createaccesskey","no alert"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe the calls that created persistence without raising an alert." });
  }
  if (!["createaccesskey","createloginprofile","deletetrail","rotation","identity type"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which calls now raise alerts and how the rotation exception is kept exact." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
