function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["lodash", "minimist", "cve", "transitive"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the vulnerable packages and versions." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["transitive", "old version", "lodash", "minimist"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain where the vulnerable versions came from." });
  }
  if (!hasAny(bundle.remediationProposal, ["4.17.21", "override", "1.2.8", "lockfile", "upgrade"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must upgrade to fixed versions and override the transitive package." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
