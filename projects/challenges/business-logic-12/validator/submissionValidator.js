function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["abuse case", "negative test", "test pack", "happy path"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the missing negative or abuse cases." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["happy path", "only success", "no negative", "missing"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why happy-path tests let broken rules ship." });
  }
  if (!hasAny(bundle.remediationProposal, ["negative", "abuse case", "boundary", "mutation", "edge"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must add negative cases that cover each rule at its edge." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
