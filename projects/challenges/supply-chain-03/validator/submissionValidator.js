function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["sbom", "cyclonedx", "transitive", "component"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention what the SBOM was missing." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["package.json", "direct", "range", "transitive"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why direct dependencies and ranges are not enough." });
  }
  if (!hasAny(bundle.remediationProposal, ["lockfile", "purl", "transitive", "hash", "resolved"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must build the SBOM from the lockfile with purls and hashes." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
