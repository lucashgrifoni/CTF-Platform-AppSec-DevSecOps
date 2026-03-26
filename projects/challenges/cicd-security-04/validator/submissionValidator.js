function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}
function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["artifact", "checksum", "integrity", "pipeline"])) findings.push({ code: "missing-evidence-topic", message: "Evidência deve mencionar checksum e integridade de artefato.", severity: "high" });
  if (!hasAny(bundle.remediationProposal, ["verify", "sha", "signature", "gate"])) findings.push({ code: "remediation-not-aligned", message: "Remediação deve incluir verificação criptográfica e gate no CI.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}
module.exports = { validateSubmission };
