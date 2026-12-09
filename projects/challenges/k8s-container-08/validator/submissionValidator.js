function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["readonlyrootfilesystem", "writable", "root filesystem", "deface"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the writable root filesystem." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["writable", "persist", "root filesystem", "modify"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain what a writable root filesystem allows." });
  }
  if (!hasAny(bundle.remediationProposal, ["readonlyrootfilesystem", "emptydir", "read-only", "volume"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must make the root filesystem read-only with emptyDir for needed paths." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
