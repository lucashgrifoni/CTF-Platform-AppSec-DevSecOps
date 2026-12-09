function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["encrypt", "storage_encrypted", "kms"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the unencrypted database, volume or bucket." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["encrypt", "at rest", "snapshot", "plaintext"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why data at rest was readable without the key." });
  }
  if (!hasAny(bundle.remediationProposal, ["kms", "storage_encrypted", "encrypted = true", "sse"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must encrypt the three resources with the customer-managed key." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
