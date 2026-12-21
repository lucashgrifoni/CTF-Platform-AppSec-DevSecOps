exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["db_password","plaintext","environment","shared role","lab-shared-lambda-role","secretsmanager:getsecretvalue","dynamodb:*","wildcard"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe where the password was stored and what the shared role let every function read or change." });
  }
  if (!["db_password_secret_arn","lab/orders-db","orders-fn-role","least privilege","dedicated role","getitem"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain how the function now gets the password at runtime and which role, actions and resources it keeps." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
