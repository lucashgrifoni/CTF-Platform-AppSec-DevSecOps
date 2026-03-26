function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["workflow", "step", "bypass", "sequence"])) findings.push({ code: "missing-evidence-topic", message: "Evidência deve mencionar step skipping/workflow bypass.", severity: "high" });
  if (!hasAny(bundle.remediationProposal, ["state machine", "precondition", "server-side"])) findings.push({ code: "remediation-not-aligned", message: "Remediação deve impor precondições server-side por etapa.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
