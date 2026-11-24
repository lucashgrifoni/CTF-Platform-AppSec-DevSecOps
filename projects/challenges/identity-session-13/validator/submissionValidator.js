function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["predictable", "timestamp", "reset token", "guess"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must explain how the reset token could be computed without the email.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["randombytes", "csprng", "random", "expiry", "single use", "one-time"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must use a secure random token that expires and works once.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
