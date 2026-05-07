function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  const kws = ["ssr","templating","protect","against","data","leakage"];
  if (!hasAny(bundle.evidence, kws)) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidence must mention the core elements of the challenge.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["remedia", "mitig", "validate", "hardening", "deny"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediation must be concrete and aligned with defensive mitigation.",
      severity: "high",
    });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
