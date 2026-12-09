function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["provenance", "slsa", "attestation", "subject"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the provenance that should have been rejected." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["predicate type", "only", "format", "subject", "digest"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why checking the format proves nothing about the file." });
  }
  if (!hasAny(bundle.remediationProposal, ["digest", "builder", "repository", "ref", "slsa-verifier"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must verify the digest, builder, repository and ref." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
