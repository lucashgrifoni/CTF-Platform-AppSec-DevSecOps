function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["rate", "throttling", "abuse", "429"])) findings.push({ code: "missing-evidence-topic", message: "Evidence must mention abuse and rate control.", severity: "medium" });
  if (!hasAny(bundle.remediationProposal, ["limit", "quota", "window", "deny"])) findings.push({ code: "remediation-not-aligned", message: "Remediation must define limit/window and deny-by-default blocking.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
