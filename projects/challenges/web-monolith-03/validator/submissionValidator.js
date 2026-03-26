function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["xss", "reflected", "payload", "output"])) findings.push({ code: "missing-evidence-topic", message: "Evidência deve mencionar reflected XSS e payload de reprodução.", severity: "medium" });
  if (!hasAny(bundle.remediationProposal, ["escape", "encoding", "context"])) findings.push({ code: "remediation-not-aligned", message: "Remediação deve citar encoding/escape por contexto.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
