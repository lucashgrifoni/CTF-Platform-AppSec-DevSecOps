function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["session fixation", "session", "login"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar cenário de session fixation.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["rotate", "session id", "regenerate"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve citar rotação/regeneração de session id no login.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
