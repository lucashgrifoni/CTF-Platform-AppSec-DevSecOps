function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["encoding", "xss", "template", "output"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention output encoding/template safety and the risk of XSS.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["escape", "context", "encode"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must mention escape/encoding by output context.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
