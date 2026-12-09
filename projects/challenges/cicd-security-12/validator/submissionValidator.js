function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["signing key", "release", "secret", "attestation"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the long-lived key or the missing provenance." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["long-lived", "private key", "secret", "write-all"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the risk of the stored key and broad permissions." });
  }
  if (!hasAny(bundle.remediationProposal, ["attest-build-provenance", "keyless", "oidc", "permissions", "sigstore"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must use keyless provenance and least-privilege permissions." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
