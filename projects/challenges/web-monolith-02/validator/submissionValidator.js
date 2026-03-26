function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["encoding", "xss", "template", "output"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar output encoding/template safety e risco de XSS.",
      severity: "medium",
    });
  }

  if (!hasAny(bundle.remediationProposal, ["escape", "context", "encode"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve citar escape/encoding por contexto de saída.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
