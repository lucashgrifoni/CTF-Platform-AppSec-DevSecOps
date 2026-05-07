function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["xss", "reflected", "payload", "output"])) findings.push({ code: "missing-evidence-topic", message: "Evidence must mention reflected XSS and a reproduction payload.", severity: "medium" });
  if (!hasAny(bundle.remediationProposal, ["escape", "encoding", "context"])) findings.push({ code: "remediation-not-aligned", message: "Remediation must cite context-aware encoding/escape.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
