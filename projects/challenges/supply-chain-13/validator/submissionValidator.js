function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["history", "commit", "patch", "git"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must name the commit that introduced the key and why removing it later did not help.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["revoke", "rotate", "secret scanning", "pre-commit", "push protection"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must rotate the leaked key and add scanning that catches the next one.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
