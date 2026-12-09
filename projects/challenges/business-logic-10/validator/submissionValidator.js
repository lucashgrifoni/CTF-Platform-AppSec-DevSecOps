function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["invariant", "total", "subtotal", "order"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the inconsistent order that would have been charged." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["trust", "recompute", "total", "invariant"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why trusting upstream totals is unsafe." });
  }
  if (!hasAny(bundle.remediationProposal, ["recompute", "invariant", "integer", "currency"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must recompute the totals and enforce the invariants." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
