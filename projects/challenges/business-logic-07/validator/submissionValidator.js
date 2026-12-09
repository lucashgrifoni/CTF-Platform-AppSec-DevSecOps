function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["refund", "paid", "abuse"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the refund that exceeded the rules." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["refund", "already refunded", "total", "method", "owner"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which refund rules were missing." });
  }
  if (!hasAny(bundle.remediationProposal, ["sum", "original payment", "window", "owner", "limit"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must cap refunds at the paid amount and send them to the original method." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
