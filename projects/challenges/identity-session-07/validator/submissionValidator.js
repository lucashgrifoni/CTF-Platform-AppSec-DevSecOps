function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["password", "policy", "breached", "summer2026"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the weak password the policy accepted." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["composition", "truncat", "breach", "short"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why composition rules and truncation weaken passwords." });
  }
  if (!hasAny(bundle.remediationProposal, ["nist", "800-63b", "length", "breached", "no composition"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must follow NIST length and blocklist rules without composition rules." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
