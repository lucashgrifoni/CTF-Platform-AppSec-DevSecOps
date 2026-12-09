function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["env", "secret", "envfrom", "secretkeyref"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the secret values exposed as environment variables." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["environment", "env", "leak", "child process", "proc"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how environment variables leak secret values." });
  }
  if (!hasAny(bundle.remediationProposal, ["volume", "file", "readonly", "mount", "items"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must mount only the needed key as a read-only file." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
