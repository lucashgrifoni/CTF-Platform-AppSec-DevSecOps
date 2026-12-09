function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["dependency", "review", "advisory", "license"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the dependency change that broke the policy." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["only critical", "one rule", "policy", "missing check"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which policy rules were not enforced." });
  }
  if (!hasAny(bundle.remediationProposal, ["license", "cooldown", "downgrade", "scorecard", "advisory"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must enforce every rule of the policy." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
