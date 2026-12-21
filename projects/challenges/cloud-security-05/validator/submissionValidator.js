exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["wildcard","*","origin","credential","cookie","reflect"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe which websites the rule let in and why credentials make that dangerous." });
  }
  if (!["https://app.lab.test","allowedorigins","exact origin","allowlist","allowedmethods","delete"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which origin, methods and headers the corrected rule allows and why DELETE is no longer listed." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
