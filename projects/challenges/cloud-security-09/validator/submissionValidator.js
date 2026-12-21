exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["passrole","pass role","lab-admin-role","escalat","admin"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how the developer could end up running code as the admin role." });
  }
  if (!["iam:passedtoservice","dev-lambda-exec","passrole","specific role"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which role can be passed, to which service, and how that is enforced." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
