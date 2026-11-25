exports.validateSubmission = function validateSubmission({ bundle }) {
  const findings = [];
  if (!/\b(issue|event|title|body)\b/i.test(bundle.evidence ?? "")) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Identify which triage input crosses a trust boundary." });
  }
  if (!/\b(environment|env|quot(?:e|ed|ing)|arguments?)\b/i.test(bundle.remediationProposal ?? "")) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Explain how the summary receives issue text as data." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
};
