function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["audit", "role", "admin", "trail"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the admin actions that left no audit record." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["audit", "no record", "missing", "denied", "silent"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain which actions and outcomes were not recorded." });
  }
  if (!hasAny(bundle.remediationProposal, ["audit", "actor", "outcome", "every attempt", "append-only"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must record every attempt with actor, target, outcome and time." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
