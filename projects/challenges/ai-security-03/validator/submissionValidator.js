function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["policy", "ai", "customer data", "approved"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention what the policy allowed that it should not." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["wildcard", "*", "everything", "no review"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the policy enforced nothing." });
  }
  if (!hasAny(bundle.remediationProposal, ["approved tools", "data class", "blocked paths", "human review"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must encode tools, data rules, blocked paths and review." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
