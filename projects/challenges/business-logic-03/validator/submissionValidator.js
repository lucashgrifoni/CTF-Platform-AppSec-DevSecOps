function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["workflow", "step", "bypass", "sequence"])) findings.push({ code: "missing-evidence-topic", message: "Evidence must mention step skipping/workflow bypass.", severity: "high" });
  if (!hasAny(bundle.remediationProposal, ["state machine", "precondition", "server-side"])) findings.push({ code: "remediation-not-aligned", message: "Remediation must enforce server-side preconditions per step.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
