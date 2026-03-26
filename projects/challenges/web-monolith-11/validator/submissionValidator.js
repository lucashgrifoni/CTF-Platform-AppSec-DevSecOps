function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  const kws = ["ssr","templating","prote","contra","data","leakage"];
  if (!hasAny(bundle.evidence, kws)) {
    findings.push({
      code: "missing-evidence-topic",
      message: "Evidência deve mencionar elementos centrais do desafio.",
      severity: "medium",
    });
  }
  if (!hasAny(bundle.remediationProposal, ["remedia", "mitig", "validate", "hardening", "deny"])) {
    findings.push({
      code: "remediation-not-aligned",
      message: "Remediação deve ser concreta e alinhada com mitigação defensiva.",
      severity: "high",
    });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
