exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["injection","email","forward","evil.example","tool output","send_email"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how the email made the agent send data or pay without the user asking." });
  }
  if (!["confirmation","typed","user message","recipient","needsconfirmation"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which calls run directly, which wait for the user, and how recipients are checked." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
