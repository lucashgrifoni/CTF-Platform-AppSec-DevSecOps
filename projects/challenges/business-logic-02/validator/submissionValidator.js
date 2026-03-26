function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["coupon", "stack", "discount", "business logic"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar abuso de coupon stacking e impacto de desconto.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["rule", "limit", "deny", "validation"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve incluir regra de limite e validação deny-by-default.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
