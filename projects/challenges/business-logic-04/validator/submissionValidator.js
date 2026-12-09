function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["quota", "rate limit", "burst", "limit"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the burst or the missing daily cap." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["fixed window", "boundary", "calendar", "daily"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the fixed window or the missing daily limit." });
  }
  if (!hasAny(bundle.remediationProposal, ["sliding", "window", "daily", "per user", "token bucket"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use sliding windows and a daily cap per user." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
