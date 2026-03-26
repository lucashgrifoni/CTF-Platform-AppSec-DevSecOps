function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["dependency", "scan", "cve", "pipeline"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar dependency scan e risco de CVE no pipeline.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["gate", "threshold", "ci", "policy"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve propor gate no CI com threshold e policy explícita.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
