function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["ruleset", "bypass", "main", "approval"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention how changes reached main without review or checks." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["bypass", "0 approvals", "no required check", "force"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which protections were optional." });
  }
  if (!hasAny(bundle.remediationProposal, ["required status check", "approval", "no bypass", "non_fast_forward"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must require reviews and checks and remove bypass." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
