exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["system prompt","staff-half-off","mgr-approved-7","repeat","extract","leak"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe what a user could get the assistant to reveal or approve." });
  }
  if (!["session","role","out of the prompt","removed","manager"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain where the discount and refund decisions are made now and what the prompt still contains." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
