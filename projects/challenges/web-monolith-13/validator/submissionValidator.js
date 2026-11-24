function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["command injection", "shell", "separator", "metacharacter"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must describe how the host value reached the shell and what ran.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["argument list", "execfile", "allowlist", "validate"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must keep input out of shell parsing and validate the host format.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
