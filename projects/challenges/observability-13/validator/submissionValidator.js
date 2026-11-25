function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["log forging", "log injection", "newline", "line break", "crlf"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must describe how a line break in the username created a forged record.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["encode", "escape", "structured", "json"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must encode control characters or use structured log records.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
