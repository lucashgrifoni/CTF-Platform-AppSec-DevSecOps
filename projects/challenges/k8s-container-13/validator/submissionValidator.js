function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["layer", "whiteout", "image", "docker save"])) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must say which layer still held the key and why deleting it later did not help.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["dockerignore", "build secret", "runtime", "revoke", "rotate"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must keep secrets out of the build context and rotate the leaked key.",
      severity: "high",
    });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
