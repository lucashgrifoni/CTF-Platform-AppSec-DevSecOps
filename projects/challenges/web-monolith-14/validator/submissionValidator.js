function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];

  if (!hasAny(bundle.evidence, ["zip slip", "path traversal", "../", "archive"])) {
    findings.push({ code: "missing-evidence-topic", message: "Evidence must show an entry name that wrote outside the destination.", severity: "medium" });
  }
  if (!hasAny(bundle.remediationProposal, ["resolve", "path.relative", "inside", "reject"])) {
    findings.push({ code: "remediation-not-aligned", message: "Remediation must resolve each target and reject entries outside the destination.", severity: "high" });
  }

  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
