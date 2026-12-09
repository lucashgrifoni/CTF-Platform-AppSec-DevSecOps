function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["npm audit", "|| true", "continue-on-error", "gate"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention why the gate never failed." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["|| true", "continue-on-error", "exit code", "critical only"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain how the step's failure was swallowed." });
  }
  if (!hasAny(bundle.remediationProposal, ["fail", "audit-level=high", "pull_request", "required check"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must let the step fail, lower the threshold and run on pull requests." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
