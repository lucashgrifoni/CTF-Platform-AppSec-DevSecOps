exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["principal","*","any account","anyone","wildcard","sns:publish","sqs:sendmessage","subscribe"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe who could publish, subscribe or send to the queue and what an attacker could inject or read." });
  }
  if (!["orders-api","order-consumers-admin","sns.amazonaws.com","aws:sourcearn","arnequals","least privilege"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain which principal each statement now names and how the queue checks which topic is delivering." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
