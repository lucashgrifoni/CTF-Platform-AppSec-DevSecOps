function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["upload", "content-type", "svg", "file name"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the dangerous file that was accepted." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["content-type", "client", "file name", "trust"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why trusting the client's type and name is unsafe." });
  }
  if (!hasAny(bundle.remediationProposal, ["magic bytes", "random name", "size", "allowlist"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must validate content, cap size and generate the stored name." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
