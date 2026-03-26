function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["mass assignment", "schema", "allowlist", "api"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar mass assignment e validação por schema/allowlist.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["allowlist", "schema", "deny", "server-side"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve definir campos permitidos e negar campos extras por default.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
