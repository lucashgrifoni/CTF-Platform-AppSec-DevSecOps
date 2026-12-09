function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["plan", "entitlement", "tier", "feature"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the plan or entitlement check that granted too much." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["string", "alphabet", "compar", "status", "trial"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain the text comparison or the ignored account state." });
  }
  if (!hasAny(bundle.remediationProposal, ["rank", "map", "status", "trial", "deny"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must rank plans explicitly and deny inactive accounts and ended trials." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
