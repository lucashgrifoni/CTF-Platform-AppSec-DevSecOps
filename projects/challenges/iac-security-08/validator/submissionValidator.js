function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["state", "tfstate", "password", "output"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the local state or the exposed password." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["state", "clear text", "plaintext", "default", "output"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain where the password was exposed." });
  }
  if (!hasAny(bundle.remediationProposal, ["backend", "encrypt", "lock", "manage_master_user_password", "sensitive"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use an encrypted, locked backend and keep the password out of code and state." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
