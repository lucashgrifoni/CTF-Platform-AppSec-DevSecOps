function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["audit", "ai-assisted", "record", "traceability"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the AI-assisted change the audit passed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["everything compliant", "no check", "self-review", "missing record"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the audit could not fail." });
  }
  if (!hasAny(bundle.remediationProposal, ["record", "independent review", "approver", "prompt hash", "cross-check"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must check records, independent review and real approvers." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
