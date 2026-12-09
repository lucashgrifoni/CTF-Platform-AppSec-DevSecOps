function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["advisory", "compromised", "lockfile", "affected"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the services the triage missed or wrongly reported." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["top-level", "includes", "text", "transitive", "nested"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the top-level-only search or the text matching." });
  }
  if (!hasAny(bundle.remediationProposal, ["semver", "range", "nested", "transitive", "npm ls"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must search every depth and match versions with semver." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
