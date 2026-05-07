function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["artifact", "checksum", "integrity", "pipeline"])) findings.push({ code: "missing-evidence-topic", message: "Evidence must mention checksum and artifact integrity.", severity: "high" });
  if (!hasAny(bundle.remediationProposal, ["verify", "sha", "signature", "gate"])) findings.push({ code: "remediation-not-aligned", message: "Remediation must include cryptographic verification and a CI gate.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
