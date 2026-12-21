exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  const evidence = String(bundle.evidence || "").toLowerCase();
  const proposal = String(bundle.remediationProposal || "").toLowerCase();
  if (!["deletetrail","updatetrail","puteventselectors","region","admin"].some(term => evidence.includes(term))) {
    findings.push({ code: "missing-evidence-topic", severity: "medium", message: "Describe how a member account could still blind the audit trail or work outside the approved regions." });
  }
  if (!["notaction","aws:requestedregion","org-breakglass","deny"].some(term => proposal.includes(term))) {
    findings.push({ code: "remediation-not-aligned", severity: "high", message: "Explain the deny statements, the global-service exemption and the exact break-glass exception." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
