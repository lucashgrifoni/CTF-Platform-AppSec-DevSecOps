function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["integrity", "sha512", "sha1", "tarball"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the integrity check and how a tampered tarball passed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["missing", "fail open", "sha1", "weak", "downgrade"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how a missing or weak integrity was accepted." });
  }
  if (!hasAny(bundle.remediationProposal, ["fail closed", "sha512", "strongest", "reject"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must fail closed and accept only strong algorithms." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
