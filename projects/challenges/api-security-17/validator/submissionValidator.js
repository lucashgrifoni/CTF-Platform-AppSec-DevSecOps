exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["signature","replay","timestamp","mac"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe the unverified or repeated delivery." });
  }
  if (!["hmac","timingsafeequal","window","deduplic"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how the receiver verifies and deduplicates an event." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
