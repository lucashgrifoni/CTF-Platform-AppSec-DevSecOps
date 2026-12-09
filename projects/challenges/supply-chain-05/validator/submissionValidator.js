function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["registry", "npmrc", "internal", "labcorp"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the internal packages resolved from the public registry." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["public registry", "higher version", "confusion", "unscoped", "scope"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how a public package could replace the internal one." });
  }
  if (!hasAny(bundle.remediationProposal, ["scope", "@labcorp:registry", "internal registry", "lockfile"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must map the scope to the internal registry and scope every internal package." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
