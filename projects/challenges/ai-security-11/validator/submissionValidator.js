function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["ai", "patch", "aisaysfixed", "fix"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the AI patch merged without proof." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["claim", "trusted", "aisaysfixed", "deleted test"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why the model's claim is not evidence." });
  }
  if (!hasAny(bundle.remediationProposal, ["exploit test", "fail before", "pass after", "scope", "deterministic"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must require a reproducing exploit test and unbroken tests." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
