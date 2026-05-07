function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["coupon", "stack", "discount", "business logic"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention coupon stacking abuse and the discount impact.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["rule", "limit", "deny", "validation"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must include a limit rule and deny-by-default validation.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
