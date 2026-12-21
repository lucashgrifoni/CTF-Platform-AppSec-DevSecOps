exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["maxtokens","max tokens","budget","8000","1024","20000","agent","step","loop","unbounded","token"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe which limit was missing: input size, output tokens, the daily budget or the agent loop." });
  }
  if (!["limit","cap","budget","maxtokens","max tokens","refuse","reject","8 steps","1024","8000","20000"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Propose limits enforced in code before the model call: input length, maxTokens, the daily budget and a step cap on the agent." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
