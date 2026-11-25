function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["function-level", "role", "admin", "authorization"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must describe which admin function a regular account could reach.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["role", "deny", "per route", "authorization check"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must require a role on every admin function and deny by default.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
