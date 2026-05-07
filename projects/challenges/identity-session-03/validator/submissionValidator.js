function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["jwt", "alg", "token", "claims"])) findings.push({ code: "missing-evidence-topic", message: "Evidence must mention the JWT algorithm and claims.", severity: "high" });
  if (!hasAny(bundle.remediationProposal, ["iss", "aud", "exp", "verify"])) findings.push({ code: "remediation-not-aligned", message: "Remediation must validate iss/aud/exp and signature.", severity: "critical" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
