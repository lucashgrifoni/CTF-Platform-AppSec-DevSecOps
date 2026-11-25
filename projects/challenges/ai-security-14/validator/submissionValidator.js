exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["shell","command","permission","tool"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe the extra capability available to the assistant." });
  }
  if (!["allowlist","map","read_log","exact"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how the log reader chooses which names it accepts." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
