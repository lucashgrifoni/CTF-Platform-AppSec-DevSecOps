function hasAny(text, words) {
  const t = String(text || "").toLowerCase();
  return words.some((w) => t.includes(String(w).toLowerCase()));
}

function validateSubmission({ bundle }) {
  const findings = [];
  if (!hasAny(bundle.evidence, ["networkpolicy", "flat", "any pod", "network policy"])) {
    findings.push({ code: "missing-evidence-topic", severity: "medium",
      message: "Evidence must mention the flat network between pods." });
  }
  if (!hasAny(bundle.rootCauseExplanation, ["no policy", "allow all", "flat", "default allow"])) {
    findings.push({ code: "root-cause-not-aligned", severity: "high",
      message: "Root cause must explain why every pod could reach every other." });
  }
  if (!hasAny(bundle.remediationProposal, ["default deny", "default-deny", "least privilege", "allow only"])) {
    findings.push({ code: "remediation-not-aligned", severity: "high",
      message: "Remediation must start from default deny and allow only the needed flows." });
  }
  return { ok: findings.length === 0, findings, evidenceHints: [] };
}

module.exports = { validateSubmission };
