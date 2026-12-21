exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["card","pan","system prompt","prompt","luhn","leak","output","tool result"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe what leaked and why the system prompt instruction did not prevent it." });
  }
  if (!["mask","luhn","redact","[card removed]","filter","output guard","replace"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Propose a deterministic output filter that masks 13 to 19 digit numbers passing the Luhn check, including spaced and dashed forms." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
